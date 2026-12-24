// The little view above ground at each site, drawn with plain shapes in metres.
{
const { ground: INK, skyShade: SHADE, sky: SKY } = Drawing.COLOURS;

function box(pen, colour, x, y, width, height) {
  pen.fillStyle = colour;
  pen.fillRect(x, y, width, height);
}

function disc(pen, colour, x, y, radius) {
  pen.fillStyle = colour;
  pen.beginPath();
  pen.arc(x, y, radius, 0, Math.PI * 2);
  pen.fill();
}

function shape(pen, colour, points) {
  pen.fillStyle = colour;
  pen.beginPath();
  points.forEach(([x, y]) => pen.lineTo(x, y));
  pen.fill();
}

function tree(pen, x, size) {
  box(pen, SHADE, x - 0.07, -size, 0.14, size);
  disc(pen, SHADE, x, -size * 1.15, size * 0.5);
  disc(pen, SHADE, x - size * 0.32, -size * 0.9, size * 0.36);
  disc(pen, SHADE, x + size * 0.32, -size * 0.9, size * 0.36);
}

function house(pen, colour, x, width, height) {
  box(pen, colour, x, -height, width, height);
  shape(pen, colour, [[x - 0.2, -height], [x + width / 2, -height - width * 0.3], [x + width + 0.2, -height]]);
}

function drawRoad(pen) {
  tree(pen, 1.6, 1.5);
  tree(pen, 11.4, 1.7);
  tree(pen, 18.6, 1.3);
  for (const x of [7.6, 14.2]) {
    box(pen, SHADE, x, -2.7, 0.1, 2.7);
    box(pen, SHADE, x, -2.7, 0.8, 0.12);
  }
  box(pen, INK, 3, -1.9, 3.8, 1.55);
  for (const x of [3.25, 4.1, 4.95, 5.8]) box(pen, SKY, x, -1.65, 0.65, 0.5);
  disc(pen, INK, 3.9, -0.35, 0.34);
  disc(pen, INK, 5.9, -0.35, 0.34);
  box(pen, INK, 0, -0.08, 20, 0.08);
}

function drawRailway(pen) {
  shape(pen, SHADE, [[0, 0], [0, -1.2], [4, -2.3], [8.5, -0.9], [13, -2], [20, -0.8], [20, 0]]);
  for (const x of [9.6, 13.3]) {
    box(pen, INK, x, -1.8, 3.5, 1.4);
    for (const offset of [0.25, 1, 1.75, 2.5]) box(pen, SKY, x + offset, -1.55, 0.55, 0.45);
    disc(pen, INK, x + 0.7, -0.34, 0.24);
    disc(pen, INK, x + 2.8, -0.34, 0.24);
  }
  shape(pen, INK, [[9.6, -1.8], [8.8, -0.9], [8.8, -0.4], [9.6, -0.4]]);
  box(pen, INK, 0, -0.14, 20, 0.14);
  box(pen, INK, 4.4, -2.5, 0.1, 2.5);
  box(pen, INK, 4.2, -2.9, 0.5, 0.8);
  disc(pen, SKY, 4.45, -2.5, 0.14);
}

function drawPitch(pen) {
  house(pen, SHADE, 13.4, 5, 1.6);
  for (const x of [14, 15, 16, 17]) box(pen, SKY, x, -1.2, 0.5, 0.5);
  tree(pen, 11.8, 1.3);
  tree(pen, 1, 1.4);
  box(pen, INK, 3.2, -1.7, 0.1, 1.7);
  box(pen, INK, 6.8, -1.7, 0.1, 1.7);
  box(pen, INK, 3.2, -1.7, 3.7, 0.1);
  disc(pen, INK, 8.6, -0.24, 0.24);
}

function drawHarbour(pen) {
  box(pen, SHADE, 0, -0.7, 20, 0.7);
  shape(pen, INK, [[2, -0.9], [7.4, -0.9], [6.7, -0.1], [2.7, -0.1]]);
  box(pen, INK, 3.1, -1.6, 1.5, 0.7);
  box(pen, INK, 5.2, -2.9, 0.1, 2);
  shape(pen, INK, [[5.4, -2.8], [6.8, -1.2], [5.4, -1.2]]);
  box(pen, INK, 14.2, -2.9, 0.22, 2.9);
  box(pen, INK, 11.4, -2.9, 5, 0.18);
  box(pen, INK, 12, -2.9, 0.06, 1.5);
  box(pen, INK, 11.7, -1.4, 0.65, 0.5);
  box(pen, INK, 15.8, -2.75, 0.6, 0.5);
}

function drawHillside(pen) {
  shape(pen, SHADE, [[0, 0], [3, -1.3], [7, -2.4], [11, -2.9], [16, -1.9], [20, -0.6], [20, 0]]);
  house(pen, INK, 2.6, 1.9, 1);
  house(pen, INK, 13.2, 2.2, 1.1);
  house(pen, INK, 16.2, 1.7, 0.9);
  for (const [x, y] of [[3.2, -0.7], [13.8, -0.8], [14.7, -0.8], [16.8, -0.6]]) box(pen, SKY, x, y, 0.35, 0.35);
  pen.strokeStyle = INK;
  pen.lineWidth = 0.05;
  pen.beginPath();
  for (let i = 0; i < 34; i++) {
    const x = 0.3 + ((i * 7.3) % 19.4);
    const y = -3.2 + ((i * 1.7) % 2.6);
    pen.moveTo(x, y);
    pen.lineTo(x - 0.15, y + 0.5);
  }
  pen.stroke();
}

function drawNewGround(pen) {
  shape(pen, SHADE, [[0, 0], [2, -0.8], [6, -0.3], [12, -1.4], [17, -0.4], [20, -0.9], [20, 0]]);
  box(pen, INK, 4.6, -2.6, 0.08, 2.6);
  shape(pen, INK, [[4.68, -2.6], [6.4, -2.15], [4.68, -1.7]]);
}

const SCENES = {
  road: drawRoad, railway: drawRailway, pitch: drawPitch,
  harbour: drawHarbour, hillside: drawHillside, random: drawNewGround,
};

globalThis.Scenery = { draw: (pen, siteId) => SCENES[siteId](pen) };
}
