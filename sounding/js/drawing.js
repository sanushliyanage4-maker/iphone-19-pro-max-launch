// Everything that puts pixels on a canvas. Nothing in here changes the game.
{
const { GROUND_WIDTH, GROUND_DEPTH, CELL, EDGE, COLUMNS, LISTENERS, SAMPLE_TIME } = Physics;
const { PICTURE_COLUMNS, PICTURE_ROWS, strengthAt } = Imaging;

const SKY_HEIGHT = 3.4; // metres of sky drawn above the ground
const COLOURS = {
  sky: '#f7ce46', skyShade: '#e2ae1c', ground: '#25122b', groundLine: '#54305c',
  marker: '#ff5c93', paper: '#fff6e0', lilac: '#c9b3ee', stone: '#8d7a9b',
};
const GROUND_RGB = [37, 18, 43];
const VOID_RGB = [247, 206, 70];
const BOULDER_RGB = [178, 150, 235];
const PAPER_RGB = [255, 250, 235];

// Sizes the canvas to its box and returns a pen that draws in metres.
// x runs 0 to 20 along the surface, and depth 0 is the surface itself.
function startDrawing(canvas, skyHeight = SKY_HEIGHT) {
  const width = canvas.clientWidth;
  const scale = width / GROUND_WIDTH;
  const height = Math.round((skyHeight + GROUND_DEPTH) * scale);
  const density = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(width * density) || canvas.height !== Math.round(height * density)) {
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
  }
  const pen = canvas.getContext('2d');
  pen.setTransform(density * scale, 0, 0, density * scale, 0, density * scale * skyHeight);
  pen.lineCap = 'round';
  pen.lineJoin = 'round';
  return { pen, pixel: 1 / scale };
}

function drawGround({ pen, pixel }, skyHeight = SKY_HEIGHT) {
  pen.fillStyle = COLOURS.sky;
  pen.fillRect(0, -skyHeight, GROUND_WIDTH, skyHeight);
  pen.fillStyle = COLOURS.ground;
  pen.fillRect(0, 0, GROUND_WIDTH, GROUND_DEPTH + pixel);
}

function drawDepthScale({ pen, pixel }) {
  pen.font = `600 ${12 * pixel}px Overpass, sans-serif`;
  pen.textBaseline = 'middle';
  pen.fillStyle = COLOURS.lilac;
  for (let depth = 2; depth < GROUND_DEPTH; depth += 2) {
    pen.fillText(`${depth} m`, 4 * pixel, depth);
  }
}

// Small canvases that hold one pixel per cell; the browser smooths them when enlarged.
const waveCanvas = makeCanvas(COLUMNS - 2 * EDGE, Math.round(GROUND_DEPTH / CELL));
const pictureCanvas = makeCanvas(PICTURE_COLUMNS, PICTURE_ROWS);

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// The wave fades out near the sides so the picture has no hard edge.
function drawWave({ pen }, simulation, opacity = 1) {
  const waveContext = waveCanvas.getContext('2d');
  const image = waveContext.createImageData(waveCanvas.width, waveCanvas.height);
  const fadeWidth = 1.5 / CELL;
  for (let row = 0; row < image.height; row++) {
    for (let column = 0; column < image.width; column++) {
      const height = simulation.now[(row + EDGE) * COLUMNS + column + EDGE];
      const colour = height > 0 ? PAPER_RGB : BOULDER_RGB;
      const toEdge = Math.min(column, image.width - 1 - column, image.height - 1 - row);
      const fade = Math.min(1, toEdge / fadeWidth) * opacity;
      const target = (row * image.width + column) * 4;
      image.data[target] = colour[0];
      image.data[target + 1] = colour[1];
      image.data[target + 2] = colour[2];
      image.data[target + 3] = Math.min(240, Math.sqrt(Math.abs(height)) * 850) * fade;
    }
  }
  waveContext.putImageData(image, 0, 0);
  pen.drawImage(waveCanvas, 0, 0, GROUND_WIDTH, GROUND_DEPTH);
}

