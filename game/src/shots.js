// The screenshot scenes behind ?shot=title|play|caught|escaped. Each one
// plays the real rules forward from a fresh world for a fixed number of
// steps, steered by a simple autopilot (jump when an obstacle is in range,
// double-jump when a second one follows), so the frame is what a real game
// looks like and the same seed always gives the same frame.

import { FIELD, STEP, TURKEY, WIN_DISTANCE } from './config.js';
import { EVENT_OVER, EVENT_WIN } from './world.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED } from './render.js';

const TITLE_SECONDS = 5;
const PLAY_SECONDS = 40;
const SIM_LIMIT_SECONDS = 400;

/** A jump from the ground keeps the turkey's feet above height h from t1 to
 * t2 seconds in, from the jump velocity and gravity in config. */
function jumpWindow(h) {
  const v0 = Math.abs(TURKEY.jumpVel);
  const g = TURKEY.gravity;
  const disc = v0 * v0 - 2 * g * h;
  if (disc <= 0) return null;
  const root = Math.sqrt(disc);
  return { t1: (v0 - root) / g, t2: (v0 + root) / g };
}

/** Whether one jump clears this obstacle at the current speed. */
function singleJumpClears(o, v) {
  const win = jumpWindow(o.h);
  if (!win) return false;
  return v * win.t2 - o.w >= 62 + v * win.t1;
}

/** The autopilot: jump when the nearest jumpable obstacle's pass window
 * opens. An obstacle of width w at speed v is under the turkey from
 * (d - 62)/v to (d + w)/v seconds, where d is its distance ahead; jump when
 * that pass fits inside the jump window. An obstacle too tall (or too wide
 * for the speed) for one jump is jumped early with a double-jump at the
 * apex. Mud is run through — it only slows — never jumped for its own sake. */
function autopilot(state) {
  const t = state.turkey;
  const v = state.speed;
  const ahead = state.obstacles
    .filter((o) => o.kind !== 'mud' && o.x + o.w > t.x - 10 && o.x < t.x + 420)
    .sort((a, b) => a.x - b.x);
  if (ahead.length === 0) return { jump: false, slide: false };
  const next = ahead[0];
  const d = next.x - t.x;
  const needsDouble = !singleJumpClears(next, v);
  if (!t.grounded) {
    // Airborne: predict the turkey's feet when this obstacle reaches it and
    // when it passes. If the feet would be below its top at either moment,
    // one jump will not clear it — double-jump, but only while the double
    // jump is still a boost (rising slower than -700 px/s, near the apex or
    // falling). An obstacle that arrives after the turkey lands is the
    // grounded branch's problem, not this jump's.
    if (t.jumpsUsed === 1 && t.vy > -700) {
      const top = FIELD.groundY - next.h;
      const tArrive = Math.max(0, (d - 62) / v);
      const tPass = Math.max(0, (d + next.w) / v);
      const disc = t.vy * t.vy + 5200 * (FIELD.groundY - t.y);
      const tLand = (-t.vy + Math.sqrt(Math.max(0, disc))) / 2600;
      const yAt = (dt) => t.y + t.vy * dt + 1300 * dt * dt;
      if (tArrive < tLand && (yAt(tArrive) > top || yAt(tPass) > top)) {
        return { jump: true, slide: false };
      }
    }
    return { jump: false, slide: false };
  }
  if (needsDouble) {
    // Too tall or too wide for one jump: jump early, double-jump at the apex.
    if (d <= v * 0.55) return { jump: true, slide: false };
    return { jump: false, slide: false };
  }
  const win = jumpWindow(next.h);
  const dMin = 62 + v * win.t1;
  const dMax = v * win.t2 - next.w;
  // Jump at the middle of the window, not its edge: the edge leaves no
  // margin for the first frame of gravity, and the turkey lands on the
  // obstacle's back corner.
  const dMid = (dMin + dMax) / 2;
  if (d <= dMid && d >= dMin - 10) return { jump: true, slide: false };
  // Too late for a clean single jump but the obstacle has not reached the
  // turkey yet: jump anyway — the double-jump at the apex may still clear it.
  if (d < dMin && d > 0) return { jump: true, slide: false };
  return { jump: false, slide: false };
}

/** Run the world forward with the given pilot until `stop` says so. A jump
 * is held until the turkey lands again, so the pilot gets full jump height
 * (releasing early cuts the jump to a hop). */
function simulate(world, seconds, pilot, stop) {
  const steps = Math.ceil(seconds / STEP);
  let holding = false;
  for (let i = 0; i < steps; i += 1) {
    const input = { jumpPressed: false, slideHeld: false, jumpHeld: false };
    if (pilot) {
      const a = pilot(world.state);
      if (a.jump) holding = true;
      input.jumpPressed = a.jump;
      input.slideHeld = a.slide;
      input.jumpHeld = holding;
    }
    const events = world.step(STEP, input, false);
    if (world.state.turkey.grounded) holding = false;
    if (stop && stop(world.state, events)) break;
    if (events & EVENT_OVER) break;
    if (events & EVENT_WIN) break;
  }
}

export { autopilot, jumpWindow, singleJumpClears };

export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    simulate(world, PLAY_SECONDS, autopilot, (s) => s.over || s.won);
    // Keep the farmer in frame for the shot: he is the chase.
    world.state.farmer.gap = 180;
    return { screen: world.state.over ? SCREEN_CAUGHT : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'caught') {
    // A hurried pilot: it jumps for a while, then stops — the farmer closes in.
    let elapsed = 0;
    simulate(world, SIM_LIMIT_SECONDS, (s) => {
      elapsed += STEP;
      return elapsed < 12 ? autopilot(s) : { jump: false, slide: false };
    }, (s) => s.over);
    return { screen: SCREEN_CAUGHT, best: world.state.score };
  }
  if (name === 'escaped') {
    simulate(world, SIM_LIMIT_SECONDS, autopilot, (s) => s.won || s.over);
    return { screen: world.state.won ? SCREEN_ESCAPED : SCREEN_CAUGHT, best: world.state.score };
  }
  // Title (and anything else): the farmyard idling.
  for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) {
    world.step(STEP, { jumpPressed: false, slideHeld: false, jumpHeld: false }, true);
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
