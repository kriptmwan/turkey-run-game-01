# Gobble Run — A Turkey's Great Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/kriptmwan/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/kriptmwan/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A complete, original turkey escape game for the [make.fun bounty turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01). Thanksgiving is coming — and so is the farmer. Run, jump, slide and hide your way from the farmyard, through the barn, to the kitchen's back door and freedom.

## How to play

- **Space / ↑ / W** — jump (over carving knives and fences)
- **↓ / S** — slide (under oven flames and barn beams)
- **H** — hide in a haystack (the farmer searches, then loses your trail)
- **P** — pause, **R** — restart, **M** — mute, **Enter** — start
- Mouse: click to jump, click the buttons on the title and end screens

You are a turkey escaping becoming Thanksgiving dinner. The farmer chases you — the FARMER meter shows how close he is. Stumble into a knife or an oven flame and he gains on you; get caught and it's dinner time. Grab corn for points, dodge with style for near-miss bonuses, and reach the back door at 2200m to escape.

## The run

Three stages, each harder than the last:

1. **The Farmyard** (0–600m) — fences, falling carving knives, haystacks, corn
2. **The Barn** (600–1400m) — low beams to slide under, denser knives
3. **The Kitchen** (1400–2200m) — ovens blasting flame at head height, pot racks, the final sprint to the back door

3 lives, a danger meter, corn pickups (+50), near-miss bonuses (+25), and a hide mechanic that pauses the run while the farmer searches your haystack.

## Tech

Pure 2D canvas, no libraries, no network requests, no assets — every sprite is drawn in code and every sound is synthesized with WebAudio. Static files under `game/`; play locally with `node serve.ts` and open http://localhost:8080.

Source is split by job: `config.js` (constants), `random.js` (seeded RNG), `engine.js` (pure game state + step, no DOM), `turkey.js`, `farmer.js`, `hazards.js`, `stages.js`, `render.js`, `audio.js`, `input.js`, `shots.js` (deterministic screenshot staging), `main.js` (boot + loop).

## License

MIT — see [LICENSE](LICENSE).
