import { h } from '../react.js';
import { openPanel } from '../stores/manager.js';
import { ChecklistIcon } from './icons.js';

/**
 * Entry rendered in the settings page, under the model provider list
 * (`settings.models.footer`). It is the first entry point; the composer
 * control and the `/模型管理` command open the same store later.
 */
export function SettingsEntry(props) {
  const t = props.t;
  return h(
    'div',
    { className: 'mm-entry' },
    h(ChecklistIcon, { size: 16 }),
    h(
      'div',
      { className: 'mm-entry-text' },
      h('div', { className: 'mm-entry-label' }, t('entryLabel')),
      h('div', { className: 'mm-entry-desc' }, t('entryDesc')),
    ),
    h('button', { type: 'button', className: 'mm-btn mm-btn-primary', onClick: openPanel }, t('open')),
  );
}
