// Input handling for keyboard and mouse

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;
export const ACTION_ITEM = 8;

export function createInput(canvas) {
  const keys = {
    up: false,
    down: false,
    left: false,
    right: false,
    drift: false,
    item: false,
    pause: false,
    restart: false
  };

  let mouseAccelerating = false;
  let clickedAction = 0;

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (['ArrowUp', 'KeyW'].includes(e.code)) keys.up = true;
    if (['ArrowDown', 'KeyS'].includes(e.code)) keys.down = true;
    if (['ArrowLeft', 'KeyA'].includes(e.code)) keys.left = true;
    if (['ArrowRight', 'KeyD'].includes(e.code)) keys.right = true;
    if (['ShiftLeft', 'ShiftRight'].includes(e.code)) keys.drift = true;
    if (e.code === 'Space') {
      keys.item = true;
      e.preventDefault();
    }
    if (e.code === 'KeyP') keys.pause = true;
    if (e.code === 'KeyR') keys.restart = true;
  });

  window.addEventListener('keyup', (e) => {
    if (['ArrowUp', 'KeyW'].includes(e.code)) keys.up = false;
    if (['ArrowDown', 'KeyS'].includes(e.code)) keys.down = false;
    if (['ArrowLeft', 'KeyA'].includes(e.code)) keys.left = false;
    if (['ArrowRight', 'KeyD'].includes(e.code)) keys.right = false;
    if (['ShiftLeft', 'ShiftRight'].includes(e.code)) keys.drift = false;
    if (e.code === 'Space') keys.item = false;
    if (e.code === 'KeyP') keys.pause = false;
    if (e.code === 'KeyR') keys.restart = false;
  });

  canvas.addEventListener('mousedown', (e) => {
    mouseAccelerating = true;
  });

  window.addEventListener('mouseup', () => {
    mouseAccelerating = false;
  });

  canvas.addEventListener('touchstart', (e) => {
    mouseAccelerating = true;
  }, { passive: true });

  window.addEventListener('touchend', () => {
    mouseAccelerating = false;
  });

  return {
    isAccelerating() {
      return keys.up || mouseAccelerating;
    },
    isReversing() {
      return keys.down;
    },
    steering() {
      let steer = 0;
      if (keys.left) steer -= 1;
      if (keys.right) steer += 1;
      return steer;
    },
    isDrifting() {
      return keys.drift;
    },
    takeActions() {
      let actions = 0;
      if (keys.item) {
        actions |= ACTION_ITEM;
        keys.item = false; // consume press
      }
      if (keys.pause) {
        actions |= ACTION_PAUSE;
        keys.pause = false;
      }
      if (keys.restart) {
        actions |= ACTION_RESTART;
        keys.restart = false;
      }
      if (mouseAccelerating || keys.up || keys.down || keys.left || keys.right) {
        actions |= ACTION_CONFIRM;
      }
      return actions;
    },
    mouseAccelerating() {
      return mouseAccelerating;
    }
  };
}
