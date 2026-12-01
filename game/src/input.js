// Sunny Plot — mouse and keyboard input.
// The game is played with both: click a bed to plant, water or harvest
// with the tool in hand; keys 1-4 pick a seed, Space waters, E harvests,
// N ends the day, R restarts. Clickable regions are plain rectangles,
// and every click is routed through one hit test so the layout stays
// in a single place (see render.js for the rectangles).

// The tool in hand: 'seed' (plant the selected crop), 'water', 'harvest'.
let toolInHand = 'water';

// Which seed the player has selected to plant (a crop key).
let selectedSeed = 'radish';

// The bed the mouse is over, or -1 when it is over nothing.
let hoverBed = -1;

// The bed the player last acted on (Space/E act on it, or the nearest
// bed to the gardener when nothing is hovered).
let focusBed = 0;

// Rectangles the renderer publishes each frame: { beds: [], seeds: [],
// buttons: { sell, endDay, can, sound, start, again } }.
let hitRects = { beds: [], seeds: [], buttons: {} };

// True when x,y falls inside rect {x,y,w,h}.
function insideRect(x, y, rect) {
  return rect && x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

// Which bed index sits at canvas point x,y, or -1.
function bedAt(x, y) {
  for (let i = 0; i < hitRects.beds.length; i += 1) {
    if (insideRect(x, y, hitRects.beds[i])) return i;
  }
  return -1;
}

// Route a mouse click. The game state lives in G (game.js).
function handleClick(x, y) {
  ensureAudio();
  if (G.screen === 'title') {
    if (insideRect(x, y, hitRects.buttons.start)) startGame();
    return;
  }
  if (G.screen === 'dayend' || G.screen === 'season') {
    if (insideRect(x, y, hitRects.buttons.again)) nextFromSummary();
    return;
  }
  // Seed inventory: pick a seed and hold it.
  for (let i = 0; i < hitRects.seeds.length; i += 1) {
    if (insideRect(x, y, hitRects.seeds[i])) {
      selectedSeed = CROP_ORDER[i];
      toolInHand = 'seed';
      return;
    }
  }
  // Tool buttons.
  if (insideRect(x, y, hitRects.buttons.can)) { toolInHand = 'water'; return; }
  if (insideRect(x, y, hitRects.buttons.harvest)) { toolInHand = 'harvest'; return; }
  if (insideRect(x, y, hitRects.buttons.sell)) { sellAll(); return; }
  if (insideRect(x, y, hitRects.buttons.endDay)) { endDay(); return; }
  if (insideRect(x, y, hitRects.buttons.endDayBtn)) { endDay(); return; }
  if (insideRect(x, y, hitRects.buttons.buyCan)) {
    if (buyCan(G.wallet)) soundCoins();
    else soundNope();
    return;
  }
  if (insideRect(x, y, hitRects.buttons.sound)) { toggleSound(); return; }
  // Buy seed buttons beside each inventory row.
  for (let i = 0; i < hitRects.buy.length; i += 1) {
    if (insideRect(x, y, hitRects.buy[i])) {
      if (buySeed(G.wallet, CROP_ORDER[i])) soundCoins();
      else soundNope();
      return;
    }
  }
  // A bed: act with the tool in hand.
  const bed = bedAt(x, y);
  if (bed >= 0) {
    focusBed = bed;
    actOnBed(bed);
  }
}

// Route a mouse move (hover highlight + gardener follows the bed).
function handleMove(x, y) {
  hoverBed = bedAt(x, y);
  if (hoverBed >= 0) focusBed = hoverBed;
}

// Route a key press.
function handleKey(key) {
  ensureAudio();
  if (key === 'r' || key === 'R') { restartRun(); return; }
  if (G.screen === 'title') {
    if (key === 'Enter' || key === ' ') startGame();
    return;
  }
  if (G.screen === 'dayend' || G.screen === 'season') {
    if (key === 'Enter' || key === ' ') nextFromSummary();
    return;
  }
  const digit = parseInt(key, 10);
  if (digit >= 1 && digit <= CROP_ORDER.length) {
    selectedSeed = CROP_ORDER[digit - 1];
    toolInHand = 'seed';
    return;
  }
  if (key === ' ') { toolInHand = 'water'; actOnBed(focusBed); return; }
  if (key === 'e' || key === 'E') { toolInHand = 'harvest'; actOnBed(focusBed); return; }
  if (key === 'n' || key === 'N') { endDay(); return; }
  if (key === 'm' || key === 'M') { toggleSound(); return; }
  if (key === 'ArrowRight' || key === 'ArrowLeft' || key === 'ArrowUp' || key === 'ArrowDown') {
    moveFocus(key);
  }
}

// Step the focus bed with the arrow keys, staying inside the grid.
function moveFocus(key) {
  let col = focusBed % BED_COLS;
  let row = Math.floor(focusBed / BED_COLS);
  if (key === 'ArrowRight') col = Math.min(BED_COLS - 1, col + 1);
  if (key === 'ArrowLeft') col = Math.max(0, col - 1);
  if (key === 'ArrowDown') row = Math.min(BED_ROWS - 1, row + 1);
  if (key === 'ArrowUp') row = Math.max(0, row - 1);
  focusBed = row * BED_COLS + col;
  hoverBed = focusBed;
}

// Wire the canvas and keyboard once the page loads.
function bindInput(canvas) {
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    handleClick(event.clientX - rect.left, event.clientY - rect.top);
  });
  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    handleMove(event.clientX - rect.left, event.clientY - rect.top);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === ' ') event.preventDefault();
    handleKey(event.key);
  });
}
