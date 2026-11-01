import { h } from '../react.js';

/**
 * 16×16 outline checklist: the plugin's entry glyph. Kept inline because
 * `@deepseek-ai/dsh-client-ui-primitives` is not resolvable from an installed
 * DSH tree (see roadmap). Stroke follows `currentColor`, so themes apply.
 */
export function ChecklistIcon(props) {
  const size = props?.size ?? 16;
  return h(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 16 16',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.25,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    },
    h('rect', { x: 1.75, y: 2, width: 3.5, height: 3.5, rx: 0.8 }),
    h('path', { d: 'M2.6 3.8l1 1 1.6-1.8' }),
    h('path', { d: 'M7.5 3.75h6.75' }),
    h('rect', { x: 1.75, y: 6.75, width: 3.5, height: 3.5, rx: 0.8 }),
    h('path', { d: 'M7.5 8.5h6.75' }),
    h('rect', { x: 1.75, y: 11.5, width: 3.5, height: 3.5, rx: 0.8 }),
    h('path', { d: 'M7.5 13.25h6.75' }),
  );
}

export function CheckIcon(props) {
  const size = props?.size ?? 10;
  return h(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 12 12',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.50,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    },
    h('path', { d: 'M2 6.4l2.6 2.6L10 3.4' }),
  );
}

export function CloseIcon() {
  return h(
    'svg',
    {
      width: 14,
      height: 14,
      viewBox: '0 0 16 16',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.25,
      'stroke-linecap': 'round',
      'aria-hidden': 'true',
    },
    h('path', { d: 'M4 4l8 8M12 4l-8 8' }),
  );
}
