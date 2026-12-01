// Sunny Plot — screenshot scenes behind ?shot=garden|water|harvest|dayend.
// Each scene builds a real game state (real beds, real wallet, real day)
// and freezes the clock, so the frame is exactly what a short game
// really looks like — the same scene every time, no randomness.

function stageShot(name) {
  // Start from a fresh run, then dress the garden for the scene.
  resetRun();
  G.frozen = true;
  toolInHand = 'water';
  if (name === 'garden') {
    G.calendar.day = 3;
    G.calendar.dayTime = 30;
    G.wallet.coins = 34;
    G.wallet.seeds = { radish: 2, carrot: 3, sunflower: 1, pumpkin: 2 };
    G.well = 72;
    const plan = [
      ['radish', 2], ['carrot', 2.2], ['sunflower', 1], ['pumpkin', 0.4],
      ['radish', 2], ['carrot', 3], null, ['sunflower', 2.6],
      ['pumpkin', 0.2], ['radish', 1.2], ['carrot', 3], null,
    ];
    for (let i = 0; i < BED_COUNT; i += 1) {
      const bed = G.beds[i];
      if (plan[i]) {
        bed.crop = plan[i][0];
        bed.growth = plan[i][1];
      }
      bed.moisture = [88, 64, 42, 95, 70, 58, 40, 76, 33, 82, 61, 45][i];
    }
    selectedSeed = 'carrot';
    toolInHand = 'water';
    focusBed = 0;
    hoverBed = 0;
    G.screen = 'play';
    return;
  }
  if (name === 'water') {
    G.calendar.day = 2;
    G.calendar.dayTime = 18;
    G.wallet.coins = 18;
    G.well = 64;
    const plan = [
      ['radish', 1.1], ['carrot', 0.6], null, ['sunflower', 0.3],
      ['carrot', 1.8], null, ['radish', 0.4], ['pumpkin', 0.1],
      null, ['sunflower', 1.4], ['carrot', 0.9], null,
    ];
    for (let i = 0; i < BED_COUNT; i += 1) {
      const bed = G.beds[i];
      if (plan[i]) {
        bed.crop = plan[i][0];
        bed.growth = plan[i][1];
      }
      bed.moisture = [76, 52, 38, 90, 66, 44, 36, 58, 30, 71, 49, 41][i];
    }
    // The bed being watered right now, droplets falling.
    G.beds[4].moisture = 100;
    G.beds[4].justWatered = 1;
    focusBed = 4;
    hoverBed = 4;
    G.screen = 'play';
    return;
  }
  if (name === 'harvest') {
    G.calendar.day = 5;
    G.calendar.dayTime = 44;
    G.wallet.coins = 41;
    G.wallet.seeds = { radish: 1, carrot: 2, sunflower: 0, pumpkin: 1 };
    G.wallet.basket = { radish: 3, carrot: 2, sunflower: 1, pumpkin: 0 };
    G.well = 58;
    const plan = [
      ['radish', 2], ['carrot', 3], ['sunflower', 4], ['pumpkin', 1.2],
      ['radish', 2], ['carrot', 3], null, ['sunflower', 2.2],
      ['pumpkin', 0.6], ['radish', 2], ['carrot', 1.6], null,
    ];
    for (let i = 0; i < BED_COUNT; i += 1) {
      const bed = G.beds[i];
      if (plan[i]) {
        bed.crop = plan[i][0];
        bed.growth = plan[i][1];
      }
      bed.moisture = [84, 70, 66, 48, 90, 74, 40, 62, 36, 80, 55, 42][i];
    }
    selectedSeed = 'radish';
    toolInHand = 'harvest';
    focusBed = 1;
    hoverBed = 1;
    G.screen = 'play';
    return;
  }
  if (name === 'dayend') {
    G.calendar.day = 3;
    G.calendar.dayTime = 0;
    G.wallet.coins = 52;
    G.wallet.seeds = { radish: 2, carrot: 1, sunflower: 1, pumpkin: 0 };
    G.wallet.basket = { radish: 1, carrot: 0, sunflower: 0, pumpkin: 0 };
    G.well = 66;
    const plan = [
      ['radish', 2], ['carrot', 3], ['sunflower', 2.8], null,
      ['carrot', 1.4], null, ['radish', 0.8], ['pumpkin', 0.5],
      null, ['sunflower', 4], ['carrot', 3], null,
    ];
    for (let i = 0; i < BED_COUNT; i += 1) {
      const bed = G.beds[i];
      if (plan[i]) {
        bed.crop = plan[i][0];
        bed.growth = plan[i][1];
      }
      bed.moisture = [70, 62, 58, 44, 66, 40, 48, 52, 36, 74, 68, 42][i];
    }
    G.lastDay = 3;
    G.daySummary = {
      earned: 18,
      harvested: 4,
      watered: 6,
      ready: 2,
      tip: 'Tip: pumpkins pay best in Autumn — plant early!',
    };
    G.screen = 'dayend';
    return;
  }
  // Unknown shot name: plain garden, day 1.
  G.screen = 'play';
}

// The list of shot names the maker uses (see shots.json in the kit).
const SHOT_NAMES = ['garden', 'water', 'harvest', 'dayend'];
