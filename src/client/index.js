import { apply } from './apply.js';

/**
 * Client half. `slots` and `locale` are the only services the plugin body
 * needs; Remote namespaces are injected separately so the panel can wait for
 * the gateway.
 */
export const inject = ['slots', 'locale'];

export { apply };
