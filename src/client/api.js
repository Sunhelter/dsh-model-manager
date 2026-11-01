/**
 * Data access for the panel. Everything crossing the Remote boundary is a
 * `RemoteResult`; this module unwraps it so components see plain values.
 *
 * Shape notes (DSH 0.2.1):
 * - `listConfigurableProviders()` returns every installed pi-ai catalog route
 *   plus declared routes, all with `settingsPath: ['providers', route]`. Rows
 *   with an empty `settingsPath` are the official DeepSeek route, whose
 *   `models` field is a definition list rather than a visibility whitelist, so
 *   they are skipped.
 * - The current whitelist is the profile patch override, which is exactly the
 *   `user` layer of `settings.describe()`. No override means the whole
 *   installed catalog is visible.
 */

const OFFLINE = 'Remote APIs are not available';

export function messageOf(error, fallback) {
  const message =
    error !== null && typeof error === 'object' && typeof error.message === 'string'
      ? error.message.trim()
      : '';
  return message === '' ? fallback : message;
}

function readPath(root, path) {
  let node = root;
  for (const key of path) {
    if (node === null || typeof node !== 'object' || Array.isArray(node)) return undefined;
    node = node[key];
    if (node === undefined) return undefined;
  }
  return node;
}

function modelIds(models) {
  return models
    .map((model) => (model !== null && typeof model === 'object' && typeof model.id === 'string' ? model.id : ''))
    .filter((id) => id !== '');
}

export async function readDirectory(remote) {
  if (remote?.llm === undefined || remote?.settings === undefined) throw new Error(OFFLINE);

  const [providers, settings, live] = await Promise.all([
    remote.llm.listConfigurableProviders(),
    remote.settings.describe(),
    remote.llm.listProviders().catch(() => undefined),
  ]);
  if (!providers.ok) throw new Error(messageOf(providers.error, 'Could not list providers'));
  if (!settings.ok) throw new Error(messageOf(settings.error, 'Could not read settings'));

  const liveIds = new Set(live !== undefined && live.ok ? live.value.map((row) => row.id) : []);
  const views = new Map(settings.value.namespaces.map((view) => [view.ns, view]));
  const revisions = {};
  for (const view of settings.value.namespaces) revisions[view.ns] = view.revision;
  const rows = [];

  for (const entry of providers.value) {
    if (entry.settingsPath.length === 0) continue;

    const view = views.get(entry.settingsNs);
    const profile = view === undefined ? undefined : readPath(view.user, entry.settingsPath);
    const configured = profile !== undefined && profile !== null && typeof profile === 'object';
    const declared = configured ? profile.models : undefined;
    const explicit = Array.isArray(declared);
    // An unconfigured route still belongs in the list while its adapter is
    // live: hiding it would make a connected provider unmanageable.
    if (!configured && !liveIds.has(entry.provider)) continue;

    rows.push({
      provider: entry.provider,
      name: typeof entry.displayName === 'string' && entry.displayName !== '' ? entry.displayName : entry.provider,
      ns: entry.settingsNs,
      path: [...entry.settingsPath],
      explicit,
      checked: explicit ? modelIds(declared) : [],
      savedExplicit: explicit,
      savedChecked: explicit ? modelIds(declared) : [],
      savedModels: explicit ? declared : [],
      live: liveIds.has(entry.provider),
    });
  }

  rows.sort((a, b) => {
    if (a.live !== b.live) return a.live ? -1 : 1;
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
  });

  return { providers: rows, writable: settings.value.writable === true, revisions };
}

/** Stored profile shape, matching the settings page's adopt(). */
export function profileOf(model) {
  return {
    id: model.id,
    ...(model.name === undefined ? {} : { name: model.name }),
    ...(model.contextWindow === undefined ? {} : { contextWindow: model.contextWindow }),
    ...(model.maxTokens === undefined ? {} : { maxTokens: model.maxTokens }),
    ...(model.inputModalities === undefined ? {} : { input: [...model.inputModalities] }),
  };
}

/** Effective visible ids for a row: explicit list, or the whole catalog. */
function effectiveIds(row) {
  if (row.explicit) return new Set(row.checked);
  return new Set((row.candidates ?? []).map((model) => model.id));
}

/** Whether the draft differs from what is stored, comparing visibility sets. */
export function rowDirty(row) {
  if (!Array.isArray(row.candidates)) return false;
  const saved = row.savedExplicit
    ? new Set(row.savedChecked)
    : new Set(row.candidates.map((model) => model.id));
  const draft = effectiveIds(row);
  if (saved.size !== draft.size) return true;
  for (const id of saved) if (!draft.has(id)) return true;
  return false;
}

export async function discoverCandidates(remote, row) {
  if (remote?.llm === undefined) throw new Error(OFFLINE);

  const answer = await remote.llm.discoverModels(row.ns, { provider: row.provider });
  if (!answer.ok) return { models: [], failure: messageOf(answer.error, 'Discovery failed') };
  return { models: answer.value, failure: null };
}
