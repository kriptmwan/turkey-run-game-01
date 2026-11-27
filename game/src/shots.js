// Gobble Run — deterministic screenshot staging (?shot=title|play|kitchen|escaped).
// One job: build a fixed, readable scene for each screenshot so renders are
// reproducible. No randomness here: every position is written out in full.
import { ESCAPE_M, PX_PER_M } from './config.js';
import { currentScore } from './engine.js';

function placeHazards(g, items) {
  g.hazards.list = items.map((it) => {
    if (it.type === 'corn') return { type: 'corn', x: it.x, y: it.y, taken: false };
    const h = { type: it.type, x: it.x, state: 'idle', y: 0, t: 0, counted: false };
    if (it.type === 'knife') {
      h.state = it.falling ? 'falling' : 'stuck';
      h.y = it.falling ? 200 : 0;
      h.t = it.falling ? 0.2 : 0;
    }
    return h;
  });
  g.hazards.nextSpawnX = 999999;
}

export function stageShot(g, name) {
  if (name === 'title') {
    g.state = 'title';
    return;
  }
  if (name === 'escaped') {
    g.state = 'escaped';
    g.stageIndex = 2;
    g.turkey.worldX = ESCAPE_M * PX_PER_M;
    g.distanceM = ESCAPE_M;
    g.corn = 12;
    g.bonus = 12 * 50 + 4 * 25;
    g.finalScore = currentScore(g);
    g.lives = 2;
    return;
  }
  if (name === 'kitchen') {
    g.state = 'playing';
    g.stageIndex = 2;
    g.speed = 480;
    g.turkey.worldX = 1560 * PX_PER_M;
    g.distanceM = 1560;
    g.corn = 9;
    g.bonus = 9 * 50 + 3 * 25;
    g.farmer.danger = 70;
    placeHazards(g, [
      { type: 'oven', x: g.turkey.worldX + 420 },
      { type: 'knife', x: g.turkey.worldX + 700, falling: true },
      { type: 'beam', x: g.turkey.worldX + 880 },
      { type: 'corn', x: g.turkey.worldX + 240, y: 110 },
      { type: 'corn', x: g.turkey.worldX + 300, y: 170 },
      { type: 'corn', x: g.turkey.worldX + 360, y: 110 },
    ]);
    return;
  }
  // 'play': farmyard action — turkey mid-jump over a falling knife, farmer close.
  g.state = 'playing';
  g.stageIndex = 0;
  g.speed = 320;
  g.turkey.worldX = 180 * PX_PER_M;
  g.distanceM = 180;
  g.corn = 3;
  g.bonus = 3 * 50 + 25;
  g.farmer.danger = 55;
  g.turkey.y = 62;
  g.turkey.vy = 260;
  g.turkey.grounded = false;
  placeHazards(g, [
    { type: 'knife', x: g.turkey.worldX + 300, falling: true },
    { type: 'fence', x: g.turkey.worldX + 620 },
    { type: 'hideout', x: g.turkey.worldX + 900 },
    { type: 'corn', x: g.turkey.worldX + 180, y: 110 },
    { type: 'corn', x: g.turkey.worldX + 240, y: 170 },
    { type: 'corn', x: g.turkey.worldX + 300, y: 110 },
  ]);
}

export function shotFromURL(search) {
  const params = new URLSearchParams(search);
  return params.get('shot');
}

export function seedFromURL(search) {
  const params = new URLSearchParams(search);
  const seed = Number(params.get('seed'));
  return Number.isFinite(seed) ? seed : 7;
}
