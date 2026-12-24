// A computer player. The tests use it to prove that every site can be won
// from the recordings alone, without peeking at where the objects are.
{
const { PIXEL, PICTURE_COLUMNS, PICTURE_ROWS, buildPicture, strengthAt } = Imaging;

const VOID_ANGLE = 187;       // degrees; measured from voids and boulders at known places
const SLOWEST_GUESS = 300;
const FASTEST_GUESS = 640;
const SAME_OBJECT = 2.6;      // metres; two bright spots closer than this are one object

// For every pixel: +1 where the echoes nearby look like a void, -1 for a boulder.
// One pulse swings both ways as it passes, so this averages over a pulse-sized patch,
// and lets the strongest pixels in the patch count most.
function voidLikeness(picture) {
  const REACH = 4; // pixels either side
  const turn = (VOID_ANGLE * Math.PI) / 180;
  const votes = new Float32Array(picture.real.length);
  const weights = new Float32Array(picture.real.length);
  for (let pixel = 0; pixel < votes.length; pixel++) {
    const strength = strengthAt(picture, pixel);
    votes[pixel] = strength * (picture.real[pixel] * Math.cos(turn) + picture.turned[pixel] * Math.sin(turn));
    weights[pixel] = strength * strength;
  }
  const totalVotes = sumPatches(votes, REACH);
  const totalWeights = sumPatches(weights, REACH);
  return totalVotes.map((total, pixel) => (totalWeights[pixel] === 0 ? 0 : total / totalWeights[pixel]));
}

// Adds up a square patch around each pixel: first along the rows, then down the columns.
function sumPatches(values, reach) {
  const alongRows = new Float32Array(values.length);
  const patches = new Float32Array(values.length);
  for (let row = 0; row < PICTURE_ROWS; row++) {
    for (let column = 0; column < PICTURE_COLUMNS; column++) {
      const pixel = row * PICTURE_COLUMNS + column;
      const first = Math.max(0, column - reach);
      const last = Math.min(PICTURE_COLUMNS - 1, column + reach);
      for (let near = first; near <= last; near++) alongRows[pixel] += values[row * PICTURE_COLUMNS + near];
    }
  }
  for (let row = 0; row < PICTURE_ROWS; row++) {
    for (let column = 0; column < PICTURE_COLUMNS; column++) {
      const pixel = row * PICTURE_COLUMNS + column;
      const first = Math.max(0, row - reach);
      const last = Math.min(PICTURE_ROWS - 1, row + reach);
      for (let near = first; near <= last; near++) patches[pixel] += alongRows[near * PICTURE_COLUMNS + column];
    }
  }
  return patches;
}

function brightestSpot(picture, ignoredSpots = []) {
  let best = { strength: 0 };
  for (let pixel = 0; pixel < picture.real.length; pixel++) {
    const strength = strengthAt(picture, pixel);
    if (strength <= best.strength) continue;
    const x = ((pixel % PICTURE_COLUMNS) + 0.5) * PIXEL;
    const depth = (Math.floor(pixel / PICTURE_COLUMNS) + 0.5) * PIXEL;
    const isIgnored = ignoredSpots.some((spot) => Math.hypot(spot.x - x, spot.depth - depth) < SAME_OBJECT);
    if (!isIgnored) best = { strength, x, depth, pixel };
  }
  return best;
}

// The right speed makes the echoes agree, which gives the brightest picture.
function findSpeed(strikes) {
  let best = { speed: SLOWEST_GUESS, strength: 0 };
  for (let speed = SLOWEST_GUESS; speed <= FASTEST_GUESS; speed += 10) {
    const { strength } = brightestSpot(buildPicture(strikes, speed));
    if (strength > best.strength) best = { speed, strength };
  }
  return best.speed;
}

function findObjects(strikes, speed, objectCount) {
  const picture = buildPicture(strikes, speed);
  const spots = [];
  while (spots.length < objectCount) spots.push(brightestSpot(picture, spots));
  const likeness = voidLikeness(picture);
  return spots.map((spot) => ({ ...spot, voidLikeness: likeness[spot.pixel] }));
}

// Spread the strikes evenly along the surface.
function strikePositions(count) {
  return Array.from({ length: count }, (_, index) => 2 + (16 * (index + 0.5)) / count);
}

function solveSite(site, seed) {
  const objects = Sites.hideObjects(site, seed);
  const random = Sites.seededRandom(seed + 1);
  const strikes = strikePositions(site.strikes).map((x) => {
    const echoes = Physics.recordEchoes(site.speed, objects, x);
    return Imaging.makeStrike(x, Sites.addNoise(echoes, site.noise, random));
  });
  const speed = site.isSpeedKnown ? site.speed : findSpeed(strikes);
  const spots = findObjects(strikes, speed, site.voids + site.boulders);
  const digs = spots.sort((a, b) => b.voidLikeness - a.voidLikeness).slice(0, site.voids);
  const foundVoids = new Set(
    digs.map((dig) => Sites.findHit(objects, dig.x, dig.depth)).filter((hit) => hit?.kind === 'void')
  );
  return { isWon: foundVoids.size === site.voids, speed, digs, spots, objects };
}

globalThis.Solver = { voidLikeness, brightestSpot, findSpeed, findObjects, strikePositions, solveSite, SLOWEST_GUESS, FASTEST_GUESS };
}
