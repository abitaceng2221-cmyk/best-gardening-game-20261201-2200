// Sunny Plot — game state, day flow and actions.
// One day is a short shift in the garden: the clock runs, crops grow
// while their beds hold water, and the day ends on its own or when the
// player ends it. The run lasts 30 days, Spring through Autumn.

const HOURS_PER_DAY = 12;
const WATER_PER_BED = 6;
const WELL_OVERNIGHT = 40;

// The whole game state. resetRun() builds a fresh one.
let G = null;

// How many beds the player watered today (for the day-end summary).
let wateredToday = 0;

// Build a fresh run: title screen, new garden, new wallet, day 1.
function resetRun() {
  G = {
    screen: 'title',
    beds: newGarden(),
    wallet: newWallet(),
    calendar: newCalendar(),
    well: 80,
    lastDay: 0,
    daySummary: null,
    frozen: false,
  };
  wateredToday = 0;
  toolInHand = 'water';
  selectedSeed = 'radish';
  hoverBed = -1;
  focusBed = 0;
}

// Start playing from the title screen.
function startGame() {
  resetRun();
  G.screen = 'play';
  soundPlant();
}

// Restart the whole run (R key, or Play Again).
function restartRun() {
  resetRun();
  G.screen = 'play';
}

// Act on one bed with the tool in hand.
function actOnBed(index) {
  if (G.screen !== 'play') return;
  const bed = G.beds[index];
  if (!bed) return;
  if (toolInHand === 'seed') {
    if (!bed.crop && G.wallet.seeds[selectedSeed] > 0) {
      plantSeed(G.beds, index, selectedSeed);
      G.wallet.seeds[selectedSeed] -= 1;
      soundPlant();
    } else {
      soundNope();
    }
    return;
  }
  if (toolInHand === 'water') {
    if (G.well < WATER_PER_BED) { soundNope(); return; }
    waterBed(G.beds, index);
    G.well -= WATER_PER_BED;
    wateredToday += 1;
    // The brass can splashes the neighbours a little too.
    if (G.wallet.can === 'brass') {
      const col = index % BED_COLS;
      const row = Math.floor(index / BED_COLS);
      for (const [dc, dr] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const c = col + dc;
        const r = row + dr;
        if (c < 0 || c >= BED_COLS || r < 0 || r >= BED_ROWS) continue;
        const other = G.beds[r * BED_COLS + c];
        other.moisture = Math.min(100, other.moisture + 30);
      }
    }
    soundWater();
    return;
  }
  if (toolInHand === 'harvest') {
    const key = harvestBed(G.beds, index);
    if (key) {
      addHarvest(G.wallet, key);
      soundHarvest();
    } else {
      soundNope();
    }
    return;
  }
}

// Sell the whole basket at the market stall.
function sellAll() {
  if (G.screen !== 'play') return;
  const earned = sellBasket(G.wallet, seasonOf(G.calendar.day));
  if (earned > 0) soundCoins();
  else soundNope();
}

// End the day: moisture drops overnight, the well refills a little,
// the summary is written, and the next day begins (or the season ends).
function endDay() {
  if (G.screen !== 'play') return;
  const counts = bedCounts(G.beds);
  overnightBeds(G.beds);
  G.well = Math.min(100, G.well + WELL_OVERNIGHT);
  G.lastDay = G.calendar.day;
  G.daySummary = {
    earned: G.wallet.earnedToday,
    harvested: G.wallet.harvestedToday,
    watered: wateredToday,
    ready: counts.ready,
    tip: dayTip(),
  };
  G.wallet.earnedToday = 0;
  G.wallet.harvestedToday = 0;
  wateredToday = 0;
  nextDay(G.calendar);
  soundDayEnd();
  G.screen = runOver(G.calendar) ? 'season' : 'dayend';
}

// A short tip for the day-end panel, based on the season ahead.
function dayTip() {
  const seasonName = seasonOf(G.calendar.day);
  if (seasonName === 'Spring') return 'Tip: radishes love Spring — quick coins!';
  if (seasonName === 'Summer') return 'Tip: carrots and sunflowers pay extra in Summer.';
  return 'Tip: pumpkins pay best in Autumn — plant early!';
}

// Move on from a summary screen.
function nextFromSummary() {
  if (G.screen === 'dayend') G.screen = 'play';
  else if (G.screen === 'season') restartRun();
}

// One frame: advance the clock and the beds, then draw.
let lastTime = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000 || 0);
  lastTime = now;
  if (G.screen === 'play' && !G.frozen) {
    if (tickCalendar(G.calendar, dt)) endDay();
    else tickBeds(G.beds, dt * (HOURS_PER_DAY / DAY_LENGTH_SECONDS));
  }
  const ctx = document.getElementById('game').getContext('2d');
  render(ctx, now / 1000);
  requestAnimationFrame(frame);
}

// Boot: fresh state, optional ?shot= scene, input, loop.
function boot() {
  resetRun();
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot && SHOT_NAMES.includes(shot)) stageShot(shot);
  const canvas = document.getElementById('game');
  bindInput(canvas);
  requestAnimationFrame(frame);
}

window.addEventListener('load', boot);
