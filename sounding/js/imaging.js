// Turns recorded echoes back into a picture of the ground.
//
// An echo that arrives after time t could have come from any point where
// (strike to point) + (point to listener) = speed × t. That is a curve, not a spot.
// Adding up the curves from every listener leaves only the points they agree on.
// Surveyors call this method "migration" or "delay and sum".
{
const { GROUND_WIDTH, GROUND_DEPTH, SAMPLE_TIME, STRIKE_DELAY, LISTENERS } = Physics;

const PIXEL = 0.2;            // metres per picture pixel
const PICTURE_COLUMNS = Math.round(GROUND_WIDTH / PIXEL);
const PICTURE_ROWS = Math.round(GROUND_DEPTH / PIXEL);
const SHALLOWEST = 1.2;       // metres; nearer than this the picture is unreliable
const HALF_WIDTH = 30;        // samples either side used by the quarter-turn filter

// A picture stores two numbers per pixel. Their size together is the echo strength,
// and the balance between them tells a void from a boulder.
function emptyPicture() {
  return {
    real: new Float32Array(PICTURE_COLUMNS * PICTURE_ROWS),
    turned: new Float32Array(PICTURE_COLUMNS * PICTURE_ROWS),
  };
}

// Shifts every wave in the trace by a quarter cycle (a Hilbert transform).
// Combined with the original it gives a smooth strength with no ripples in it.
function quarterTurn(trace) {
  const turned = new Float32Array(trace.length);
  for (let i = 0; i < trace.length; i++) {
    let sum = 0;
    for (let offset = 1; offset <= HALF_WIDTH; offset += 2) {
      const earlier = trace[i - offset] || 0;
      const later = trace[i + offset] || 0;
      sum += (earlier - later) / offset;
    }
    turned[i] = (2 / Math.PI) * sum;
  }
  return turned;
}

// Adds one listener's curve to the picture.
function addTrace(picture, trace, turnedTrace, strikeX, listenerX, speed) {
  const lastSample = trace.length - 2;
  for (let row = 0; row < PICTURE_ROWS; row++) {
    const depth = (row + 0.5) * PIXEL;
    if (depth < SHALLOWEST) continue;
    for (let column = 0; column < PICTURE_COLUMNS; column++) {
      const x = (column + 0.5) * PIXEL;
      const down = Math.sqrt((x - strikeX) ** 2 + depth * depth);
      const up = Math.sqrt((x - listenerX) ** 2 + depth * depth);
      const position = ((down + up) / speed + STRIKE_DELAY) / SAMPLE_TIME;
      if (position > lastSample) continue;

      const sample = Math.floor(position);
      const part = position - sample;
      const strength = Math.sqrt(down * up); // waves fade as they spread, so boost far ones
      const pixel = row * PICTURE_COLUMNS + column;
      picture.real[pixel] += strength * (trace[sample] * (1 - part) + trace[sample + 1] * part);
      picture.turned[pixel] += strength * (turnedTrace[sample] * (1 - part) + turnedTrace[sample + 1] * part);
    }
  }
}

// Strikes are { x, traces, turnedTraces }.
function buildPicture(strikes, speed) {
  const picture = emptyPicture();
  for (const strike of strikes) {
    strike.traces.forEach((trace, listener) => {
      addTrace(picture, trace, strike.turnedTraces[listener], strike.x, LISTENERS[listener], speed);
    });
  }
  return picture;
}

function makeStrike(x, traces) {
  const turnedTraces = traces.map(quarterTurn);
  const loudest = traces.map((trace, listener) => loudestMoment(trace, turnedTraces[listener]));
  return { x, traces, turnedTraces, loudest };
}

function loudestMoment(trace, turnedTrace) {
  let loudest = 0;
  for (let i = 0; i < trace.length; i++) {
    loudest = Math.max(loudest, Math.hypot(trace[i], turnedTrace[i]));
  }
  return loudest;
}

// How well the listeners agree about one spot, from 0 to 1.
// It is 1 when every trace puts its loudest moment exactly there.
function agreementAt(strikes, strength, x, depth) {
  let perfect = 0;
  for (const strike of strikes) {
    const down = Math.hypot(x - strike.x, depth);
    strike.loudest.forEach((loudest, listener) => {
      const up = Math.hypot(x - LISTENERS[listener], depth);
      perfect += loudest * Math.sqrt(down * up);
    });
  }
  return perfect === 0 ? 0 : strength / perfect;
}

function strengthAt(picture, pixel) {
  return Math.hypot(picture.real[pixel], picture.turned[pixel]);
}

globalThis.Imaging = {
  PIXEL, PICTURE_COLUMNS, PICTURE_ROWS, emptyPicture, quarterTurn, addTrace, buildPicture, makeStrike, strengthAt, agreementAt,
};
}
