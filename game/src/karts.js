// Kart physics, AI navigation, drifting, items interaction, lap & position tracking

import { KARTS_CONFIG, TOTAL_LAPS, ITEM_TYPES } from './config.js';
import { WAYPOINTS, TOTAL_TRACK_LENGTH, getTrackProgress, isOnRoad, BOOST_PAD_POSITIONS, getTrackPoint } from './track.js';
import { playSound } from './audio.js';

export function createKarts(itemManager, rng) {
  const karts = KARTS_CONFIG.map((conf, index) => {
    // Starting grid formation: 2 karts per row, spaced back from start line (progress 0)
    const row = Math.floor(index / 2);
    const col = index % 2;
    const startProgress = 0.01 - row * 0.008;
    const pt = getTrackPoint(startProgress);
    // Offset sideways based on column
    const angle = Math.atan2(WAYPOINTS[1].y - WAYPOINTS[0].y, WAYPOINTS[1].x - WAYPOINTS[0].x);
    const perpAngle = angle + Math.PI / 2;
    const sideOffset = (col === 0 ? -25 : 25);

    return {
      id: conf.id,
      name: conf.name,
      color: conf.color,
      secondary: conf.secondary,
      skill: conf.skill,
      isPlayer: conf.isPlayer,
      x: pt.x + Math.cos(perpAngle) * sideOffset,
      y: pt.y + Math.sin(perpAngle) * sideOffset,
      angle: angle,
      speed: 0,
      maxSpeed: 6.5,
      acceleration: 0.12,
      steer: 0,
      driftActive: false,
      driftTime: 0,
      driftDirection: 0,
      boostTimer: 0,
      shield: false,
      spinTimer: 0,
      item: ITEM_TYPES.NONE,
      lap: 1,
      progress: startProgress,
      distance: startProgress * TOTAL_TRACK_LENGTH,
      checkpointIndex: 0,
      finished: false,
      finishTime: 0,
      position: index + 1,
      sparksLevel: 0
    };
  });

  return {
    karts,
    reset() {
      karts.forEach((kart, index) => {
        const row = Math.floor(index / 2);
        const col = index % 2;
        const startProgress = 0.01 - row * 0.008;
        const pt = getTrackPoint(startProgress);
        const angle = Math.atan2(WAYPOINTS[1].y - WAYPOINTS[0].y, WAYPOINTS[1].x - WAYPOINTS[0].x);
        const perpAngle = angle + Math.PI / 2;
        const sideOffset = (col === 0 ? -25 : 25);

        kart.x = pt.x + Math.cos(perpAngle) * sideOffset;
        kart.y = pt.y + Math.sin(perpAngle) * sideOffset;
        kart.angle = angle;
        kart.speed = 0;
        kart.driftActive = false;
        kart.driftTime = 0;
        kart.boostTimer = 0;
        kart.shield = false;
        kart.spinTimer = 0;
        kart.item = ITEM_TYPES.NONE;
        kart.lap = 1;
        kart.progress = startProgress;
        kart.distance = startProgress * TOTAL_TRACK_LENGTH;
        kart.checkpointIndex = 0;
        kart.finished = false;
        kart.finishTime = 0;
        kart.sparksLevel = 0;
      });
    },

    update(dt, input, raceTime) {
      karts.forEach(kart => {
        if (kart.finished) return;

        // Spinout state
        if (kart.spinTimer > 0) {
          kart.spinTimer -= dt;
          kart.angle += 0.3;
          kart.speed *= 0.9;
          kart.x += Math.cos(kart.angle) * kart.speed;
          kart.y += Math.sin(kart.angle) * kart.speed;
          return;
        }

        let accelerating = false;
        let steering = 0;
        let drifting = false;
        let useItemTrigger = false;

        if (kart.isPlayer) {
          accelerating = input.isAccelerating();
          steering = input.steering();
          drifting = input.isDrifting();
          useItemTrigger = (input.takeActions() & 8) !== 0; // ACTION_ITEM
        } else {
          // AI Logic with rubber-banding and skill
          const targetWaypointIdx = (kart.checkpointIndex + 5) % WAYPOINTS.length;
          const targetWp = WAYPOINTS[targetWaypointIdx];
          const dx = targetWp.x - kart.x;
          const dy = targetWp.y - kart.y;
          const targetAngle = Math.atan2(dy, dx);
          
          let angleDiff = targetAngle - kart.angle;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

          steering = Math.sign(angleDiff) * Math.min(1, Math.abs(angleDiff) * 3);
          accelerating = true;

          // AI item usage
          if (kart.item !== ITEM_TYPES.NONE && rng.next() < 0.02) {
            useItemTrigger = true;
          }
        }

        // Boost multiplier
        let maxSpd = kart.maxSpeed;
        if (kart.boostTimer > 0) {
          kart.boostTimer -= dt;
          maxSpd *= 1.6;
        }

        // Off-road slowdown
        const onRoad = isOnRoad(kart.x, kart.y);
        if (!onRoad) {
          maxSpd *= 0.55;
        }

        // Acceleration & Braking
        if (accelerating) {
          kart.speed += kart.acceleration;
          if (kart.speed > maxSpd) kart.speed = maxSpd;
        } else {
          kart.speed *= 0.96; // friction
        }

        // Steering & Drifting
        if (steering !== 0 && Math.abs(kart.speed) > 1.5) {
          let turnRate = 0.045 * steering;
          if (drifting && kart.isPlayer) {
            turnRate *= 1.4;
            kart.driftTime += dt;
            if (kart.driftTime > 1.2) kart.sparksLevel = 2;
            else if (kart.driftTime > 0.6) kart.sparksLevel = 1;
            else kart.sparksLevel = 0;
          } else {
            if (kart.driftActive && kart.isPlayer) {
              // Released drift with boost reward
              if (kart.driftTime > 0.6) {
                kart.boostTimer = kart.driftTime > 1.2 ? 1.5 : 0.8;
                playSound('boost');
              }
            }
            kart.driftActive = false;
            kart.driftTime = 0;
            kart.sparksLevel = 0;
          }
          kart.angle += turnRate * (kart.speed / kart.maxSpeed);
        } else {
          if (kart.driftActive && kart.isPlayer && kart.driftTime > 0.6) {
            kart.boostTimer = kart.driftTime > 1.2 ? 1.5 : 0.8;
            playSound('boost');
          }
          kart.driftActive = false;
          kart.driftTime = 0;
          kart.sparksLevel = 0;
        }

        if (drifting && !kart.driftActive && kart.isPlayer && Math.abs(kart.speed) > 2) {
          kart.driftActive = true;
          kart.driftTime = 0;
        }

        // Move kart
        kart.x += Math.cos(kart.angle) * kart.speed;
        kart.y += Math.sin(kart.angle) * kart.speed;

        // Update progress and lap tracking
        const trackInfo = getTrackProgress(kart.x, kart.y);
        kart.checkpointIndex = trackInfo.index;
        
        // Detect lap crossing (progress wrapping from ~1.0 to ~0.0)
        const oldProgress = kart.progress;
        kart.progress = trackInfo.progress;
        
        if (oldProgress > 0.8 && kart.progress < 0.2) {
          if (kart.lap < TOTAL_LAPS) {
            kart.lap++;
            if (kart.isPlayer) playSound('lap');
            if (kart.lap > TOTAL_LAPS) {
              kart.finished = true;
              kart.finishTime = raceTime;
            }
          }
        }
        kart.distance = (kart.lap - 1) * TOTAL_TRACK_LENGTH + kart.progress * TOTAL_TRACK_LENGTH;

        // Item box collision
        itemManager.itemBoxes.forEach(box => {
          if (box.active && Math.hypot(box.x - kart.x, box.y - kart.y) < 35) {
            box.active = false;
            box.respawnTimer = 5.0; // respawn in 5 seconds
            if (kart.item === ITEM_TYPES.NONE) {
              kart.item = itemManager.getRandomItem(rng);
              if (kart.isPlayer) playSound('item');
            }
          }
        });

        // Boost pad collision
        BOOST_PAD_POSITIONS.forEach(bp => {
          const bpPt = getTrackPoint(bp.progress);
          if (Math.hypot(bpPt.x - kart.x, bpPt.y - kart.y) < 40) {
            kart.boostTimer = 1.2;
            if (kart.isPlayer) playSound('boost');
          }
        });

        // Puddle collision (Slick Syrup)
        for (let i = itemManager.puddles.length - 1; i >= 0; i--) {
          const puddle = itemManager.puddles[i];
          if (puddle.ownerId !== kart.id && Math.hypot(puddle.x - kart.x, puddle.y - kart.y) < puddle.radius + 15) {
            if (kart.shield) {
              kart.shield = false; // shield blocks puddle
              itemManager.puddles.splice(i, 1);
              if (kart.isPlayer) playSound('hit');
            } else {
              kart.spinTimer = 1.0;
              itemManager.puddles.splice(i, 1);
              if (kart.isPlayer) playSound('spin');
            }
          }
        }

        // Item usage trigger
        if (useItemTrigger && kart.item !== ITEM_TYPES.NONE) {
          if (kart.item === ITEM_TYPES.BOOST) {
            kart.boostTimer = 2.0;
            if (kart.isPlayer) playSound('boost');
          } else if (kart.item === ITEM_TYPES.SHIELD) {
            kart.shield = true;
            if (kart.isPlayer) playSound('item');
          } else if (kart.item === ITEM_TYPES.SYRUP) {
            const dropX = kart.x - Math.cos(kart.angle) * 30;
            const dropY = kart.y - Math.sin(kart.angle) * 30;
            itemManager.addPuddle(dropX, dropY, kart.id);
            if (kart.isPlayer) playSound('item');
          }
          kart.item = ITEM_TYPES.NONE;
        }
      });

      // Sort karts by distance to calculate race positions (1st to 8th)
      karts.sort((a, b) => b.distance - a.distance);
      karts.forEach((k, idx) => {
        k.position = idx + 1;
      });
    }
  };
}
