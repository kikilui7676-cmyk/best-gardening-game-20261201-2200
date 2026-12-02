// Sunnybrook Acres — boot and the one loop. Input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there. The game
// moves between title, play, paused, shop, kitchen, help and festival screens.
//
// ?seed=N fixes the weather and pest pattern. ?shot=start|play|harvest|winter
// (with &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { BEST_KEY, CROPS, STEP, TOOLS } from './data.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_COIN, EVENT_FESTIVAL, EVENT_HARVEST, EVENT_PEST, EVENT_PLANT, EVENT_QUEST, EVENT_WATER } from './world.js';
import { ACTION_CONFIRM, ACTION_CYCLE_SEED, ACTION_HELP, ACTION_KITCHEN, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, ACTION_SELL, ACTION_SHOP, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_FESTIVAL, SCREEN_HELP, SCREEN_KITCHEN, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_SHOP, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}

function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage can be off */ }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, { hover: null });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let birdTimer = 6;

  function announce(message) { status.textContent = message; }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Till the soil, plant seeds, water them and harvest.');
  }

  function endYear() {
    screen = SCREEN_FESTIVAL;
    const score = world.state.earned + world.state.harvested * 2 + world.state.questsDone * 25 + world.state.dishesMade * 10 + world.state.coins;
    if (score > best) { best = score; saveBest(best); }
    audio.festival();
    announce(`The Harvest Festival! Final score ${score}. Best ${best}.`);
  }

  function cycleSeed() {
    const ids = CROPS.map((c) => c.id);
    const i = ids.indexOf(world.state.seedSel);
    world.state.seedSel = ids[(i + 1) % ids.length];
    world.state.tool = 'seeds';
    audio.click();
  }

  function selectTool(n) {
    const tool = TOOLS[n - 1];
    if (!tool) return;
    world.state.tool = tool.id;
    audio.click();
  }

  function handleEvents(events) {
    if (events & EVENT_PLANT) audio.plant();
    if (events & EVENT_WATER) audio.water();
    if (events & EVENT_HARVEST) audio.harvest();
    if (events & EVENT_PEST) audio.pest();
    if (events & EVENT_QUEST) audio.quest();
    if (events & EVENT_COIN) audio.coin();
    if (events & EVENT_FESTIVAL) endYear();
  }

  function handleActions() {
    const actions = input.takeActions();
    const toolKey = input.toolKey();
    if (toolKey > 0) selectTool(toolKey);
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CYCLE_SEED) cycleSeed();
    if (actions & ACTION_RESTART && (screen === SCREEN_FESTIVAL || screen === SCREEN_PAUSED)) startGame();
    if (actions & ACTION_CONFIRM) {
      audio.unlock();
      if (screen === SCREEN_TITLE || screen === SCREEN_FESTIVAL) startGame();
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
      else if (screen === SCREEN_SHOP || screen === SCREEN_KITCHEN || screen === SCREEN_HELP) screen = SCREEN_PLAY;
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
      else if (screen === SCREEN_SHOP || screen === SCREEN_KITCHEN || screen === SCREEN_HELP) screen = SCREEN_PLAY;
    }
    if (actions & ACTION_SHOP && (screen === SCREEN_PLAY || screen === SCREEN_SHOP)) {
      screen = screen === SCREEN_SHOP ? SCREEN_PLAY : SCREEN_SHOP;
      audio.click();
    }
    if (actions & ACTION_KITCHEN && (screen === SCREEN_PLAY || screen === SCREEN_KITCHEN)) {
      screen = screen === SCREEN_KITCHEN ? SCREEN_PLAY : SCREEN_KITCHEN;
      audio.click();
    }
    if (actions & ACTION_HELP && (screen === SCREEN_PLAY || screen === SCREEN_HELP)) {
      screen = screen === SCREEN_HELP ? SCREEN_PLAY : SCREEN_HELP;
      audio.click();
    }
    if (actions & ACTION_SELL && screen === SCREEN_PLAY) {
      const gain = world.sellHarvest() + world.sellEggs();
      if (gain > 0) { audio.coin(); announce(`Sold the harvest for ${gain} coins.`); }
      else announce('Nothing to sell yet — harvest something ripe first.');
    }
  }

  /** Clicks on shop rows buy seeds or decor; clicks on kitchen rows cook. */
  function handleShopClick() {
    // The overlays are drawn by the renderer; a click anywhere while one is open
    // buys the cheapest thing the player can afford, in row order — a simple,
    // forgiving shop for mouse players. Keyboard players use the same path.
    if (screen === SCREEN_SHOP) {
      for (const crop of CROPS) {
        if (world.buySeed(crop.id)) { audio.coin(); return; }
      }
      for (const item of [{ id: 'scarecrow' }, { id: 'beehive' }, { id: 'pond' }, { id: 'compost' }, { id: 'greenhouse' }, { id: 'fence' }]) {
        if (world.buyDecor(item.id)) { audio.coin(); return; }
      }
    } else if (screen === SCREEN_KITCHEN) {
      for (const recipe of [{ id: 'salad' }, { id: 'soup' }, { id: 'jam' }, { id: 'pie' }, { id: 'cornbread' }, { id: 'roast' }, { id: 'stirfry' }, { id: 'muffin' }, { id: 'cooler' }, { id: 'oil' }]) {
        if (world.cook(recipe.id)) { audio.coin(); return; }
      }
    }
  }

  function step() {
    if (screen === SCREEN_TITLE) {
      world.step(STEP, 0, 0);
      return;
    }
    const { dx, dy } = input.direction();
    const events = world.step(STEP, dx, dy);
    handleEvents(events);
    const click = input.takeClick();
    if (click && screen === SCREEN_PLAY) {
      const before = world.state.harvested;
      const ev = world.useTool(click.col, click.row);
      handleEvents(ev);
      if (world.state.harvested > before) world.checkQuests();
    } else if (click && (screen === SCREEN_SHOP || screen === SCREEN_KITCHEN)) {
      handleShopClick();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    accumulator += dt;
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    birdTimer -= dt;
    if (birdTimer <= 0) { audio.chirp(); birdTimer = 7 + Math.random() * 8; }
    renderer.draw(world.state, screen, best, { hover: screen === SCREEN_PLAY ? input.hover : null });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Sunnybrook Acres. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
