import { h } from '../react.js';
import { openPanel } from '../stores/manager.js';
import { ChecklistIcon } from './icons.js';

/** Compact composer control that opens the shared panel. */
export function ComposerEntry(props) {
  const { t } = props;
  return h(
    'button',
    {
      type: 'button',
      className: 'mm-composer-btn',
      title: t('entryDesc'),
      'aria-label': t('entryLabel'),
      onClick: () => openPanel(),
    },
    h(ChecklistIcon, { size: 16 }),
  );
}
