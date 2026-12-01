// Sunny Plot — everything the player sees, drawn on one canvas.
// The layout: a top bar (coins, water, day, season calendar), the garden
// beds on the left, and a side panel on the right (seed inventory, tools,
// harvest basket, market stall). The gardener stands in the garden with
// the watering can in hand. Every clickable rectangle is published into
// hitRects (see input.js) as it is drawn.

const CANVAS_W = 1280;
const CANVAS_H = 720;

const GARDEN_X = 40;
const GARDEN_Y = 100;
const BED_W = 192;
const BED_H = 178;
const BED_GAP_X = 14;
const BED_GAP_Y = 14;

const PANEL_X = 886;
const PANEL_W = 354;

// Bed rectangle for grid position (col, row).
function bedRect(col, row) {
  return {
    x: GARDEN_X + col * (BED_W + BED_GAP_X),
    y: GARDEN_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

// Draw a rounded rectangle path (no fill yet).
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Draw one crop at a growth stage, centred at (cx, baseY).
function drawCrop(ctx, cropKey, stage, cx, baseY, t) {
  const crop = CROPS[cropKey];
  if (stage === 0) {
    ctx.fillStyle = '#5b3a22';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const sway = Math.sin(t * 2 + cx) * 2;
  if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx + sway, baseY - 22);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 9 + sway, baseY - 18, 9, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 9 + sway, baseY - 18, 9, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx + sway, baseY - 44);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, rot] of [[-14, -30, -0.6], [14, -34, 0.6], [-8, -14, -0.3], [10, -16, 0.3]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx + sway, baseY + dy, 12, 6, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(cx + sway, baseY - 50, 6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Stage 3: ready to harvest, fruit shown big, with a sparkle.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx + sway, baseY - 52);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  for (const [dx, dy, rot] of [[-18, -34, -0.6], [18, -38, 0.6], [-10, -16, -0.3], [12, -18, 0.3]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx + sway, baseY + dy, 14, 7, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  if (cropKey === 'sunflower') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(cx + sway, baseY - 62, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.arc(cx + sway, baseY - 62, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropKey === 'pumpkin') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.ellipse(cx + sway, baseY - 16, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85a10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + sway, baseY - 34);
    ctx.lineTo(cx + sway, baseY - 4);
    ctx.stroke();
  } else if (cropKey === 'carrot') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.moveTo(cx - 12 + sway, baseY - 34);
    ctx.lineTo(cx + 12 + sway, baseY - 34);
    ctx.lineTo(cx + sway, baseY - 6);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(cx + sway, baseY - 18, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7e8e8';
    ctx.beginPath();
    ctx.arc(cx - 5 + sway, baseY - 22, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sparkle above a ready crop.
  const tw = 0.5 + 0.5 * Math.sin(t * 4 + cx);
  ctx.fillStyle = `rgba(255, 240, 150, ${0.5 + 0.5 * tw})`;
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦', cx + 30, baseY - 58);
}

// Draw the gardener standing at (x, y) holding the watering can.
// The can is always in hand, tilted when watering.
function drawGardener(ctx, x, y, watering, t) {
  const bob = Math.sin(t * 2) * 1.5;
  // Legs and boots.
  ctx.fillStyle = '#4a6fa5';
  ctx.fillRect(x - 12, y - 26 + bob, 9, 26);
  ctx.fillRect(x + 3, y - 26 + bob, 9, 26);
  ctx.fillStyle = '#5b3a22';
  ctx.fillRect(x - 14, y - 4, 13, 6);
  ctx.fillRect(x + 1, y - 4, 13, 6);
  // Body: green overalls.
  ctx.fillStyle = '#5a8f3c';
  roundRectPath(ctx, x - 16, y - 62 + bob, 32, 40, 8);
  ctx.fill();
  // Head with straw hat.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(x, y - 74 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(x, y - 82 + bob, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 11, y - 96 + bob, 22, 12);
  // Arm + watering can, tilted forward while watering.
  const tilt = watering ? -0.5 : -0.15;
  ctx.save();
  ctx.translate(x + 14, y - 52 + bob);
  ctx.rotate(tilt);
  ctx.strokeStyle = '#f2c79b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(16, 6);
  ctx.stroke();
  ctx.fillStyle = '#3f8fd2';
  roundRectPath(ctx, 12, -8, 26, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#2f6da3';
  ctx.fillRect(34, -4, 12, 4);
  ctx.beginPath();
  ctx.arc(48, 2, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Water droplets while watering.
  if (watering) {
    ctx.fillStyle = 'rgba(120, 190, 255, 0.9)';
    for (let i = 0; i < 5; i += 1) {
      const dy = ((t * 90 + i * 18) % 46);
      ctx.beginPath();
      ctx.arc(x + 52 + (i % 2) * 8, y - 40 + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Draw the season calendar strip: 10 day cells, current day highlighted.
function drawCalendar(ctx, x, y, day, seasonName) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundRectPath(ctx, x, y, 268, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2f25';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(seasonName, x + 8, y + 21);
  const current = dayInSeason(day);
  for (let i = 0; i < DAYS_PER_SEASON; i += 1) {
    const cx = x + 74 + i * 19;
    ctx.fillStyle = i + 1 === current ? '#e8701e' : (i + 1 < current ? '#8bc34a' : '#d8cbb2');
    roundRectPath(ctx, cx, y + 7, 16, 20, 3);
    ctx.fill();
    ctx.fillStyle = i + 1 === current ? '#fff' : '#4a3a28';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), cx + 8, y + 21);
  }
}

// Draw the top bar: title, coins, water, day, calendar, day progress.
function drawTopBar(ctx, t) {
  const seasonName = seasonOf(G.calendar.day);
  ctx.fillStyle = 'rgba(58, 47, 37, 0.85)';
  ctx.fillRect(0, 0, CANVAS_W, 72);
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('☀ SUNNY PLOT', 20, 32);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Day ' + G.calendar.day + ' of ' + TOTAL_DAYS, 20, 56);
  // Coins.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(268, 28, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d00';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('¢', 268, 33);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(String(G.wallet.coins), 288, 35);
  // Water level (shared well).
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('WELL', 340, 22);
  ctx.fillStyle = '#2f6da3';
  roundRectPath(ctx, 340, 28, 110, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7cc4ff';
  roundRectPath(ctx, 340, 28, 110 * (G.well / 100), 14, 7);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(Math.round(G.well) + '%', 456, 40);
  // Season calendar strip.
  drawCalendar(ctx, 560, 18, G.calendar.day, seasonName);
  // Day progress bar.
  const progress = G.calendar.dayTime / DAY_LENGTH_SECONDS;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(880, 30, 200, 8);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(880, 30, 200 * Math.min(1, progress), 8);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DAYLIGHT', 880, 22);
  ctx.fillText('END DAY [N]', 880, 58);
  // Sound toggle.
  ctx.fillStyle = audioOn ? '#8bc34a' : '#999';
  roundRectPath(ctx, 1100, 18, 120, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(audioOn ? '♪ SOUND ON' : '♪ MUTED', 1160, 40);
  hitRects.buttons.sound = { x: 1100, y: 18, w: 120, h: 34 };
  hitRects.buttons.endDay = { x: 880, y: 44, w: 200, h: 24 };
}

// Draw one garden bed with its soil, moisture and crop.
function drawBed(ctx, index, t) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  const rect = bedRect(col, row);
  const bed = G.beds[index];
  const hovered = index === hoverBed || index === focusBed;
  // Soil mound: darker when wet.
  const wet = bed.moisture / 100;
  ctx.fillStyle = hovered ? '#8a5a34' : '#6b4a2f';
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.fillStyle = wet > 0.55 ? '#4e3319' : (wet > 0.2 ? '#5d4026' : '#7a5636');
  roundRectPath(ctx, rect.x + 8, rect.y + 8, rect.w - 16, rect.h - 34, 8);
  ctx.fill();
  // Soil rows.
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 14, rect.y + 8 + i * 32);
    ctx.lineTo(rect.x + rect.w - 14, rect.y + 8 + i * 32);
    ctx.stroke();
  }
  // Crop or empty-bed hint.
  const cx = rect.x + rect.w / 2;
  const baseY = rect.y + rect.h - 52;
  if (bed.crop) {
    drawCrop(ctx, bed.crop, cropStage(CROPS[bed.crop], bed.growth), cx, baseY, t);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', cx, baseY - 10);
    ctx.fillText('click to plant', cx, baseY + 10);
  }
  // Moisture bar along the bed's bottom.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(rect.x + 12, rect.y + rect.h - 22, rect.w - 24, 10);
  ctx.fillStyle = bed.moisture >= MOISTURE_WATERED ? '#4da3ff' : (bed.moisture >= MOISTURE_DAMP ? '#9ecfff' : '#c9a06a');
  ctx.fillRect(rect.x + 12, rect.y + rect.h - 22, (rect.w - 24) * (bed.moisture / 100), 10);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('water ' + Math.round(bed.moisture) + '%', rect.x + 12, rect.y + rect.h - 26);
  // Ready badge.
  if (bed.crop && cropStage(CROPS[bed.crop], bed.growth) >= 3) {
    ctx.fillStyle = '#ffd94d';
    roundRectPath(ctx, rect.x + rect.w - 78, rect.y + 10, 68, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#7a4d00';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY!', rect.x + rect.w - 44, rect.y + 25);
  }
  // Watering droplets over a freshly watered bed.
  if (bed.justWatered > 0) {
    ctx.fillStyle = 'rgba(120, 190, 255, 0.9)';
    for (let i = 0; i < 6; i += 1) {
      const dy = ((t * 120 + i * 22) % 60);
      ctx.beginPath();
      ctx.arc(rect.x + 30 + i * 26, rect.y + 20 + dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  hitRects.beds[index] = rect;
}

// Draw the side panel: seeds, tools, basket, market, end day.
function drawPanel(ctx) {
  ctx.fillStyle = 'rgba(58, 47, 37, 0.88)';
  roundRectPath(ctx, PANEL_X, 90, PANEL_W, 600, 14);
  ctx.fill();
  let y = 118;
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 SEEDS  (keys 1-4)', PANEL_X + 16, y);
  y += 12;
  hitRects.seeds = [];
  hitRects.buy = [];
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const key = CROP_ORDER[i];
    const crop = CROPS[key];
    const rowY = y + i * 46;
    const selected = selectedSeed === key && toolInHand === 'seed';
    ctx.fillStyle = selected ? '#4da34d' : 'rgba(255,255,255,0.12)';
    roundRectPath(ctx, PANEL_X + 12, rowY, PANEL_W - 24, 40, 8);
    ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(PANEL_X + 34, rowY + 20, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.seedIcon, PANEL_X + 34, rowY + 25);
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, PANEL_X + 54, rowY + 19);
    ctx.fillStyle = '#cfe8c0';
    ctx.font = '13px sans-serif';
    ctx.fillText(crop.days + 'd · sells ' + crop.sellPrice + '¢' + (crop.season === seasonOf(G.calendar.day) ? ' +' + SEASON_BONUS + ' in ' + crop.season : ''), PANEL_X + 54, rowY + 34);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('x' + G.wallet.seeds[key], PANEL_X + PANEL_W - 74, rowY + 25);
    // Buy button.
    ctx.fillStyle = G.wallet.coins >= crop.seedPrice ? '#e8701e' : '#777';
    roundRectPath(ctx, PANEL_X + PANEL_W - 66, rowY + 6, 52, 28, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BUY ' + crop.seedPrice + '¢', PANEL_X + PANEL_W - 40, rowY + 24);
    hitRects.seeds.push({ x: PANEL_X + 12, y: rowY, w: PANEL_W - 24, h: 40 });
    hitRects.buy.push({ x: PANEL_X + PANEL_W - 66, y: rowY + 6, w: 52, h: 28 });
  }
  y += CROP_ORDER.length * 46 + 18;
  // Tools.
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🧺 TOOLS', PANEL_X + 16, y);
  y += 10;
  const toolBtn = (label, active, rect) => {
    ctx.fillStyle = active ? '#3f8fd2' : 'rgba(255,255,255,0.14)';
    roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + 24);
  };
  const canRect = { x: PANEL_X + 12, y, w: 160, h: 36 };
  const harvRect = { x: PANEL_X + 182, y, w: 160, h: 36 };
  toolBtn('💧 ' + CANS[G.wallet.can].name, toolInHand === 'water', canRect);
  toolBtn('🧺 Harvest [E]', toolInHand === 'harvest', harvRect);
  hitRects.buttons.can = canRect;
  hitRects.buttons.harvest = harvRect;
  y += 52;
  if (G.wallet.can === 'tin') {
    ctx.fillStyle = '#cfe8c0';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Brass Can (25¢) waters neighbours too —', PANEL_X + 16, y);
    y += 16;
    ctx.fillText('buy it at the market below.', PANEL_X + 16, y);
    y += 22;
  }
  // Harvest basket + market stall.
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('🧺 HARVEST BASKET', PANEL_X + 16, y);
  y += 8;
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  const parts = [];
  for (const key of CROP_ORDER) {
    if (G.wallet.basket[key] > 0) parts.push(CROPS[key].name + ' x' + G.wallet.basket[key]);
  }
  ctx.fillText(parts.length ? parts.join(' · ') : 'empty — harvest ready crops', PANEL_X + 16, y + 14);
  y += 40;
  const sellRect = { x: PANEL_X + 12, y, w: PANEL_W - 24, h: 40 };
  ctx.fillStyle = basketCount(G.wallet) > 0 ? '#4da34d' : '#777';
  roundRectPath(ctx, sellRect.x, sellRect.y, sellRect.w, sellRect.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SELL HARVEST AT MARKET', PANEL_X + PANEL_W / 2, y + 26);
  hitRects.buttons.sell = sellRect;
  y += 58;
  // Market extras: brass can.
  if (G.wallet.can === 'tin') {
    const canBuyRect = { x: PANEL_X + 12, y, w: PANEL_W - 24, h: 34 };
    ctx.fillStyle = G.wallet.coins >= CANS.brass.price ? '#e8701e' : '#777';
    roundRectPath(ctx, canBuyRect.x, canBuyRect.y, canBuyRect.w, canBuyRect.h, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BUY BRASS CAN — 25¢', PANEL_X + PANEL_W / 2, y + 22);
    hitRects.buttons.buyCan = canBuyRect;
    y += 46;
  } else {
    hitRects.buttons.buyCan = null;
  }
  // End day button.
  const endRect = { x: PANEL_X + 12, y, w: PANEL_W - 24, h: 44 };
  ctx.fillStyle = '#8bc34a';
  roundRectPath(ctx, endRect.x, endRect.y, endRect.w, endRect.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 END DAY  [N]', PANEL_X + PANEL_W / 2, y + 28);
  hitRects.buttons.endDayBtn = endRect;
  y += 62;
  ctx.fillStyle = '#d8cbb2';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Click a bed to plant / water / harvest.', PANEL_X + 16, y);
  ctx.fillText('1-4 seeds · Space water · E harvest', PANEL_X + 16, y + 18);
  ctx.fillText('N end day · R restart · M sound', PANEL_X + 16, y + 36);
}

// Draw the title screen over the garden.
function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff8e1';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('☀ SUNNY PLOT', CANVAS_W / 2, 190);
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('A tiny garden, a whole season', CANVAS_W / 2, 232);
  ctx.fillStyle = '#fff';
  ctx.font = '19px sans-serif';
  ctx.fillText('Plant seeds, water the beds, harvest the crops and sell them', CANVAS_W / 2, 300);
  ctx.fillText('at the market. Grow through Spring, Summer and Autumn —', CANVAS_W / 2, 328);
  ctx.fillText('30 days to earn as much as you can.', CANVAS_W / 2, 356);
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Mouse: click beds, seeds and buttons', CANVAS_W / 2, 404);
  ctx.fillText('1-4 seeds · Space water · E harvest · N end day', CANVAS_W / 2, 432);
  const startRect = { x: CANVAS_W / 2 - 140, y: 460, w: 280, h: 64 };
  ctx.fillStyle = '#4da34d';
  roundRectPath(ctx, startRect.x, startRect.y, startRect.w, startRect.h, 14);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('▶  START GARDENING', CANVAS_W / 2, 500);
  hitRects.buttons.start = startRect;
}

// Draw the day-end summary panel.
function drawDayEnd(ctx) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const px = CANVAS_W / 2 - 260;
  const py = 170;
  ctx.fillStyle = '#fff8e1';
  roundRectPath(ctx, px, py, 520, 300, 16);
  ctx.fill();
  ctx.fillStyle = '#3a2f25';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DAY ' + G.lastDay + ' COMPLETE', CANVAS_W / 2, py + 52);
  ctx.font = '20px sans-serif';
  ctx.fillText('earned ' + G.daySummary.earned + ' coins · harvested ' + G.daySummary.harvested, CANVAS_W / 2, py + 104);
  ctx.fillText('watered ' + G.daySummary.watered + ' beds · ' + G.daySummary.ready + ' crops still ready', CANVAS_W / 2, py + 136);
  ctx.fillText('coins now: ' + G.wallet.coins + '¢  ·  seeds left: ' + seedCount(G.wallet), CANVAS_W / 2, py + 168);
  ctx.fillStyle = '#4da34d';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(G.daySummary.tip, CANVAS_W / 2, py + 210);
  const againRect = { x: CANVAS_W / 2 - 130, y: py + 228, w: 260, h: 48 };
  ctx.fillStyle = '#e8701e';
  roundRectPath(ctx, againRect.x, againRect.y, againRect.w, againRect.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('NEXT DAY  ▶', CANVAS_W / 2, py + 258);
  hitRects.buttons.again = againRect;
}

// Draw the season-complete screen.
function drawSeasonEnd(ctx) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.65)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const px = CANVAS_W / 2 - 280;
  const py = 150;
  ctx.fillStyle = '#fff8e1';
  roundRectPath(ctx, px, py, 560, 340, 16);
  ctx.fill();
  ctx.fillStyle = '#3a2f25';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌻 SEASON COMPLETE!', CANVAS_W / 2, py + 56);
  ctx.font = '21px sans-serif';
  ctx.fillText('30 days of gardening, done.', CANVAS_W / 2, py + 100);
  ctx.fillText('Total earned: ' + G.wallet.earnedToday + ' coins in all', CANVAS_W / 2, py + 140);
  ctx.fillText('Total harvested: ' + G.wallet.harvestedToday + ' crops', CANVAS_W / 2, py + 172);
  ctx.fillText('Coins in pocket: ' + G.wallet.coins + '¢', CANVAS_W / 2, py + 204);
  ctx.fillStyle = '#4da34d';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('Thanks for tending the Sunny Plot garden!', CANVAS_W / 2, py + 246);
  const againRect = { x: CANVAS_W / 2 - 130, y: py + 268, w: 260, h: 48 };
  ctx.fillStyle = '#e8701e';
  roundRectPath(ctx, againRect.x, againRect.y, againRect.w, againRect.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('↻  PLAY AGAIN', CANVAS_W / 2, py + 298);
  hitRects.buttons.again = againRect;
}

// Full frame: sky, garden, gardener, panel, overlays.
function render(ctx, t) {
  hitRects = { beds: [], seeds: [], buy: [], buttons: {} };
  const palette = seasonPalette(seasonOf(G.calendar.day));
  // Sky and sun.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = palette.sun;
  ctx.beginPath();
  ctx.arc(1150, 130, 44, 0, Math.PI * 2);
  ctx.fill();
  // Grass.
  ctx.fillStyle = palette.grass;
  ctx.fillRect(0, 84, CANVAS_W, CANVAS_H - 84);
  ctx.fillStyle = palette.grassDark;
  for (let i = 0; i < 40; i += 1) {
    const gx = (i * 97) % CANVAS_W;
    const gy = 100 + ((i * 53) % 580);
    ctx.fillRect(gx, gy, 3, 10);
  }
  // Fence along the back of the garden.
  ctx.fillStyle = '#8a6d4b';
  for (let i = 0; i < 12; i += 1) {
    ctx.fillRect(36 + i * 72, 84, 8, 22);
  }
  ctx.fillRect(30, 92, 860, 6);
  // Beds.
  for (let i = 0; i < BED_COUNT; i += 1) drawBed(ctx, i, t);
  // Gardener beside the focused bed, can in hand.
  const focusRect = bedRect(focusBed % BED_COLS, Math.floor(focusBed / BED_COLS));
  const watering = toolInHand === 'water' && G.beds[focusBed] && G.beds[focusBed].justWatered > 0;
  drawGardener(ctx, focusRect.x + focusRect.w - 8, focusRect.y + focusRect.h + 6, watering, t);
  drawTopBar(ctx, t);
  drawPanel(ctx);
  if (G.screen === 'title') drawTitle(ctx, t);
  else if (G.screen === 'dayend') drawDayEnd(ctx);
  else if (G.screen === 'season') drawSeasonEnd(ctx);
}
