import { createStore } from './create-store.js';
import { readDirectory, discoverCandidates, messageOf, profileOf, rowDirty } from '../api.js';
import { freeTable, refreshFreeTable } from '../free-models.js';

const initial = {
  open: false,
  status: 'idle',
  error: null,
  writable: false,
  providers: [],
  selected: null,
  revisions: {},
  saving: false,
  saveError: null,
  conflict: null,
  freeTable: freeTable(),
  freeStatus: 'idle',
  freeFailure: null,
};

const store = createStore(initial);

let remote;
let loadSeq = 0;

/** Injected Remote facades; called once by the plugin body. */
export function bindRemote(next) {
  remote = next;
  if (store.get().open) void load();
}

export function useManager() {
  return store.useValue();
}

export function openPanel() {
  store.set({ ...store.get(), open: true });
  void load();
}

/** Closing drops the draft; a save in flight keeps the panel open. */
export function closePanel() {
  const state = store.get();
  if (state.saving) return;
  store.set({
    ...state,
    open: false,
    providers: restore(state.providers),
    saveError: null,
    conflict: null,
  });
}

export function reloadIfOpen() {
  if (store.get().open) void load();
}

export function selectProvider(provider) {
  store.set({ ...store.get(), selected: provider });
}

/** Draft edit to one provider row; the save path persists it later. */
export function patchProvider(providerId, patch) {
  update(providerId, patch);
}

/** Drop every draft edit and go back to the saved snapshot. */
export function discardDraft() {
  const state = store.get();
  store.set({
    ...state,
    providers: restore(state.providers),
    saveError: null,
    conflict: null,
  });
}

/** Persist every dirty provider row, one settings namespace at a time. */
export async function saveDraft() {
  const state = store.get();
  if (!state.open || state.saving || state.status !== 'ready' || !state.writable) return;

  const dirty = state.providers.filter(rowDirty);
  if (dirty.length === 0) return;

  store.set({ ...state, saving: true, saveError: null, conflict: null });

  const groups = new Map();
  for (const row of dirty) {
    const rows = groups.get(row.ns) ?? [];
    rows.push(row);
    groups.set(row.ns, rows);
  }

  for (const [ns, rows] of groups) {
    const revision = store.get().revisions[ns];
    if (typeof revision !== 'number') {
      store.set({ ...store.get(), saving: false, saveError: `Missing settings revision for ${ns}` });
      return;
    }

    const ops = rows.map((row) => ({
      op: 'set',
      path: [...row.path, 'models'],
      value: profileValue(row),
    }));

    let answer;
    try {
      answer = await remote.settings.mutate(ns, ops, revision);
    } catch (error) {
      store.set({ ...store.get(), saving: false, saveError: messageOf(error, 'Save failed') });
      return;
    }

    if (!answer.ok) {
      if (answer.error?.code === 'settings/conflict') {
        store.set({
          ...store.get(),
          saving: false,
          conflict: messageOf(answer.error, 'Settings changed elsewhere'),
        });
      } else {
        store.set({ ...store.get(), saving: false, saveError: messageOf(answer.error, 'Save failed') });
      }
      return;
    }

    const changes = new Set(rows.map((row) => row.provider));
    const current = store.get();
    store.set({
      ...current,
      revisions: { ...current.revisions, [ns]: answer.value.revision },
      providers: current.providers.map((row) =>
        changes.has(row.provider)
          ? {
              ...row,
              explicit: true,
              checked: [...row.checked],
              savedExplicit: true,
              savedChecked: [...row.checked],
              savedModels: profileValue(row),
            }
          : row,
      ),
    });
  }

  const done = store.get();
  store.set({ ...done, saving: false, open: false, saveError: null, conflict: null });
}

/** Conflict resolution: re-read revisions, keep the draft, then write again. */
export async function overwriteConflict() {
  if (store.get().saving) return;
  store.set({ ...store.get(), saving: true });
  let answer;
  try {
    answer = await remote.settings.describe();
  } catch (error) {
    store.set({ ...store.get(), saving: false, saveError: messageOf(error, 'Refresh failed') });
    return;
  }
  if (!answer.ok) {
    store.set({ ...store.get(), saving: false, saveError: messageOf(answer.error, 'Refresh failed') });
    return;
  }
  const revisions = {};
  for (const view of answer.value.namespaces) revisions[view.ns] = view.revision;
  store.set({ ...store.get(), revisions, saving: false, conflict: null });
  await saveDraft();
}

function profileValue(row) {
  const candidates = new Map((row.candidates ?? []).map((model) => [model.id, model]));
  const saved = new Map(row.savedModels.map((model) => [model.id, model]));
  return row.checked.map((id) => {
    const candidate = candidates.get(id);
    if (candidate !== undefined) return profileOf(candidate);
    return saved.get(id) ?? { id };
  });
}

function restore(providers) {
  return providers.map((row) => ({
    ...row,
    explicit: row.savedExplicit,
    checked: [...row.savedChecked],
  }));
}

/**
 * Load the provider snapshot first, then let candidates stream in per
 * provider. Every round carries a sequence number so a stale response cannot
 * overwrite a newer one.
 */
async function load() {
  const seq = ++loadSeq;
  store.set({ ...store.get(), status: 'loading', error: null });

  let directory;
  try {
    directory = await readDirectory(remote);
  } catch (error) {
    if (seq !== loadSeq) return;
    store.set({ ...store.get(), status: 'error', error: messageOf(error, 'Load failed') });
    return;
  }
  if (seq !== loadSeq) return;

  const current = store.get();
  // '' is the "all providers" entry; a concrete route only sticks if it survived
  // the reload.
  const selected =
    current.selected !== null && (current.selected === '' || directory.providers.some((row) => row.provider === current.selected))
      ? current.selected
      : '';

  store.set({
    ...current,
    status: 'ready',
    writable: directory.writable,
    revisions: directory.revisions,
    providers: directory.providers.map((row) => ({
      ...row,
      candidates: undefined,
      failure: null,
      loading: true,
    })),
    selected,
    saving: false,
    saveError: null,
    conflict: null,
  });

  for (const row of directory.providers) void loadCandidates(seq, row.provider);
  void loadFreeTable();
}

async function loadFreeTable() {
  if (store.get().freeStatus === 'loading') return;
  store.set({ ...store.get(), freeStatus: 'loading' });
  const answer = await refreshFreeTable();
  store.set({
    ...store.get(),
    freeTable: answer.table,
    freeStatus: answer.failure === null ? 'ready' : 'error',
    freeFailure: answer.failure,
  });
}

async function loadCandidates(seq, providerId) {
  const row = store.get().providers.find((entry) => entry.provider === providerId);
  if (row === undefined) return;

  try {
    const answer = await discoverCandidates(remote, row);
    if (seq !== loadSeq) return;
    update(providerId, { candidates: answer.models, failure: answer.failure, loading: false });
  } catch (error) {
    if (seq !== loadSeq) return;
    update(providerId, { candidates: [], failure: messageOf(error, 'Discovery failed'), loading: false });
  }
}

function update(providerId, patch) {
  const state = store.get();
  store.set({
    ...state,
    providers: state.providers.map((row) => (row.provider === providerId ? { ...row, ...patch } : row)),
  });
}
