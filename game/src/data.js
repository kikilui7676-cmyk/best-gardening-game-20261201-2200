// Sunnybrook Acres — the content catalog: every crop, season, tool, recipe, quest,
// pest, shop item and decoration the game knows about. All tuning lives here so the
// simulation (world.js) and the painter (render.js) agree on one source of truth.
export const FIELD = { width: 1280, height: 720 };

// The garden: 10 columns x 5 rows of plots.
export const GRID = { cols: 10, rows: 5, x: 96, y: 122, w: 86, h: 80, gap: 8 };
export const STEP = 1 / 60;
export const DAY_SECONDS = 60; // one in-game day lasts 60 real seconds
export const DAYS_PER_SEASON = 7;
export const BEST_KEY = 'sunnybrook-acres.best';

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', sky: ['#aee3f5', '#d8f3c0'], day: 'Mar–May' },
  { id: 'summer', name: 'Summer', color: '#f2b705', sky: ['#8fd4f7', '#ffe9a8'], day: 'Jun–Aug' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', sky: ['#f7c98b', '#f2a35e'], day: 'Sep–Nov' },
  { id: 'winter', name: 'Winter', color: '#7fb3d5', sky: ['#c9d9e8', '#eef3f7'], day: 'Dec–Feb' },
];

export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', weight: 46, water: 0, growth: 1.0 },
  { id: 'rain', name: 'Rain', weight: 24, water: 1, growth: 1.15 },
  { id: 'cloudy', name: 'Cloudy', weight: 16, water: 0, growth: 0.9 },
  { id: 'storm', name: 'Storm', weight: 6, water: 1, growth: 0.7 },
  { id: 'heat', name: 'Heatwave', weight: 8, water: -1, growth: 1.1 },
];

