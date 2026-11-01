/**
 * Host half of the model manager bundle.
 *
 * The plugin is client-only: it reads and writes through the existing Remote
 * APIs, so no service, route, or tool is registered here. This entry exists so
 * the Loader carries the package and the Web boot graph materializes
 * `client.js` (compare `dsh-client-ui-deepseek-model-label`, whose host half is
 * an empty apply for the same reason).
 */
export const name = 'model-manager';

export function apply() {}
