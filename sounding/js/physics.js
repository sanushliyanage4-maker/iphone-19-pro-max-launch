// Simulates a push spreading through the ground, one small time step at a time.
// It solves the 2D wave equation on a grid: acceleration = speed² × curvature.

const GROUND_WIDTH = 20;      // metres
const GROUND_DEPTH = 12;      // metres
const CELL = 0.1;             // metres per grid cell
const EDGE = 30;              // extra cells on every side that soak the wave up
const COLUMNS = Math.round(GROUND_WIDTH / CELL) + 2 * EDGE;
const ROWS = Math.round(GROUND_DEPTH / CELL) + 2 * EDGE;

const FASTEST_SOIL = 640;     // metres per second
const TIME_STEP = (0.65 * CELL) / FASTEST_SOIL; // above 0.7 the maths blows up
const LISTEN_TIME = 0.085;    // seconds
const TOTAL_STEPS = Math.round(LISTEN_TIME / TIME_STEP);
const STEPS_PER_SAMPLE = 3;   // keep every 3rd step in the recording
const SAMPLE_TIME = TIME_STEP * STEPS_PER_SAMPLE;

const STRIKE_FREQUENCY = 250; // hertz
const STRIKE_DELAY = 1.2 / STRIKE_FREQUENCY; // the hammer pulse peaks this late

const LISTENER_COUNT = 22;
const LISTENERS = Array.from(
  { length: LISTENER_COUNT },
  (_, index) => 0.8 + (index * (GROUND_WIDTH - 1.6)) / (LISTENER_COUNT - 1)
);

function cellIndex(x, depth) {
  const column = EDGE + Math.round(x / CELL);
  const row = EDGE + Math.round(depth / CELL);
  return row * COLUMNS + column;
}

// The hammer blow: a short up-down-up pulse known as a Ricker wavelet.
function hammerPulse(time) {
  const phase = (Math.PI * STRIKE_FREQUENCY * (time - STRIKE_DELAY)) ** 2;
  return (1 - 2 * phase) * Math.exp(-phase);
}

// Objects are circles: { kind: 'void' | 'boulder', x, depth, radius }.
function buildGround(soilSpeed, objects) {
  const damping = new Float32Array(COLUMNS * ROWS);
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      damping[row * COLUMNS + column] = edgeDamping(column, row);
    }
  }
  return {
    damping,
    stiffness: ((soilSpeed * TIME_STEP) / CELL) ** 2,
    voidCells: objects.filter((object) => object.kind === 'void').flatMap(cellsInside),
    boulderCells: objects.filter((object) => object.kind === 'boulder').flatMap(mirrorCells),
  };
}

function cellsInside(object) {
  const cells = [];
  const reach = Math.ceil(object.radius / CELL) + 1;
  for (let down = -reach; down <= reach; down++) {
    for (let across = -reach; across <= reach; across++) {
      const x = Math.round(object.x / CELL + across) * CELL;
      const depth = Math.round(object.depth / CELL + down) * CELL;
      const distance = Math.hypot(x - object.x, depth - object.depth);
      if (distance <= object.radius) cells.push({ cell: cellIndex(x, depth), x, depth, distance });
    }
  }
  return cells;
}

// Rock will not squash, so it throws the push back the same way up.
// Copying each inside cell from its mirror point just outside has that effect.
function mirrorCells(boulder) {
  return cellsInside(boulder).map(({ cell, x, depth, distance }) => {
    const safeDistance = Math.max(distance, CELL / 2);
    const stretch = (2 * boulder.radius - safeDistance) / safeDistance;
    const mirrorX = boulder.x + (x - boulder.x) * stretch;
    const mirrorDepth = boulder.depth + (depth - boulder.depth) * stretch;
    return { cell, mirror: cellIndex(mirrorX, mirrorDepth) };
  });
}

// Without this the wave would bounce off the edge of the grid and fake an echo.
function edgeDamping(column, row) {
  const distance = Math.min(column, row, COLUMNS - 1 - column, ROWS - 1 - row);
  if (distance >= EDGE) return 0;
  return 0.12 * ((EDGE - distance) / EDGE) ** 2;
}

class WaveSimulation {
  constructor(soilSpeed, objects, strikeX) {
    this.ground = buildGround(soilSpeed, objects);
    this.now = new Float32Array(COLUMNS * ROWS);
    this.before = new Float32Array(COLUMNS * ROWS);
    this.strikeCell = cellIndex(strikeX, 0);
    this.listenerCells = LISTENERS.map((x) => cellIndex(x, 0));
    this.traces = LISTENERS.map(() => new Float32Array(Math.ceil(TOTAL_STEPS / STEPS_PER_SAMPLE)));
    this.stepCount = 0;
  }

  get isFinished() {
    return this.stepCount >= TOTAL_STEPS;
  }

  run(steps) {
    for (let i = 0; i < steps && !this.isFinished; i++) this.step();
  }

  step() {
    const { stiffness, damping, voidCells, boulderCells } = this.ground;
    const { now, before } = this;

    for (let row = 1; row < ROWS - 1; row++) {
      const rowStart = row * COLUMNS;
      for (let i = rowStart + 1; i < rowStart + COLUMNS - 1; i++) {
        const curvature = now[i - 1] + now[i + 1] + now[i - COLUMNS] + now[i + COLUMNS] - 4 * now[i];
        const loss = damping[i];
        // "before" is overwritten with the next moment, then the two arrays swap.
        before[i] = (2 * now[i] - (1 - loss) * before[i] + stiffness * curvature) / (1 + loss);
      }
    }
    before[this.strikeCell] += hammerPulse(this.stepCount * TIME_STEP) * 0.2;
    // Air cannot carry the push: it stays at zero and sends the echo back upside down.
    for (const { cell } of voidCells) before[cell] = 0;
    for (const { cell, mirror } of boulderCells) before[cell] = before[mirror];

    this.now = before;
    this.before = now;
    this.record();
    this.stepCount++;
  }

  record() {
    if (this.stepCount % STEPS_PER_SAMPLE !== 0) return;
    const sample = this.stepCount / STEPS_PER_SAMPLE;
    this.listenerCells.forEach((cell, listener) => {
      this.traces[listener][sample] = this.now[cell];
    });
  }
}

// What the objects added: the recording minus the same strike on clean ground.
function subtractTraces(traces, cleanTraces) {
  return traces.map((trace, listener) => trace.map((value, sample) => value - cleanTraces[listener][sample]));
}

function recordEchoes(soilSpeed, objects, strikeX) {
  const withObjects = new WaveSimulation(soilSpeed, objects, strikeX);
  const cleanGround = new WaveSimulation(soilSpeed, [], strikeX);
  withObjects.run(TOTAL_STEPS);
  cleanGround.run(TOTAL_STEPS);
  return subtractTraces(withObjects.traces, cleanGround.traces);
}

globalThis.Physics = {
  GROUND_WIDTH, GROUND_DEPTH, CELL, EDGE, COLUMNS, ROWS,
  TIME_STEP, TOTAL_STEPS, SAMPLE_TIME, STRIKE_DELAY, STRIKE_FREQUENCY, FASTEST_SOIL,
  LISTENERS, WaveSimulation, subtractTraces, recordEchoes, cellIndex,
};
