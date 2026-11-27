// Gobble Dash — the simulation: one turkey, one farmer, and everything
// between them. Fixed 1/60 s steps; the turkey runs in place at a fixed x
// while the world scrolls left. Distance is in metres, speed in px/s.

import {
  FIELD, STEP, PX_PER_M, WIN_DISTANCE, STAGES, TURKEY, RUN, HEARTS,
  INVULN_TIME, FEATHER_TIME, FARMER, SPAWN, KNIFE_FALL, SCORE,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_FEATHER = 4;
export const EVENT_OVER = 8;
export const EVENT_WIN = 16;
export const EVENT_STAGE = 32;
export const EVENT_THROW = 64;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_MUD = 'mud';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_CORN = 'corn';
export const KIND_FEATHER = 'feather';

const GROUND = FIELD.groundY;

function obstacleSpec(kind, random) {
  switch (kind) {
    case KIND_FENCE: return { w: 46, h: 78 };
    case KIND_HAY: return { w: 92, h: 64 };
    case KIND_MUD: return { w: 150, h: 18 };
    case KIND_OVEN: return { w: 104, h: 118 };
    case KIND_KNIFE: return { w: 30, h: 62 };
    default: return { w: 40, h: 40 };
  }
}

function pickObstacleKind(random, stageIndex) {
  const r = random.next();
  if (stageIndex === 0) {
    if (r < 0.34) return KIND_FENCE;
    if (r < 0.58) return KIND_HAY;
    return KIND_MUD;
  }
  if (stageIndex === 1) {
    if (r < 0.3) return KIND_FENCE;
    if (r < 0.52) return KIND_HAY;
    if (r < 0.74) return KIND_MUD;
    return KIND_KNIFE;
  }
  if (r < 0.26) return KIND_FENCE;
  if (r < 0.44) return KIND_HAY;
  if (r < 0.62) return KIND_OVEN;
  if (r < 0.8) return KIND_MUD;
  return KIND_KNIFE;
}

export function createWorld(random) {
  const state = {};
  let spawnTimer = 1.0;
  let pickupTimer = 1.4;
  let throwTimer = FARMER.throwEvery;
  let featherCooldown = 8;
  let lastObstacleX = FIELD.width + 400;

  function reset() {
    state.time = 0;
    state.distance = 0;
    state.bgDistance = 0;
    state.score = 0;
    state.bonus = 0;
    state.hearts = HEARTS;
    state.stageIndex = 0;
    state.speed = RUN.baseSpeed;
    state.turkey = {
      x: TURKEY.x, y: GROUND, vy: 0, grounded: true, sliding: false,
      jumpsUsed: 0, coyote: 0, invuln: 0, feather: 0, mud: 0, hitSlow: 0,
      runPhase: 0, slideTimer: 0,
    };
    state.farmer = { gap: FARMER.startGap, throwing: 0, throwAnim: 0 };
    state.obstacles = [];
    state.pickups = [];
    state.falling = [];
    state.particles = [];
    state.banner = { text: 'FARMYARD', t: 2.2 };
    state.over = false;
    state.won = false;
    state.caught = false;
    state.cornGot = 0;
    state.hits = 0;
    spawnTimer = 1.0;
    pickupTimer = 1.4;
    throwTimer = FARMER.throwEvery;
    featherCooldown = 8;
    lastObstacleX = FIELD.width + 400;
  }

  function addParticle(x, y, vx, vy, life, color, size) {
    if (state.particles.length > 220) return;
    state.particles.push({ x, y, vx, vy, life, maxLife: life, color, size });
  }

  function burst(x, y, color, n, speed) {
    for (let i = 0; i < n; i += 1) {
      const a = random.range(0, Math.PI * 2);
      const s = random.range(speed * 0.4, speed);
      addParticle(x, y, Math.cos(a) * s, Math.sin(a) * s - 60, random.range(0.3, 0.7), color, random.range(3, 7));
    }
  }

  function turkeyBox() {
    const t = state.turkey;
    const h = t.sliding ? TURKEY.slideHeight : TURKEY.height;
    return { x: t.x, y: t.y - h, w: TURKEY.width, h };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function hitTurkey() {
    const t = state.turkey;
    if (t.invuln > 0 || t.feather > 0 || state.over) return false;
    state.hearts -= 1;
    state.hits += 1;
    t.invuln = INVULN_TIME;
    t.hitSlow = RUN.hitSlowTime;
    state.farmer.gap = Math.max(0, state.farmer.gap - FARMER.hitPenalty);
    burst(t.x + 30, t.y - 40, '#ffd94a', 14, 260);
    burst(t.x + 30, t.y - 40, '#e5534b', 10, 200);
    if (state.hearts <= 0) {
      state.over = true;
      state.caught = true;
    }
    return true;
  }

  function spawnObstacle() {
    const kind = pickObstacleKind(random, state.stageIndex);
    const spec = obstacleSpec(kind, random);
    const x = FIELD.width + random.range(20, 120);
    const obstacle = { kind, x, y: GROUND - spec.h, w: spec.w, h: spec.h };
    if (kind === KIND_KNIFE) {
      // A knife already stuck in the ground ahead, telegraphed by the farmer's throw.
      obstacle.y = GROUND - spec.h;
    }
    state.obstacles.push(obstacle);
    lastObstacleX = x;
  }

  function spawnPickup() {
    const r = random.next();
    const x = FIELD.width + random.range(20, 160);
    if (r < 0.14 && featherCooldown <= 0) {
      state.pickups.push({ kind: KIND_FEATHER, x, y: GROUND - 150, bob: 0 });
      featherCooldown = 12;
      return;
    }
    // Corn, sometimes in a little arc of three.
    const n = r < 0.35 ? 3 : 1;
    for (let i = 0; i < n; i += 1) {
      const high = random.next() < 0.4;
      state.pickups.push({
        kind: KIND_CORN,
        x: x + i * 52,
        y: high ? GROUND - 150 : GROUND - 46,
        bob: random.range(0, Math.PI * 2),
      });
    }
  }

  function throwKnife() {
    const t = state.turkey;
    // Lands ahead of the turkey, telegraphed: the player jumps it like any obstacle.
    // It never lands on top of another hazard — the pair would be unjumpable.
    let targetX = t.x + random.range(200, 460);
    for (let tries = 0; tries < 4; tries += 1) {
      const crowded = state.obstacles.some((o) => Math.abs(o.x - targetX) < 280);
      if (!crowded) break;
      targetX += 280;
    }
    state.falling.push({
      x: targetX, y: -40, vy: 0, targetX,
      telegraph: KNIFE_FALL.telegraph,
    });
    state.farmer.throwing = FARMER.throwWindup;
  }

  function step(dt, input, attract) {
    if (state.over || state.won) return 0;
    let events = 0;
    const t = state.turkey;
    state.time += dt;

    // --- speed and distance ---
    // The title screen idles: the farm scrolls by slowly and nothing else
    // advances — no distance, no score, no hazards.
    if (attract) {
      state.speed = 140;
      state.bgDistance += state.speed * dt;
      t.runPhase += (state.speed / 60) * dt;
      return 0;
    }
    const baseSpeed = Math.min(RUN.maxSpeed, RUN.baseSpeed + state.distance * RUN.speedPerMetre);
    let slow = 1;
    if (t.mud > 0) slow = Math.min(slow, RUN.mudSlow);
    if (t.hitSlow > 0) slow = Math.min(slow, RUN.hitSlow);
    state.speed = baseSpeed * slow;
    state.bgDistance += state.speed * dt;
    state.distance += (state.speed * dt) / PX_PER_M;
    state.score = Math.floor(state.distance) * SCORE.perMetre + state.cornGot * SCORE.corn + state.bonus;

    // --- stage ---
    const nextStage = state.distance < STAGES[0].until ? 0
      : state.distance < STAGES[1].until ? 1 : 2;
    if (nextStage !== state.stageIndex) {
      state.stageIndex = nextStage;
      state.banner = { text: STAGES[nextStage].name, t: 2.2 };
      state.bonus += SCORE.stageBonus;
      events |= EVENT_STAGE;
    }
    if (state.banner.t > 0) state.banner.t -= dt;

    // --- turkey physics ---
    if (!attract) {
      if (input.jumpPressed) {
        if (t.grounded || t.coyote > 0) {
          t.vy = TURKEY.jumpVel;
          t.grounded = false;
          t.jumpsUsed = 1;
          t.coyote = 0;
        } else if (t.jumpsUsed === 1) {
          t.vy = TURKEY.doubleJumpVel;
          t.jumpsUsed = 2;
          burst(t.x + 30, t.y, '#ffffff', 6, 120);
        }
      }
      if (input.slideHeld && t.grounded) {
        if (!t.sliding) t.slideTimer = TURKEY.slideTime;
        t.sliding = true;
      } else if (!input.slideHeld) {
        t.sliding = false;
      }
      if (t.sliding) {
        t.slideTimer -= dt;
        if (t.slideTimer <= 0) t.sliding = false;
      }
      if (!input.jumpHeld && t.vy < -300) t.vy = -300; // short hop on early release
      if (input.slideHeld && !t.grounded) t.vy = Math.max(t.vy, 950); // slam down
    }
    t.vy += TURKEY.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND) {
      if (!t.grounded && t.vy > 300) burst(t.x + 30, GROUND, '#c98d4b', 8, 140);
      t.y = GROUND;
      t.vy = 0;
      t.grounded = true;
      t.jumpsUsed = 0;
      t.coyote = TURKEY.coyote;
    } else if (t.grounded) {
      t.coyote -= dt;
      t.grounded = false;
    }
    t.runPhase += (state.speed / 60) * dt;
    if (t.invuln > 0) t.invuln -= dt;
    if (t.feather > 0) t.feather -= dt;
    if (t.mud > 0) t.mud -= dt;
    if (t.hitSlow > 0) t.hitSlow -= dt;
    if (featherCooldown > 0) featherCooldown -= dt;

    // --- farmer gap: clean running opens it, trouble closes it ---
    const farmer = state.farmer;
    if (!attract) {
      farmer.gap += FARMER.gainPerSecond * dt;
      if (t.mud > 0) farmer.gap -= 34 * dt;
      if (t.hitSlow > 0) farmer.gap -= 30 * dt;
      farmer.gap = Math.max(0, Math.min(FARMER.maxGap, farmer.gap));
      if (farmer.gap <= FARMER.catchGap) {
        state.over = true;
        state.caught = true;
        events |= EVENT_OVER;
        return events;
      }
    }
    if (farmer.throwing > 0) farmer.throwing -= dt;
    farmer.throwAnim = Math.max(0, farmer.throwAnim - dt);

    // --- spawns ---
    if (!attract) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnObstacle();
        const interval = Math.max(
          SPAWN.minInterval,
          SPAWN.baseInterval * Math.pow(SPAWN.intervalPerStage, state.stageIndex) * random.range(0.9, 1.15),
        );
        spawnTimer = interval;
      }
      pickupTimer -= dt;
      if (pickupTimer <= 0) {
        spawnPickup();
        pickupTimer = random.range(1.2, 2.0);
      }
      throwTimer -= dt;
      if (throwTimer <= 0) {
        throwKnife();
        events |= EVENT_THROW;
        throwTimer = Math.max(2.6, FARMER.throwEvery - state.stageIndex * 0.7) * random.range(0.9, 1.2);
      }
    }

    // --- scroll everything left ---
    const dx = state.speed * dt;
    for (const o of state.obstacles) o.x -= dx;
    for (const p of state.pickups) { p.x -= dx; p.bob += dt * 4; }
    state.obstacles = state.obstacles.filter((o) => o.x + o.w > -80);
    state.pickups = state.pickups.filter((p) => p.x > -80);

    // --- falling knives ---
    for (const k of state.falling) {
      if (k.telegraph > 0) {
        k.telegraph -= dt;
        continue;
      }
      k.vy += 2400 * dt;
      k.y += k.vy * dt;
      if (k.y >= GROUND - 62) {
        k.y = GROUND - 62;
        state.obstacles.push({ kind: KIND_KNIFE, x: k.targetX, y: GROUND - 62, w: 30, h: 62 });
        k.landed = true;
        burst(k.targetX + 15, GROUND, '#d7dce3', 8, 160);
      }
    }
    state.falling = state.falling.filter((k) => !k.landed);

    // --- collisions ---
    if (!attract) {
      const box = turkeyBox();
      for (const o of state.obstacles) {
        if (!overlaps(box, o)) continue;
        if (o.kind === KIND_MUD) {
          if (t.mud <= 0) t.mud = RUN.mudTime;
          continue;
        }
        if (t.feather > 0) {
          // Golden feather: plough straight through.
          o.gone = true;
          state.bonus += 5;
          burst(o.x + o.w / 2, o.y + o.h / 2, '#ffd94a', 10, 220);
          continue;
        }
        if (hitTurkey()) events |= EVENT_HIT;
        if (state.over) {
          events |= EVENT_OVER;
          return events;
        }
        break;
      }
      state.obstacles = state.obstacles.filter((o) => !o.gone);
      for (const p of state.pickups) {
        const pb = { x: p.x - 16, y: p.y - 16 + Math.sin(p.bob) * 4, w: 32, h: 32 };
        if (overlaps(box, pb)) {
          p.taken = true;
          if (p.kind === KIND_CORN) {
            state.cornGot += 1;
            state.farmer.gap = Math.min(FARMER.maxGap, state.farmer.gap + FARMER.cornBonus);
            burst(p.x, p.y, '#f2c94c', 10, 180);
            events |= EVENT_PICKUP;
          } else {
            t.feather = FEATHER_TIME;
            state.farmer.gap = Math.min(FARMER.maxGap, state.farmer.gap + FARMER.featherBonus);
            burst(p.x, p.y, '#ffd94a', 16, 240);
            events |= EVENT_FEATHER;
          }
        }
      }
      state.pickups = state.pickups.filter((p) => !p.taken);
    }

    // --- particles ---
    for (const p of state.particles) {
      p.x += p.vx * dt - dx * 0.6;
      p.y += p.vy * dt;
      p.vy += 500 * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    // Running dust. (Seeded, so a fixed seed replays the same run.)
    if (t.grounded && !attract && random.next() < 0.35) {
      addParticle(t.x + 8, GROUND - 2, -random.range(20, 70), -random.range(10, 50), 0.4, '#c98d4b', 4);
    }

    // --- win ---
    if (state.distance >= WIN_DISTANCE) {
      state.won = true;
      events |= EVENT_WIN;
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
