/**
 * Free-model lookup for the panel tags.
 *
 * DSH's Remote surface never exposes model pricing, so the table comes from the
 * same public catalog OpenCode uses (`models.opencode.ai/api.json`) and is
 * re-read at runtime: the cache below is refreshed when it is older than
 * {@link MAX_AGE} and stale data keeps working while the new one loads.
 *
 * A model is free when the catalog prices both input and output at 0 tokens.
 * Routers and subscription plans publish no price at all and stay unmarked.
 *
 * Cloudflare is the exception: Workers AI bills per neuron, so no model is
 * priced at 0. Its list below is "usable on the Workers Free plan" instead,
 * taken from the pricing-page note of 2026-10-20 (the eight paid-only models
 * are left out). New Cloudflare models default to unmarked, which the pricing
 * page's scope makes the safe direction.
 */

const CATALOG = 'https://models.opencode.ai/api.json';
const CACHE_KEY = 'dsh-model-manager/free-models/v1';
const MAX_AGE = 24 * 60 * 60 * 1000;

export const CLOUDFLARE_FREE_PLAN = [
  '@cf/google/gemma-4-26b-a4b-it',
  '@cf/ibm-granite/granite-4.0-h-micro',
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
  '@cf/meta/llama-4-scout-17b-16e-instruct',
  '@cf/mistralai/mistral-small-3.1-24b-instruct',
  '@cf/nvidia/nemotron-3-120b-a12b',
  '@cf/openai/gpt-oss-120b',
  '@cf/openai/gpt-oss-20b',
  '@cf/qwen/qwen3-30b-a3b-fp8',
  '@cf/qwen/qwen3.8-27b',
  '@cf/zai-org/glm-4.7-flash',
];

const cloudflareFreePlan = new Set(CLOUDFLARE_FREE_PLAN);

function storage() {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function readCache() {
  const store = storage();
  if (store === null) return { table: {}, fetchedAt: 0 };
  try {
    const parsed = JSON.parse(store.getItem(CACHE_KEY) ?? 'null');
    if (parsed === null || typeof parsed !== 'object' || typeof parsed.table !== 'object' || parsed.table === null) {
      return { table: {}, fetchedAt: 0 };
    }
    return {
      table: parsed.table,
      fetchedAt: typeof parsed.fetchedAt === 'number' ? parsed.fetchedAt : 0,
    };
  } catch {
    return { table: {}, fetchedAt: 0 };
  }
}

let cache = readCache();

/** Latest known table, keyed by provider route. */
export function freeTable() {
  return cache.table;
}

/** Whether the current table marks this provider/model route as free. */
export function isFreeModel(table, provider, id) {
  if (provider === 'cloudflare-workers-ai') return cloudflareFreePlan.has(id);
  const ids = table[provider];
  return Array.isArray(ids) && ids.includes(id);
}

/** Project the public catalog onto the provider → free ids table. */
export function buildFreeTable(catalog) {
  const table = {};
  for (const [provider, entry] of Object.entries(catalog)) {
    const models = entry?.models;
    if (models === null || typeof models !== 'object') continue;
    const ids = [];
    for (const [id, model] of Object.entries(models)) {
      const cost = model?.cost;
      if (cost !== null && typeof cost === 'object' && cost.input === 0 && cost.output === 0) ids.push(id);
    }
    if (ids.length > 0) table[provider] = ids;
  }
  return table;
}

/**
 * Refresh the table when the cache is older than a day. Returns the table to
 * use either way: a failed fetch keeps the stale one and reports why.
 */
export async function refreshFreeTable() {
  if (Date.now() - cache.fetchedAt < MAX_AGE) {
    return { table: cache.table, fresh: false, failure: null };
  }

  try {
    const response = await fetch(CATALOG, { headers: { accept: 'application/json' } });
    if (!response.ok) throw new Error(`${CATALOG} answered ${response.status}`);
    const table = buildFreeTable(await response.json());
    cache = { table, fetchedAt: Date.now() };
    try {
      storage()?.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch {
      // A full quota only costs the next session its warm start.
    }
    return { table, fresh: true, failure: null };
  } catch (error) {
    const message = error instanceof Error && error.message !== '' ? error.message : 'Catalog fetch failed';
    return { table: cache.table, fresh: false, failure: message };
  }
}
