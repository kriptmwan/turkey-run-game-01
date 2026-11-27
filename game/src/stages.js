// Gobble Run — stages: farmyard, barn, kitchen. One job: what each stretch of
// the escape looks like, how fast it runs, and how the world is painted.
import { STAGE_BOUNDS, STAGE_NAMES, STAGE_SPEEDS } from './config.js';

export const STAGES = [
  {
    name: STAGE_NAMES[0],
    from: STAGE_BOUNDS[0],
    to: STAGE_BOUNDS[1],
    speed: STAGE_SPEEDS[0],
    skyTop: '#ffb347',
    skyBottom: '#ffe3a3',
    sun: '#fff3c4',
    hillFar: '#d9a05b',
    hillNear: '#b97e3f',
    ground: '#c98f4a',
    groundDark: '#a96f33',
    accent: '#7a4a21',
  },
  {
    name: STAGE_NAMES[1],
    from: STAGE_BOUNDS[1],
    to: STAGE_BOUNDS[2],
    speed: STAGE_SPEEDS[1],
    skyTop: '#5b3a29',
    skyBottom: '#a06a3f',
    sun: '#ffd98a',
    hillFar: '#6b4630',
    hillNear: '#54341f',
    ground: '#8a5a30',
    groundDark: '#6e4522',
    accent: '#3d2412',
  },
  {
    name: STAGE_NAMES[2],
    from: STAGE_BOUNDS[2],
    to: STAGE_BOUNDS[3],
    speed: STAGE_SPEEDS[2],
    skyTop: '#7a2e1d',
    skyBottom: '#e8a34c',
    sun: '#ffe9b0',
    hillFar: '#8a4a2e',
    hillNear: '#6e3a22',
    ground: '#b07a3e',
    groundDark: '#8f5c2a',
    accent: '#4a1f10',
  },
];

export function stageIndexFor(distanceM) {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (distanceM >= STAGES[i].from) return i;
  }
  return 0;
}
