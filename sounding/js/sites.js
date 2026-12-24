// The five survey sites, plus rules for hiding objects and checking a dig.

const DIG_REACH = 0.6; // metres a dig can miss an object's edge and still hit it
const MINIMUM_GAP = 5;  // metres between neighbouring objects

const SITES = [
  {
    id: 'road',
    name: 'The road',
    question: 'There is something under this road.',
    brief: 'A hollow has washed out beneath the tarmac. Find it before a bus does.',
    lesson: 'One echo tells you how far, never which way. Several echoes crossing tell you where.',
    voids: 1, boulders: 0, strikes: 3, digs: 2, speed: 400, noise: 0, isSpeedKnown: true,
  },
  {
    id: 'railway',
    name: 'The railway',
    question: 'Two old tunnels run under this line.',
    brief: 'Nobody kept the drawings. Both have to be filled before the trains come back.',
    lesson: 'Strikes in different places light up different things. Spread them out.',
    voids: 2, boulders: 0, strikes: 4, digs: 3, speed: 460, noise: 0, isSpeedKnown: true,
  },
  {
    id: 'pitch',
    name: 'The playing field',
    question: 'One of these is a boulder.',
    brief: 'A void and a boulder look equally bright. Digging up the boulder wastes a day.',
    lesson: 'Air throws an echo back upside down and rock does not. That flip is the colour you see.',
    voids: 1, boulders: 1, strikes: 4, digs: 1, speed: 380, noise: 0, isSpeedKnown: true,
  },
  {
    id: 'harbour',
    name: 'The harbour wall',
    question: 'Nobody knows what this ground is made of.',
    brief: 'So nobody knows how fast sound moves through it. Slide the speed until the picture sharpens.',
    lesson: 'With the wrong speed the echoes miss each other. The sharpest picture has the right speed.',
    voids: 1, boulders: 0, strikes: 4, digs: 1, speed: 560, noise: 0, isSpeedKnown: false,
  },
  {
    id: 'hillside',
    name: 'The hillside',
    question: 'Everything is unknown here.',
    brief: 'Unknown speed, two voids, one boulder, and rain drumming on every listener.',
    lesson: 'Rain is random and echoes are not. Each extra strike makes the echoes stand out more.',
    voids: 2, boulders: 1, strikes: 6, digs: 3, speed: 350, noise: 0.5, isSpeedKnown: false,
  },
];

// A repeatable random number generator, so the same seed always hides the same objects.
function seededRandom(seed) {
  let state = (seed * 48271) % 2147483647 || 1;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

// Objects side by side can be told apart, but one hidden behind another cannot.
// So each gets its own 5 m of width, and the spare width is shared out at random.
function hideObjects(site, seed) {
  const random = seededRandom(seed);
  const kinds = [...Array(site.voids).fill('void'), ...Array(site.boulders).fill('boulder')];
  const spareWidth = 14 - MINIMUM_GAP * (kinds.length - 1);
  const shifts = kinds.map(() => random() * spareWidth).sort((a, b) => a - b);

  return shifts.map((shift, index) => ({
    kind: takeRandom(kinds, random),
    x: 3 + shift + index * MINIMUM_GAP,
    depth: 3.2 + random() * 6.3,
    radius: 0.7 + random() * 0.2,
  }));
}

function takeRandom(list, random) {
  const index = Math.floor(random() * list.length);
  return list.splice(index, 1)[0];
}

function makeRandomSite(seed) {
  const random = seededRandom(seed);
  const voids = random() < 0.5 ? 1 : 2;
  const boulders = 1;
  return {
    id: 'random',
    name: 'New ground',
    question: 'No one has ever looked here.',
    brief: `${voids === 1 ? 'One void' : 'Two voids'} and a boulder, somewhere. The speed is anyone's guess.`,
    lesson: 'You read this ground from the surface alone.',
    voids, boulders, strikes: 5, digs: voids, noise: 0.25, isSpeedKnown: false,
    speed: 340 + Math.round(random() * 24) * 10,
  };
}

// Rain noise, as loud as `level` times a typical echo.
function addNoise(traces, level, random) {
  if (level === 0) return traces;
  const TYPICAL_ECHO = 0.012;
  return traces.map((trace) => trace.map((value) => {
    const noise = random() + random() + random() - 1.5; // three dice make a bell-shaped spread
    return value + noise * level * TYPICAL_ECHO;
  }));
}

function findHit(objects, x, depth) {
  return objects.find((object) => {
    const distance = Math.hypot(object.x - x, object.depth - depth);
    return distance <= object.radius + DIG_REACH;
  });
}

globalThis.Sites = { SITES, DIG_REACH, seededRandom, hideObjects, makeRandomSite, addNoise, findHit };
