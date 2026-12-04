// -----------------------------------------------------------------------------
// Tracker: reads the Whistle cloud, publishes the states of the dogs, fires the
// scene triggers and keeps the last snapshot for the widget and scene actions.
//
// One cloud request serves every dog, so a poll of any device refreshes them
// all, at most once per `poll_frequency` seconds.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES, createLogger } from '@gladysassistant/integration-sdk';
import { createWhistleClient } from './whistle.js';
import { buildStates, deviceExternalId } from './devices/dog.js';

const logger = createLogger({ name: 'pets' });

// Scene trigger keys, as declared in the manifest. Keys are forever.
export const TRIGGERS = {
  LEFT_HOME: 'dog_left_home',
  ARRIVED_HOME: 'dog_arrived_home',
  BATTERY_LOW: 'battery_low',
};
export const SCENE_TRIGGER_KEYS = Object.values(TRIGGERS);

// A poll due within the next half-minute runs now (Gladys' ticks drift).
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

export function createTracker({ client = createWhistleClient() } = {}) {
  let pets = [];
  let lastRefresh = null;
  // Previous observation per dog: transitions fire events, never a first read
  // (restarting the integration must not announce "left home").
  const previous = new Map();

  async function fireEvents(gladys, config, pet) {
    const before = previous.get(pet.id);
    const device = deviceExternalId(gladys, pet.id);
    if (before) {
      if (before.atHome === true && pet.atHome === false) {
        await gladys.publishSceneEvent(TRIGGERS.LEFT_HOME, { device, dog_name: pet.name });
      } else if (before.atHome === false && pet.atHome === true) {
        await gladys.publishSceneEvent(TRIGGERS.ARRIVED_HOME, { device, dog_name: pet.name });
      }
      // The edge only: a battery staying low is not a new alert.
      if (
        pet.battery !== null &&
        before.battery !== null &&
        before.battery > config.battery_alert &&
        pet.battery <= config.battery_alert
      ) {
        await gladys.publishSceneEvent(TRIGGERS.BATTERY_LOW, {
          device,
          dog_name: pet.name,
          battery: pet.battery,
        });
      }
    }
    previous.set(pet.id, { atHome: pet.atHome, battery: pet.battery });
  }

  return {
    /** Last snapshot of the dogs (empty before the first read). */
    get pets() {
      return pets;
    },

    /** Forget the cloud session (credentials changed). */
    resetSession() {
      client.reset();
    },

    /** Read the dogs without publishing anything (discovery). */
    async fetchPets(config) {
      return client.fetchPets(config);
    },

    /** Read the cloud, publish the states, fire the triggers. */
    async refresh(gladys, config) {
      pets = await client.fetchPets(config);
      lastRefresh = Date.now();
      const states = pets.flatMap((pet) => buildStates(gladys, pet));
      if (states.length > 0) {
        // Dogs the user has not added yet have no device to receive states:
        // that must not fail the read nor hide the fresh snapshot.
        await gladys.publishStates(states).catch((err) => {
          logger.warn(`Publishing the states failed: ${err.message}`);
        });
      }
      for (const pet of pets) {
        try {
          await fireEvents(gladys, config, pet);
        } catch (err) {
          logger.error(`Scene event failed for ${pet.name}`, err);
        }
      }
      logger.info(`Refreshed ${pets.length} dog(s)`);
      return pets;
    },

    /** `refresh`, unless the last read is younger than `poll_frequency`. */
    async refreshIfDue(gladys, config) {
      if (
        lastRefresh !== null &&
        Date.now() - lastRefresh < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
      ) {
        return false;
      }
      await this.refresh(gladys, config);
      return true;
    },
  };
}
