// Gobble Run — shared constants: canvas, physics, stages, scoring.
// One job: every magic number the game tunes lives here, so tuning is one file.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 620;
export const TURKEY_X = 280;
export const PX_PER_M = 40;
export const ESCAPE_M = 2200;
export const GRAVITY = 2400;
export const JUMP_V = 900;
export const SLIDE_TIME = 0.55;
export const MAX_LIVES = 3;
export const STAGE_SPEEDS = [320, 400, 480];
export const STAGE_BOUNDS = [0, 600, 1400, 2200];
export const STAGE_NAMES = ['THE FARMYARD', 'THE BARN', 'THE KITCHEN'];
export const HIDE_SEARCH_TIME = 2.5;
export const STUMBLE_TIME = 0.8;
export const INVULN_TIME = 1.2;
export const DANGER_HIT = 25;
export const DANGER_STUMBLE = 15;
export const DANGER_DECAY = 4;
export const DANGER_HIDE_DRAIN = 25;
export const CORN_SCORE = 50;
export const NEAR_MISS_SCORE = 25;
export const TURKEY_W = 48;
export const TURKEY_H = 64;
export const TURKEY_SLIDE_H = 34;
