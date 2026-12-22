// Items management (Item boxes, Comet Boost, Slick Syrup, Bubble Shield)

import { ITEM_TYPES } from './config.js';
import { ITEM_BOX_POSITIONS, getTrackPoint } from './track.js';

export function createItemManager() {
  const itemBoxes = ITEM_BOX_POSITIONS.map((pos, idx) => {
    const pt = getTrackPoint(pos.progress);
    return {
      id: idx,
      progress: pos.progress,
      x: pt.x,
      y: pt.y,
      active: true,
      respawnTimer: 0
    };
  });

  const puddles = []; // { x, y, radius, ownerId }

  return {
    itemBoxes,
    puddles,
    reset() {
      itemBoxes.forEach(box => {
        box.active = true;
        box.respawnTimer = 0;
      });
      puddles.length = 0;
    },
    update(dt) {
      itemBoxes.forEach(box => {
        if (!box.active) {
          box.respawnTimer -= dt;
          if (box.respawnTimer <= 0) {
            box.active = true;
          }
        }
      });
    },
    getRandomItem(rng) {
      const roll = rng.next();
      if (roll < 0.4) return ITEM_TYPES.BOOST;
      if (roll < 0.75) return ITEM_TYPES.SHIELD;
      return ITEM_TYPES.SYRUP;
    },
    addPuddle(x, y, ownerId) {
      puddles.push({ x, y, radius: 25, ownerId });
    }
  };
}
