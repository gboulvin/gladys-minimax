// Entry point: SDK wiring only. Handlers are registered before connect().
// MiniMax is an AI provider (manifest `type: "ai"`): Gladys relays every AI
// request of the instance to onAiChat once an administrator selects it.

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { chatCompletion, testConnection } from './src/minimax.js';

const gladys = new GladysIntegration();
let config = normalizeConfig();

gladys.onAiChat(async (request) => {
  logger.info(`onAiChat <- purpose=${request.purpose ?? 'chat'}`);
  return chatCompletion(config, request);
});

gladys.onAction('test_connection', async () => {
  try {
    await testConnection(config);
    await gladys.setConnectionStatus(true);
    return {
      en: 'Connection to MiniMax works.',
      fr: 'La connexion à MiniMax fonctionne.',
      de: 'Die Verbindung zu MiniMax funktioniert.',
      es: 'La conexión con MiniMax funciona.',
    };
  } catch (err) {
    await gladys.setConnectionStatus(false, { en: err.message }).catch(() => {});
    throw err;
  }
});

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  await reportStatus();
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await reportStatus();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

// No network call here: the badge only says whether the key is filled in.
async function reportStatus() {
  if (config.api_key) {
    await gladys.setConnectionStatus(true);
  } else {
    await gladys.setConnectionStatus(false, {
      en: 'API key missing.',
      fr: "Clé d'API manquante.",
      de: 'API-Schlüssel fehlt.',
      es: 'Falta la clave de API.',
    });
  }
}

gladys.handleShutdown((signal) => logger.info(`Received ${signal} -> graceful shutdown`));

logger.info('Starting the MiniMax integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
