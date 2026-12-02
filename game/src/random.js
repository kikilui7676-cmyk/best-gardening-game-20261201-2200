// Deterministic randomness: mulberry32, so a seed always replays the same garden.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one entry from a weighted list [{weight, ...}], using `random`. */
export function weightedPick(random, list) {
  let total = 0;
  for (const item of list) total += item.weight;
  let roll = random() * total;
  for (const item of list) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return list[list.length - 1];
}

/** Integer in [min, max] inclusive. */
export function randInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}
