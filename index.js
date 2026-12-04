// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration "Fi / Whistle (colliers GPS)".
//
// SDK wiring only: the Whistle logic lives in src/. Handlers are registered
// BEFORE connect(). The SDK reads GLADYS_HOST_API_URL, GLADYS_INTEGRATION_TOKEN
// and GLADYS_INTEGRATION_SELECTOR from the environment by itself.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { hasCredentials, normalizeConfig } from './src/config.js';
import { buildDiscoveredDevices } from './src/devices/index.js';
import { createTracker } from './src/pets.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const tracker = createTracker();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

const NO_CREDENTIALS = {
  en: 'Enter your Whistle e-mail and password in the configuration.',
  fr: 'Saisissez votre e-mail et mot de passe Whistle dans la configuration.',
  de: 'Gib deine Whistle-E-Mail und dein Passwort in der Konfiguration ein.',
  es: 'Introduce tu correo y contraseña de Whistle en la configuración.',
};

// Publish the discovered dogs. Without credentials there is nothing to read.
async function publishDevices() {
  if (!hasCredentials(config)) {
    logger.warn('No Whistle credentials: no device to publish');
    return;
  }
  const pets = await tracker.fetchPets(config);
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, pets));
}

// Read the cloud and report the application-level status.
async function refreshAndReport() {
  if (!hasCredentials(config)) {
    await gladys.setConnectionStatus(false, NO_CREDENTIALS);
    return;
  }
  try {
    await tracker.refresh(gladys, config);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Whistle refresh failed', err.message);
    await gladys.setConnectionStatus(false, {
      en: 'Whistle is unreachable or refused the credentials.',
      fr: 'Whistle est injoignable ou a refusé les identifiants.',
      de: 'Whistle ist nicht erreichbar oder hat die Zugangsdaten abgelehnt.',
      es: 'Whistle no responde o ha rechazado las credenciales.',
    });
  }
  refreshWidgets(gladys);
}

// --- Discovery -----------------------------------------------------------------
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing the dogs of the account');
  await publishDevices();
});

// --- Polling: one cloud read serves every dog -------------------------------------
gladys.onPoll(async (device) => {
  if (!hasCredentials(config)) {
    return;
  }
  if (await tracker.refreshIfDue(gladys, config)) {
    refreshWidgets(gladys);
  } else {
    logger.debug(`onPoll skipped (not due) for ${device.external_id}`);
  }
});

// --- Manifest action: the "Test the connection" button ----------------------------
gladys.onAction('test_login', async () => {
  if (!hasCredentials(config)) {
    return NO_CREDENTIALS;
  }
  tracker.resetSession();
  const pets = await tracker.fetchPets(config);
  return {
    en: `Connected to Whistle: ${pets.length} dog(s) found.`,
    fr: `Connecté à Whistle : ${pets.length} chien(s) trouvé(s).`,
    de: `Mit Whistle verbunden: ${pets.length} Hund(e) gefunden.`,
    es: `Conectado a Whistle: ${pets.length} perro(s) encontrado(s).`,
  };
});

// --- Scene actions -------------------------------------------------------------------
for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => {
    if (!hasCredentials(config)) {
      throw new Error('No Whistle credentials configured');
    }
    return handler(gladys, { fields, tracker, config });
  });
}

// --- Dashboard widgets ---------------------------------------------------------------
for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, tracker, config }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, tracker, config }),
  );
}

// --- Configuration updated by the user ---------------------------------------------
gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  tracker.resetSession();
  try {
    await publishDevices();
  } catch (err) {
    logger.error('Publishing the devices failed', err.message);
  }
  await refreshAndReport();
});

// --- Connection lifecycle ----------------------------------------------------------
gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await refreshAndReport();
  } catch (err) {
    logger.error('Post-connection initialization failed', err.message);
    await gladys
      .setConnectionStatus(false, {
        en: 'Initialization failed, check the integration logs.',
        fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
        de: 'Initialisierung fehlgeschlagen, prüfe die Logs der Integration.',
        es: 'La inicialización ha fallado, consulta los logs de la integración.',
      })
      .catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Fi / Whistle integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
