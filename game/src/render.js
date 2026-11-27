// Gobble Run — all canvas drawing: world, turkey, farmer, hazards, HUD, screens.
// One job: turn a game state into a picture. Never mutates the game except
// recording this frame's clickable buttons into game.ui.buttons.
import { VIEW_W, VIEW_H, GROUND_Y, TURKEY_X, PX_PER_M, ESCAPE_M, MAX_LIVES } from './config.js';
import { STAGES } from './stages.js';
import { farmerScreenX } from './farmer.js';
import { hazardBox } from './hazards.js';

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'bold'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// --- characters -------------------------------------------------------------

function drawTurkey(ctx, sx, groundY, g) {
  const t = g.turkey;
  const bob = t.grounded && !t.sliding ? Math.sin(t.runCycle * 6) * 3 : 0;
  const bodyY = groundY - 34 - t.y + bob;
  const slide = t.sliding;
  ctx.save();
  ctx.translate(sx, bodyY);
  if (t.invulnT > 0 && Math.floor(g.time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  // tail feather fan
  ctx.fillStyle = '#b5762f';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate((i * 0.42) - 0.5);
    ctx.beginPath();
    ctx.ellipse(-26, -14, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6e4520';
    ctx.beginPath();
    ctx.ellipse(-26, -30, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b5762f';
    ctx.restore();
  }
  // body
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, slide ? 20 : 28, 0, 0, Math.PI * 2);
  ctx.fill();
  // wing
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(-4, -2, 16, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // head + neck
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(24, -30, 12, 14, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // beak
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.moveTo(34, -32);
  ctx.lineTo(48, -27);
  ctx.lineTo(34, -23);
  ctx.closePath();
  ctx.fill();
  // wattle
  ctx.fillStyle = '#d23c2e';
  ctx.beginPath();
  ctx.ellipse(30, -18, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // eye
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(27, -34, 3, 0, Math.PI * 2);
  ctx.fill();
  // legs
  const step = Math.sin(t.runCycle * 10) * (t.grounded && !t.sliding ? 10 : 0);
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, 24);
  ctx.lineTo(-8 + step, 34 - t.y * 0 + (slide ? 0 : 0));
  ctx.moveTo(8, 24);
  ctx.lineTo(8 - step, 34);
  ctx.stroke();
  ctx.restore();
  return bodyY;
}

function drawFarmer(ctx, sx, groundY, g) {
  const f = g.farmer;
  const bob = Math.sin(g.time * 9) * 3;
  ctx.save();
  ctx.translate(sx, groundY - 52 + bob);
  // legs
  const step = Math.sin(g.time * 9) * 12;
  ctx.strokeStyle = '#2e3a52';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-6, 40);
  ctx.lineTo(-6 + step, 52);
  ctx.moveTo(6, 40);
  ctx.lineTo(6 - step, 52);
  ctx.stroke();
  // overalls
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(-14, 0, 28, 44);
  // shirt
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-16, -18, 32, 22);
  // arms: one holds the carving knife high
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(12, -12);
  ctx.lineTo(26, -34);
  ctx.stroke();
  // carving knife in hand
  ctx.save();
  ctx.translate(28, -38);
  ctx.rotate(-0.7);
  ctx.fillStyle = '#c8ccd4';
  ctx.fillRect(0, -4, 34, 8);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-12, -4, 12, 8);
  ctx.restore();
  // head + beard
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -30, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(2, -20, 10, 8, 0, 0, Math.PI);
  ctx.fill();
  // straw hat
  ctx.fillStyle = '#d9b64a';
  ctx.beginPath();
  ctx.ellipse(0, -40, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -52, 22, 12);
  // angry eyes
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(2, -34, 4, 3);
  ctx.fillRect(9, -34, 4, 3);
  ctx.restore();
  if (f.mode === 'search') text(ctx, '?', sx, groundY - 130, 34, '#fff', 'center', 'bold');
}

// --- hazards -----------------------------------------------------------------

function drawKnife(ctx, h, sx, groundY) {
  // ground shadow + red "!" telegraph the landing spot while it falls (and waits)
  if (h.state === 'falling' || h.state === 'waiting') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(sx, groundY + 4, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '!', sx, groundY - 96, 30, '#ff3b2e', 'center', 'bold');
    const y = groundY - h.y - 84;
    ctx.save();
    ctx.translate(sx, y + 42);
    ctx.rotate(0.15);
    ctx.fillStyle = '#e8ecf2';
    ctx.strokeStyle = '#2e2e34';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -42);
    ctx.lineTo(13, 26);
    ctx.lineTo(-13, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.fillRect(-2, -34, 4, 36);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.translate(sx, groundY);
  ctx.rotate(0.12);
  ctx.fillStyle = '#c8ccd4';
  ctx.strokeStyle = '#2e2e34';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -70);
  ctx.lineTo(9, -6);
  ctx.lineTo(-9, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.fillRect(-2, -62, 4, 40);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-11, -8, 22, 8);
  ctx.restore();
}