// stageDays: days in each of the 5 stages (seed, sprout, growing, flowering, ripe).
// seasons: the seasons the crop grows in (out of season it grows at half speed).
// yield: harvest units per plot. water: waterings needed per stage step.
export const CROPS = [
  { id: 'tomato', name: 'Tomato', color: '#e23b2e', leaf: '#3f8f3a', seed: 4, sell: 9, yield: 3, stages: [1, 1, 2, 1, 1], seasons: ['spring', 'summer'], water: 1, blurb: 'Juicy and proud on the vine.' },
  { id: 'carrot', name: 'Carrot', color: '#f07f13', leaf: '#4da34a', seed: 3, sell: 7, yield: 4, stages: [1, 1, 1, 1, 1], seasons: ['spring', 'autumn'], water: 1, blurb: 'Sweetest after a cold night.' },
  { id: 'pumpkin', name: 'Pumpkin', color: '#ef7d1a', leaf: '#2f7d32', seed: 8, sell: 22, yield: 2, stages: [1, 2, 2, 2, 1], seasons: ['summer', 'autumn'], water: 2, blurb: 'Grows big enough to sit on.' },
  { id: 'corn', name: 'Corn', color: '#f7d117', leaf: '#5da24a', seed: 5, sell: 11, yield: 3, stages: [1, 1, 2, 1, 1], seasons: ['spring', 'summer'], water: 1, blurb: 'Tall as the gardener by July.' },
  { id: 'strawberry', name: 'Strawberry', color: '#e83e6b', leaf: '#3e8e41', seed: 6, sell: 12, yield: 4, stages: [1, 1, 1, 1, 1], seasons: ['spring', 'summer'], water: 1, blurb: 'Red jewels under green leaves.' },
  { id: 'lettuce', name: 'Lettuce', color: '#8bc34a', leaf: '#6aa84f', seed: 2, sell: 5, yield: 3, stages: [1, 1, 1, 0, 1], seasons: ['spring', 'autumn'], water: 1, blurb: 'Crisp, cool and quick to grow.' },
  { id: 'potato', name: 'Potato', color: '#c9a227', leaf: '#4a7d3a', seed: 3, sell: 8, yield: 5, stages: [1, 1, 2, 1, 1], seasons: ['spring', 'autumn'], water: 1, blurb: 'Quiet treasure underground.' },
  { id: 'eggplant', name: 'Eggplant', color: '#6a3fa0', leaf: '#3f8f3a', seed: 6, sell: 14, yield: 2, stages: [1, 1, 2, 1, 1], seasons: ['summer'], water: 2, blurb: 'Glossy purple, loves the heat.' },
  { id: 'sunflower', name: 'Sunflower', color: '#ffc400', leaf: '#4a8f3a', seed: 4, sell: 10, yield: 2, stages: [1, 1, 2, 1, 1], seasons: ['spring', 'summer'], water: 1, blurb: 'Follows the sun all day long.' },
  { id: 'watermelon', name: 'Watermelon', color: '#2e9e4f', leaf: '#2f7d32', seed: 9, sell: 26, yield: 2, stages: [1, 2, 2, 2, 1], seasons: ['summer'], water: 2, blurb: 'Heavy, striped and worth the wait.' },
  { id: 'chili', name: 'Chili Pepper', color: '#d32f2f', leaf: '#3f8f3a', seed: 5, sell: 13, yield: 3, stages: [1, 1, 2, 1, 1], seasons: ['summer', 'autumn'], water: 1, blurb: 'Small, red and full of fire.' },
  { id: 'cabbage', name: 'Cabbage', color: '#9ccc65', leaf: '#5da24a', seed: 3, sell: 8, yield: 2, stages: [1, 1, 2, 1, 1], seasons: ['autumn', 'winter'], water: 1, blurb: 'A green cannonball for winter soup.' },
  { id: 'blueberry', name: 'Blueberry', color: '#3f51b5', leaf: '#2f7d32', seed: 7, sell: 16, yield: 4, stages: [1, 2, 2, 1, 1], seasons: ['summer', 'autumn'], water: 2, blurb: 'A bush that pays you back for years.' },
  { id: 'wheat', name: 'Wheat', color: '#e8c85a', leaf: '#c9a227', seed: 2, sell: 6, yield: 4, stages: [1, 1, 1, 1, 1], seasons: ['spring', 'summer', 'autumn'], water: 1, blurb: 'Golden rows that wave in the wind.' },
];

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', blurb: 'Till bare soil so seeds can go in.' },
  { id: 'seeds', name: 'Seeds', key: '2', blurb: 'Plant the selected seed in tilled soil.' },
  { id: 'water', name: 'Watering Can', key: '3', blurb: 'Water a plot so its crop can grow.' },
  { id: 'harvest', name: 'Harvest Basket', key: '4', blurb: 'Pick ripe crops into your basket.' },
  { id: 'fertilizer', name: 'Fertilizer', key: '5', blurb: 'Compost boost: a crop grows twice as fast today.' },
  { id: 'net', name: 'Bug Net', key: '6', blurb: 'Sweep pests off a troubled plot.' },
  { id: 'shovel', name: 'Shovel', key: '7', blurb: 'Clear a plot back to bare soil.' },
];

export const RECIPES = [
  { id: 'salad', name: 'Garden Salad', needs: { lettuce: 1, carrot: 1, tomato: 1 }, sell: 34, blurb: 'Crunchy, fresh, straight from the beds.' },
  { id: 'soup', name: 'Tomato Soup', needs: { tomato: 3 }, sell: 38, blurb: 'Slow-simmered, best with bread.' },
  { id: 'jam', name: 'Strawberry Jam', needs: { strawberry: 4 }, sell: 58, blurb: 'Summer in a jar, all year round.' },
  { id: 'pie', name: 'Pumpkin Pie', needs: { pumpkin: 2, wheat: 1 }, sell: 64, blurb: 'The taste of autumn evenings.' },
  { id: 'cornbread', name: 'Cornbread', needs: { corn: 2, wheat: 1 }, sell: 40, blurb: 'Golden, warm and crumbly.' },
  { id: 'roast', name: 'Roast Potatoes', needs: { potato: 3 }, sell: 32, blurb: 'Crisp outside, fluffy inside.' },
  { id: 'stirfry', name: 'Veggie Stir-fry', needs: { eggplant: 1, chili: 1, cabbage: 1 }, sell: 46, blurb: 'A little heat, a lot of colour.' },
  { id: 'muffin', name: 'Blueberry Muffin', needs: { blueberry: 3, wheat: 1 }, sell: 56, blurb: 'Purple bursts in every bite.' },
  { id: 'cooler', name: 'Melon Cooler', needs: { watermelon: 1, strawberry: 1 }, sell: 48, blurb: 'Ice-cold sunshine in a glass.' },
  { id: 'oil', name: 'Sunflower Oil', needs: { sunflower: 3 }, sell: 42, blurb: 'Pressed slow, golden and clear.' },
];

