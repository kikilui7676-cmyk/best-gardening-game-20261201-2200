// The screenshot scenes behind ?shot=start|play|harvest|winter. Each one builds a
// real garden with the game's own rules — beds planted at several growth stages,
// a watering can in the gardener's hand, seed and harvest inventories, the season
// calendar — then lets a small autopilot water and harvest for a fixed simulated
// time, so the frame is what a short game really looks like and the same seed
// always gives the same frame.
import { CROPS, WEATHERS } from './data.js';
import { SCREEN_FESTIVAL, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function plant(world, col, row, cropId, stage, water) {
  const plot = world.plotAt(col, row);
  if (!plot) return;
  plot.tilled = true;
  plot.crop = cropId;
  plot.stage = stage;
  plot.stageAge = 0;
  plot.water = water ?? 2;
}

function fillRow(world, row, plan) {
  plan.forEach(([col, cropId, stage], i) => plant(world, col, row, cropId, stage, i % 2 === 0 ? 2 : 1));
}

/** Water every dry planted plot for `seconds` of sim (ripe crops stay put, so the
 * frame shows the garden at its fullest). */
function autopilot(world, seconds) {
  const steps = Math.floor(seconds * 60);
  for (let s = 0; s < steps; s += 1) {
    for (let row = 0; row < 5; row += 1) {
      for (let col = 0; col < 10; col += 1) {
        const plot = world.plotAt(col, row);
        if (!plot || !plot.crop) continue;
        if (plot.water < 2) world.useTool(col, row);
      }
    }
    world.step(1 / 60, 0, 0);
  }
}

function baseScene(world, season, day, weatherId, clock) {
  world.reset();
  const st = world.state;
  st.season = season;
  st.day = day;
  st.yearDay = season * 7 + day;
  st.clock = clock;
  st.weather = WEATHERS.find((w) => w.id === weatherId) || WEATHERS[0];
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best score to show. Unknown names stage the start scene.
 */
export function stageShot(name, world) {
  const st = world.state;
  if (name === 'play') {
    baseScene(world, 1, 5, 'sunny', 0.5);
    st.coins = 128;
    st.decor.scarecrow = 1; st.decor.beehive = 1; st.decor.pond = 1;
    fillRow(world, 0, [[0, 'tomato', 4], [1, 'tomato', 3], [2, 'tomato', 4], [3, 'corn', 3], [4, 'corn', 4], [5, 'corn', 2], [6, 'sunflower', 4], [7, 'sunflower', 3], [8, 'strawberry', 4], [9, 'strawberry', 2]]);
    fillRow(world, 1, [[0, 'pumpkin', 3], [1, 'pumpkin', 2], [2, 'watermelon', 3], [3, 'watermelon', 4], [4, 'eggplant', 4], [5, 'eggplant', 3], [6, 'chili', 4], [7, 'chili', 3], [8, 'blueberry', 3], [9, 'blueberry', 4]]);
    fillRow(world, 2, [[0, 'carrot', 2], [1, 'carrot', 4], [2, 'lettuce', 3], [3, 'lettuce', 4], [4, 'potato', 2], [5, 'potato', 3], [6, 'wheat', 4], [7, 'wheat', 3], [8, 'tomato', 2], [9, 'corn', 3]]);
    fillRow(world, 3, [[0, 'strawberry', 1], [1, 'tomato', 1], [2, 'carrot', 3], [3, 'pumpkin', 1], [4, 'sunflower', 2], [5, 'wheat', 1], [6, 'lettuce', 2], [7, 'blueberry', 2], [8, 'chili', 1], [9, 'eggplant', 2]]);
    fillRow(world, 4, [[0, 'wheat', 1], [1, 'carrot', 1], [2, 'lettuce', 1], [3, 'corn', 1], [4, 'tomato', 1], [5, 'sunflower', 1], [6, 'pumpkin', 1], [7, 'strawberry', 1], [8, 'wheat', 2], [9, 'carrot', 2]]);
    st.harvest = { tomato: 6, carrot: 4, strawberry: 8 };
    st.dishes = { salad: 1 };
    st.seeds = { tomato: 5, carrot: 6, lettuce: 4, wheat: 3, corn: 4, strawberry: 3, pumpkin: 2, sunflower: 2 };
    st.player.x = 560; st.player.y = 420; st.tool = 'water';
    autopilot(world, 4);
    return { screen: SCREEN_PLAY, best: 240 };
  }
  if (name === 'harvest') {
    baseScene(world, 2, 6, 'sunny', 0.8);
    st.coins = 214;
    st.decor.scarecrow = 1; st.decor.pond = 1; st.decor.compost = 1; st.decor.fence = 1;
    fillRow(world, 0, [[0, 'pumpkin', 4], [1, 'pumpkin', 4], [2, 'pumpkin', 3], [3, 'corn', 4], [4, 'corn', 4], [5, 'cabbage', 4], [6, 'cabbage', 3], [7, 'carrot', 4], [8, 'carrot', 4], [9, 'potato', 4]]);
    fillRow(world, 1, [[0, 'tomato', 4], [1, 'tomato', 3], [2, 'chili', 4], [3, 'blueberry', 4], [4, 'blueberry', 3], [5, 'wheat', 4], [6, 'wheat', 4], [7, 'lettuce', 4], [8, 'pumpkin', 4], [9, 'corn', 3]]);
    fillRow(world, 2, [[0, 'carrot', 2], [1, 'lettuce', 3], [2, 'cabbage', 2], [3, 'potato', 3], [4, 'tomato', 2], [5, 'chili', 3], [6, 'blueberry', 2], [7, 'wheat', 3], [8, 'carrot', 3], [9, 'pumpkin', 2]]);
    fillRow(world, 3, [[0, 'pumpkin', 1], [1, 'corn', 2], [2, 'cabbage', 1], [3, 'carrot', 1], [4, 'potato', 2], [5, 'tomato', 1], [6, 'wheat', 2], [7, 'lettuce', 1], [8, 'chili', 2], [9, 'blueberry', 1]]);
    fillRow(world, 4, [[0, 'wheat', 1], [1, 'cabbage', 1], [2, 'carrot', 2], [3, 'pumpkin', 1], [4, 'corn', 1], [5, 'tomato', 2], [6, 'potato', 1], [7, 'lettuce', 2], [8, 'wheat', 2], [9, 'chili', 1]]);
    st.harvest = { pumpkin: 4, tomato: 9, carrot: 8, corn: 6, cabbage: 3 };
    st.dishes = { pie: 2, salad: 1, soup: 1 };
    st.chickenEggs = 3;
    st.questsDone = 5; st.harvested = 86; st.earned = 240;
    st.seeds = { tomato: 3, carrot: 5, lettuce: 2, wheat: 6, corn: 2, pumpkin: 1, cabbage: 4 };
    st.player.x = 620; st.player.y = 380; st.tool = 'water';
    autopilot(world, 3);
    st.tool = 'harvest';
    return { screen: SCREEN_PLAY, best: 486 };
  }
  if (name === 'winter') {
    baseScene(world, 3, 2, 'cloudy', 0.35);
    st.coins = 96;
    st.decor.greenhouse = 1; st.decor.scarecrow = 1; st.decor.beehive = 1;
    fillRow(world, 0, [[0, 'cabbage', 3], [1, 'cabbage', 4], [2, 'cabbage', 2], [3, 'carrot', 3], [4, 'carrot', 4], [5, 'lettuce', 2], [6, 'potato', 3], [7, 'tomato', 2], [8, 'wheat', 3], [9, 'cabbage', 3]]);
    fillRow(world, 1, [[0, 'carrot', 2], [1, 'cabbage', 3], [2, 'potato', 2], [3, 'lettuce', 3], [4, 'wheat', 2], [5, 'cabbage', 4], [6, 'carrot', 3], [7, 'potato', 4], [8, 'lettuce', 2], [9, 'wheat', 3]]);
    fillRow(world, 2, [[0, 'wheat', 1], [1, 'carrot', 1], [2, 'cabbage', 1], [3, 'potato', 1], [4, 'lettuce', 1], [5, 'wheat', 2], [6, 'carrot', 2], [7, 'cabbage', 2], [8, 'potato', 1], [9, 'lettuce', 2]]);
    st.harvest = { cabbage: 4, carrot: 6, potato: 5 };
    st.seeds = { tomato: 2, carrot: 4, lettuce: 3, wheat: 5, cabbage: 6, potato: 2 };
    st.questsDone = 8; st.harvested = 120; st.earned = 310;
    st.player.x = 500; st.player.y = 440; st.tool = 'water';
    autopilot(world, 3);
    return { screen: SCREEN_PLAY, best: 620 };
  }
  // start: spring morning, title screen over a living garden.
  baseScene(world, 0, 3, 'sunny', 0.32);
  st.coins = 40;
  fillRow(world, 0, [[0, 'tomato', 2], [1, 'tomato', 3], [2, 'tomato', 1], [3, 'carrot', 4], [4, 'carrot', 2], [5, 'lettuce', 3], [6, 'lettuce', 4], [7, 'corn', 2], [8, 'corn', 3], [9, 'strawberry', 2]]);
  fillRow(world, 1, [[0, 'wheat', 3], [1, 'wheat', 4], [2, 'carrot', 1], [3, 'tomato', 4], [4, 'sunflower', 2], [5, 'sunflower', 3], [6, 'strawberry', 4], [7, 'strawberry', 1], [8, 'lettuce', 2], [9, 'corn', 1]]);
  fillRow(world, 2, [[0, 'carrot', 3], [1, 'lettuce', 1], [2, 'wheat', 2], [3, 'tomato', 2], [4, 'corn', 4], [5, 'pumpkin', 1], [6, 'sunflower', 1], [7, 'strawberry', 3], [8, 'carrot', 2], [9, 'wheat', 1]]);
  st.harvest = { carrot: 4, lettuce: 3 };
  st.seeds = { tomato: 4, carrot: 4, lettuce: 3, wheat: 4, corn: 2, strawberry: 2 };
  st.player.x = 640; st.player.y = 460; st.tool = 'water';
  autopilot(world, 3);
  return { screen: SCREEN_TITLE, best: 0 };
}
