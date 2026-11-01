import { React, ReactDOM, h } from '../react.js';
import {
  closePanel,
  discardDraft,
  overwriteConflict,
  patchProvider,
  reloadIfOpen,
  saveDraft,
  selectProvider,
  useManager,
} from '../stores/manager.js';
import { rowDirty } from '../api.js';
import { isFreeModel } from '../free-models.js';
import { CheckIcon, CloseIcon } from './icons.js';

function formatCapacity(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return '';
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`;
  }
  if (value >= 1_000) {
    const thousands = value / 1_000;
    return `${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}K`;
  }
  return String(value);
}

function metaText(t, model) {
  const parts = [];
  const context = formatCapacity(model?.contextWindow);
  if (context !== '') parts.push(t('contextMeta', { value: context }));
  const output = formatCapacity(model?.maxTokens);
  if (output !== '') parts.push(t('outputMeta', { value: output }));
  const modalities = Array.isArray(model?.inputModalities) ? model.inputModalities : [];
  const inputs = [];
  if (modalities.includes('text')) inputs.push(t('inputText'));
  if (modalities.includes('image')) inputs.push(t('inputImage'));
  if (inputs.length > 0) parts.push(inputs.join(' + '));
  return parts.join(' · ');
}

const PAGE_SIZE = 10;

// The tag complements the catalog's own naming rather than repeating it: models
// whose name or id already says "free" keep that, the rest get the cost table's
// verdict (see free-models.js).
function showsFreeTag(table, provider, model) {
  const name = typeof model.name === 'string' ? model.name : '';
  const id = typeof model.id === 'string' ? model.id : '';
  if (/free/i.test(name) || /free/i.test(id)) return false;
  return isFreeModel(table, provider, id);
}

/** Visible side of a row: an absent override exposes the whole catalog. */
function isVisible(row, model) {
  return row.explicit ? row.checked.includes(model.id) : true;
}

function allIds(row) {
  return Array.isArray(row.candidates) ? row.candidates.map((model) => model.id) : [];
}

function filterEntries(entries, query, table, onlyEnabled) {
  const needle = query.trim().toLowerCase();
  return entries.filter(({ row, model }) => {
    if (onlyEnabled && !isVisible(row, model)) return false;
    if (needle === '') return true;
    const id = String(model.id ?? '').toLowerCase();
    const name = typeof model.name === 'string' ? model.name.toLowerCase() : '';
    const provider = `${row.name ?? ''} ${row.provider}`.toLowerCase();
    // The free tag is visible text, so it has to be searchable too.
    const tagged = showsFreeTag(table, row.provider, model);
    return id.includes(needle) || name.includes(needle) || provider.includes(needle) || (tagged && 'free'.startsWith(needle));
  });
}

function ProviderSelect(props) {
  const { t, rows, selected, onChange } = props;
  let total = 0;
  let visible = 0;
  for (const row of rows) {
    const count = Array.isArray(row.candidates) ? row.candidates.length : 0;
    total += count;
    visible += row.explicit ? row.checked.length : count;
  }
  const options = [
    h('option', { key: '', value: '' }, `${t('allProviders')} (${visible}/${total})`),
    ...rows.map((row) => {
      const total = row.candidates?.length ?? 0;
      const visible = row.explicit ? row.checked.length : total;
      return h('option', { key: row.provider, value: row.provider }, `${row.name} (${visible}/${total})`);
    }),
  ];
  return h(
    'select',
    {
      className: 'mm-select',
      value: selected,
      'aria-label': t('providers'),
      onChange: (event) => onChange(event.target.value),
    },
    options,
  );
}

function ModelTable(props) {
  const { t, entries, table, onToggle, emptyText } = props;
  if (entries.length === 0) return h('div', { className: 'mm-empty' }, emptyText);
  return h(
    'div',
    { className: 'mm-list' },
    h(
      'div',
      { className: 'mm-list-head' },
      h('span', null, ''),
      h('span', null, t('providerColumn')),
      h('span', { className: 'mm-col-model' }, t('modelColumn')),
      h('span', null, ''),
    ),
    entries.map(({ row, model }) => {
      const checked = isVisible(row, model);
      const name = typeof model.name === 'string' && model.name !== '' ? model.name : model.id;
      return h(
        'button',
        {
          key: `${row.provider}\u0000${model.id}`,
          type: 'button',
          className: 'mm-model',
          role: 'checkbox',
          'aria-checked': checked,
          'aria-label': name,
          onClick: () => onToggle(row.provider, model.id),
        },
        h(
          'span',
          { className: dispatcherCheck(checked), 'aria-hidden': 'true' },
          checked ? h(CheckIcon) : null,
        ),
        h('span', { className: 'mm-provider-cell', title: row.provider }, row.name),
        h(
          'div',
          { className: 'mm-model-text' },
          h(
            'div',
            { className: 'mm-model-name' },
            name,
            showsFreeTag(table, row.provider, model) ? h('span', { className: 'mm-model-free' }, ' (free)') : null,
          ),
          h('div', { className: 'mm-model-id' }, model.id),
        ),
        h('div', { className: 'mm-model-meta' }, metaText(t, model)),
      );
    }),
  );
}

function dispatcherCheck(checked) {
  return checked ? 'mm-model-check mm-model-check-on' : 'mm-model-check';
}

/**
 * The overlay shell only renders while the store says so. One component serves
 * every entry point: the Settings footer, the composer control and the command.
 */
export function ModelManagerPanel(props) {
  const t = props.t;
  const state = useManager();
  const open = state.open;
  const [query, setQuery] = React.useState('');
  const [page, setPage] = React.useState(0);
  const [onlyEnabled, setOnlyEnabled] = React.useState(false);

  React.useEffect(() => {
    setPage(0);
  }, [state.selected]);

  React.useEffect(() => {
    if (!open) {
      setQuery('');
      setPage(0);
      setOnlyEnabled(false);
    }
  }, [open]);

  React.useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closePanel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!open) return null;

  const selected = state.selected ?? '';
  const rows = selected === '' ? state.providers : state.providers.filter((row) => row.provider === selected);
  const failed = state.status === 'error';
  const busy = state.saving;
  const dirty = state.providers.some(rowDirty);

  const entries = [];
  for (const row of rows) {
    if (!Array.isArray(row.candidates)) continue;
    for (const model of row.candidates) entries.push({ row, model });
  }
  const filtered = filterEntries(entries, query, state.freeTable, onlyEnabled);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const pageEntries = filtered.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  const editable = rows.filter((row) => Array.isArray(row.candidates) && !busy);
  const canEdit = editable.length > 0;
  const failures = rows.filter((row) => row.failure !== null);
  const loading = rows.length > 0 && rows.some((row) => row.loading && row.candidates === undefined) && entries.length === 0;

  const enableAll = () => {
    for (const row of editable) patchProvider(row.provider, { explicit: true, checked: allIds(row) });
  };
  const disableAll = () => {
    for (const row of editable) patchProvider(row.provider, { explicit: true, checked: [] });
  };
  const pageByProvider = () => {
    const groups = new Map();
    for (const { row, model } of pageEntries) {
      const ids = groups.get(row.provider) ?? [];
      ids.push(model.id);
      groups.set(row.provider, ids);
    }
    return groups;
  };
  const selectPage = () => {
    for (const [provider, ids] of pageByProvider()) {
      const row = rows.find((entry) => entry.provider === provider);
      if (row === undefined) continue;
      const base = row.explicit ? row.checked : allIds(row);
      patchProvider(provider, { explicit: true, checked: [...new Set([...base, ...ids])] });
    }
  };
  const clearPage = () => {
    for (const [provider, ids] of pageByProvider()) {
      const row = rows.find((entry) => entry.provider === provider);
      if (row === undefined) continue;
      const drop = new Set(ids);
      const base = row.explicit ? row.checked : allIds(row);
      patchProvider(provider, { explicit: true, checked: base.filter((id) => !drop.has(id)) });
    }
  };
  const toggleModel = (provider, id) => {
    const row = rows.find((entry) => entry.provider === provider);
    if (row === undefined) return;
    // An implicit row shows the whole catalog; the first toggle materializes
    // that list minus the clicked model.
    const base = row.explicit ? row.checked : allIds(row);
    patchProvider(provider, {
      explicit: true,
      checked: base.includes(id) ? base.filter((entry) => entry !== id) : [...base, id],
    });
  };

  const emptyText =
    rows.length === 0
      ? state.status === 'loading'
        ? t('loading')
        : t('noProviders')
      : loading
        ? t('loading')
        : query.trim() !== ''
          ? t('searchEmpty')
          : onlyEnabled
            ? t('noEnabled')
            : t('noCandidates');

  const overlay = h(
    'div',
    {
      className: 'mm-mask',
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) closePanel();
      },
    },
    h(
      'div',
      { className: 'mm-panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('panelTitle') },
      h(
        'header',
        { className: 'mm-head' },
        h('div', { className: 'mm-title' }, t('panelTitle')),
        h('button', { type: 'button', className: 'mm-icon-btn', 'aria-label': t('close'), onClick: closePanel }, h(CloseIcon)),
      ),
      failed
        ? h(
            'div',
            { className: 'mm-error' },
            t('loadFailed', { message: state.error }),
            h('div', { style: { marginTop: '10px' } }, h('button', { type: 'button', className: 'mm-btn', onClick: reloadIfOpen }, t('retry'))),
          )
        : h(
            'div',
            { className: 'mm-body' },
            state.providers.length === 0
              ? h('div', { className: 'mm-empty' }, state.status === 'loading' ? t('loading') : t('noProviders'))
              : h(
                  'section',
                  { className: 'mm-models' },
                  h(
                    'div',
                    { className: 'mm-toolbar' },
                    h(ProviderSelect, {
                      t,
                      rows: state.providers,
                      selected,
                      onChange: selectProvider,
                    }),
                    h('input', {
                      className: 'mm-search',
                      type: 'search',
                      value: query,
                      placeholder: t('searchPlaceholder'),
                      'aria-label': t('searchPlaceholder'),
                      onChange: (event) => {
                        setQuery(event.target.value);
                        setPage(0);
                      },
                    }),
                    h(
                      'div',
                      { className: 'mm-toolbar-actions' },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: onlyEnabled
                            ? 'mm-btn mm-btn-sm mm-btn-toggle mm-btn-active'
                            : 'mm-btn mm-btn-sm mm-btn-toggle',
                          'aria-pressed': onlyEnabled,
                          onClick: () => {
                            setOnlyEnabled(!onlyEnabled);
                            setPage(0);
                          },
                        },
                        onlyEnabled ? t('showAll') : t('onlyEnabled'),
                      ),
                      h(
                        'button',
                        { type: 'button', className: 'mm-btn mm-btn-sm mm-btn-tint', disabled: !canEdit, onClick: enableAll },
                        t('enableAll'),
                      ),
                      h(
                        'button',
                        { type: 'button', className: 'mm-btn mm-btn-sm mm-btn-muted', disabled: !canEdit, onClick: disableAll },
                        t('disableAll'),
                      ),
                    ),
                  ),
                  failures.length > 0
                    ? h(
                        'div',
                        { className: 'mm-failures' },
                        failures.map((row) => h('div', { key: row.provider, className: 'mm-hint' }, `${row.name}: ${t('candidatesFailed', { message: row.failure })}`)),
                      )
                    : null,
                  h(ModelTable, { t, entries: pageEntries, table: state.freeTable, onToggle: toggleModel, emptyText }),
                  filtered.length > 0
                    ? h(
                        'div',
                        { className: 'mm-pager' },
                        h(
                          'div',
                          { className: 'mm-pager-group' },
                          h('button', { type: 'button', className: 'mm-btn mm-btn-sm', disabled: !canEdit, onClick: selectPage }, t('selectPage')),
                          h('button', { type: 'button', className: 'mm-btn mm-btn-sm', disabled: !canEdit, onClick: clearPage }, t('clearPage')),
                        ),
                        pages > 1
                          ? h(
                              'div',
                              { className: 'mm-pager-group' },
                              h(
                                'button',
                                { type: 'button', className: 'mm-pager-btn', disabled: current === 0, onClick: () => setPage(current - 1) },
                                t('prevPage'),
                              ),
                              h('span', { className: 'mm-hint' }, t('pageInfo', { page: current + 1, pages, total: filtered.length })),
                              h(
                                'button',
                                { type: 'button', className: 'mm-pager-btn', disabled: current >= pages - 1, onClick: () => setPage(current + 1) },
                                t('nextPage'),
                              ),
                            )
                          : null,
                      )
                    : null,
                ),
          ),
      state.saveError !== null
        ? h('div', { className: 'mm-banner mm-banner-error' }, t('saveFailed', { message: state.saveError }))
        : null,
      state.conflict !== null
        ? h(
            'div',
            { className: 'mm-banner' },
            h('span', { className: 'mm-banner-text' }, t('conflict', { message: state.conflict })),
            h(
              'div',
              { className: 'mm-pager-group' },
              h('button', { type: 'button', className: 'mm-btn mm-btn-sm', disabled: busy, onClick: reloadIfOpen }, t('reload')),
              h(
                'button',
                { type: 'button', className: 'mm-btn mm-btn-sm mm-btn-primary', disabled: busy, onClick: overwriteConflict },
                t('overwrite'),
              ),
            ),
          )
        : null,
      h(
        'footer',
        { className: 'mm-foot' },
        h('span', { className: 'mm-hint' }, t('providerHint')),
        h(
          'div',
          { className: 'mm-pager-group' },
          h(
            'button',
            {
              type: 'button',
              className: 'mm-btn',
              disabled: busy,
              onClick: () => {
                discardDraft();
                closePanel();
              },
            },
            t('cancel'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'mm-btn mm-btn-primary',
              disabled: busy || !dirty || !state.writable,
              onClick: saveDraft,
            },
            busy ? t('saving') : t('save'),
          ),
        ),
      ),
    ),
  );

  // Portal to <body>: the shell.overlay slot renders inside the frame's
  // z-index:20 stacking context, where the settings dialog (z-index 1000)
  // would always paint on top. A body-level portal escapes that context.
  if (typeof document === 'undefined') return overlay;
  return ReactDOM.createPortal(overlay, document.body);
}