// Yellow where the echo came back upside down (air), lilac where it did not (rock).
function drawPicture({ pen }, picture, brightest, clarity) {
  const likeness = Solver.voidLikeness(picture);
  const pictureContext = pictureCanvas.getContext('2d');
  const image = pictureContext.createImageData(PICTURE_COLUMNS, PICTURE_ROWS);
  for (let pixel = 0; pixel < picture.real.length; pixel++) {
    const share = Math.min(1, strengthAt(picture, pixel) / brightest);
    const colour = pictureColour(share ** 1.5 * clarity, likeness[pixel]);
    image.data.set([...colour, 255], pixel * 4);
  }
  pictureContext.putImageData(image, 0, 0);
  pen.imageSmoothingEnabled = true;
  pen.imageSmoothingQuality = 'high';
  pen.drawImage(pictureCanvas, 0, 0, GROUND_WIDTH, GROUND_DEPTH);
}

function pictureColour(brightness, voidLikeness) {
  const tint = mix(BOULDER_RGB, VOID_RGB, Math.min(1, Math.max(0, 0.5 + voidLikeness * 5)));
  if (brightness < 0.7) return mix(GROUND_RGB, tint, brightness / 0.7);
  return mix(tint, PAPER_RGB, (brightness - 0.7) / 0.5);
}

function mix(from, to, share) {
  return from.map((value, i) => value + (to[i] - value) * share);
}

// One wiggly line per listener, with time running downwards.
function drawTraces({ pen, pixel }, strike) {
  const sampleHeight = GROUND_DEPTH / strike.traces[0].length;
  const loudest = Math.max(...strike.loudest);
  strike.traces.forEach((trace, listener) => {
    const x = LISTENERS[listener];
    const swing = (value) => x + (value / loudest) * 0.95;

    pen.beginPath();
    pen.moveTo(x, 0);
    trace.forEach((value, i) => pen.lineTo(Math.max(x, swing(value)), i * sampleHeight));
    pen.lineTo(x, GROUND_DEPTH);
    pen.fillStyle = COLOURS.sky;
    pen.fill();

    pen.beginPath();
    trace.forEach((value, i) => pen.lineTo(swing(value), i * sampleHeight));
    pen.strokeStyle = COLOURS.paper;
    pen.lineWidth = 1.2 * pixel;
    pen.stroke();
  });
  drawTimeScale({ pen, pixel }, strike.traces[0].length * SAMPLE_TIME);
}

function drawTimeScale({ pen, pixel }, duration) {
  pen.font = `600 ${12 * pixel}px Overpass, sans-serif`;
  pen.textBaseline = 'middle';
  for (let milliseconds = 20; milliseconds < duration * 1000; milliseconds += 20) {
    const y = (milliseconds / 1000 / duration) * GROUND_DEPTH;
    const label = `${milliseconds} ms`;
    pen.fillStyle = COLOURS.ground;
    pen.fillRect(2 * pixel, y - 9 * pixel, pen.measureText(label).width + 6 * pixel, 18 * pixel);
    pen.fillStyle = COLOURS.lilac;
    pen.fillText(label, 5 * pixel, y);
  }
}

function drawListeners({ pen, pixel }, listenerCount = LISTENERS.length) {
  LISTENERS.forEach((x, listener) => {
    pen.fillStyle = listener < listenerCount ? COLOURS.ground : COLOURS.skyShade;
    pen.fillRect(x - 0.13, -0.3, 0.26, 0.3);
    pen.fillStyle = listener < listenerCount ? COLOURS.lilac : COLOURS.groundLine;
    pen.beginPath();
    pen.moveTo(x - 0.09, 0);
    pen.lineTo(x + 0.09, 0);
    pen.lineTo(x, 0.42);
    pen.fill();
  });
}

