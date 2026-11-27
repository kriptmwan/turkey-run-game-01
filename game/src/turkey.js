// Gobble Run — the turkey: physics, jump/slide/hide, stumble and invulnerability.
// Pure functions over a plain state object; no DOM, no canvas, so Node can test it.
import { GRAVITY, JUMP_V, SLIDE_TIME, STUMBLE_TIME, INVULN_TIME, TURKEY_W, TURKEY_H, TURKEY_SLIDE_H } from './config.js';

export function createTurkey() {
  return {
    worldX: 0,
    y: 0, // feet height above the ground, px
    vy: 0,
    grounded: true,
    sliding: false,
    slideT: 0,
    hidden: false,
    stumbleT: 0,
    invulnT: 0,
    runCycle: 0,
  };
}

// The turkey's collision box in world coordinates: {x0, x1, y0, y1} (y = height above ground).
export function turkeyBox(t) {
  const h = t.sliding ? TURKEY_SLIDE_H : TURKEY_H;
  return { x0: t.worldX - TURKEY_W / 2, x1: t.worldX + TURKEY_W / 2, y0: t.y, y1: t.y + h };
}

export function tryJump(t) {
  if (!t.grounded || t.stumbleT > 0 || t.hidden) return false;
  t.vy = JUMP_V;
  t.grounded = false;
  t.sliding = false;
  t.slideT = 0;
  return true;
}

export function trySlide(t) {
  if (!t.grounded || t.stumbleT > 0 || t.hidden) return false;
  t.sliding = true;
  t.slideT = SLIDE_TIME;
  return true;
}

export function stumble(t) {
  t.stumbleT = STUMBLE_TIME;
  t.invulnT = INVULN_TIME;
  t.sliding = false;
  t.slideT = 0;
}

export function updateTurkey(t, speed, dt) {
  if (t.stumbleT > 0) t.stumbleT -= dt;
  if (t.invulnT > 0) t.invulnT -= dt;
  if (t.slideT > 0) {
    t.slideT -= dt;
    if (t.slideT <= 0) t.sliding = false;
  }
  if (!t.grounded) {
    t.vy -= GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y <= 0) {
      t.y = 0;
      t.vy = 0;
      t.grounded = true;
    }
  }
  t.runCycle += dt * (speed / 40);
}