export const QUESTS = [
  { id: 'q1', from: 'Mara the Baker', want: { wheat: 6 }, reward: 30, seeds: { tomato: 3 }, text: 'My oven needs flour — bring me 6 wheat!' },
  { id: 'q2', from: 'Old Bram', want: { pumpkin: 2 }, reward: 40, seeds: { carrot: 4 }, text: 'A pumpkin for the harvest fair, if you please.' },
  { id: 'q3', from: 'Pip the Cook', want: { tomato: 5 }, reward: 35, seeds: { lettuce: 3 }, text: 'Five tomatoes for tonight’s soup pot.' },
  { id: 'q4', from: 'Sister June', want: { strawberry: 6 }, reward: 45, seeds: { blueberry: 2 }, text: 'Jam jars to fill for the village fete.' },
  { id: 'q5', from: 'Farmer Otis', want: { corn: 4 }, reward: 30, seeds: { pumpkin: 2 }, text: 'Corn for my prize hens, four ears.' },
  { id: 'q6', from: 'Dr. Fern', want: { blueberry: 4 }, reward: 50, seeds: { chili: 3 }, text: 'Blueberries for my famous tonic.' },
  { id: 'q7', from: 'Mara the Baker', want: { potato: 6 }, reward: 32, seeds: { corn: 3 }, text: 'Roast potatoes for Sunday lunch.' },
  { id: 'q8', from: 'Pip the Cook', want: { lettuce: 4, carrot: 4 }, reward: 42, seeds: { strawberry: 3 }, text: 'Salad fixings — lettuce and carrots both.' },
  { id: 'q9', from: 'Old Bram', want: { watermelon: 1 }, reward: 45, seeds: { sunflower: 4 }, text: 'One fine melon for my grandson’s birthday.' },
  { id: 'q10', from: 'Sister June', want: { sunflower: 4 }, reward: 36, seeds: { wheat: 5 }, text: 'Sunflowers for the chapel window.' },
  { id: 'q11', from: 'Farmer Otis', want: { cabbage: 3 }, reward: 34, seeds: { potato: 4 }, text: 'Cabbage for winter kraut, three heads.' },
  { id: 'q12', from: 'Dr. Fern', want: { chili: 3, eggplant: 2 }, reward: 55, seeds: { watermelon: 1 }, text: 'Something spicy for my winter remedy.' },
];

export const PESTS = [
  { id: 'aphid', name: 'Aphids', color: '#7a9e3f', damage: 1, blurb: 'Tiny green sap-suckers.' },
  { id: 'snail', name: 'Snails', color: '#a67c52', damage: 1, blurb: 'Slow, slimy leaf-nibblers.' },
  { id: 'crow', name: 'Crow', color: '#2b2b2b', damage: 2, blurb: 'Steals ripe crops when no one watches.' },
];

export const DECOR = [
  { id: 'scarecrow', name: 'Scarecrow', cost: 50, blurb: 'Crows keep their distance.' },
  { id: 'beehive', name: 'Beehive', cost: 80, blurb: 'Bees nearby grow crops 25% faster.' },
  { id: 'pond', name: 'Duck Pond', cost: 60, blurb: 'Ducks eat snails. Pretty, too.' },
  { id: 'compost', name: 'Compost Bin', cost: 40, blurb: 'A free bag of fertilizer every morning.' },
  { id: 'greenhouse', name: 'Greenhouse', cost: 120, blurb: 'Grow any crop, even in winter.' },
  { id: 'fence', name: 'Picket Fence', cost: 30, blurb: 'Keeps rabbits out of the lettuce.' },
];

export const STARTER_SEEDS = { tomato: 4, carrot: 4, lettuce: 3, wheat: 4, corn: 2, strawberry: 2 };

export const PALETTE = {
  soil: '#6b4a2f', soilDark: '#54371f', tilled: '#7d5a38', tilledDark: '#654627',
  grass: '#69a84f', grassDark: '#4e8a3c', path: '#d9c08a',
  panel: '#fff8e7', panelEdge: '#8a6d3b', text: '#3a2a18', muted: '#8a7a5f',
  water: '#4aa8dd', gold: '#f2b705', red: '#d64541',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
