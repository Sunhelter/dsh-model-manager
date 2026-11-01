import { React } from '../react.js';

/**
 * Minimal external store for the panel, which is mounted once by
 * `shell.overlay` but opened from several entry points. Writers use `set()`:
 * a value, or an updater receiving the previous value. Identical references
 * are dropped so subscribers only re-render on real changes.
 */
export function createStore(initial) {
  let value = initial;
  const listeners = new Set();

  const get = () => value;
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  const set = (next) => {
    const resolved = typeof next === 'function' ? next(value) : next;
    if (Object.is(resolved, value)) return;
    value = resolved;
    for (const listener of listeners) listener();
  };
  const useValue = () => React.useSyncExternalStore(subscribe, get, get);

  return { get, set, subscribe, useValue };
}
