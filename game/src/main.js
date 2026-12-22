// Main entry point and game loop for Sundae Speedway GP

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART } from './input.js';
import { createRenderer, SCREEN_TITLE, SCREEN_COUNTDOWN, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_OVER } from './render.js';
import { createItemManager } from './items.js';
import { createKarts } from './karts.js';
import { stageShot } from './shots.js';
import { playSound } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const rng = createRandom(seed);
const itemManager = createItemManager();
const karts = createKarts(itemManager, rng);
const renderer = createRenderer(canvas);

const state = {
  karts: karts.karts,
  itemManager,
  raceTime: 0,
  countdownTimer: 3.0
};

function runShot(name) {
  const scene = stageShot(name, state, karts, itemManager);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();
  const MAX_FRAME = 0.25;

  function startGame() {
    karts.reset();
    itemManager.reset();
    state.raceTime = 0;
    state.countdownTimer = 3.0;
    screen = SCREEN_COUNTDOWN;
    playSound('countdown');
  }

  function handleActions() {
    const actions = input.takeActions();
    if ((actions & ACTION_CONFIRM) && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      startGame();
    } else if ((actions & ACTION_PAUSE) && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
    } else if ((actions & (ACTION_PAUSE | ACTION_CONFIRM)) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
    } else if ((actions & ACTION_RESTART) && (screen === SCREEN_PLAY || screen === SCREEN_PAUSED || screen === SCREEN_OVER)) {
      startGame();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    handleActions();

    if (screen === SCREEN_COUNTDOWN) {
      state.countdownTimer -= Math.min((now - last) / 1000, MAX_FRAME) * 1.5; // countdown speed
      if (state.countdownTimer <= 0) {
        screen = SCREEN_PLAY;
        playSound('win');
      }
    } else if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        state.raceTime += STEP;
        itemManager.update(STEP);
        karts.update(STEP, input, state.raceTime);

        // Check if player finished or all finished
        const player = karts.karts.find(k => k.isPlayer);
        if (player && player.finished) {
          screen = SCREEN_OVER;
          playSound('win');
        }

        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }

    renderer.draw(state, screen);
  }

  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