// lift: 0 is resting on the ground, 1 is fully raised.
function drawHammer({ pen, pixel }, x, lift) {
  pen.save();
  pen.translate(x, 0);
  pen.fillStyle = COLOURS.ground;
  pen.fillRect(-0.5, -0.12, 1, 0.16);
  pen.translate(0, -0.12 - lift * 0.9);
  pen.fillStyle = COLOURS.marker;
  pen.strokeStyle = COLOURS.ground;
  pen.lineWidth = 2 * pixel;
  pen.beginPath();
  pen.rect(-0.42, -0.62, 0.84, 0.62);
  pen.fill();
  pen.stroke();
  pen.fillStyle = COLOURS.ground;
  pen.fillRect(-0.1, -2, 0.2, 1.38);
  pen.restore();
}

function drawOldStrikes({ pen }, strikes) {
  pen.fillStyle = COLOURS.marker;
  for (const strike of strikes) {
    pen.beginPath();
    pen.arc(strike.x, 0.02, 0.15, 0, Math.PI);
    pen.fill();
  }
}

function drawMarker({ pen, pixel }, marker) {
  for (const [colour, width] of [[COLOURS.ground, 6], [COLOURS.marker, 3]]) {
    pen.strokeStyle = colour;
    pen.lineWidth = width * pixel;
    pen.beginPath();
    pen.arc(marker.x, marker.depth, 0.62, 0, Math.PI * 2);
    pen.moveTo(marker.x - 0.2, marker.depth);
    pen.lineTo(marker.x + 0.2, marker.depth);
    pen.moveTo(marker.x, marker.depth - 0.2);
    pen.lineTo(marker.x, marker.depth + 0.2);
    pen.stroke();
  }
}

// progress runs from 0 to 1 as the shaft goes down.
function drawShaft({ pen, pixel }, dig, progress) {
  pen.strokeStyle = COLOURS.marker;
  pen.lineWidth = Math.max(0.16, 3 * pixel);
  pen.beginPath();
  pen.moveTo(dig.x, 0);
  pen.lineTo(dig.x, dig.depth * progress);
  pen.stroke();
  if (progress < 1 || dig.hit) return;

  const size = 0.35;
  pen.lineWidth = 3 * pixel;
  pen.beginPath();
  pen.moveTo(dig.x - size, dig.depth - size);
  pen.lineTo(dig.x + size, dig.depth + size);
  pen.moveTo(dig.x + size, dig.depth - size);
  pen.lineTo(dig.x - size, dig.depth + size);
  pen.stroke();
}

function drawObject({ pen, pixel }, object) {
  pen.beginPath();
  pen.arc(object.x, object.depth, object.radius, 0, Math.PI * 2);
  pen.fillStyle = object.kind === 'void' ? '#08040a' : COLOURS.stone;
  pen.fill();
  pen.strokeStyle = object.kind === 'void' ? COLOURS.sky : COLOURS.lilac;
  pen.lineWidth = 2.5 * pixel;
  pen.stroke();

  const label = object.kind === 'void' ? 'void' : 'boulder';
  pen.font = `700 ${14 * pixel}px Overpass, sans-serif`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  const labelDepth = object.depth + object.radius + 14 * pixel;
  const labelWidth = pen.measureText(label).width + 12 * pixel;
  pen.fillStyle = COLOURS.ground;
  pen.fillRect(object.x - labelWidth / 2, labelDepth - 10 * pixel, labelWidth, 20 * pixel);
  pen.fillStyle = COLOURS.paper;
  pen.fillText(label, object.x, labelDepth);
  pen.textAlign = 'start';
}

globalThis.Drawing = {
  SKY_HEIGHT, COLOURS, startDrawing, drawGround, drawDepthScale, drawWave, drawPicture, drawTraces,
  drawListeners, drawHammer, drawOldStrikes, drawMarker, drawShaft, drawObject,
};
}
