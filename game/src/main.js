// Gobble Run — boot and main loop: wire engine + input + render + audio.
// ?shot=title|play|kitchen|escaped renders one deterministic staged frame
// (for screenshots) and stops; without it the game runs on requestAnimationFrame.
import { VIEW_W, VIEW_H } from './config.js';
import { createGame, stepGame } from './engine.js';
import { drawGame } from './render.js';
import { Sfx } from './audio.js';
import { createInput, attachInput, takeEdges } from './input.js';
import { stageShot, shotFromURL, seedFromURL } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const game = createGame(seedFromURL(window.location.search));
const input = createInput();
const sfx = new Sfx();
attachInput(input, canvas);

const shot = shotFromURL(window.location.search);
if (shot) {
  stageShot(game, shot);
  drawGame(ctx, game);
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
    last = now;
    const edges = takeEdges(input);
    stepGame(game, edges, dt);
    for (const ev of game.events) sfx.play(ev.kind);
    game.events.length = 0;
    sfx.muted = game.muted;
    drawGame(ctx, game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
