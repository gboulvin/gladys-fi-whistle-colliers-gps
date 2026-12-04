// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`). `fields` arrive resolved; the
// handler returns the declared scalar `outputs`. Throwing fails this action
// only. Never fire a scene event as a consequence of an action: a scene bound
// to that event would loop through the integration.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { deviceExternalId } from './devices/dog.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the Whistle cloud now instead of waiting for the next poll.
  async refresh_locations(gladys, { tracker, config }) {
    logger.info('Scene action refresh_locations');
    const pets = await tracker.refresh(gladys, config);
    return { dogs: pets.length };
  },

  // Read the status of one dog, for the following actions of the scene.
  async check_dog(gladys, { fields, tracker, config }) {
    logger.info(`Scene action check_dog <- ${fields.device}`);
    const pets = await tracker.refresh(gladys, config);
    const pet = pets.find((candidate) => deviceExternalId(gladys, candidate.id) === fields.device);
    if (!pet) {
      throw new Error(`Unknown dog: ${fields.device}`);
    }
    return {
      at_home: pet.atHome === true,
      battery: pet.battery ?? 0,
      distance: pet.distance ?? 0,
    };
  },
};
