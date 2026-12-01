// Sunny Plot — the garden beds and their soil moisture.
// The garden is a 4 by 3 grid of beds. Each bed holds one crop (or nothing)
// and a moisture level from 0 to 100. Watering a bed fills it; moisture
// drains a little every in-game hour and a lot overnight, so water carries
// between days only when the player keeps up with it.

const BED_COLS = 4;
const BED_ROWS = 3;
const BED_COUNT = BED_COLS * BED_ROWS;

// Moisture lost per in-game hour, and overnight when the day ends.
const MOISTURE_PER_HOUR = 4;
const MOISTURE_OVERNIGHT = 35;

// A bed counts as watered above this moisture, damp below it.
const MOISTURE_WATERED = 55;
const MOISTURE_DAMP = 20;

// A fresh bed with no crop in it.
function emptyBed() {
  return { crop: null, growth: 0, moisture: 40, justWatered: 0 };
}

// The whole garden, beds laid out left to right, top to bottom.
function newGarden() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i += 1) beds.push(emptyBed());
  return beds;
}

// Plant a seed in an empty bed. Returns true when it took.
function plantSeed(beds, index, cropKey) {
  const bed = beds[index];
  if (!bed || bed.crop) return false;
  bed.crop = cropKey;
  bed.growth = 0;
  bed.justWatered = 0;
  return true;
}

// Water one bed: moisture to full, and mark it freshly watered so the
// watering animation can play for a moment.
function waterBed(beds, index) {
  const bed = beds[index];
  if (!bed) return false;
  bed.moisture = 100;
  bed.justWatered = 1;
  return true;
}

// Harvest a ready crop. Returns its crop key, or null when not ready.
function harvestBed(beds, index) {
  const bed = beds[index];
  if (!bed || !bed.crop) return null;
  const crop = CROPS[bed.crop];
  if (cropStage(crop, bed.growth) < 3) return null;
  const key = bed.crop;
  bed.crop = null;
  bed.growth = 0;
  bed.justWatered = 0;
  return key;
}

// Advance every bed by some in-game hours: moisture drains, and watered
// crops grow. Returns how many crops reached the ready stage this tick.
function tickBeds(beds, hours) {
  let newlyReady = 0;
  for (const bed of beds) {
    if (bed.justWatered > 0) bed.justWatered = Math.max(0, bed.justWatered - hours * 0.02);
    bed.moisture = Math.max(0, bed.moisture - MOISTURE_PER_HOUR * hours);
    if (!bed.crop) continue;
    const crop = CROPS[bed.crop];
    const before = cropStage(crop, bed.growth);
    if (bed.moisture >= MOISTURE_WATERED) bed.growth += GROWTH_WATERED * hours;
    else if (bed.moisture >= MOISTURE_DAMP) bed.growth += GROWTH_DAMP * hours;
    bed.growth = Math.min(crop.days, bed.growth);
    if (before < 3 && cropStage(crop, bed.growth) >= 3) newlyReady += 1;
  }
  return newlyReady;
}

// Overnight: moisture drops hard, then the day's growth is already counted.
function overnightBeds(beds) {
  for (const bed of beds) {
    bed.moisture = Math.max(0, bed.moisture - MOISTURE_OVERNIGHT);
    bed.justWatered = 0;
  }
}

// Count beds by state, for the day-end summary and the HUD.
function bedCounts(beds) {
  let planted = 0;
  let ready = 0;
  let thirsty = 0;
  for (const bed of beds) {
    if (!bed.crop) continue;
    planted += 1;
    if (cropStage(CROPS[bed.crop], bed.growth) >= 3) ready += 1;
    else if (bed.moisture < MOISTURE_DAMP) thirsty += 1;
  }
  return { planted, ready, thirsty };
}
