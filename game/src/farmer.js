// Gobble Run — the farmer: the chase pressure behind the turkey.
// The farmer has no separate position: his screen distance IS the danger meter
// (0 = far off-screen left, 100 = caught). Modes: chase, search (turkey hidden),
// giveup (walks back after losing the trail).
import { DANGER_HIT, DANGER_STUMBLE, DANGER_DECAY, DANGER_HIDE_DRAIN, HIDE_SEARCH_TIME } from './config.js';

export function createFarmer() {
  return { mode: 'chase', searchT: 0, danger: 0 };
}

// Screen x of the farmer, from the turkey's screen x. Danger 0 hides him off the
// left edge; danger 100 puts his hands on the turkey.
export function farmerScreenX(turkeyScreenX, danger) {
  return turkeyScreenX - 60 - (100 - danger) * 2.2;
}

export function farmerOnHit(f) {
  f.danger = Math.min(100, f.danger + DANGER_HIT + DANGER_STUMBLE);
}

export function farmerOnStumble(f) {
  f.danger = Math.min(100, f.danger + DANGER_STUMBLE);
}

// Called every tick while playing: danger decays while the turkey runs clean.
export function updateFarmer(f, dt, hidden) {
  if (f.mode === 'search') {
    f.searchT += dt;
    f.danger = Math.max(0, f.danger - DANGER_HIDE_DRAIN * dt);
    if (f.searchT >= HIDE_SEARCH_TIME) {
      f.mode = 'giveup';
      f.searchT = 0;
    }
  } else if (f.mode === 'giveup') {
    f.danger = Math.max(20, f.danger - DANGER_HIDE_DRAIN * dt);
    if (f.danger <= 20) f.mode = 'chase';
  } else if (!hidden) {
    f.danger = Math.max(0, f.danger - DANGER_DECAY * dt);
  }
}

export function farmerStartsSearch(f) {
  f.mode = 'search';
  f.searchT = 0;
}
