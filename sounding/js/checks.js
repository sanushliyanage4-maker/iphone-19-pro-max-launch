// Tests for the physics and the game rules.
// They run from the page (Checks section) and from the command line (tests/run.js).
{
const { WaveSimulation, recordEchoes, LISTENERS, TIME_STEP, TOTAL_STEPS, SAMPLE_TIME, STRIKE_DELAY } = Physics;

const TEST_VOID = { kind: 'void', x: 12, depth: 6, radius: 0.8 };
const TEST_BOULDER = { ...TEST_VOID, kind: 'boulder' };
const TEST_SPEED = 400;

const result = (passed, detail) => ({ passed, detail });
const percent = (share) => `${(share * 100).toFixed(1)}%`;

function loudestTime(trace) {
  let best = 0;
  trace.forEach((value, i) => { if (Math.abs(value) > Math.abs(trace[best])) best = i; });
  return best * SAMPLE_TIME;
}

function totalEnergy(simulation) {
  let energy = 0;
  for (const height of simulation.now) energy += height * height;
  return energy;
}

function strikeTestGround(objects, speed = TEST_SPEED) {
  return Solver.strikePositions(3).map((x) => Imaging.makeStrike(x, recordEchoes(speed, objects, x)));
}

function checkWaveSpeed() {
  const simulation = new WaveSimulation(TEST_SPEED, [], LISTENERS[0]);
  simulation.run(TOTAL_STEPS);
  const near = LISTENERS[8] - LISTENERS[0];
  const far = LISTENERS[18] - LISTENERS[0];
  const travelTime = loudestTime(simulation.traces[18]) - loudestTime(simulation.traces[8]);
  const measured = (far - near) / travelTime;
  const error = Math.abs(measured - TEST_SPEED) / TEST_SPEED;
  return result(error < 0.02, `Set to 400 m/s, measured ${measured.toFixed(1)} m/s.`);
}

function checkEmptyGround() {
  const echoes = recordEchoes(TEST_SPEED, [], 10);
  const loudest = Math.max(...echoes.flatMap((trace) => [...trace].map(Math.abs)));
  return result(loudest === 0, `Loudest echo from empty ground: ${loudest}.`);
}

function checkEdges() {
  const simulation = new WaveSimulation(TEST_SPEED, [], 10);
  let peak = 0;
  while (!simulation.isFinished) {
    simulation.run(20);
    peak = Math.max(peak, totalEnergy(simulation));
  }
  const left = totalEnergy(simulation) / peak;
  return result(left < 0.01, `${percent(left)} of the energy is left once the wave has gone.`);
}

function checkStability() {
  const simulation = new WaveSimulation(Physics.FASTEST_SOIL, [TEST_VOID, { ...TEST_BOULDER, x: 5 }], 10);
  simulation.run(TOTAL_STEPS);
  const highest = simulation.now.reduce((most, height) => Math.max(most, Math.abs(height)), 0);
  return result(highest < 1, `At the fastest speed, after ${TOTAL_STEPS} steps, the highest point is ${highest.toFixed(4)}.`);
}

// Physics says swapping the hammer and a listener must give the same recording.
function checkSwap() {
  const [left, right] = [4, 17];
  const oneWay = recordEchoes(TEST_SPEED, [TEST_VOID], LISTENERS[left])[right];
  const otherWay = recordEchoes(TEST_SPEED, [TEST_VOID], LISTENERS[right])[left];
  let difference = 0;
  let loudest = 0;
  oneWay.forEach((value, i) => {
    difference = Math.max(difference, Math.abs(value - otherWay[i]));
    loudest = Math.max(loudest, Math.abs(value));
  });
  return result(difference / loudest < 0.01, `The two recordings differ by ${percent(difference / loudest)} at most.`);
}

function checkEchoTime() {
  const listener = 10;
  const strikeX = LISTENERS[listener];
  const echo = recordEchoes(TEST_SPEED, [{ ...TEST_VOID, x: strikeX }], strikeX)[listener];
  const expected = (2 * (TEST_VOID.depth - TEST_VOID.radius)) / TEST_SPEED + STRIKE_DELAY;
  const error = Math.abs(loudestTime(echo) - expected) * 1000;
  return result(error < 2, `Expected at ${(expected * 1000).toFixed(1)} ms, arrived within ${error.toFixed(1)} ms of it.`);
}

function checkLocation() {
  const spot = Solver.brightestSpot(Imaging.buildPicture(strikeTestGround([TEST_VOID]), TEST_SPEED));
  const miss = Math.hypot(spot.x - TEST_VOID.x, spot.depth - TEST_VOID.depth);
  return result(miss < TEST_VOID.radius + Sites.DIG_REACH, `Void centre at 12.0 m, 6.0 m deep. Brightest spot is ${miss.toFixed(1)} m away.`);
}

function checkColour() {
  const likeness = [TEST_VOID, TEST_BOULDER].map((object) =>
    Solver.findObjects(strikeTestGround([object]), TEST_SPEED, 1)[0].voidLikeness);
  const [fromVoid, fromBoulder] = likeness;
  // Averaged over a whole pulse the score sits near 0.35 either way, and never near 1.
  return result(fromVoid > 0.2 && fromBoulder < -0.2,
    `Above 0 means air, below 0 means rock: void ${fromVoid.toFixed(2)}, boulder ${fromBoulder.toFixed(2)}.`);
}

function checkSpeedSearch() {
  const found = Solver.findSpeed(strikeTestGround([TEST_VOID], 480));
  return result(Math.abs(found - 480) <= 24, `True speed 480 m/s. The sharpest picture is at ${found} m/s.`);
}

function checkSite(site) {
  const { isWon, digs } = Solver.solveSite(site, 1);
  const places = digs.map((dig) => `${dig.x.toFixed(1)} m across, ${dig.depth.toFixed(1)} m deep`).join(' and ');
  return result(isWon, `The computer player dug at ${places}.`);
}

const CHECKS = [
  { name: 'Waves travel at the speed they are told to', run: checkWaveSpeed },
  { name: 'Empty ground gives no echo', run: checkEmptyGround },
  { name: 'Waves leave without bouncing off the edges', run: checkEdges },
  { name: 'The simulation never blows up', run: checkStability },
  { name: 'Swapping hammer and listener changes nothing', run: checkSwap },
  { name: 'An echo arrives when geometry says it should', run: checkEchoTime },
  { name: 'The picture is brightest at the void', run: checkLocation },
  { name: 'Voids and boulders give opposite echoes', run: checkColour },
  { name: 'The sharpest picture reveals the true speed', run: checkSpeedSearch },
  ...Sites.SITES.map((site) => ({ name: `${site.name} can be won`, run: () => checkSite(site) })),
];

globalThis.Checks = { CHECKS };
}
