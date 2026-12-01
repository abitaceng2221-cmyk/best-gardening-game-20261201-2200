// Sunny Plot — crop definitions and growth stages.
// Every crop grows through four visible stages: seed, sprout, growing, ready.
// A crop only advances while its bed holds moisture, and it advances faster
// when freshly watered. Each crop pays off on its own schedule: radishes are
// quick and cheap, pumpkins are slow and worth the wait.
const CROPS = {
  radish: {
    name: 'Radish',
    days: 2,
    seedPrice: 2,
    sellPrice: 6,
    season: 'Spring',
    color: '#e25563',
    leaf: '#4da34d',
    seedIcon: 'R',
  },
  carrot: {
    name: 'Carrot',
    days: 3,
    seedPrice: 4,
    sellPrice: 12,
    season: 'Summer',
    color: '#ef8b2c',
    leaf: '#3f9142',
    seedIcon: 'C',
  },
  sunflower: {
    name: 'Sunflower',
    days: 4,
    seedPrice: 6,
    sellPrice: 20,
    season: 'Summer',
    color: '#f2c230',
    leaf: '#4a7d3a',
    seedIcon: 'S',
  },
  pumpkin: {
    name: 'Pumpkin',
    days: 5,
    seedPrice: 8,
    sellPrice: 30,
    season: 'Autumn',
    color: '#e8701e',
    leaf: '#2f7d32',
    seedIcon: 'P',
  },
};

// The order seeds appear in the inventory bar; keys 1-4 select them.
const CROP_ORDER = ['radish', 'carrot', 'sunflower', 'pumpkin'];

// Stage names shown under a bed when the player hovers it.
const STAGE_NAMES = ['seed', 'sprout', 'growing', 'ready'];

// How many growth points a crop needs before its stage ticks up.
const GROWTH_PER_STAGE = 1;

// A watered bed grows this much per in-game hour; a dry bed grows nothing.
const GROWTH_WATERED = 0.5;
const GROWTH_DAMP = 0.22;

// A crop planted in its favourite season sells for this much extra.
const SEASON_BONUS = 4;

// Stage of a crop from its accumulated growth points (0..days).
function cropStage(crop, growth) {
  const per = crop.days / 4;
  const stage = Math.min(3, Math.floor(growth / per));
  return stage;
}

// Coins a harvested crop sells for, season bonus included.
function cropSellPrice(cropKey, seasonName) {
  const crop = CROPS[cropKey];
  return crop.sellPrice + (crop.season === seasonName ? SEASON_BONUS : 0);
}