function drawFence(ctx, sx, groundY) {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(sx - 15, groundY - 88, 8, 88);
  ctx.fillRect(sx + 7, groundY - 88, 8, 88);
  ctx.fillStyle = '#96683d';
  ctx.fillRect(sx - 20, groundY - 80, 40, 10);
  ctx.fillRect(sx - 20, groundY - 48, 40, 10);
}

function drawBeam(ctx, sx, groundY) {
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(sx - 55, groundY - 92, 110, 14);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(sx - 55, groundY - 92, 110, 5);
  text(ctx, '▼', sx, groundY - 104, 18, '#ffd98a', 'center', 'bold');
}

function drawOven(ctx, sx, groundY, t) {
  // oven unit in the background, flame jet at head height
  ctx.fillStyle = '#4a4a52';
  roundRect(ctx, sx - 70, groundY - 150, 140, 150, 8);
  ctx.fill();
  ctx.fillStyle = '#2e2e34';
  roundRect(ctx, sx - 56, groundY - 132, 112, 84, 6);
  ctx.fill();
  const flick = Math.sin(t * 14) * 6;
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.moveTo(sx - 56, groundY - 48);
  ctx.quadraticCurveTo(sx - 20, groundY - 96 + flick, sx + 14, groundY - 60);
  ctx.quadraticCurveTo(sx + 30, groundY - 40, sx + 56, groundY - 48);
  ctx.lineTo(sx + 56, groundY - 92);
  ctx.lineTo(sx - 56, groundY - 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(sx - 40, groundY - 52);
  ctx.quadraticCurveTo(sx - 10, groundY - 84 + flick, sx + 20, groundY - 56);
  ctx.lineTo(sx + 40, groundY - 52);
  ctx.lineTo(sx + 40, groundY - 88);
  ctx.lineTo(sx - 40, groundY - 88);
  ctx.closePath();
  ctx.fill();
  text(ctx, 'HOT!', sx, groundY - 168, 20, '#ffd23e', 'center', 'bold');
}

function drawHideout(ctx, h, sx, groundY, stageIndex) {
  if (stageIndex === 2) {
    // flour sack pile in the kitchen
    ctx.fillStyle = '#e8ddc0';
    ctx.beginPath();
    ctx.ellipse(sx - 18, groundY - 22, 34, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(sx + 20, groundY - 18, 30, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9b98f';
    ctx.fillRect(sx - 30, groundY - 34, 60, 6);
  } else {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(sx - 55, groundY);
    ctx.quadraticCurveTo(sx - 40, groundY - 78, sx, groundY - 82);
    ctx.quadraticCurveTo(sx + 40, groundY - 78, sx + 55, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b57e22';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(sx + i * 18, groundY - 70);
      ctx.lineTo(sx + i * 14, groundY - 18);
      ctx.stroke();
    }
  }
  if (!h.used) text(ctx, 'H — HIDE', sx, groundY - 100, 16, '#fff', 'center', 'bold');
}

function drawCorn(ctx, sx, y) {
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.ellipse(sx, y, 12, 17, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a812';
  for (let i = -1; i <= 1; i++) {
    ctx.fillRect(sx + i * 6 - 1, y - 12, 2, 24);
  }
  ctx.fillStyle = '#4a8c3a';
  ctx.beginPath();
  ctx.moveTo(sx - 10, y + 8);
  ctx.lineTo(sx - 18, y + 20);
  ctx.lineTo(sx - 2, y + 16);
  ctx.closePath();
  ctx.fill();
}

// --- background ---------------------------------------------------------------

function drawBackground(ctx, g) {
  const stage = STAGES[g.stageIndex];
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // sun
  ctx.fillStyle = stage.sun;
  ctx.beginPath();
  ctx.arc(1050, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  // far hills
  const wx = g.turkey.worldX;
  ctx.fillStyle = stage.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const w = wx * 0.2 + x;
    ctx.lineTo(x, GROUND_Y - 120 - hash(Math.floor(w / 260)) * 90);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // near hills + trees
  ctx.fillStyle = stage.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const w = wx * 0.45 + x;
    ctx.lineTo(x, GROUND_Y - 40 - hash(Math.floor(w / 200)) * 55);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // ground
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.groundDark;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  // ground texture dashes scrolling with the world
  ctx.fillStyle = stage.groundDark;
  const off = wx % 90;
  for (let x = -off; x < VIEW_W; x += 90) {
    ctx.fillRect(x, GROUND_Y + 46, 44, 5);
  }
}

// --- HUD + screens -------------------------------------------------------------

function drawHUD(ctx, g) {
  const score = Math.floor(g.distanceM) * 10 + g.bonus;
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, 16, 14, 560, 64, 12);
  ctx.fill();
  text(ctx, `SCORE ${score}`, 36, 46, 26, '#ffe9b0', 'left', 'bold');
  text(ctx, `🌽 ${g.corn}`, 300, 46, 24, '#ffd23e', 'left', 'bold');
  // hearts
  for (let i = 0; i < MAX_LIVES; i++) {
    text(ctx, i < g.lives ? '♥' : '♡', 420 + i * 34, 46, 26, i < g.lives ? '#ff5a4a' : '#8a7a6a', 'left', 'bold');
  }
  // distance to freedom
  const pct = Math.min(1, g.distanceM / ESCAPE_M);
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, 600, 14, 420, 64, 12);
  ctx.fill();
  text(ctx, 'FREEDOM', 620, 34, 14, '#ffe9b0', 'left', 'bold');
  ctx.fillStyle = '#3a2a1a';
  roundRect(ctx, 620, 44, 380, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7ac74f';
  roundRect(ctx, 620, 44, 380 * pct, 14, 7);
  ctx.fill();
  text(ctx, `${Math.floor(g.distanceM)}m / ${ESCAPE_M}m`, 810, 34, 14, '#fff', 'center', 'bold');
  text(ctx, STAGES[g.stageIndex].name, 810, 66, 14, '#ffd98a', 'center', 'bold');
  // danger meter
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, 1040, 14, 224, 64, 12);
  ctx.fill();
  text(ctx, 'FARMER', 1056, 34, 14, '#ffb0a0', 'left', 'bold');
  ctx.fillStyle = '#3a2a1a';
  roundRect(ctx, 1056, 44, 192, 14, 7);
  ctx.fill();
  const d = g.farmer.danger / 100;
  ctx.fillStyle = d > 0.66 ? '#ff3b2e' : d > 0.33 ? '#ff9a1a' : '#ffd23e';
  roundRect(ctx, 1056, 44, 192 * d, 14, 7);
  ctx.fill();
  if (g.muted) text(ctx, 'MUTED (M)', 1240, 100, 14, '#fff', 'right', 'bold');
  // stage banner
  if (g.banner) {
    ctx.globalAlpha = Math.min(1, 2.2 - g.banner.t);
    text(ctx, g.banner.text, VIEW_W / 2, 150, 54, '#fff', 'center', 'bold');
    ctx.globalAlpha = 1;
  }
  // popups
  for (const p of g.popups) {
    ctx.globalAlpha = Math.max(0, 1 - p.t);
    text(ctx, p.text, TURKEY_X + 40, GROUND_Y - 150 + p.y - p.t * 40, 26, '#ffe9b0', 'center', 'bold');
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(20,10,4,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'GOBBLE RUN', VIEW_W / 2, 190, 96, '#ffd23e', 'center', 'bold');
  text(ctx, "A Turkey's Great Escape", VIEW_W / 2, 258, 34, '#fff', 'center', 'bold');
  text(ctx, 'Thanksgiving is coming. The farmer is coming faster.', VIEW_W / 2, 306, 22, '#ffe9b0', 'center', 'normal');
  drawTurkey(ctx, VIEW_W / 2 - 130, 470, g);
  drawFarmer(ctx, VIEW_W / 2 + 170, 470, g);
  text(ctx, 'SPACE / ↑ jump  •  ↓ slide  •  H hide in haystacks  •  P pause  •  M mute', VIEW_W / 2, 540, 20, '#fff', 'center', 'normal');
  text(ctx, 'Dodge the knives. Slide under the ovens. Reach the back door at 2200m!', VIEW_W / 2, 574, 20, '#ffd98a', 'center', 'normal');
  ctx.fillStyle = '#ff7a1a';
  roundRect(ctx, VIEW_W / 2 - 130, 610, 260, 56, 14);
  ctx.fill();
  text(ctx, '▶  START THE RUN', VIEW_W / 2, 638, 24, '#fff', 'center', 'bold');
  g.ui.buttons = [{ id: 'start', x: VIEW_W / 2 - 130, y: 610, w: 260, h: 56 }];
  if (g.best > 0) text(ctx, `Best score: ${g.best}`, VIEW_W / 2, 692, 18, '#ffe9b0', 'center', 'normal');
}

function drawEnd(ctx, g) {
  const escaped = g.state === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(20,60,20,0.55)' : 'rgba(60,10,4,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 180, 88, escaped ? '#7ac74f' : '#ff5a4a', 'center', 'bold');
  text(
    ctx,
    escaped ? 'The turkey is free — dawn breaks over an empty field.' : 'The farmer got you. The oven was already warm.',
    VIEW_W / 2, 250, 24, '#fff', 'center', 'normal',
  );
  if (escaped) drawTurkey(ctx, VIEW_W / 2, 420, g);
  else drawFarmer(ctx, VIEW_W / 2, 420, g);
  text(ctx, `SCORE ${g.finalScore}   •   DISTANCE ${Math.floor(g.distanceM)}m   •   CORN ${g.corn}`, VIEW_W / 2, 520, 26, '#ffe9b0', 'center', 'bold');
  if (g.finalScore >= g.best && g.finalScore > 0) text(ctx, 'NEW BEST!', VIEW_W / 2, 556, 22, '#ffd23e', 'center', 'bold');
  ctx.fillStyle = '#ff7a1a';
  roundRect(ctx, VIEW_W / 2 - 130, 600, 260, 56, 14);
  ctx.fill();
  text(ctx, '↻  RUN AGAIN (R)', VIEW_W / 2, 628, 24, '#fff', 'center', 'bold');
  g.ui.buttons = [{ id: 'restart', x: VIEW_W / 2 - 130, y: 600, w: 260, h: 56 }];
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20,10,4,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'PAUSED', VIEW_W / 2, 340, 64, '#fff', 'center', 'bold');
  text(ctx, 'P to resume  •  R to restart', VIEW_W / 2, 400, 22, '#ffe9b0', 'center', 'normal');
}

// --- main entry ------------------------------------------------------------------

export function drawGame(ctx, g) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  if (g.hitFlash > 0) {
    ctx.translate((Math.random() - 0.5) * 7 * g.hitFlash, (Math.random() - 0.5) * 7 * g.hitFlash);
  }
  drawBackground(ctx, g);
  const wx = g.turkey.worldX;
  const toScreen = (worldX) => TURKEY_X + (worldX - wx);
  // hideouts first (turkey hides inside them)
  for (const h of g.hazards.list) {
    const sx = toScreen(h.x);
    if (sx < -160 || sx > VIEW_W + 160) continue;
    if (h.type === 'hideout') drawHideout(ctx, h, sx, GROUND_Y, g.stageIndex);
  }
  // hazards + corn
  for (const h of g.hazards.list) {
    const sx = toScreen(h.x);
    if (sx < -180 || sx > VIEW_W + 180) continue;
    if (h.type === 'knife') drawKnife(ctx, h, sx, GROUND_Y);
    else if (h.type === 'fence') drawFence(ctx, sx, GROUND_Y);
    else if (h.type === 'beam') drawBeam(ctx, sx, GROUND_Y);
    else if (h.type === 'oven') drawOven(ctx, sx, GROUND_Y, g.time);
    else if (h.type === 'corn') drawCorn(ctx, sx, GROUND_Y - h.y - 17);
  }
  // farmer (behind the turkey, distance = danger) — not on menu/end screens,
  // which draw their own characters over a dimmed world
  const onScreen = g.state !== 'title' && g.state !== 'caught' && g.state !== 'escaped';
  const fx = farmerScreenX(TURKEY_X, g.farmer.danger);
  if (onScreen && fx > -80) drawFarmer(ctx, fx, GROUND_Y, g);
  // turkey (hidden inside the haystack: draw only a tail feather tip)
  if (g.turkey.hidden) {
    const hx = g.hideout ? toScreen(g.hideout.x) : TURKEY_X;
    ctx.fillStyle = '#b5762f';
    ctx.beginPath();
    ctx.ellipse(hx + 18, GROUND_Y - 62, 8, 16, 0.4, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '...', hx, GROUND_Y - 110, 28, '#fff', 'center', 'bold');
  } else if (onScreen) {
    drawTurkey(ctx, TURKEY_X, GROUND_Y, g);
  }
  if (g.state === 'hidden') {
    text(ctx, 'HIDDEN — the farmer is searching…', VIEW_W / 2, 130, 26, '#fff', 'center', 'bold');
  }
  // red hit flash over the world (fades in ~0.33s); HUD stays clean above it
  if (g.hitFlash > 0) {
    ctx.fillStyle = `rgba(255,40,20,${(0.22 * g.hitFlash).toFixed(3)})`;
    ctx.fillRect(-12, -12, VIEW_W + 24, VIEW_H + 24);
  }
  ctx.restore();
  drawHUD(ctx, g);
  if (g.state === 'title') drawTitle(ctx, g);
  else if (g.state === 'caught' || g.state === 'escaped') drawEnd(ctx, g);
  else if (g.state === 'paused') drawPaused(ctx);
}
