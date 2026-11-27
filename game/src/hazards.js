// Gobble Run — hazards: knives, fences, beams, ovens, hideouts and corn.
// Hazard-to-verb mapping (the fairness contract): knife = jump, fence = jump,
// beam = slide under, oven flame = slide under, hideout = hide (H), corn = collect.
// Every hazard telegraphs: knives fall with a ground shadow + glint, beams and
// ovens glow from afar. Pure functions; the engine owns the world object.
import { STAGE_SPEEDS } from './config.js';
import { pick, range } from './random.js';

// Collision box of a hazard in world coordinates, or null when it cannot hurt.
export function hazardBox(h) {
  if (h.type === 'knife') {
    if (h.state === 'waiting') return null; // still in the sky: shadow only
    if (h.state === 'falling') return { x0: h.x - 13, x1: h.x + 13, y0: h.y, y1: h.y + 70 };
    return { x0: h.x - 13, x1: h.x + 13, y0: 0, y1: 70 };
  }
  if (h.type === 'fence') return { x0: h.x - 15, x1: h.x + 15, y0: 0, y1: 88 };
  if (h.type === 'beam') return { x0: h.x - 55, x1: h.x + 55, y0: 48, y1: 92 };
  if (h.type === 'oven') return { x0: h.x - 70, x1: h.x + 70, y0: 48, y1: 92 };
  return null; // hideout and corn never hurt
}

export function boxesOverlap(a, b) {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
}

function makeHazard(type, x, extra) {
  return { type, x, state: type === 'knife' ? 'waiting' : 'idle', y: type === 'knife' ? 340 : 0, t: 0, counted: false, ...extra };
}

function makeCorn(x, y) {
  return { type: 'corn', x, y, taken: false };
}

// One spawn chunk: a list of items at offsets from the chunk start, and its length.
export const PATTERNS = [
  { len: 420, items: [{ t: 'knife', dx: 120 }] },
  { len: 460, items: [{ t: 'fence', dx: 120 }] },
  { len: 520, items: [{ t: 'beam', dx: 140 }] },
  { len: 520, items: [{ t: 'oven', dx: 140 }] },
  { len: 560, items: [{ t: 'fence', dx: 100 }, { t: 'knife', dx: 380 }] },
  { len: 600, items: [{ t: 'knife', dx: 100 }, { t: 'knife', dx: 420 }] },
  { len: 620, items: [{ t: 'beam', dx: 120 }, { t: 'fence', dx: 420 }] },
  { len: 640, items: [{ t: 'oven', dx: 120 }, { t: 'knife', dx: 430 }] },
  { len: 480, items: [{ t: 'hideout', dx: 140 }] },
  { len: 700, items: [{ t: 'hideout', dx: 120 }, { t: 'corn', dx: 420, y: 0 }] },
  { len: 560, items: [{ t: 'corn', dx: 120, y: 0 }, { t: 'corn', dx: 200, y: 110 }, { t: 'corn', dx: 280, y: 170 }, { t: 'corn', dx: 360, y: 110 }, { t: 'corn', dx: 440, y: 0 }] },
  { len: 500, items: [{ t: 'corn', dx: 150, y: 0 }, { t: 'corn', dx: 250, y: 0 }, { t: 'corn', dx: 350, y: 0 }] },
];

// Which patterns a stage may use (stage 1 never sees ovens; beams arrive in the barn).
export const STAGE_PATTERNS = [
  [0, 1, 4, 5, 8, 9, 10, 11],
  [0, 1, 2, 4, 5, 6, 8, 9, 10, 11],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11],
];

export function createHazards() {
  return { list: [], nextSpawnX: 1000 };
}

function spawnPattern(h, stageIndex, rng, speed) {
  const allowed = STAGE_PATTERNS[stageIndex];
  const pattern = PATTERNS[pick(rng, allowed)];
  const startX = h.nextSpawnX;
  for (const item of pattern.items) {
    if (item.t === 'corn') h.list.push(makeCorn(startX + item.dx, item.y));
    else h.list.push(makeHazard(item.t, startX + item.dx));
  }
  const gap = speed * 0.55 + range(rng, 60, 200);
  h.nextSpawnX = startX + pattern.len + gap;
}

// Advance hazards, spawn ahead of the turkey, cull behind. Returns nothing;
// collisions and pickups are reported through world.events and world.score.
export function updateHazards(world, dt) {
  const { turkey, hazards, rng } = world;
  const speed = world.speed;
  if (turkey.worldX + 1600 > hazards.nextSpawnX) {
    spawnPattern(hazards, world.stageIndex, rng, speed);
  }
  const tBox = world.turkeyBox;
  for (const h of hazards.list) {
    // A knife waits in the sky until the turkey is close, then drops with a
    // ground shadow as its telegraph — so the fall is actually seen.
    if (h.type === 'knife' && h.state === 'waiting' && turkey.worldX + 520 > h.x) {
      h.state = 'falling';
      h.t = 0;
    }
    if (h.type === 'knife' && h.state === 'falling') {
      h.t += dt;
      h.y = Math.max(0, 340 - (h.t / 0.5) * 340);
      if (h.y <= 0) {
        h.state = 'stuck';
        h.y = 0;
      }
    }
    // Cull anything well behind the turkey.
    if (h.x < turkey.worldX - 400) h.dead = true;
    if (h.dead || h.taken) continue;
    const box = hazardBox(h);
    if (box && !turkey.invulnT && !turkey.hidden && boxesOverlap(tBox, box)) {
      world.onHazardHit(h);
      continue;
    }
    if (box && !h.counted && h.x + 70 < turkey.worldX - 28) {
      // Passed cleanly: near-miss only when the vertical gap was tight.
      h.counted = true;
      const gap = Math.min(Math.abs(tBox.y1 - box.y0), Math.abs(box.y1 - tBox.y0));
      if (gap < 45) world.onNearMiss(h);
    }
    if (h.type === 'corn' && !h.taken) {
      const dx = h.x - turkey.worldX;
      const dy = h.y - (turkey.y + 32);
      if (Math.abs(dx) < 42 && Math.abs(dy) < 46) {
        h.taken = true;
        world.onCorn(h);
      }
    }
  }
  hazards.list = hazards.list.filter((h) => !h.dead && !h.taken);
}

// The hideout the turkey currently overlaps, or null.
export function overlappingHideout(world) {
  for (const h of world.hazards.list) {
    if (h.type === 'hideout' && Math.abs(h.x - world.turkey.worldX) < 70) return h;
  }
  return null;
}
