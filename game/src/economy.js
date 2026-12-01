// Sunny Plot — coins, seeds, harvest basket and the market stall.
// The player starts with a few coins and a small pouch of seeds. Selling
// the harvest at the market stall earns coins, and coins buy more seeds or
// a better watering can. The stall sells whatever the basket holds.

const START_COINS = 12;
const START_SEEDS = { radish: 3, carrot: 2, sunflower: 1, pumpkin: 1 };

// The brass can waters a bed and its neighbours a little; the tin can
// waters one bed only. The can is bought once and kept.
const CANS = {
  tin: { name: 'Tin Can', price: 0, spread: 0 },
  brass: { name: 'Brass Can', price: 25, spread: 1 },
};

// Fresh wallet: coins, seeds, harvest basket, and the can in hand.
function newWallet() {
  return {
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    basket: { radish: 0, carrot: 0, sunflower: 0, pumpkin: 0 },
    can: 'tin',
    earnedToday: 0,
    harvestedToday: 0,
  };
}

// Buy one seed of a crop. Returns true when the coins covered it.
function buySeed(wallet, cropKey) {
  const price = CROPS[cropKey].seedPrice;
  if (wallet.coins < price) return false;
  wallet.coins -= price;
  wallet.seeds[cropKey] += 1;
  return true;
}

// Buy the brass can. Returns true when the coins covered it.
function buyCan(wallet) {
  if (wallet.can === 'brass') return false;
  if (wallet.coins < CANS.brass.price) return false;
  wallet.coins -= CANS.brass.price;
  wallet.can = 'brass';
  return true;
}

// Drop a harvested crop into the basket.
function addHarvest(wallet, cropKey) {
  wallet.basket[cropKey] += 1;
  wallet.harvestedToday += 1;
}

// Sell everything in the basket at the stall. Returns the coins earned.
function sellBasket(wallet, seasonName) {
  let earned = 0;
  for (const key of CROP_ORDER) {
    const count = wallet.basket[key];
    if (!count) continue;
    earned += count * cropSellPrice(key, seasonName);
    wallet.basket[key] = 0;
  }
  wallet.coins += earned;
  wallet.earnedToday += earned;
  return earned;
}

// How many crops sit in the basket right now.
function basketCount(wallet) {
  let total = 0;
  for (const key of CROP_ORDER) total += wallet.basket[key];
  return total;
}

// How many seeds of all kinds the player still holds.
function seedCount(wallet) {
  let total = 0;
  for (const key of CROP_ORDER) total += wallet.seeds[key];
  return total;
}
