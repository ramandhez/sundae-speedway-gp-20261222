// Deterministic screenshot scenes handler for URL query ?shot=start|play|end

import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './render.js';
import { STEP, ITEM_TYPES } from './config.js';
import { TOTAL_TRACK_LENGTH, getTrackPoint, WAYPOINTS } from './track.js';

export function stageShot(name, state, karts, itemManager) {
  // Reset world state
  karts.reset();
  itemManager.reset();

  if (name === 'start') {
    return { screen: SCREEN_TITLE };
  }

  if (name === 'play') {
    state.raceTime = 42.5;
    const progresses = [0.35, 0.28, 0.42, 0.20, 0.50, 0.12, 0.58, 0.05];
    karts.karts.forEach((k, idx) => {
      k.lap = idx === 0 ? 2 : (idx < 4 ? 2 : 1);
      k.progress = progresses[idx];
      k.distance = (k.lap - 1) * TOTAL_TRACK_LENGTH + k.progress * TOTAL_TRACK_LENGTH;
      const pt = getTrackPoint(k.progress);
      const angle = Math.atan2(WAYPOINTS[(idx + 1) % WAYPOINTS.length].y - WAYPOINTS[idx].y, WAYPOINTS[(idx + 1) % WAYPOINTS.length].x - WAYPOINTS[idx].x);
      const perpAngle = angle + Math.PI / 2;
      const sideOffset = (idx % 2 === 0 ? -25 : 25);
      k.x = pt.x + Math.cos(perpAngle) * sideOffset;
      k.y = pt.y + Math.sin(perpAngle) * sideOffset;
      k.angle = angle;
      if (k.isPlayer) {
        k.item = ITEM_TYPES.BOOST;
        k.position = 4;
      }
    });
    karts.karts.sort((a, b) => b.distance - a.distance);
    karts.karts.forEach((k, i) => k.position = i + 1);
    return { screen: SCREEN_PLAY };
  }

  if (name === 'end') {
    const dummyInput = {
      isAccelerating: () => true,
      isReversing: () => false,
      steering: () => 0,
      isDrifting: () => false,
      takeActions: () => 0
    };
    for (let i = 0; i < 600; i++) {
      state.raceTime += STEP;
      itemManager.update(STEP);
      karts.update(STEP, dummyInput, state.raceTime);
      karts.karts.forEach((k, idx) => {
        if (!k.finished) {
          k.finished = true;
          k.finishTime = 45.2 + idx * 1.5;
        }
      });
    }
    return { screen: SCREEN_OVER };
  }

  return { screen: SCREEN_TITLE };
}
