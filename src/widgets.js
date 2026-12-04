// -----------------------------------------------------------------------------
// Dashboard widget: the dogs at a glance, from the last snapshot of the tracker
// (no cloud request when the dashboard opens), with a refresh button.
// The content is declarative: the core renders it with its own theme.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'widgets' });

export const DOGS_WIDGET = 'dogs_status';
const ACTIONS = { REFRESH: 'refresh' };

const AT_HOME = { en: 'At home', fr: 'À la maison', de: 'Zuhause', es: 'En casa' };
const AWAY = { en: 'Away', fr: 'Dehors', de: 'Unterwegs', es: 'Fuera' };
const UNKNOWN = { en: 'Unknown', fr: 'Inconnu', de: 'Unbekannt', es: 'Desconocido' };

function dogItem(pet, config) {
  let value = UNKNOWN;
  let color = WIDGET_COLORS.NEUTRAL;
  if (pet.atHome === true) {
    value = AT_HOME;
    color = WIDGET_COLORS.SUCCESS;
  } else if (pet.atHome === false) {
    value = AWAY;
    color = WIDGET_COLORS.WARNING;
  }
  const battery = pet.battery === null ? '' : ` · ${pet.battery}%`;
  const lowBattery = pet.battery !== null && pet.battery <= config.battery_alert;
  return {
    label: pet.name,
    icon: lowBattery ? 'battery' : 'map-pin',
    value: suffixAll(value, battery),
    color: lowBattery ? WIDGET_COLORS.DANGER : color,
  };
}

function suffixAll(value, suffix) {
  return Object.fromEntries(Object.entries(value).map(([lang, text]) => [lang, text + suffix]));
}

export const WIDGETS = {
  [DOGS_WIDGET]: {
    async get(gladys, { tracker, config }) {
      logger.debug(`onWidgetGet <- ${DOGS_WIDGET}`);
      const pets = tracker.pets;
      const components =
        pets.length === 0
          ? [
              {
                type: 'text',
                text: {
                  en: 'No dog yet: check the account in the configuration.',
                  fr: 'Aucun chien pour le moment : vérifiez le compte dans la configuration.',
                  de: 'Noch kein Hund: Konto in der Konfiguration prüfen.',
                  es: 'Aún no hay perros: revisa la cuenta en la configuración.',
                },
              },
            ]
          : [{ type: 'status', items: pets.map((pet) => dogItem(pet, config)) }];
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH },
      });
      // Changes follow the polls: nudged by refreshWidgets, TTL as a net.
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, tracker, config }) {
      logger.info(`onWidgetAction <- ${DOGS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const pets = await tracker.refresh(gladys, config);
        return {
          en: `${pets.length} dog(s) updated.`,
          fr: `${pets.length} chien(s) mis à jour.`,
          de: `${pets.length} Hund(e) aktualisiert.`,
          es: `${pets.length} perro(s) actualizado(s).`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
