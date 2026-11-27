// Gobble Run — the engine: pure game state + one step function, no DOM, no canvas.
// main.js wires this to input/render/audio; Node imports it directly to playtest.
import {
  PX_PER_M, ESCAPE_M, MAX_LIVES, STUMBLE_TIME, INVULN_TIME, HIDE_SEARCH_TIME,
  CORN_SCORE, NEAR_MISS_SCORE,
} from './config.js';
import { mulberry32 } from './random.js';
import { createTurkey, updateTurkey, tryJump, trySlide, stumble, turkeyBox } from './turkey.js';
import { createFarmer, updateFarmer, farmerOnHit, farmerStartsSearch } from './farmer.js';
import { createHazards, updateHazards, overlappingHideout } from './hazards.js';
import { STAGES, stageIndexFor } from './stages.js';

export function createGame(seed) {
  const rng = mulberry32(seed >>> 0);
  return {
    seed: seed >>> 0,
    rng,
    state: 'title',
    time: 0,
    distanceM: 0,
    bonus: 0,
    corn: 0,
    nearMiss: 0,
    lives: MAX_LIVES,
    finalScore: 0,
    turkey: createTurkey(),
    farmer: createFarmer(),
    hazards: createHazards(),
    speed: STAGES[0].speed,
    stageIndex: 0,
    hideT: 0,
    hideout: null,
    boostT: 0,
    banner: null,
    hitFlash: 0,
    events: [],
    popups: [],
    best: 0,
    muted: false,
    ui: { buttons: [] },
  };
}

export function currentScore(g) {
  return Math.floor(g.distanceM) * 10 + g.bonus;
}

function pushEvent(g, kind, text) {
  g.events.push({ kind, text: text || '', t: g.time });
}

function pushPopup(g, text, y) {
  g.popups.push({ text, t: 0, y: y || 0 });
}

function resetRun(g) {
  const seed = g.seed;
  const fresh = createGame(seed);
  fresh.best = g.best;
  fresh.muted = g.muted;
  Object.assign(g, fresh);
  g.rng = mulberry32((seed + Math.floor(Math.random() * 100000)) >>> 0);
}

export function startRun(g) {
  resetRun(g);
  g.state = 'playing';
  pushEvent(g, 'start');
}

function endRun(g, state) {
  g.state = state;
  g.finalScore = currentScore(g);
  if (g.finalScore > g.best) g.best = g.finalScore;
  pushEvent(g, state === 'caught' ? 'caught' : 'escaped');
}

function burstOut(g) {
  g.state = 'playing';
  g.turkey.hidden = false;
  g.turkey.invulnT = INVULN_TIME;
  g.hideout = null;
  pushEvent(g, 'burst');
}

// One fixed step. input edges are consumed here: {jump, slide, hide, pause,
// restart, start, mute} are booleans true only on the frame they fire.
export function stepGame(g, input, dt) {
  g.time += dt;
  for (const p of g.popups) p.t += dt;
  g.popups = g.popups.filter((p) => p.t < 1.2);
  if (g.banner) {
    g.banner.t += dt;
    if (g.banner.t > 2.2) g.banner = null;
  }
  if (input.mute) {
    g.muted = !g.muted;
    pushEvent(g, 'mute');
  }

  if (g.state === 'title') {
    if (input.start) startRun(g);
    return;
  }
  if (g.state === 'caught' || g.state === 'escaped') {
    if (input.restart || input.start) startRun(g);
    return;
  }
  if (g.state === 'paused') {
    if (input.pause || input.start) g.state = 'playing';
    if (input.restart) startRun(g);
    return;
  }
  if (g.state === 'hidden') {
    g.hideT += dt;
    updateFarmer(g.farmer, dt, true);
    if (input.jump || g.hideT >= HIDE_SEARCH_TIME) burstOut(g);
    return;
  }

  // state === 'playing'
  if (input.pause) {
    g.state = 'paused';
    return;
  }
  if (input.restart) {
    startRun(g);
    return;
  }
  if (input.jump && tryJump(g.turkey)) pushEvent(g, 'jump');
  if (input.slide && trySlide(g.turkey)) pushEvent(g, 'slide');
  if (input.hide) {
    const hideout = overlappingHideout(g);
    if (hideout && g.turkey.grounded) {
      g.state = 'hidden';
      g.hideT = 0;
      g.hideout = hideout;
      g.turkey.hidden = true;
      farmerStartsSearch(g.farmer);
      pushEvent(g, 'hide');
      return;
    }
  }

  const stumbling = g.turkey.stumbleT > 0;
  const speed = g.speed * (stumbling ? 0.5 : 1) * (g.boostT > 0 ? 1.25 : 1);
  if (g.boostT > 0) g.boostT -= dt;
  g.turkey.worldX += speed * dt;
  g.distanceM = g.turkey.worldX / PX_PER_M;
  updateTurkey(g.turkey, speed, dt);
  updateFarmer(g.farmer, dt, false);

  const nextStage = stageIndexFor(g.distanceM);
  if (nextStage !== g.stageIndex) {
    g.stageIndex = nextStage;
    g.speed = STAGES[nextStage].speed;
    g.banner = { text: STAGES[nextStage].name, t: 0 };
    pushEvent(g, 'stage', STAGES[nextStage].name);
  }
  g.hitFlash = Math.max(0, g.hitFlash - dt * 3);

  // Collision + pickup callbacks the hazard module reports through.
  g.turkeyBox = turkeyBox(g.turkey);
  g.onHazardHit = (h) => {
    if (g.turkey.invulnT > 0) return;
    g.lives -= 1;
    g.hitFlash = 1;
    stumble(g.turkey);
    farmerOnHit(g.farmer);
    pushPopup(g, 'OUCH!', 0);
    pushEvent(g, 'hit');
    if (g.lives <= 0) endRun(g, 'caught');
  };
  g.onNearMiss = () => {
    g.nearMiss += 1;
    g.bonus += NEAR_MISS_SCORE;
    pushPopup(g, 'CLOSE! +25', -40);
    pushEvent(g, 'nearmiss');
  };
  g.onCorn = () => {
    g.corn += 1;
    g.bonus += CORN_SCORE;
    pushPopup(g, '+50', -70);
    pushEvent(g, 'corn');
  };
  updateHazards(g, dt);

  if (g.farmer.danger >= 100 && g.state === 'playing') {
    endRun(g, 'caught');
    return;
  }
  if (g.distanceM >= ESCAPE_M) {
    endRun(g, 'escaped');
  }
}
