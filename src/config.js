// Configuration: defaults mirror the `default` values of the manifest
// `config_schema`; normalizeConfig coerces what a form may send as strings.

export const DEFAULT_CONFIG = {
  region: 'international', // 'international' | 'china'
  model: 'MiniMax-M2',
  fast_model: 'MiniMax-M2',
  temperature: 0.7,
  timeout_seconds: 90,
};

const REGIONS = ['international', 'china'];

const num = (value, fallback) => {
  const n = Number(value);
  return value === undefined || value === null || value === '' || Number.isNaN(n) ? fallback : n;
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    api_key: typeof raw.api_key === 'string' ? raw.api_key.trim() : '',
    region: REGIONS.includes(raw.region) ? raw.region : DEFAULT_CONFIG.region,
    model: String(raw.model || DEFAULT_CONFIG.model).trim(),
    fast_model: String(raw.fast_model || DEFAULT_CONFIG.fast_model).trim(),
    temperature: Math.min(1, Math.max(0.01, num(raw.temperature, DEFAULT_CONFIG.temperature))),
    // Gladys bounds the ack at 120 s: stay under it.
    timeout_seconds: Math.min(
      110,
      Math.max(5, num(raw.timeout_seconds, DEFAULT_CONFIG.timeout_seconds)),
    ),
  };
}
