// MiniMax client: Gladys sends an OpenAI-compatible chat request, MiniMax's
// OpenAI-compatible endpoint answers. Thin adapter, no state.

import { AI_CHAT_PURPOSES } from '@gladysassistant/integration-sdk';

export const BASE_URLS = {
  international: 'https://api.minimax.io/v1',
  china: 'https://api.minimaxi.com/v1',
};

// The router runs before every chat turn: Gladys gives it 20 s.
const ROUTER_TIMEOUT_MS = 15_000;

/** Pick the model from the Gladys `purpose` hint. */
export function pickModel(config, purpose) {
  return purpose === AI_CHAT_PURPOSES.INTENT_CLASSIFICATION ? config.fast_model : config.model;
}

/** Reasoning models prefix the answer with <think>…</think>: drop it. */
export function stripThinking(text) {
  return typeof text === 'string' ? text.replace(/<think>[\s\S]*?<\/think>\s*/g, '').trim() : text;
}

/**
 * Send one chat completion to MiniMax.
 * @param {object} config normalized config
 * @param {object} request Gladys AI request (with `purpose` / `categories` hints)
 * @param {typeof fetch} [fetchImpl] injectable for tests
 */
export async function chatCompletion(config, request, fetchImpl = fetch) {
  if (!config.api_key) {
    throw new Error('MiniMax API key missing: fill it in the integration configuration.');
  }
  // `purpose` and `categories` are Gladys hints, not part of the provider API.
  const { purpose, categories, ...body } = request;
  void categories;
  const timeoutMs =
    purpose === AI_CHAT_PURPOSES.INTENT_CLASSIFICATION
      ? ROUTER_TIMEOUT_MS
      : config.timeout_seconds * 1000;

  const response = await fetchImpl(`${BASE_URLS[config.region]}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.api_key}`,
    },
    body: JSON.stringify({
      temperature: config.temperature,
      ...body,
      model: pickModel(config, purpose),
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  if (!response.ok) {
    // Never echo the request (it holds the key): status and provider message only.
    const detail = data?.error?.message ?? data?.base_resp?.status_msg ?? '';
    throw new Error(`MiniMax HTTP ${response.status}${detail ? `: ${detail}` : ''}`);
  }
  const apiError = data?.base_resp;
  if (apiError && apiError.status_code !== 0 && apiError.status_code !== undefined) {
    throw new Error(`MiniMax error ${apiError.status_code}: ${apiError.status_msg ?? ''}`);
  }
  const message = data?.choices?.[0]?.message;
  if (!message) {
    throw new Error('MiniMax returned an empty or malformed completion.');
  }
  return {
    ...data,
    choices: [
      { ...data.choices[0], message: { ...message, content: stripThinking(message.content) } },
    ],
  };
}

/** Cheap call used by the "Test the connection" action. */
export async function testConnection(config, fetchImpl = fetch) {
  const completion = await chatCompletion(
    config,
    {
      messages: [{ role: 'user', content: 'Reply with the single word: ok' }],
      max_tokens: 64,
      purpose: AI_CHAT_PURPOSES.INTENT_CLASSIFICATION,
    },
    fetchImpl,
  );
  return completion.choices[0].message.content ?? '';
}
