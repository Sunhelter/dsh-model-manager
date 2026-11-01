/**
 * All styling rides DSH alias tokens so light/dark themes come for free.
 * Class prefix: mm-.
 */
export const CSS = `
.mm-entry {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
}
.mm-entry-text { flex: 1; min-width: 0; }
.mm-entry-label { font-size: 13px; font-weight: 600; line-height: 18px; }
.mm-entry-desc {
  margin-top: 2px;
  font-size: 12px;
  line-height: 16px;
  color: var(--dsw-alias-label-secondary);
}
.mm-btn {
  flex: none;
  height: 30px;
  padding: 0 14px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.mm-btn:hover { background: var(--dsw-alias-interactive-bg-hover); }
.mm-btn-primary {
  border-color: transparent;
  background: var(--dsw-alias-state-business-primary);
  color: var(--dsw-alias-label-primary-foreground);
}
.mm-btn-primary:hover { background: var(--dsw-alias-button-primary-hover); }

.mm-composer-btn {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.mm-composer-btn:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.mm-composer-btn:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 1px; }

.mm-mask {
  position: fixed;
  inset: 0;
  z-index: 1300;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--dsw-alias-bg-mask-1);
  backdrop-filter: var(--dsw-mask-blur);
}
.mm-panel {
  display: flex;
  flex-direction: column;
  width: min(850px, 100%);
  height: min(685px, 100%);
  overflow: hidden;
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-2);
  box-shadow: var(--dsw-elevation-prominent);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
}
.mm-head {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l3);
}
.mm-title { font-size: 14px; font-weight: 600; }
.mm-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
.mm-icon-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.mm-body { display: flex; flex: 1; min-height: 0; flex-direction: column; }
.mm-models {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  overflow: hidden;
}
.mm-toolbar-actions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  gap: 8px;
  margin-left: auto;
}
.mm-toolbar {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 12px 16px 10px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l3);
}
.mm-btn-sm { height: 26px; padding: 0 10px; font-size: 12px; }
.mm-select {
  flex: none;
  width: 210px;
  height: 28px;
  padding: 0 8px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  outline: none;
  cursor: pointer;
}
.mm-select:focus { border-color: var(--dsw-alias-state-business-primary); }
.mm-btn-toggle.mm-btn-active {
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-interactive-bg-hover-solid);
  color: var(--dsw-alias-state-business-primary);
}
.mm-btn-tint {
  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary) 45%, transparent);
  color: var(--dsw-alias-state-business-primary);
}
.mm-btn-muted { color: var(--dsw-alias-label-secondary); }
.mm-failures {
  flex: none;
  padding: 8px 16px 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.mm-search {
  flex: 1;
  min-width: 160px;
  height: 28px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  outline: none;
}
.mm-search:focus { border-color: var(--dsw-alias-state-business-primary); }
.mm-search::placeholder { color: var(--dsw-alias-label-tertiary); }
.mm-hint { font-size: 12px; color: var(--dsw-alias-label-tertiary); }
.mm-list { flex: 1; min-height: 0; padding: 6px 8px; overflow-y: auto; }
.mm-list-head {
  display: grid;
  grid-template-columns: 16px 150px minmax(0, 1fr) 200px;
  align-items: center;
  gap: 10px;
  padding: 4px 9px 6px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 15px;
}
.mm-col-model { grid-column: 3; }
.mm-model {
  display: grid;
  grid-template-columns: 16px 150px minmax(0, 1fr) 200px;
  align-items: start;
  gap: 10px;
  width: 100%;
  padding: 7px 9px;
  border: 0;
  border-radius: var(--dsw-radius-md);
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  appearance: none;
}
.mm-model:focus-visible {
  outline: 1.5px solid var(--dsw-alias-state-business-primary);
  outline-offset: -1.5px;
}
.mm-model:hover { background: var(--dsw-alias-interactive-bg-hover); }
.mm-provider-cell {
  overflow: hidden;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 16px;
  padding-top: 1px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mm-model-check {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  margin-top: 1px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: 4px;
  color: var(--dsw-alias-label-primary-foreground);
}
.mm-model-check-on {
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-state-business-primary);
}
.mm-model-text { flex: 1; min-width: 0; }
.mm-model-name { font-size: 13px; line-height: 18px; }
.mm-model-free {
  color: var(--dsw-alias-state-success-primary);
  font-size: 11px;
  font-weight: 500;
}
.mm-model-id {
  overflow: hidden;
  color: var(--dsw-alias-label-tertiary);
  font-family: var(--dsw-font-mono);
  font-size: 11px;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mm-model-meta {
  max-width: 200px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
  text-align: right;
}
.mm-pager {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 16px;
  border-top: 0.5px solid var(--dsw-alias-border-l3);
}
.mm-pager-group { display: flex; align-items: center; gap: 8px; }
.mm-pager-btn {
  height: 26px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.mm-pager-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.mm-pager-btn:disabled { color: var(--dsw-alias-label-tertiary); cursor: default; }
.mm-empty { padding: 20px 16px; color: var(--dsw-alias-label-secondary); }
.mm-error {
  padding: 20px 16px;
  color: var(--dsw-alias-state-error-primary);
}
.mm-foot {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 16px;
  border-top: 0.5px solid var(--dsw-alias-border-l3);
}
.mm-banner {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 16px;
  border-top: 0.5px solid var(--dsw-alias-border-l3);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
.mm-banner-text { min-width: 0; overflow-wrap: anywhere; }
.mm-banner-error { color: var(--dsw-alias-state-error-primary); }
`;

/** Mount the stylesheet once, before any entry can render. */
export function ensureStyles() {
  if (typeof document === 'undefined') return;
  const existing = document.querySelector('style[data-dsh-model-manager]');
  if (existing !== null) {
    // HMR re-runs apply() on the same document: keep the tag in sync instead of
    // leaving the previous bundle's stylesheet in place.
    if (existing.textContent !== CSS) existing.textContent = CSS;
    return;
  }
  const style = document.createElement('style');
  style.dataset.dshModelManager = '';
  style.textContent = CSS;
  document.head.appendChild(style);
}
