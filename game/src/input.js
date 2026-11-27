// Gobble Run — keyboard + mouse input. One job: turn DOM events into the
// edge-triggered input object the engine consumes each frame.
// Keys: Space/Up/W jump, Down/S slide, H hide, P pause, R restart, M mute,
// Enter start/restart. Mouse: click = jump while playing, buttons otherwise.
export function createInput() {
  return {
    keys: {},
    jump: false,
    slide: false,
    hide: false,
    pause: false,
    restart: false,
    start: false,
    mute: false,
    clickX: -1,
    clickY: -1,
    clicked: false,
  };
}

const JUMP_KEYS = ['Space', 'ArrowUp', 'KeyW'];
const SLIDE_KEYS = ['ArrowDown', 'KeyS'];

export function attachInput(input, canvas) {
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys[e.code] = true;
    if (JUMP_KEYS.includes(e.code)) {
      input.jump = true;
      input.start = true;
      e.preventDefault();
    } else if (SLIDE_KEYS.includes(e.code)) {
      input.slide = true;
      e.preventDefault();
    } else if (e.code === 'KeyH') {
      input.hide = true;
    } else if (e.code === 'KeyP') {
      input.pause = true;
    } else if (e.code === 'KeyR') {
      input.restart = true;
    } else if (e.code === 'KeyM') {
      input.mute = true;
    } else if (e.code === 'Enter') {
      input.start = true;
      input.restart = true;
    }
  });
  window.addEventListener('keyup', (e) => {
    input.keys[e.code] = false;
  });
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.clickX = (e.clientX - rect.left) * (canvas.width / rect.width);
    input.clickY = (e.clientY - rect.top) * (canvas.height / rect.height);
    input.clicked = true;
    input.jump = true;
    input.start = true;
  });
}

// Consume this frame's edges; held keys stay visible via input.keys.
export function takeEdges(input) {
  const edges = {
    jump: input.jump,
    slide: input.slide || !!input.keys.ArrowDown || !!input.keys.KeyS,
    hide: input.hide,
    pause: input.pause,
    restart: input.restart,
    start: input.start,
    mute: input.mute,
    clicked: input.clicked,
    clickX: input.clickX,
    clickY: input.clickY,
  };
  input.jump = false;
  input.slide = false;
  input.hide = false;
  input.pause = false;
  input.restart = false;
  input.start = false;
  input.mute = false;
  input.clicked = false;
  return edges;
}
