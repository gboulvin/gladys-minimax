import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateAiCompletion } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from '../src/config.js';
import {
  BASE_URLS,
  chatCompletion,
  pickModel,
  stripThinking,
  testConnection,
} from '../src/minimax.js';

const config = normalizeConfig({ api_key: 'secret-key', fast_model: 'fast', model: 'strong' });
const reply = (status, body) => async () => ({
  ok: status < 400,
  status,
  text: async () => JSON.stringify(body),
});
const ok = (content) => reply(200, { choices: [{ message: { role: 'assistant', content } }] });

test('pickModel uses the fast model for the router only', () => {
  assert.equal(pickModel(config, 'intent-classification'), 'fast');
  assert.equal(pickModel(config, 'chat'), 'strong');
  assert.equal(pickModel(config, undefined), 'strong');
});

test('stripThinking removes reasoning blocks', () => {
  assert.equal(stripThinking('<think>hmm\nok</think>\n\nHello'), 'Hello');
  assert.equal(stripThinking(null), null);
});

test('the request drops the Gladys hints, adds the model and the key', async () => {
  let seen;
  const fetchImpl = async (url, init) => {
    seen = { url, init };
    return ok('<think>x</think>Hi')();
  };
  const completion = await chatCompletion(
    config,
    { messages: [{ role: 'user', content: 'yo' }], purpose: 'chat', categories: ['x'] },
    fetchImpl,
  );
  assert.equal(seen.url, `${BASE_URLS.international}/chat/completions`);
  assert.equal(seen.init.headers.Authorization, 'Bearer secret-key');
  const body = JSON.parse(seen.init.body);
  assert.equal(body.model, 'strong');
  assert.equal(body.purpose, undefined);
  assert.equal(body.categories, undefined);
  assert.equal(completion.choices[0].message.content, 'Hi');
  assert.deepEqual(validateAiCompletion(completion), []);
});

test('the China region uses its own endpoint', async () => {
  let url;
  await chatCompletion(
    normalizeConfig({ api_key: 'k', region: 'china' }),
    { messages: [] },
    async (u) => {
      url = u;
      return ok('a')();
    },
  );
  assert.equal(url, `${BASE_URLS.china}/chat/completions`);
});

test('a missing key fails before any request', async () => {
  await assert.rejects(
    chatCompletion(normalizeConfig(), { messages: [] }, () => assert.fail('no network')),
    /API key missing/,
  );
});

test('HTTP and base_resp errors are raised without leaking the key', async () => {
  await assert.rejects(
    chatCompletion(config, { messages: [] }, reply(401, { error: { message: 'bad key' } })),
    (err) => /HTTP 401: bad key/.test(err.message) && !err.message.includes('secret-key'),
  );
  await assert.rejects(
    chatCompletion(
      config,
      { messages: [] },
      reply(200, { base_resp: { status_code: 1004, status_msg: 'auth failed' } }),
    ),
    /1004: auth failed/,
  );
  await assert.rejects(chatCompletion(config, { messages: [] }, reply(200, {})), /malformed/);
});

test('tool calls pass through untouched', async () => {
  const tool_calls = [{ id: 'c1', type: 'function', function: { name: 'f', arguments: '{}' } }];
  const completion = await chatCompletion(
    config,
    { messages: [] },
    reply(200, { choices: [{ message: { role: 'assistant', content: null, tool_calls } }] }),
  );
  assert.deepEqual(completion.choices[0].message.tool_calls, tool_calls);
});

test('testConnection returns the model answer', async () => {
  assert.equal(await testConnection(config, ok('ok')), 'ok');
});
