// Sunny Plot — days, seasons and the calendar strip.
// A run lasts 30 days: ten days of Spring, ten of Summer, ten of Autumn.
// Each day is a short shift in the garden; the season's palette changes
// with it, and the calendar strip at the top always shows where the
// player is in the season. Crops planted in their favourite season
// sell for a bonus (see crops.js).

const DAYS_PER_SEASON = 10;
const SEASONS = ['Spring', 'Summer', 'Autumn'];
const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length;

// How long a day lasts in real seconds before it ends on its own.
const DAY_LENGTH_SECONDS = 75;

// The season a day number belongs to (days are 1-based).
function seasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

// The day's number inside its season (1..10), for the calendar strip.
function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

// The palette of a season: sky, grass, soil and light.
function seasonPalette(seasonName) {
  if (seasonName === 'Summer') {
    return {
      skyTop: '#7ec8ee', skyBottom: '#cfeef7',
      grass: '#79c25f', grassDark: '#5da347',
      soil: '#6b4a2f', soilDark: '#54371f',
      sun: '#ffd94d', accent: '#e8701e',
    };
  }
  if (seasonName === 'Autumn') {
    return {
      skyTop: '#f2a65a', skyBottom: '#fbe3b8',
      grass: '#c9a24a', grassDark: '#a9853a',
      soil: '#6b4a2f', soilDark: '#54371f',
      sun: '#ff9d45', accent: '#b34a1e',
    };
  }
  return {
    skyTop: '#8fd3f4', skyBottom: '#e8f7e3',
    grass: '#86cc6d', grassDark: '#68ad52',
    soil: '#6b4a2f', soilDark: '#54371f',
    sun: '#ffe066', accent: '#4da34d',
  };
}

// Fresh calendar state: day 1 of Spring.
function newCalendar() {
  return { day: 1, dayTime: 0 };
}

// Advance the clock by dt seconds. Returns true when the day ran out.
function tickCalendar(calendar, dt) {
  calendar.dayTime += dt;
  return calendar.dayTime >= DAY_LENGTH_SECONDS;
}

// Move to the next day, resetting the clock. Returns the new day number.
function nextDay(calendar) {
  calendar.day += 1;
  calendar.dayTime = 0;
  return calendar.day;
}

// True once the last day of Autumn is over.
function runOver(calendar) {
  return calendar.day > TOTAL_DAYS;
}
