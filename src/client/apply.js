import { bindRemote } from './stores/manager.js';
import { NS, dictionaries } from './i18n.js';
import { ModelManagerPanel } from './components/panel.js';
import { SettingsEntry } from './components/settings-entry.js';
import { ComposerEntry } from './components/composer-entry.js';
import { openPanel } from './stores/manager.js';
import { ensureStyles } from './styles.js';

const ENTRY_SLOT = 'settings.models.footer';
const COMPOSER_SLOT = 'conversation.input.right';
const OVERLAY_SLOT = 'shell.overlay';

/**
 * Entries and the overlay share one module-level store: the Settings footer
 * button, the composer control and the `/模型管理` command all call
 * `openPanel()`, and only the `shell.overlay` registration renders the dialog.
 */
export function apply(ctx) {
  ensureStyles();
  ctx.effect(() => ctx.locale.register(NS, dictionaries), 'model-manager: dictionaries');
  const t = ctx.locale.bind(NS);

  ctx.inject(['remote.llm', 'remote.settings'], (scope) => {
    bindRemote({ llm: scope.get('remote.llm'), settings: scope.get('remote.settings') });
  });

  ctx.slots.inject(ENTRY_SLOT, () =>
    ctx.slots.register(
      {
        name: ENTRY_SLOT,
        id: 'model-manager-entry',
        order: 40,
        label: () => t('entryLabel'),
        locale: NS,
      },
      SettingsEntry,
    ),
  );

  ctx.slots.inject(COMPOSER_SLOT, () =>
    ctx.slots.register(
      {
        name: COMPOSER_SLOT,
        id: 'model-manager-composer-entry',
        order: 100,
        label: () => t('entryLabel'),
        locale: NS,
      },
      ComposerEntry,
    ),
  );

  ctx.slots.inject(OVERLAY_SLOT, () =>
    ctx.slots.register(
      {
        name: OVERLAY_SLOT,
        id: 'model-manager-panel',
        locale: NS,
      },
      ModelManagerPanel,
    ),
  );

  ctx.inject(['commandUi'], (scope) => {
    scope.effect(
      () =>
        scope.commandUi.register({
          name: '模型管理',
          label: () => t('entryLabel'),
          description: () => t('entryDesc'),
          available: () => true,
          ui: { kind: 'action', run: () => openPanel() },
        }),
      'model-manager: /模型管理 command',
    );
  });
}
