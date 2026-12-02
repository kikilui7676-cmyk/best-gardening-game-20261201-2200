// Sunnybrook Acres — the painter. One canvas, 1280x720 logical pixels, scaled to the
// window. Everything is drawn from shapes: soil beds, procedural crops at five growth
// stages, the gardener with a watering can in hand, the farm around the garden, and
// the HUD — seed and harvest inventories, the season calendar, quests and toolbelt.
import { CROPS, DECOR, FIELD, FONT, GRID, PALETTE, QUESTS, RECIPES, SEASONS, TOOLS } from './data.js';
import { cropById, totalStages } from './world.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_SHOP = 3;
export const SCREEN_KITCHEN = 4;
export const SCREEN_HELP = 5;
export const SCREEN_FESTIVAL = 6;

const SEASON_TINTS = {
  spring: ['#aee3f5', '#d8f3c0'],
  summer: ['#8fd4f7', '#ffe9a8'],
  autumn: ['#f7c98b', '#f2a35e'],
  winter: ['#c9d9e8', '#eef3f7'],
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop plant at (cx, baseY) with the given stage (0..4). */
function drawCrop(ctx, crop, stage, cx, baseY, t) {
  const sway = Math.sin(t * 1.4 + cx * 0.05) * 2;
  if (stage === 0) {
    ctx.fillStyle = '#5a3d24';
    ellipse(ctx, cx - 4, baseY - 2, 3, 2);
    ellipse(ctx, cx + 5, baseY - 3, 3, 2);
    ellipse(ctx, cx, baseY - 1, 3, 2);
    return;
  }
  const h = [10, 18, 30, 38, 42][stage] * (crop.id === 'corn' || crop.id === 'sunflower' ? 1.5 : crop.id === 'pumpkin' || crop.id === 'watermelon' ? 0.7 : 1);
  const top = baseY - h;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway, baseY - h * 0.6, cx + sway, top);
  ctx.stroke();
  if (stage === 1) {
    leaf(ctx, cx, baseY - 6, 12, -0.7, crop.leaf);
    leaf(ctx, cx, baseY - 6, 12, -2.4, crop.leaf);
    return;
  }
  leaf(ctx, cx, baseY - h * 0.45, 16, -0.6, crop.leaf);
  leaf(ctx, cx, baseY - h * 0.6, 16, -2.5, crop.leaf);
  leaf(ctx, cx, baseY - h * 0.3, 14, -1.2, crop.leaf);
  if (stage === 2) return;
  if (stage === 3) {
    // Flowering: small white/yellow blossoms.
    ctx.fillStyle = crop.id === 'sunflower' ? '#ffd54f' : '#ffffff';
    for (const [ox, oy] of [[-8, -h * 0.8], [6, -h * 0.9], [0, -h * 0.7]]) {
      ctx.beginPath(); ctx.arc(cx + ox + sway * 0.5, baseY + oy, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2b705';
      ctx.beginPath(); ctx.arc(cx + ox + sway * 0.5, baseY + oy, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.id === 'sunflower' ? '#ffd54f' : '#ffffff';
    }
    return;
  }
  // Ripe: fruit in the crop's colour.
  if (crop.id === 'sunflower') {
    ctx.fillStyle = '#5d4037';
    ctx.beginPath(); ctx.arc(cx + sway, top - 4, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffca28';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(cx + sway + Math.cos(a) * 13, top - 4 + Math.sin(a) * 13, 4, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  if (crop.id === 'corn') {
    ctx.fillStyle = '#f7d117';
    ellipse(ctx, cx - 8 + sway, baseY - h * 0.55, 5, 12);
    ellipse(ctx, cx + 8 + sway, baseY - h * 0.7, 5, 12);
    ctx.fillStyle = '#8bc34a';
    ellipse(ctx, cx - 8 + sway, baseY - h * 0.55, 3, 12);
    return;
  }
  if (crop.id === 'wheat') {
    ctx.strokeStyle = '#e8c85a';
    ctx.lineWidth = 2;
    for (const ox of [-10, 0, 10]) {
      ctx.beginPath(); ctx.moveTo(cx + ox, baseY); ctx.lineTo(cx + ox + sway, top + 4); ctx.stroke();
      ctx.fillStyle = '#e8c85a';
      ellipse(ctx, cx + ox + sway, top + 2, 3, 7);
    }
    return;
  }
  const fruitR = crop.id === 'pumpkin' || crop.id === 'watermelon' ? 13 : crop.id === 'cabbage' || crop.id === 'lettuce' ? 11 : 6;
  const spots = crop.id === 'carrot' || crop.id === 'potato' ? [[0, -2]] : [[-9, -h * 0.75], [8, -h * 0.85], [0, -h * 0.6]];
  for (const [ox, oy] of spots) {
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(cx + ox + sway * 0.5, baseY + oy, fruitR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(cx + ox + sway * 0.5 - fruitR * 0.3, baseY + oy - fruitR * 0.3, fruitR * 0.35, 0, Math.PI * 2); ctx.fill();
    if (crop.id === 'watermelon') {
      ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx + ox + sway * 0.5, baseY + oy, fruitR * 0.7, -0.6, 0.6); ctx.stroke();
    }
  }
  if (crop.id === 'carrot' || crop.id === 'potato') {
    ctx.fillStyle = '#8a6d3b';
    ctx.font = '11px ' + FONT;
    ctx.fillText(crop.id === 'carrot' ? 'peek!' : '...', cx - 10, baseY - h - 4);
  }
}

function drawScarecrow(ctx, x, y) {
  ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - 46); ctx.lineTo(x, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 22, y - 34); ctx.lineTo(x + 22, y - 34); ctx.stroke();
  ctx.fillStyle = '#ffb74d';
  ctx.beginPath(); ctx.arc(x, y - 54, 9, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(x - 12, y - 44, 24, 22); // shirt
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(x - 14, y - 58, 28, 6); // hat brim
  ctx.fillRect(x - 8, y - 68, 16, 11); // hat top
  ctx.fillStyle = '#d32f2f';
  ctx.fillRect(x - 22, y - 34, 6, 12); ctx.fillRect(x + 16, y - 34, 6, 12);
}

function drawGardener(ctx, p, tool, t) {
  const bob = p.walking ? Math.sin(t * 10) * 2 : Math.sin(t * 2) * 0.8;
  const x = p.x, y = p.y + bob * 0.3;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ellipse(ctx, x, p.y + 16, 20, 6);
  // legs
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(x - 9, y + 2, 7, 14);
  ctx.fillRect(x + 2, y + 2, 7, 14);
  // body: green apron over shirt
  ctx.fillStyle = '#7cb342';
  rr(ctx, x - 12, y - 14, 24, 18, 6); ctx.fill();
  ctx.fillStyle = '#33691e';
  ctx.fillRect(x - 8, y - 8, 16, 10);
  // head + straw hat
  ctx.fillStyle = '#f3c39a';
  ctx.beginPath(); ctx.arc(x, y - 22, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, x, y - 28, 16, 5);
  ctx.fillRect(x - 8, y - 38, 16, 9);
  // arm + the tool in hand, always visible: watering can, hoe, basket...
  const hx = x + p.dir * 16, hy = y - 8;
  ctx.strokeStyle = '#f3c39a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + p.dir * 8, y - 12); ctx.lineTo(hx, hy); ctx.stroke();
  if (tool === 'water') {
    ctx.fillStyle = '#4aa8dd';
    rr(ctx, hx - 2, hy - 6, 16, 12, 3); ctx.fill();
    ctx.strokeStyle = '#2f7fb3'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx + 14, hy - 2); ctx.lineTo(hx + 22, hy + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx - 2, hy - 4); ctx.quadraticCurveTo(hx - 10, hy - 8, hx - 8, hy + 2); ctx.stroke();
    if (p.watering > 0) {
      ctx.strokeStyle = 'rgba(74,168,221,0.8)'; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i += 1) {
        const yy = hy + 8 + i * 7 + ((t * 60 + i * 13) % 14);
        ctx.beginPath(); ctx.moveTo(hx + 16 + i * 2, yy); ctx.lineTo(hx + 18 + i * 2, yy + 4); ctx.stroke();
      }
    }
  } else if (tool === 'hoe' || tool === 'shovel') {
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hx, hy - 10); ctx.lineTo(hx + p.dir * 6, hy + 12); ctx.stroke();
    ctx.fillStyle = tool === 'hoe' ? '#9e9e9e' : '#b0bec5';
    ctx.beginPath(); ctx.moveTo(hx + p.dir * 6, hy + 12); ctx.lineTo(hx + p.dir * 16, hy + 8); ctx.lineTo(hx + p.dir * 12, hy + 16); ctx.closePath(); ctx.fill();
  } else if (tool === 'harvest') {
    ctx.fillStyle = '#a67c52';
    rr(ctx, hx - 2, hy - 2, 20, 12, 4); ctx.fill();
    ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hx + 8, hy - 2, 8, Math.PI, 0); ctx.stroke();
  } else if (tool === 'net') {
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 14, hy - 10); ctx.stroke();
    ctx.strokeStyle = '#b0bec5';
    ctx.beginPath(); ctx.arc(hx + 18, hy - 14, 8, 0, Math.PI * 2); ctx.stroke();
  } else if (tool === 'fertilizer') {
    ctx.fillStyle = '#8d6e63';
    rr(ctx, hx - 2, hy - 6, 14, 14, 3); ctx.fill();
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(hx + 2, hy - 10, 6, 5);
  } else {
    // seeds: a little paper packet
    ctx.fillStyle = '#fff176';
    rr(ctx, hx - 2, hy - 8, 14, 14, 2); ctx.fill();
    ctx.fillStyle = '#e23b2e';
    ctx.beginPath(); ctx.arc(hx + 5, hy - 1, 4, 0, Math.PI * 2); ctx.fill();
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = FIELD.width, H = FIELD.height;

  function drawSky(state, t) {
    const season = SEASONS[state.season];
    const [top, bottom] = SEASON_TINTS[season.id];
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, top);
    g.addColorStop(0.55, bottom);
    g.addColorStop(1, '#8fce6e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Sun or moon by time of day.
    const sx = 90 + state.clock * 1000;
    const sy = 120 - Math.sin(state.clock * Math.PI) * 60;
    if (state.clock < 0.85) {
      ctx.fillStyle = '#ffdf6b';
      ctx.beginPath(); ctx.arc(sx, sy, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,223,107,0.35)';
      ctx.beginPath(); ctx.arc(sx, sy, 44, 0, Math.PI * 2); ctx.fill();
    }
    // Clouds drift with time.
    ctx.fillStyle = state.weather.id === 'storm' ? 'rgba(90,90,110,0.85)' : 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 340 + t * 6) % 1400) - 60;
      const cy = 56 + i * 18;
      ellipse(ctx, cx, cy, 46, 16);
      ellipse(ctx, cx + 30, cy + 6, 34, 13);
      ellipse(ctx, cx - 32, cy + 6, 30, 12);
    }
    if (state.weather.id === 'rain' || state.weather.id === 'storm') {
      ctx.strokeStyle = 'rgba(120,160,220,0.55)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 40; i += 1) {
        const rx = (i * 97 + t * 900) % W;
        const ry = (i * 53 + t * 1400) % H;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
      }
    }
    if (state.season === 3) {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 50; i += 1) {
        const fx = (i * 211 + t * 20) % W;
        const fy = (i * 137 + t * 60) % H;
        ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Evening tint.
    if (state.clock > 0.7) {
      ctx.fillStyle = `rgba(255,140,60,${(state.clock - 0.7) * 0.35})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawFarm(state, t) {
    // Rolling hills.
    ctx.fillStyle = state.season === 3 ? '#dfe9ee' : '#7fb069';
    ctx.beginPath(); ctx.moveTo(0, 150); ctx.quadraticCurveTo(320, 90, 640, 140); ctx.quadraticCurveTo(960, 180, 1280, 120); ctx.lineTo(1280, 200); ctx.lineTo(0, 200); ctx.closePath(); ctx.fill();
    // Farmhouse.
    ctx.fillStyle = '#fff3e0';
    ctx.fillRect(1120, 96, 120, 60);
    ctx.fillStyle = '#b3543f';
    ctx.beginPath(); ctx.moveTo(1110, 98); ctx.lineTo(1180, 62); ctx.lineTo(1250, 98); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(1172, 122, 18, 34);
    ctx.fillStyle = '#90caf9';
    ctx.fillRect(1132, 110, 20, 18); ctx.fillRect(1208, 110, 20, 18);
    // Trees.
    for (const [tx, ty, s] of [[60, 150, 1], [1060, 150, 0.9], [30, 560, 1.1]]) {
      ctx.fillStyle = '#6d4c41'; ctx.fillRect(tx - 4, ty, 8, 26);
      ctx.fillStyle = state.season === 2 ? '#e07b39' : state.season === 3 ? '#cfd8dc' : '#4e8a3c';
      ctx.beginPath(); ctx.arc(tx, ty - 12, 26 * s, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx - 16, ty + 2, 18 * s, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx + 16, ty + 2, 18 * s, 0, Math.PI * 2); ctx.fill();
    }
    // Beehive on the left tree when owned; bees buzz around flowers.
    if (state.decor.beehive > 0) {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath(); ctx.ellipse(84, 138, 10, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8d6e63';
      ctx.fillRect(74, 134, 20, 3); ctx.fillRect(74, 142, 20, 3);
    }
    for (let i = 0; i < 3; i += 1) {
      const bx = 300 + Math.sin(t * 2 + i * 2.1) * 60 + i * 180;
      const by = 170 + Math.cos(t * 3 + i * 1.7) * 12;
      ctx.fillStyle = '#3a2a18';
      ctx.beginPath(); ctx.arc(bx, by, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(bx - 3, by - 1, 6, 2);
    }
    // Duck pond, bottom-left.
    ctx.fillStyle = '#7fc4e8';
    ellipse(ctx, 52, 640, 46, 20);
    ctx.fillStyle = '#5aa8d0';
    ellipse(ctx, 52, 642, 38, 15);
    if (state.decor.pond > 0) {
      ctx.fillStyle = '#fff';
      ellipse(ctx, 44, 636, 8, 6); // duck
      ctx.fillStyle = '#f2b705';
      ctx.beginPath(); ctx.arc(52, 636, 3, 0, Math.PI * 2); ctx.fill();
    }
    // Compost bin.
    if (state.decor.compost > 0) {
      ctx.fillStyle = '#6d4c41';
      ctx.fillRect(1010, 596, 34, 30);
      ctx.fillStyle = '#4e8a3c';
      ctx.beginPath(); ctx.arc(1027, 594, 12, Math.PI, 0); ctx.fill();
    }
    // Greenhouse: a glass house at the top-left when owned.
    if (state.decor.greenhouse > 0) {
      ctx.fillStyle = 'rgba(200,230,255,0.55)';
      ctx.beginPath(); ctx.moveTo(14, 200); ctx.lineTo(14, 150); ctx.quadraticCurveTo(52, 118, 90, 150); ctx.lineTo(90, 200); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#eceff1'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#e23b2e';
      ctx.beginPath(); ctx.arc(40, 188, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(66, 188, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7d117';
      ctx.beginPath(); ctx.arc(53, 182, 4, 0, Math.PI * 2); ctx.fill();
    }
    // Scarecrow stands guard at the field's left edge.
    if (state.decor.scarecrow > 0) drawScarecrow(ctx, 58, 520);
    // The hen wanders the grass strip just below the beds.
    const hx = 700 + Math.sin(t * 0.4) * 120;
    ctx.fillStyle = '#fff';
    ellipse(ctx, hx, 560, 12, 9);
    ctx.beginPath(); ctx.arc(hx + 10, 548, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d32f2f';
    ctx.beginPath(); ctx.arc(hx + 10, 542, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2b705';
    ctx.beginPath(); ctx.moveTo(hx + 15, 548); ctx.lineTo(hx + 20, 550); ctx.lineTo(hx + 15, 552); ctx.closePath(); ctx.fill();
  }

  function drawBeds(state, hover, t) {
    for (let row = 0; row < GRID.rows; row += 1) {
      for (let col = 0; col < GRID.cols; col += 1) {
        const x = GRID.x + col * (GRID.w + GRID.gap);
        const y = GRID.y + row * (GRID.h + GRID.gap);
        const plot = state.plots[row * GRID.cols + col];
        const isHover = hover && hover.col === col && hover.row === row;
        // Grass frame, then soil.
        ctx.fillStyle = isHover ? '#8bc34a' : '#69a84f';
        rr(ctx, x - 3, y - 3, GRID.w + 6, GRID.h + 6, 8); ctx.fill();
        ctx.fillStyle = plot.tilled ? PALETTE.tilled : PALETTE.soil;
        rr(ctx, x, y, GRID.w, GRID.h, 6); ctx.fill();
        if (plot.tilled) {
          ctx.strokeStyle = PALETTE.tilledDark;
          ctx.lineWidth = 2;
          for (let f = 1; f < 4; f += 1) {
            ctx.beginPath(); ctx.moveTo(x + 6, y + (f * GRID.h) / 4); ctx.lineTo(x + GRID.w - 6, y + (f * GRID.h) / 4); ctx.stroke();
          }
        }
        if (plot.water > 0 && plot.crop) {
          ctx.fillStyle = 'rgba(74,168,221,0.25)';
          rr(ctx, x + 2, y + 2, GRID.w - 4, GRID.h - 4, 5); ctx.fill();
        }
        if (plot.crop) {
          const crop = cropById(plot.crop);
          drawCrop(ctx, crop, plot.stage, x + GRID.w / 2, y + GRID.h - 10, t);
          if (plot.stage >= totalStages(crop) - 1) {
            ctx.fillStyle = '#fff176';
            ctx.font = 'bold 11px ' + FONT;
            ctx.fillText('RIPE!', x + GRID.w / 2 - 14, y + 14);
          }
          if (plot.pest) {
            const pest = { aphid: '🐛', snail: '🐌', crow: '🐦' }[plot.pest] || '!';
            ctx.font = '18px ' + FONT;
            ctx.fillText(pest, x + GRID.w - 24, y + 22);
          }
        } else if (!plot.tilled) {
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.font = '11px ' + FONT;
          ctx.fillText('hoe me', x + GRID.w / 2 - 20, y + GRID.h / 2 + 4);
        }
      }
    }
  }

  function drawTopBar(state, best) {
    ctx.fillStyle = 'rgba(58,42,24,0.85)';
    ctx.fillRect(0, 0, W, 46);
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 20px ' + FONT;
    ctx.fillText('🌻 Sunnybrook Acres', 14, 30);
    ctx.font = '15px ' + FONT;
    ctx.fillStyle = '#ffd54f';
    ctx.fillText(`🪙 ${state.coins} coins`, 270, 29);
    const season = SEASONS[state.season];
    ctx.fillStyle = season.color;
    ctx.fillText(`${season.name} · Day ${state.day}/7`, 430, 29);
    ctx.fillStyle = '#fff8e7';
    ctx.fillText(`Year day ${state.yearDay}/28`, 600, 29);
    ctx.fillText(`${state.weather.name}${state.weather.id === 'rain' ? ' ☔' : state.weather.id === 'sunny' ? ' ☀️' : ''}`, 730, 29);
    // Day clock.
    ctx.fillStyle = '#5d4037';
    rr(ctx, 900, 16, 140, 14, 7); ctx.fill();
    ctx.fillStyle = '#ffd54f';
    rr(ctx, 900, 16, 140 * state.clock, 14, 7); ctx.fill();
    ctx.fillStyle = '#fff8e7';
    const timeName = state.clock < 0.45 ? '🌅 morning' : state.clock < 0.65 ? '☀️ midday' : state.clock < 0.85 ? '🌇 evening' : '🌙 dusk';
    ctx.fillText(timeName, 1050, 29);
    ctx.fillStyle = '#bcaaa4';
    ctx.fillText(`Best ${best}`, 1180, 29);
  }

  function drawCalendar(state) {
    ctx.fillStyle = 'rgba(255,248,231,0.92)';
    rr(ctx, 8, 52, W - 16, 46, 8); ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 13px ' + FONT;
    ctx.fillText('📅 Year calendar', 20, 70);
    ctx.font = '12px ' + FONT;
    ctx.fillText('4 seasons · 7 days each · harvest festival on day 28', 20, 88);
    const cw = 24, ch = 15, x0 = 480;
    for (let d = 0; d < 28; d += 1) {
      const s = Math.floor(d / 7);
      const x = x0 + d * (cw + 3);
      const y = 60;
      ctx.fillStyle = d + 1 === state.yearDay ? '#d32f2f' : SEASONS[s].color;
      rr(ctx, x, y, cw, ch, 3); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px ' + FONT;
      ctx.fillText(String(d + 1), x + 7, y + 11);
      if (d % 7 === 0) {
        ctx.fillStyle = PALETTE.text;
        ctx.font = 'bold 10px ' + FONT;
        ctx.fillText(SEASONS[s].name.slice(0, 3), x, y + 28);
      }
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = '12px ' + FONT;
    ctx.fillText('Festival →', 1170, 88);
  }

  function drawSidebar(state) {
    const x = 1044, w = 228;
    ctx.fillStyle = 'rgba(255,248,231,0.94)';
    rr(ctx, x, 104, w, 608, 10); ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 14px ' + FONT;
    ctx.fillText('🎒 Seed inventory', x + 10, 126);
    ctx.font = '12px ' + FONT;
    let y = 144;
    for (const crop of CROPS) {
      const n = state.seeds[crop.id] ?? 0;
      ctx.fillStyle = n > 0 ? PALETTE.text : '#bcaaa4';
      ctx.fillText(`${crop.name}`, x + 10, y);
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.arc(x + 118, y - 4, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(`×${n}`, x + 132, y);
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(`${crop.seed}c`, x + 168, y);
      if (state.seedSel === crop.id) {
        ctx.strokeStyle = '#d32f2f'; ctx.lineWidth = 2;
        rr(ctx, x + 4, y - 13, w - 8, 17, 4); ctx.stroke();
      }
      y += 18;
    }
    // Harvest inventory: cap the rows so the quests below always fit.
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 14px ' + FONT;
    ctx.fillText('🧺 Harvest inventory', x + 10, 414);
    ctx.font = '12px ' + FONT;
    let hy = 434;
    const stocked = CROPS.filter((c) => (state.harvest[c.id] ?? 0) > 0);
    const shown = stocked.slice(0, 5);
    for (const crop of shown) {
      const n = state.harvest[crop.id];
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(`${crop.name} ×${n}`, x + 10, hy);
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(`sells ${n * crop.sell}c`, x + 140, hy);
      hy += 16;
    }
    if (stocked.length === 0) { ctx.fillStyle = PALETTE.muted; ctx.fillText('Nothing yet — go harvest!', x + 10, hy); hy += 16; }
    else if (stocked.length > shown.length) { ctx.fillStyle = PALETTE.muted; ctx.fillText(`…and ${stocked.length - shown.length} more`, x + 10, hy); hy += 16; }
    const dishes = RECIPES.filter((r) => (state.dishes[r.id] ?? 0) > 0).slice(0, 2);
    for (const recipe of dishes) {
      const n = state.dishes[recipe.id];
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(`${recipe.name} ×${n}`, x + 10, hy);
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText(`sells ${n * recipe.sell}c`, x + 140, hy);
      hy += 16;
    }
    if (state.chickenEggs > 0) {
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(`🥚 Eggs ×${state.chickenEggs} (sell 4c each)`, x + 10, hy);
      hy += 16;
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 14px ' + FONT;
    ctx.fillText('📜 Quests', x + 10, 600);
    ctx.font = '11px ' + FONT;
    let qy = 618;
    for (const q of state.activeQuests.slice(0, 3)) {
      const done = Object.entries(q.want).every(([id, n]) => (state.harvest[id] ?? 0) >= n);
      const want = Object.entries(q.want).map(([id, n]) => `${n} ${cropById(id).name}`).join(' + ');
      ctx.fillStyle = done ? '#2e7d32' : PALETTE.text;
      ctx.fillText(`${done ? '✓ ' : ''}${q.from.split(' ')[0]}: ${want} → ${q.reward}c`, x + 10, qy, w - 20);
      qy += 16;
    }
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '11px ' + FONT;
    ctx.fillText('Press S to sell · B market · K kitchen', x + 10, 690);
  }

  function drawBottomBar(state) {
    ctx.fillStyle = 'rgba(58,42,24,0.88)';
    rr(ctx, 8, 566, 1028, 146, 10); ctx.fill();
    // Toolbelt.
    ctx.fillStyle = '#fff8e7';
    ctx.font = 'bold 13px ' + FONT;
    ctx.fillText('Tools — click a plot, or press 1–7:', 22, 588);
    TOOLS.forEach((tool, i) => {
      const x = 22 + i * 142;
      const sel = state.tool === tool.id;
      ctx.fillStyle = sel ? '#ffd54f' : '#fff8e7';
      rr(ctx, x, 596, 134, 40, 8); ctx.fill();
      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 12px ' + FONT;
      ctx.fillText(`${tool.key} ${tool.name}`, x + 8, 612);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = '11px ' + FONT;
      ctx.fillText(tool.blurb.slice(0, 24), x + 8, 628);
    });
    // Selected seed + actions.
    const crop = cropById(state.seedSel);
    ctx.fillStyle = '#fff8e7';
    ctx.font = '13px ' + FONT;
    ctx.fillText(`Seed selected: ${crop.name} (${state.seeds[state.seedSel] ?? 0} left) — Tab cycles · B shop · K kitchen · H help · P pause`, 22, 660);
    ctx.fillText(`Harvested ${state.harvested} · Planted ${state.planted} · Quests done ${state.questsDone} · Score ${state.earned + state.harvested * 2 + state.questsDone * 25}`, 22, 682);
    ctx.fillStyle = '#ffecb3';
    ctx.font = '12px ' + FONT;
    state.log.slice(0, 2).forEach((msg, i) => ctx.fillText('• ' + msg, 560, 660 + i * 16));
  }

  function drawOverlay(title, lines, accent) {
    ctx.fillStyle = 'rgba(30,20,10,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, 340, 130, 600, 440, 14); ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = accent || PALETTE.text;
    ctx.font = 'bold 30px ' + FONT;
    ctx.fillText(title, 370, 180);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '15px ' + FONT;
    lines.forEach((line, i) => ctx.fillText(line, 370, 220 + i * 26, 540));
  }

  function draw(state, screen, best, ui) {
    const t = performance.now() / 1000;
    ctx.save();
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    drawSky(state, t);
    drawFarm(state, t);
    drawBeds(state, ui.hover, t);
    drawGardener(ctx, state.player, state.tool, t);
    drawTopBar(state, best);
    drawCalendar(state);
    drawSidebar(state);
    drawBottomBar(state);
    if (screen === SCREEN_TITLE) {
      drawOverlay('🌻 Sunnybrook Acres', [
        'A complete gardening game — 14 crops, 4 seasons,',
        'weather, pests, a shop, 10 kitchen recipes and',
        '12 quests from the villagers.',
        '',
        'WASD / arrows to walk · mouse to use tools',
        '1–7 tools · Tab cycles seeds · B shop · K kitchen',
        'Water your crops, harvest them ripe, sell at the',
        'market and finish all 12 quests before the',
        'Harvest Festival on day 28!',
        '',
        'Press Space or click to start planting.',
      ], '#2e7d32');
    } else if (screen === SCREEN_PAUSED) {
      drawOverlay('Paused', ['The garden waits patiently.', '', 'P / Space — resume', 'H — how to play', 'R — restart the year'], '#5d4037');
    } else if (screen === SCREEN_SHOP) {
      const lines = ['Buy seeds and garden upgrades. Click a row to buy.'];
      CROPS.forEach((c, i) => lines.push(`${c.name} seed — ${c.seed} coins  (you own ${state.seeds[c.id] ?? 0})`));
      lines.push('');
      DECOR.forEach((d) => lines.push(`${d.name} — ${d.cost} coins  (owned ${state.decor[d.id]}) — ${d.blurb}`));
      lines.push('', 'B / Esc — back to the garden');
      drawOverlay('🛒 Village Market', lines.slice(0, 15), '#6a4c93');
    } else if (screen === SCREEN_KITCHEN) {
      const lines = ['Cook your harvest into dishes worth more coins.'];
      RECIPES.forEach((r) => {
        const have = Object.entries(r.needs).every(([id, n]) => (state.harvest[id] ?? 0) >= n);
        const need = Object.entries(r.needs).map(([id, n]) => `${n} ${cropById(id).name}`).join(' + ');
        lines.push(`${have ? '✓' : '·'} ${r.name} — ${need} → sells ${r.sell}c`);
      });
      lines.push('', 'K / Esc — back to the garden');
      drawOverlay('🍳 The Kitchen', lines.slice(0, 14), '#b3543f');
    } else if (screen === SCREEN_HELP) {
      drawOverlay('How to play', [
        'Walk: WASD or arrow keys. Use tools: mouse click.',
        '1 Hoe — till soil · 2 Seeds — plant · 3 Watering can',
        '4 Harvest basket · 5 Fertilizer · 6 Bug net · 7 Shovel',
        'Tab cycles the seed you plant. Ripe crops say RIPE!',
        'Rain waters everything. Pests eat crops if ignored.',
        'Sell harvest with S. Eggs from the hen sell too.',
        'B shop · K kitchen · Q quests · M mute · P pause.',
        'Finish the year (28 days) for the Harvest Festival!',
      ], '#33691e');
    } else if (screen === SCREEN_FESTIVAL) {
      drawOverlay('🎉 The Harvest Festival!', [
        `A full year of gardening — day 28 is done!`,
        `Coins earned: ${state.earned} · Crops harvested: ${state.harvested}`,
        `Quests completed: ${state.questsDone} / 12 · Dishes cooked: ${state.dishesMade}`,
        `Final score: ${state.earned + state.harvested * 2 + state.questsDone * 25 + state.dishesMade * 10 + state.coins}`,
        ``,
        `Best score: ${best}`,
        ``,
        `Press R to start a new year.`,
      ], '#e07b39');
    }
    ctx.restore();
  }

  return { draw };
}
