// The "How it works" picture and the Checks section.
{
const { LISTENERS } = Physics;
const LESSON_SPEED = 400;
const LESSON_STRIKE = 6;
const LESSON_SKY = 0.6;       // metres of sky above the ground in this small picture
const BURIED = { kind: 'void', x: 11.5, depth: 6, radius: 0.8 };

const canvas = document.getElementById('howCanvas');
const slider = document.getElementById('listenerSlider');
let strike = null;

// Listeners join in this order, spread out first, so every step teaches something.
const joiningOrder = [4, 18, 11, 1, 15, 8, 21, 6, 13, 3, 17, 10, 0, 20, 7, 14, 2, 19, 9, 5, 16, 12];

function drawLesson() {
  const surface = Drawing.startDrawing(canvas, LESSON_SKY);
  Drawing.drawGround(surface, LESSON_SKY);
  if (!strike) return;

  const inUse = joiningOrder.slice(0, Number(slider.value));
  const picture = Imaging.emptyPicture();
  for (const listener of inUse) {
    Imaging.addTrace(picture, strike.traces[listener], strike.turnedTraces[listener], LESSON_STRIKE, LISTENERS[listener], LESSON_SPEED);
  }
  Drawing.drawPicture(surface, picture, Solver.brightestSpot(picture).strength, 1);
  drawLessonLabels(surface, inUse);
}

function drawLessonLabels({ pen, pixel }, inUse) {
  const { marker, lilac, paper, groundLine } = Drawing.COLOURS;
  pen.setLineDash([5 * pixel, 5 * pixel]);
  pen.strokeStyle = paper;
  pen.lineWidth = 2 * pixel;
  pen.beginPath();
  pen.arc(BURIED.x, BURIED.depth, BURIED.radius, 0, Math.PI * 2);
  pen.stroke();
  pen.setLineDash([]);

  LISTENERS.forEach((x, listener) => {
    pen.fillStyle = inUse.includes(listener) ? lilac : groundLine;
    pen.beginPath();
    pen.moveTo(x - 0.16, 0);
    pen.lineTo(x + 0.16, 0);
    pen.lineTo(x, 0.6);
    pen.fill();
  });
  pen.fillStyle = marker;
  pen.fillRect(LESSON_STRIKE - 0.3, -0.35, 0.6, 0.45);
}

function describe(count) {
  if (count === 1) return 'One listener. The void could be anywhere along that curve.';
  if (count === 2) return 'Two curves. They cross at the void, but each still points to plenty of wrong places.';
  if (count < 8) return 'The curves pile up in one place and thin out everywhere else.';
  return 'Now there is one bright spot, sitting on top of the void.';
}

function updateLesson() {
  const count = Number(slider.value);
  document.getElementById('listenerValue').textContent = count;
  document.getElementById('listenerMessage').textContent = describe(count);
  drawLesson();
}

// The strike takes a moment to simulate, so wait until the section is nearly in view.
const watcher = new IntersectionObserver((entries) => {
  if (!entries.some((entry) => entry.isIntersecting)) return;
  watcher.disconnect();
  strike = Imaging.makeStrike(LESSON_STRIKE, Physics.recordEchoes(LESSON_SPEED, [BURIED], LESSON_STRIKE));
  drawLesson();
}, { rootMargin: '400px' });

slider.addEventListener('input', updateLesson);
new ResizeObserver(drawLesson).observe(canvas);
watcher.observe(canvas);
updateLesson();

/* Checks */

const checksButton = document.getElementById('checksButton');
const checksList = document.getElementById('checksList');
const checksSummary = document.getElementById('checksSummary');

const rows = Checks.CHECKS.map((check) => {
  const row = document.createElement('li');
  for (const part of ['state', 'name', 'detail']) {
    const cell = document.createElement('span');
    cell.className = part;
    row.append(cell);
  }
  row.querySelector('.state').textContent = 'Not run';
  row.querySelector('.name').textContent = check.name;
  checksList.append(row);
  return row;
});

function showResult(row, { passed, detail }) {
  row.className = passed ? 'pass' : 'fail';
  row.querySelector('.state').textContent = passed ? 'Pass' : 'Fail';
  row.querySelector('.detail').textContent = detail;
}

function runCheck(check) {
  try {
    return check.run();
  } catch (error) {
    return { passed: false, detail: `Stopped with an error: ${error.message}` };
  }
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 30));

async function runChecks() {
  checksButton.disabled = true;
  const started = performance.now();
  let passes = 0;
  for (const [index, check] of Checks.CHECKS.entries()) {
    rows[index].querySelector('.state').textContent = 'Running';
    checksSummary.textContent = `Running ${index + 1} of ${rows.length}.`;
    await pause(); // lets the page repaint between checks
    const outcome = runCheck(check);
    if (outcome.passed) passes++;
    showResult(rows[index], outcome);
  }
  const seconds = ((performance.now() - started) / 1000).toFixed(0);
  checksSummary.textContent = `${passes} of ${rows.length} passed in ${seconds} seconds.`;
  checksButton.disabled = false;
  checksButton.textContent = 'Run them again';
}

checksButton.addEventListener('click', runChecks);
}
