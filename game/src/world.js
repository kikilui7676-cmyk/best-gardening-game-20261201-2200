// The garden's rules and state: plots, crops, water, seasons, weather, pests, coins,
// the shop, the kitchen, quests, animals and decorations. No drawing and no browser
// in here — step() advances one fixed step and returns what happened as bit flags.
import { CROPS, DAY_SECONDS, DAYS_PER_SEASON, DECOR, FIELD, GRID, PESTS, QUESTS, RECIPES, SEASONS, STARTER_SEEDS, TOOLS, WEATHERS } from './data.js';
import { randInt, weightedPick } from './random.js';

export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_PEST = 8;
export const EVENT_DAY = 16;
export const EVENT_SEASON = 32;
export const EVENT_QUEST = 64;
export const EVENT_COIN = 128;
export const EVENT_FESTIVAL = 256;

export const cropById = (id) => CROPS.find((c) => c.id === id);
export const totalStages = (crop) => crop.stages.length;
export const growDays = (crop) => crop.stages.reduce((a, b) => a + b, 0);

function blankPlot() {
  return { tilled: false, crop: null, stage: 0, stageAge: 0, water: 0, fertilized: 0, pest: null, pestAge: 0 };
}

export function createWorld(random) {
  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) plots.push(blankPlot());
  const state = {
    plots,
    player: { x: 640, y: 150, dir: 1, walking: false, watering: 0, tool: 'water' },
    coins: 40,
    seeds: { ...STARTER_SEEDS },
    harvest: {},
    dishes: {},
    day: 1,            // day inside the season (1..7)
    season: 0,         // index into SEASONS
    yearDay: 1,        // 1..28 across the year
    clock: 0.3,        // 0..1 through the day (0.3 = morning)
    weather: WEATHERS[0],
    tool: 'water',
    seedSel: 'tomato',
    questsDone: 0,
    harvested: 0,
    earned: 0,
    planted: 0,
    watered: 0,
    pestsCleared: 0,
    dishesMade: 0,
    decor: { scarecrow: 0, beehive: 0, pond: 0, compost: 0, greenhouse: 0, fence: 0 },
    chickenEggs: 0,
    festival: false,
    over: false,
    log: [],
    activeQuests: QUESTS.slice(0, 3).map((q) => ({ ...q, done: false })),
    questPool: 3,
    beeBoost: false,
  };

  function log(msg) {
    state.log.unshift(msg);
    if (state.log.length > 5) state.log.length = 5;
  }

  function reset() {
    for (const p of plots) Object.assign(p, blankPlot());
    state.coins = 40;
    state.seeds = { ...STARTER_SEEDS };
    state.harvest = {};
    state.dishes = {};
    state.day = 1; state.season = 0; state.yearDay = 1; state.clock = 0.3;
    state.weather = WEATHERS[0];
    state.tool = 'water'; state.seedSel = 'tomato';
    state.questsDone = 0; state.harvested = 0; state.earned = 0;
    state.planted = 0; state.watered = 0; state.pestsCleared = 0; state.dishesMade = 0;
    state.decor = { scarecrow: 0, beehive: 0, pond: 0, compost: 0, greenhouse: 0, fence: 0 };
    state.chickenEggs = 0; state.festival = false; state.over = false;
    state.log = [];
    state.activeQuests = QUESTS.slice(0, 3).map((q) => ({ ...q, done: false }));
    state.questPool = 3;
    state.player.x = 640; state.player.y = 150;
  }

  function seasonOf() { return SEASONS[state.season]; }
  function plotAt(col, row) {
    if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return null;
    return plots[row * GRID.cols + col];
  }

  function inSeason(crop) {
    if (state.decor.greenhouse > 0) return true;
    return crop.seasons.includes(seasonOf().id);
  }

  function growthRate(plot) {
    const crop = cropById(plot.crop);
    if (!crop) return 0;
    let rate = 1;
    if (!inSeason(crop)) rate *= 0.5;
    if (plot.water <= 0) rate = 0;
    if (plot.fertilized > 0) rate *= 2;
    if (state.decor.beehive > 0) rate *= 1.25;
    if (plot.pest) rate *= 0.4;
    return rate * state.weather.growth;
  }

  /** Use the selected tool on a plot. Returns event flags. */
  function useTool(col, row) {
    const plot = plotAt(col, row);
    if (!plot || state.over) return 0;
    let events = 0;
    const tool = state.tool;
    if (tool === 'hoe') {
      if (!plot.tilled && !plot.crop) { plot.tilled = true; log('Soil tilled — ready for seeds.'); }
    } else if (tool === 'seeds') {
      const crop = cropById(state.seedSel);
      if (plot.tilled && !plot.crop && (state.seeds[state.seedSel] ?? 0) > 0) {
        plot.crop = state.seedSel; plot.stage = 0; plot.stageAge = 0; plot.water = 0;
        state.seeds[state.seedSel] -= 1; state.planted += 1; events |= EVENT_PLANT;
        log(`Planted ${crop.name}. ${inSeason(crop) ? 'In season!' : 'Out of season — grows slowly.'}`);
      }
    } else if (tool === 'water') {
      if (plot.crop && plot.water < 2) {
        plot.water = 2; state.watered += 1; events |= EVENT_WATER; state.player.watering = 0.5;
        log('Splish! Watered.');
      } else if (!plot.crop && plot.tilled) {
        plot.water = 2; state.player.watering = 0.5; events |= EVENT_WATER;
      }
    } else if (tool === 'harvest') {
      if (plot.crop && plot.stage >= totalStages(cropById(plot.crop)) - 1) {
        const crop = cropById(plot.crop);
        state.harvest[plot.crop] = (state.harvest[plot.crop] ?? 0) + crop.yield;
        state.harvested += crop.yield; events |= EVENT_HARVEST;
        log(`Harvested ${crop.yield} ${crop.name}!`);
        Object.assign(plot, blankPlot(), { tilled: true });
        checkQuests();
      }
    } else if (tool === 'fertilizer') {
      if (plot.crop && plot.fertilized <= 0) { plot.fertilized = 1; log('Compost boost! Grows twice as fast today.'); }
    } else if (tool === 'net') {
      if (plot.pest) {
        log(`Swept away the ${PESTS.find((p) => p.id === plot.pest).name}.`);
        plot.pest = null; plot.pestAge = 0; state.pestsCleared += 1; events |= EVENT_PEST;
      }
    } else if (tool === 'shovel') {
      if (plot.crop || plot.tilled || plot.pest) Object.assign(plot, blankPlot());
    }
    return events;
  }

  function buySeed(id) {
    const crop = cropById(id);
    if (!crop || state.coins < crop.seed) return false;
    state.coins -= crop.seed;
    state.seeds[id] = (state.seeds[id] ?? 0) + 1;
    return true;
  }

  function buyDecor(id) {
    const item = DECOR.find((d) => d.id === id);
    if (!item || state.coins < item.cost || state.decor[id] >= 3) return false;
    state.coins -= item.cost; state.decor[id] += 1;
    log(`Built a ${item.name}!`);
    return true;
  }

  function sellHarvest() {
    let gain = 0;
    for (const [id, n] of Object.entries(state.harvest)) gain += n * cropById(id).sell;
    for (const [id, n] of Object.entries(state.dishes)) gain += n * RECIPES.find((r) => r.id === id).sell;
    if (gain === 0) return 0;
    state.harvest = {}; state.dishes = {};
    state.coins += gain; state.earned += gain;
    log(`Sold the harvest for ${gain} coins!`);
    return gain;
  }

  function sellEggs() {
    if (state.chickenEggs <= 0) return 0;
    const gain = state.chickenEggs * 4;
    state.chickenEggs = 0; state.coins += gain; state.earned += gain;
    return gain;
  }

  function cook(id) {
    const recipe = RECIPES.find((r) => r.id === id);
    if (!recipe) return false;
    for (const [cropId, n] of Object.entries(recipe.needs)) {
      if ((state.harvest[cropId] ?? 0) < n) return false;
    }
    for (const [cropId, n] of Object.entries(recipe.needs)) state.harvest[cropId] -= n;
    state.dishes[id] = (state.dishes[id] ?? 0) + 1; state.dishesMade += 1;
    log(`Cooked ${recipe.name}!`);
    return true;
  }

  function checkQuests() {
    let events = 0;
    for (const q of state.activeQuests) {
      if (q.done) continue;
      const ok = Object.entries(q.want).every(([id, n]) => (state.harvest[id] ?? 0) >= n);
      if (!ok) continue;
      for (const [id, n] of Object.entries(q.want)) state.harvest[id] -= n;
      state.coins += q.reward; state.earned += q.reward;
      for (const [id, n] of Object.entries(q.seeds)) state.seeds[id] = (state.seeds[id] ?? 0) + n;
      q.done = true; state.questsDone += 1; events |= EVENT_QUEST;
      log(`Quest done! ${q.from} paid ${q.reward} coins.`);
    }
    // Keep three active quests: pull the next one from the pool when one completes.
    const active = state.activeQuests.filter((q) => !q.done);
    while (active.length < 3 && state.questPool < QUESTS.length) {
      const next = { ...QUESTS[state.questPool], done: false };
      state.questPool += 1; active.push(next);
      log(`New quest from ${next.from}: ${next.text}`);
    }
    state.activeQuests = active;
    return events;
  }

  function rollWeather() {
    state.weather = weightedPick(random, WEATHERS);
    if (state.weather.id === 'rain' || state.weather.id === 'storm') {
      for (const p of plots) if (p.crop) p.water = 2;
    }
  }

  function spawnPest() {
    const grown = plots.filter((p) => p.crop && p.stage >= 1);
    if (grown.length === 0) return;
    if (random() < 0.35) {
      const plot = grown[randInt(random, 0, grown.length - 1)];
      if (!plot.pest) {
        const pest = PESTS[randInt(random, 0, PESTS.length - 1)];
        if (pest.id === 'crow' && state.decor.scarecrow > 0 && random() < 0.7) return;
        if (pest.id === 'snail' && state.decor.pond > 0 && random() < 0.6) return;
        plot.pest = pest.id; plot.pestAge = 0;
        log(`${pest.name} on your ${cropById(plot.crop).name}! Use the bug net (6).`);
      }
    }
  }

  function newDay() {
    let events = EVENT_DAY;
    state.day += 1; state.yearDay += 1; state.clock = 0.3;
    if (state.day > DAYS_PER_SEASON) {
      state.day = 1; state.season = (state.season + 1) % SEASONS.length; events |= EVENT_SEASON;
      log(`A new season: ${seasonOf().name}!`);
    }
    if (state.yearDay > 28) {
      state.over = true; state.festival = true; events |= EVENT_FESTIVAL;
      log('The Harvest Festival! A full year of gardening.');
      return events;
    }
    rollWeather();
    if (state.decor.compost > 0) {
      // Compost bin yields a free fertilizer boost on a random growing plot.
      const grown = plots.filter((p) => p.crop);
      if (grown.length > 0) grown[randInt(random, 0, grown.length - 1)].fertilized = 1;
    }
    state.chickenEggs += 1; // the hen lays an egg every morning
    spawnPest();
    return events;
  }

  /** One fixed step. `dx, dy` is the player's move direction (-1..1). */
  function step(dt, dx, dy) {
    let events = 0;
    if (state.over) return events;
    state.clock += dt / DAY_SECONDS;
    if (state.clock >= 1) { events |= newDay(); state.clock = 0; }
    const p = state.player;
    const speed = 260;
    const nx = Math.min(FIELD.width - 40, Math.max(40, p.x + dx * speed * dt));
    const ny = Math.min(660, Math.max(120, p.y + dy * speed * dt));
    p.walking = nx !== p.x || ny !== p.y;
    if (dx !== 0) p.dir = dx > 0 ? 1 : -1;
    p.x = nx; p.y = ny;
    if (p.watering > 0) p.watering = Math.max(0, p.watering - dt);
    // Growth: each plot accrues growth while watered; a day of growth advances stages.
    const growthPerSecond = 1 / DAY_SECONDS;
    for (const plot of plots) {
      if (!plot.crop) continue;
      const crop = cropById(plot.crop);
      if (plot.pest) {
        plot.pestAge += dt;
        if (plot.pestAge > DAY_SECONDS * 1.5) {
          // Neglected pests eat the crop.
          log(`Pests ate your ${crop.name}!`);
          Object.assign(plot, blankPlot(), { tilled: true });
          continue;
        }
      }
      const rate = growthRate(plot);
      if (rate <= 0) continue;
      plot.stageAge += dt * growthPerSecond * rate;
      const need = crop.stages[plot.stage];
      if (plot.stageAge >= need && plot.stage < totalStages(crop) - 1) {
        plot.stage += 1; plot.stageAge = 0;
        plot.water = Math.max(0, plot.water - 1);
      } else if (plot.stage >= totalStages(crop) - 1) {
        plot.stageAge = 0;
      }
      if (plot.fertilized > 0 && state.clock < 0.05) plot.fertilized = 0;
    }
    return events;
  }

  function score() {
    return state.earned + state.harvested * 2 + state.questsDone * 25 + state.dishesMade * 10 + state.coins;
  }

  return {
    state, reset, step, useTool, buySeed, buyDecor, sellHarvest, sellEggs, cook,
    checkQuests, plotAt, seasonOf, cropById, totalStages, growDays, log,
  };
}
