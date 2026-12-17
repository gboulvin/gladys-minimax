// Consistency checks between the manifest and the code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DEFAULT_CONFIG } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const index = await readFile(new URL('../index.js', import.meta.url), 'utf8');
const LANGS = ['en', 'fr', 'de', 'es'];

// Every multi-language object of the manifest (label, description, placeholder).
function* i18n(node) {
  if (Array.isArray(node)) {
    for (const item of node) yield* i18n(item);
  } else if (node && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      if (['label', 'description', 'placeholder'].includes(key) && typeof value === 'object') {
        yield value;
      } else {
        yield* i18n(value);
      }
    }
  }
}

const minVersion = () =>
  manifest.gladys_version
    .match(/>=\s*(\d+)\.(\d+)\.(\d+)/)
    .slice(1)
    .map(Number);

test('the integration is an AI provider on the cloud, with no scene entries', () => {
  assert.equal(manifest.type, 'ai');
  assert.deepEqual(manifest.transports, ['cloud']);
  assert.deepEqual(manifest.categories, ['assistants']);
  for (const field of ['scene_triggers', 'scene_actions', 'widgets', 'countries']) {
    assert.equal(manifest[field], undefined, `${field} does not apply`);
  }
});

test('categories and the ai type require Gladys >= 5.3.0', () => {
  const [major, minor] = minVersion();
  assert.ok(major > 5 || (major === 5 && minor >= 3), manifest.gladys_version);
});

test('every manifest action has a handler in index.js', () => {
  for (const action of manifest.actions) {
    assert.ok(index.includes(`onAction('${action.key}'`), `no handler for ${action.key}`);
  }
});

test('config_schema defaults stay consistent with DEFAULT_CONFIG', () => {
  for (const field of manifest.config_schema) {
    if (field.default !== undefined) {
      assert.equal(DEFAULT_CONFIG[field.key], field.default, field.key);
    }
  }
});

test('the API key is a secret field', () => {
  assert.equal(manifest.config_schema.find((f) => f.key === 'api_key').type, 'secret');
});

test('every text of the manifest exists in en, fr, de and es', () => {
  const texts = [...i18n(manifest)];
  assert.ok(texts.length > 0);
  for (const text of texts) {
    for (const lang of LANGS) {
      assert.ok(text[lang], `missing "${lang}" in ${JSON.stringify(text)}`);
    }
  }
  for (const lang of LANGS) assert.ok(manifest.description[lang]);
});

test('the catalog description holds 10 to 100 characters per language', () => {
  for (const [lang, text] of Object.entries(manifest.description)) {
    assert.ok(text.length >= 10 && text.length <= 100, `description.${lang}: ${text.length}`);
  }
});

test('the manifest version is the package version, and the image is tagged with it', () => {
  assert.equal(manifest.version, pkg.version);
  assert.ok(manifest.docker_image.endsWith(`:${manifest.version}`));
});
