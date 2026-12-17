import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults (and no key) when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), { api_key: '', ...DEFAULT_CONFIG });
});

test('normalizeConfig keeps user values and trims the key', () => {
  const config = normalizeConfig({ api_key: ' sk-1 ', region: 'china', model: 'MiniMax-M1' });
  assert.equal(config.api_key, 'sk-1');
  assert.equal(config.region, 'china');
  assert.equal(config.model, 'MiniMax-M1');
});

test('normalizeConfig coerces and bounds numbers coming from a form', () => {
  const config = normalizeConfig({ temperature: '0.3', timeout_seconds: '500' });
  assert.equal(config.temperature, 0.3);
  assert.equal(config.timeout_seconds, 110);
  assert.equal(normalizeConfig({ temperature: 'abc' }).temperature, DEFAULT_CONFIG.temperature);
});

test('normalizeConfig falls back on an unknown region', () => {
  assert.equal(normalizeConfig({ region: 'mars' }).region, 'international');
});
