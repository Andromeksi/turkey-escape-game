// Gobble Dash — every pixel: the farm, the kitchen, the turkey, the farmer,
// the HUD and the screens. All art is drawn vectors (no image files), in a
// fixed 1280x720 logical field scaled to the window.

import { FIELD, PALETTE, FONT, STAGES, WIN_DISTANCE } from './config.js';
import { KIND_FENCE, KIND_HAY, KIND_MUD, KIND_OVEN, KIND_KNIFE, KIND_CORN, KIND_FEATHER } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

const GROUND = FIELD.groundY;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth || FIELD.width;
    const h = canvas.clientHeight || FIELD.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    ctx.setTransform(scale, 0, 0, scale,
      (canvas.width - FIELD.width * scale) / 2,
      (canvas.height - FIELD.height * scale) / 2);
  }

  function drawBackground(state, screen) {
    const pal = PALETTE.stages[state.stageIndex];
    const t = state.time;
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, pal.skyTop);
    sky.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, GROUND + 80);
    // Sun.
    ctx.fillStyle = pal.sun;
    ellipse(ctx, 1080, 110, 52, 52);
    ctx.fillStyle = 'rgba(255,243,196,0.35)';
    ellipse(ctx, 1080, 110, 74, 74);
    // Clouds (slow parallax).
    ctx.fillStyle = 'rgba(255,246,232,0.85)';
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 340 + 120 - t * 12) % 1400 + 1400) % 1400 - 60;
      ellipse(ctx, cx, 90 + i * 36, 66, 20);
      ellipse(ctx, cx + 44, 96 + i * 36, 48, 16);
    }
    if (state.stageIndex === 2) {
      drawKitchenFar(pal);
    } else {
      drawFarmFar(state, pal);
    }
    // Ground.
    ctx.fillStyle = pal.ground;
    ctx.fillRect(0, GROUND, FIELD.width, FIELD.height - GROUND);
    ctx.fillStyle = pal.groundTop;
    ctx.fillRect(0, GROUND, FIELD.width, 10);
    // Grass tufts scrolling by.
    ctx.strokeStyle = pal.groundTop;
    ctx.lineWidth = 3;
    for (let i = 0; i < 26; i += 1) {
      const gx = ((i * 97 - state.bgDistance) % 1400 + 1400) % 1400 - 60;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND + 26);
      ctx.lineTo(gx - 5, GROUND + 12);
      ctx.moveTo(gx + 6, GROUND + 26);
      ctx.lineTo(gx + 10, GROUND + 14);
      ctx.stroke();
    }
  }

  function drawFarmFar(state, pal) {
    // Rolling hill + barn + trees, slow parallax.
    ctx.fillStyle = pal.far;
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.quadraticCurveTo(320, 430, 640, 510);
    ctx.quadraticCurveTo(980, 580, 1280, 480);
    ctx.lineTo(1280, GROUND);
    ctx.lineTo(0, GROUND);
    ctx.closePath();
    ctx.fill();
    // Barn.
    const bx = 880 - ((state.bgDistance * 0.25) % 1600);
    ctx.fillStyle = pal.near;
    ctx.fillRect(bx, 470, 150, 130);
    ctx.beginPath();
    ctx.moveTo(bx - 12, 472);
    ctx.lineTo(bx + 75, 420);
    ctx.lineTo(bx + 162, 472);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = pal.skyBottom;
    ctx.fillRect(bx + 58, 540, 34, 60);
    // Trees.
    for (let i = 0; i < 5; i += 1) {
      const tx = ((i * 300 + 200 - state.bgDistance * 0.4) % 1500 + 1500) % 1500 - 100;
      ctx.fillStyle = pal.near;
      ctx.fillRect(tx - 5, 540, 10, 70);
      ctx.fillStyle = '#4a6b2f';
      ellipse(ctx, tx, 510, 46, 52);
    }
    // Fence posts scrolling past.
    ctx.fillStyle = pal.fence;
    for (let i = 0; i < 12; i += 1) {
      const fx = ((i * 130 - state.bgDistance) % 1400 + 1400) % 1400 - 60;
      ctx.fillRect(fx, 596, 8, 44);
    }
    ctx.fillRect(0, 606, FIELD.width, 5);
    ctx.fillRect(0, 624, FIELD.width, 5);
  }

  function drawKitchenFar(pal) {
    // Tiled kitchen wall, window, hanging pans, big oven silhouette.
    ctx.fillStyle = '#8a5a44';
    ctx.fillRect(0, 0, FIELD.width, GROUND);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    for (let y = 40; y < GROUND; y += 56) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
    }
    for (let x = 28; x < FIELD.width; x += 56) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND); ctx.stroke();
    }
    // Window with evening sky.
    ctx.fillStyle = '#ffd9a0';
    rr(ctx, 120, 90, 220, 180, 10); ctx.fill();
    ctx.fillStyle = '#ff9e4f';
    ctx.fillRect(132, 102, 196, 156);
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, 290, 140, 26, 26);
    ctx.fillStyle = '#8a5a44';
    ctx.fillRect(226, 102, 8, 156);
    ctx.fillRect(132, 176, 196, 8);
    // Hanging pans.
    for (let i = 0; i < 3; i += 1) {
      const px = 560 + i * 130;
      ctx.strokeStyle = '#3d3d46'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(px, 60); ctx.lineTo(px, 96); ctx.stroke();
      ctx.fillStyle = '#55555f';
      ellipse(ctx, px, 130, 34, 38);
      ctx.fillStyle = '#2e2e35';
      ellipse(ctx, px, 130, 24, 28);
    }
    // Big oven silhouette in the back.
    ctx.fillStyle = '#3d3d46';
    rr(ctx, 980, 380, 220, 260, 14); ctx.fill();
    ctx.fillStyle = '#1e1e24';
    rr(ctx, 1000, 430, 180, 130, 8); ctx.fill();
    ctx.fillStyle = '#ff7a2e';
    rr(ctx, 1012, 442, 156, 106, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,180,90,0.8)';
    ellipse(ctx, 1090, 520, 46, 26);
  }

  function drawTurkey(state, x, y, scale, opts = {}) {
    const t = state.turkey;
    const run = opts.runPhase ?? t.runPhase;
    const sliding = opts.sliding ?? t.sliding;
    const blink = t.invuln > 0 && Math.floor(state.time * 14) % 2 === 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (blink) ctx.globalAlpha = 0.35;
    if (t.feather > 0) {
      ctx.fillStyle = 'rgba(255,217,74,0.35)';
      ellipse(ctx, 0, -34, 52, 44);
    }
    // Tail fan.
    const tailColors = PALETTE.turkeyTail;
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(-26, -46);
      ctx.rotate(i * 0.42);
      ctx.fillStyle = tailColors[i + 2] || tailColors[0];
      ctx.beginPath();
      ctx.ellipse(0, -26, 13, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ellipse(ctx, 0, -32, 34, 30);
    ctx.fillStyle = PALETTE.turkeyDark;
    ellipse(ctx, -6, -22, 22, 16);
    // Wing.
    const wingFlap = Math.sin(run * 10) * 4;
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(-4, -34 + wingFlap, 20, 12, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.strokeStyle = '#f2b234';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    if (sliding) {
      ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-30, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -8); ctx.lineTo(26, 0); ctx.stroke();
    } else if (!t.grounded && !opts.grounded) {
      ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-20, 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(18, 8); ctx.stroke();
    } else {
      const step = Math.sin(run * 10) * 10;
      ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-12 + step, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(10 - step, 0); ctx.stroke();
    }
    // Head.
    ctx.fillStyle = PALETTE.turkeyHead;
    ellipse(ctx, 26, -62, 16, 15);
    // Beak.
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(38, -64); ctx.lineTo(56, -58); ctx.lineTo(38, -54);
    ctx.closePath(); ctx.fill();
    // Wattle.
    ctx.fillStyle = PALETTE.wattle;
    ellipse(ctx, 34, -48, 6, 10);
    // Eye.
    ctx.fillStyle = '#1e1e24';
    ellipse(ctx, 30, -66, 3.4, 3.4);
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, 31, -67, 1.2, 1.2);
    ctx.restore();
  }

  function drawFarmer(state) {
    const gap = state.farmer.gap;
    // He never quite leaves the frame: at a big gap only his shoulder shows.
    const x = Math.max(-60, state.turkey.x - gap - 40);
    if (x < -60) return;
    const run = state.time * 9;
    const throwing = state.farmer.throwing > 0;
    ctx.save();
    ctx.translate(x, GROUND);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ellipse(ctx, 0, 2, 44, 8);
    // Legs (running).
    ctx.strokeStyle = '#2e4a6b';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    const step = Math.sin(run) * 16;
    ctx.beginPath(); ctx.moveTo(-8, -52); ctx.lineTo(-8 + step, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -52); ctx.lineTo(8 - step, 0); ctx.stroke();
    // Body: overalls + shirt.
    ctx.fillStyle = PALETTE.farmerShirt;
    rr(ctx, -26, -118, 52, 66, 12); ctx.fill();
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-26, -82, 52, 34);
    // Arm: raised with a knife while throwing, pumping while running.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 10;
    if (throwing) {
      ctx.beginPath(); ctx.moveTo(20, -104); ctx.lineTo(52, -140); ctx.stroke();
      // Knife in hand.
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath(); ctx.moveTo(52, -140); ctx.lineTo(74, -158); ctx.lineTo(66, -138); ctx.closePath(); ctx.fill();
    } else {
      const swing = Math.sin(run) * 10;
      ctx.beginPath(); ctx.moveTo(20, -104); ctx.lineTo(36 + swing, -78); ctx.stroke();
    }
    // Head + beard + hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ellipse(ctx, 0, -134, 17, 17);
    ctx.fillStyle = '#e8e0d0';
    ellipse(ctx, 0, -122, 13, 9);
    // Hat.
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.fillRect(-22, -152, 44, 10);
    ctx.fillRect(-13, -172, 26, 22);
    // Angry eyes.
    ctx.strokeStyle = '#1e1e24'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, -138); ctx.lineTo(-2, -135); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -138); ctx.lineTo(2, -135); ctx.stroke();
    ctx.restore();
    // "He's close!" warning when the gap is small.
    if (gap < 120) {
      ctx.save();
      ctx.fillStyle = '#e5534b';
      ctx.font = 'bold 26px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText("HE'S RIGHT BEHIND YOU!", FIELD.width / 2, 120 + Math.sin(state.time * 8) * 4);
      ctx.restore();
    }
  }

  function drawObstacle(o) {
    ctx.save();
    if (o.kind === KIND_FENCE) {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(o.x, o.y, 8, o.h);
      ctx.fillRect(o.x + o.w - 8, o.y, 8, o.h);
      ctx.fillRect(o.x, o.y + 14, o.w, 9);
      ctx.fillRect(o.x, o.y + 42, o.w, 9);
    } else if (o.kind === KIND_HAY) {
      ctx.fillStyle = PALETTE.hay;
      ellipse(ctx, o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2);
      ctx.strokeStyle = '#b8923a';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2 - 10, o.h / 2 - 10, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2 - 20, o.h / 2 - 18, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (o.kind === KIND_MUD) {
      ctx.fillStyle = PALETTE.mud;
      ellipse(ctx, o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2 + 4);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ellipse(ctx, o.x + o.w / 2 - 20, o.y + 4, 18, 4);
      ellipse(ctx, o.x + o.w / 2 + 26, o.y + 10, 12, 3);
    } else if (o.kind === KIND_OVEN) {
      ctx.fillStyle = PALETTE.oven;
      rr(ctx, o.x, o.y, o.w, o.h, 10); ctx.fill();
      ctx.fillStyle = '#1e1e24';
      rr(ctx, o.x + 12, o.y + 34, o.w - 24, 56, 6); ctx.fill();
      ctx.fillStyle = PALETTE.ovenFire;
      rr(ctx, o.x + 18, o.y + 40, o.w - 36, 44, 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,180,90,0.85)';
      ellipse(ctx, o.x + o.w / 2, o.y + 62, 22, 12);
      ctx.fillStyle = PALETTE.oven;
      ctx.fillRect(o.x + o.w - 26, o.y - 26, 16, 26);
      // Heat shimmer.
      ctx.strokeStyle = 'rgba(255,122,46,0.7)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        const hx = o.x + 18 + i * 34;
        ctx.beginPath();
        ctx.moveTo(hx, o.y - 4);
        ctx.quadraticCurveTo(hx + 6, o.y - 16, hx, o.y - 26);
        ctx.stroke();
      }
    } else if (o.kind === KIND_KNIFE) {
      ctx.save();
      ctx.translate(o.x + 15, o.y + 62);
      ctx.rotate(-0.5);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.lineTo(0, -52); ctx.closePath(); ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(-8, 0, 16, 14);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPickup(p) {
    const bobY = p.y + Math.sin(p.bob) * 4;
    ctx.save();
    if (p.kind === KIND_CORN) {
      ctx.translate(p.x, bobY);
      ctx.fillStyle = PALETTE.cornHusk;
      ctx.beginPath(); ctx.moveTo(-14, 12); ctx.lineTo(-22, -6); ctx.lineTo(-8, 2); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(14, 12); ctx.lineTo(22, -6); ctx.lineTo(8, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = PALETTE.corn;
      ellipse(ctx, 0, 0, 11, 18);
      ctx.fillStyle = '#d9a92c';
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath(); ctx.ellipse(i * 6, 0, 2, 14, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.translate(p.x, bobY);
      ctx.fillStyle = 'rgba(255,217,74,0.4)';
      ellipse(ctx, 0, 0, 26, 26);
      ctx.fillStyle = PALETTE.feather;
      ctx.beginPath(); ctx.ellipse(0, 0, 8, 18, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d9a92c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -18); ctx.stroke();
    }
    ctx.restore();
  }

  function drawFallingKnife(k) {
    if (k.telegraph > 0) {
      // Telegraph: flashing X where it will land.
      const on = Math.floor(k.telegraph * 10) % 2 === 0;
      ctx.save();
      ctx.strokeStyle = on ? '#ff3b30' : 'rgba(255,59,48,0.4)';
      ctx.lineWidth = 5;
      const cx = k.targetX + 15;
      ctx.beginPath();
      ctx.moveTo(cx - 18, GROUND - 18); ctx.lineTo(cx + 18, GROUND + 2);
      ctx.moveTo(cx + 18, GROUND - 18); ctx.lineTo(cx - 18, GROUND + 2);
      ctx.stroke();
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.translate(k.x + 15, k.y);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.lineTo(0, 52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-8, -12, 16, 12);
    ctx.restore();
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ellipse(ctx, p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawHUD(state, best) {
    const t = state.turkey;
    ctx.save();
    ctx.textBaseline = 'top';
    // Top bar.
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, 16, 14, 1248, 64, 12); ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 30px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${state.score}`, 34, 28);
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px ' + FONT;
    ctx.fillText(`${Math.floor(state.distance)} m  ·  ${STAGES[state.stageIndex].name}`, FIELD.width / 2, 28);
    // Hearts.
    ctx.textAlign = 'right';
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < state.hearts ? PALETTE.heart : PALETTE.heartEmpty;
      const hx = 1210 - i * 36;
      ctx.beginPath();
      ctx.moveTo(hx, 58);
      ctx.bezierCurveTo(hx - 16, 44, hx - 26, 58, hx, 70);
      ctx.bezierCurveTo(hx + 26, 58, hx + 16, 44, hx, 58);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '16px ' + FONT;
    ctx.fillText(`BEST ${best}`, 1130, 22);
    // Farmer-gap bar.
    const gapFrac = Math.max(0, Math.min(1, state.farmer.gap / 420));
    ctx.fillStyle = 'rgba(42,22,8,0.6)';
    rr(ctx, 16, 92, 300, 26, 8); ctx.fill();
    ctx.fillStyle = gapFrac < 0.3 ? '#e5534b' : '#5a9e3f';
    rr(ctx, 20, 96, 292 * gapFrac, 18, 6); ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 15px ' + FONT;
    ctx.textAlign = 'left';
    ctx.fillText(`FARMER ${Math.round(state.farmer.gap / 10)}m BEHIND`, 24, 98);
    // Feather timer.
    if (t.feather > 0) {
      ctx.fillStyle = '#ffd94a';
      ctx.font = 'bold 20px ' + FONT;
      ctx.textAlign = 'left';
      ctx.fillText(`★ GOLDEN FEATHER ${t.feather.toFixed(1)}s`, 340, 96);
    }
    // Stage banner.
    if (state.banner.t > 0) {
      ctx.globalAlpha = Math.min(1, state.banner.t);
      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 64px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(state.banner.text, FIELD.width / 2, 200);
      ctx.font = '24px ' + FONT;
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(state.stageIndex === 2 ? 'The oven is lit. Run!' : state.stageIndex === 1 ? 'Faster now — mind the knives!' : 'Outrun the farmer!', FIELD.width / 2, 280);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, x, y, w, h, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,74,0.5)';
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 18); ctx.stroke();
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(20,10,4,0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Big turkey mascot.
    drawTurkey({ ...state, turkey: { ...state.turkey, runPhase: 0.6, grounded: true, sliding: false, invuln: 0, feather: 0 } }, 330, 470, 2.4, { runPhase: 0.6, grounded: true });
    ctx.save();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 96px ' + FONT;
    ctx.fillText('GOBBLE', 520, 150);
    ctx.fillText('DASH', 520, 250);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 34px ' + FONT;
    ctx.fillText("A turkey's great escape", 524, 330);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '24px ' + FONT;
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', 524, 372);
    ctx.fillText('Outrun him 1000 m to the forest — dodge ovens,', 524, 406);
    ctx.fillText('fences and falling carving knives.', 524, 440);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 30px ' + FONT;
    ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN', 524, 500);
    ctx.font = '20px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('SPACE / ↑ jump (twice for double jump) · ↓ slide · P pause · M mute', 524, 548);
    if (best > 0) {
      ctx.fillStyle = '#ffd94a';
      ctx.font = 'bold 26px ' + FONT;
      ctx.fillText(`BEST SCORE ${best}`, 524, 592);
    }
    ctx.restore();
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20,10,4,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 72px ' + FONT;
    ctx.fillText('PAUSED', FIELD.width / 2, 300);
    ctx.font = '26px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Press P or SPACE to keep running', FIELD.width / 2, 400);
    ctx.restore();
  }

  function drawCaught(state, best) {
    ctx.fillStyle = 'rgba(60,8,4,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // The farmer, looming.
    ctx.save();
    ctx.translate(FIELD.width / 2, 392);
    ctx.scale(2.2, 2.2);
    ctx.fillStyle = PALETTE.farmerShirt;
    rr(ctx, -26, -118, 52, 66, 12); ctx.fill();
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-26, -82, 52, 34);
    ctx.fillStyle = PALETTE.farmerSkin;
    ellipse(ctx, 0, -134, 17, 17);
    ctx.fillStyle = '#e8e0d0';
    ellipse(ctx, 0, -122, 13, 9);
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.fillRect(-22, -152, 44, 10);
    ctx.fillRect(-13, -172, 26, 22);
    ctx.restore();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff6b5e';
    ctx.font = 'bold 84px ' + FONT;
    ctx.fillText('CAUGHT!', FIELD.width / 2, 470);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '28px ' + FONT;
    ctx.fillText('The farmer got you. Dinner is served… almost.', FIELD.width / 2, 560);
    ctx.font = 'bold 30px ' + FONT;
    ctx.fillText(`SCORE ${state.score}   ·   DISTANCE ${Math.floor(state.distance)} m   ·   BEST ${best}`, FIELD.width / 2, 610);
    ctx.fillStyle = '#ffd94a';
    ctx.fillText('▶  PRESS SPACE TO RUN AGAIN', FIELD.width / 2, 662);
    ctx.restore();
  }

  function drawEscaped(state, best) {
    ctx.fillStyle = 'rgba(10,40,16,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Forest gate.
    ctx.save();
    ctx.strokeStyle = '#5a3a1e';
    ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(440, 470); ctx.lineTo(440, 240); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(840, 470); ctx.lineTo(840, 240); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(420, 250); ctx.lineTo(860, 250); ctx.stroke();
    ctx.fillStyle = '#4a6b2f';
    ellipse(ctx, 420, 220, 70, 60);
    ellipse(ctx, 860, 220, 70, 60);
    ellipse(ctx, 640, 190, 110, 70);
    ctx.restore();
    drawTurkey({ ...state, turkey: { ...state.turkey, runPhase: 0.3, grounded: true, sliding: false, invuln: 0, feather: 0 } }, 640, 470, 1.8, { runPhase: 0.3, grounded: true });
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 84px ' + FONT;
    ctx.fillText('ESCAPED!', FIELD.width / 2, 182);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '28px ' + FONT;
    ctx.fillText('1000 m to the forest — free at last, and just in time for pie.', FIELD.width / 2, 230);
    ctx.font = 'bold 30px ' + FONT;
    ctx.fillText(`SCORE ${state.score}   ·   BEST ${best}`, FIELD.width / 2, 540);
    ctx.fillStyle = '#ffd94a';
    ctx.fillText('▶  PRESS SPACE TO RUN AGAIN', FIELD.width / 2, 600);
    ctx.restore();
  }

  function draw(state, screen, best) {
    fit();
    ctx.fillStyle = '#14100a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawBackground(state, screen);
    // World.
    if (screen === SCREEN_TITLE) {
      // Title shows the farmyard idling behind the panel.
      for (const o of state.obstacles) drawObstacle(o);
      drawFarmer(state);
      drawTurkey(state, state.turkey.x, state.turkey.y, 1);
      drawParticles(state);
      drawTitle(state, best);
      return;
    }
    for (const o of state.obstacles) drawObstacle(o);
    for (const p of state.pickups) drawPickup(p);
    for (const k of state.falling) drawFallingKnife(k);
    drawFarmer(state);
    drawTurkey(state, state.turkey.x, state.turkey.y, 1);
    drawParticles(state);
    drawHUD(state, best);
    if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_CAUGHT) drawCaught(state, best);
    else if (screen === SCREEN_ESCAPED) drawEscaped(state, best);
  }

  return { draw };
}
