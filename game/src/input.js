// Keyboard + mouse + touch, read as edge-triggered actions.
// Space / ArrowUp / W / click / tap = jump (and confirm on menus).
// ArrowDown / S = slide (held). P / Escape = pause. M = mute.

export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;
export const ACTION_CONFIRM = 16;

export function createInput(canvas) {
  let actions = 0;
  let slideHeld = false;
  const keys = new Set();

  function press(action) {
    actions |= action;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const code = event.code;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      press(ACTION_JUMP | ACTION_CONFIRM);
      event.preventDefault();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      slideHeld = true;
      press(ACTION_SLIDE);
      event.preventDefault();
    } else if (code === 'KeyP' || code === 'Escape') {
      press(ACTION_PAUSE);
    } else if (code === 'KeyM') {
      press(ACTION_MUTE);
    } else if (code === 'Enter') {
      press(ACTION_CONFIRM);
    }
    keys.add(code);
  }

  function onKeyUp(event) {
    const code = event.code;
    if (code === 'ArrowDown' || code === 'KeyS') slideHeld = false;
    keys.delete(code);
  }

  function onPointerDown(event) {
    // A tap anywhere jumps (and confirms on menus). Buttons handle themselves.
    press(ACTION_JUMP | ACTION_CONFIRM);
    event.preventDefault();
  }

  function onBlur() {
    slideHeld = false;
    keys.clear();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    /** Take this frame's edge actions (jump/pause/mute/confirm), then clear them. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Is slide held right now? */
    sliding() {
      return slideHeld;
    },
    /** Is jump held (for higher jumps)? */
    jumpHeld() {
      return keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW');
    },
  };
}
