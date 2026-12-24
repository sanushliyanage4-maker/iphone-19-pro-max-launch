// The survey game: what the player has done so far, and what each control does.
{
const { WaveSimulation, subtractTraces, TOTAL_STEPS, TIME_STEP, STRIKE_DELAY, LISTENERS, GROUND_DEPTH } = Physics;

const WAVE_FRAMES = 95;       // how many frames one strike is spread over
const OPENING_REACH = 7.5;     // metres the opening ripple travels before it stops
const REPLAY_FRAMES = 260;    // the replay runs slower so the scattering is easy to see
const STORAGE_KEY = 'sounding-solved-sites';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const find = (id) => document.getElementById(id);
const canvas = find('groundCanvas');

const game = {
  site: null,
  seed: 1,
  objects: [],
  random: null,
  strikes: [],
  digs: [],
  picture: null,
  brightest: 1,
  clarity: 1,
  hammerX: 10,
  hammerLift: 1,
  speed: 400,
  marker: null,
  view: 'picture',
  wave: null,
  phase: 'survey',            // survey, busy, won or lost
  isReplay: false,            // true while a finished site shows its wave again
  session: 0,                 // goes up when a new site starts, so old animations stop
};

/* Starting a site */

function startSite(site, seed) {
  const startSpeed = 420;     // a guess, for sites where the speed is unknown
  Object.assign(game, {
    site, seed,
    objects: Sites.hideObjects(site, seed),
    random: Sites.seededRandom(seed + 1),
    strikes: [], digs: [], picture: null, marker: null, wave: null,
    hammerX: 10, hammerLift: 1,
    speed: site.isSpeedKnown ? site.speed : startSpeed,
    view: 'picture', phase: 'survey', isReplay: false, session: game.session + 1,
  });
  find('question').textContent = site.question;
  find('brief').textContent = site.brief;
  setMessage(`You have ${countOf(site.strikes, 'strike')}. Slide the hammer along the surface, then strike.`);
  updateControls();
  showOpeningRipple();
}

// A free look at a wave crossing clean ground, so the first screen shows how this works.
async function showOpeningRipple() {
  const session = game.session;
  const ripple = new WaveSimulation(game.site.speed, [], game.hammerX);
  const lastStep = Math.round((OPENING_REACH / game.site.speed + STRIKE_DELAY) / TIME_STEP);
  const isStillWaiting = () => session === game.session && game.phase === 'survey' && game.strikes.length === 0;
  game.wave = ripple;
  game.waveOpacity = 0.75;
  while (ripple.stepCount < lastStep && isStillWaiting()) {
    ripple.run(reducedMotion.matches ? lastStep : 8);
    draw();
    await nextFrame();
  }
}

/* Striking */

async function strike() {
  if (game.phase !== 'survey' || strikesLeft() === 0) return;
  const session = game.session;
  const x = game.hammerX;
  game.phase = 'busy';
  game.view = 'picture';
  game.wave = null;
  setMessage('Listening.');
  updateControls();

  await animate(10, (share) => { game.hammerLift = 1 - share; });
  Sound.playThud();
  // The clean-ground twin is what the player sees, so the wave gives nothing away.
  const realGround = new WaveSimulation(game.site.speed, game.objects, x);
  const cleanGround = new WaveSimulation(game.site.speed, [], x);
  await runWave(WAVE_FRAMES, [realGround, cleanGround], cleanGround);
  if (session !== game.session) return;

  const echoes = subtractTraces(realGround.traces, cleanGround.traces);
  const newStrike = Imaging.makeStrike(x, Sites.addNoise(echoes, game.site.noise, game.random));
  game.wave = null;
  playNearestTrace(newStrike);
  await revealStrike(newStrike);
  if (session !== game.session) return;

  game.phase = 'survey';
  game.hammerLift = strikesLeft() > 0 ? 1 : 0;
  if (!game.marker) game.marker = { x: 10, depth: 6 };
  setMessage(adviceAfterStrike());
  updateControls();
  draw();
}

async function runWave(frames, simulations, shownSimulation) {
  const session = game.session;
  const stepsPerFrame = Math.ceil(TOTAL_STEPS / frames);
  game.waveOpacity = 1;
  if (!reducedMotion.matches) game.wave = shownSimulation;
  while (!shownSimulation.isFinished && session === game.session) {
    for (const simulation of simulations) simulation.run(stepsPerFrame);
    draw();
    await nextFrame();
  }
}

// Adds the new strike one listener at a time, so the curves can be seen crossing.
async function revealStrike(newStrike) {
  const session = game.session;
  const finished = Imaging.buildPicture([...game.strikes, newStrike], game.speed);
  setBrightness(finished, [...game.strikes, newStrike]);
  const growing = Imaging.buildPicture(game.strikes, game.speed);
  game.picture = growing;

  await animate(LISTENERS.length, (share) => {
    const listener = Math.round(share * LISTENERS.length) - 1;
    Imaging.addTrace(growing, newStrike.traces[listener], newStrike.turnedTraces[listener],
      newStrike.x, LISTENERS[listener], game.speed);
  });
  if (session !== game.session) return;
  game.strikes.push(newStrike);
  game.picture = finished;
}

function rebuildPicture() {
  if (game.strikes.length === 0) return;
  game.picture = Imaging.buildPicture(game.strikes, game.speed);
  setBrightness(game.picture, game.strikes);
}

function setBrightness(picture, strikes) {
  const spot = Solver.brightestSpot(picture);
  const agreement = Imaging.agreementAt(strikes, spot.strength, spot.x, spot.depth);
  game.brightest = spot.strength || 1;
  // A picture the listeners disagree about is drawn dimmer.
  game.clarity = game.site.isSpeedKnown ? 1 : Math.min(1, 0.35 + agreement * 0.75);
  find('agreementMeter').value = agreement * 100;
  find('agreementValue').textContent = `${Math.round(agreement * 100)}%`;
}

function playNearestTrace(newStrike) {
  const loudest = Math.max(...newStrike.loudest);
  const listener = newStrike.loudest.indexOf(loudest);
  Sound.playTrace(newStrike.traces[listener], loudest);
}

function adviceAfterStrike() {
  const left = strikesLeft();
  const mark = left === 0 ? 'No strikes left. ' : `${countOf(left, 'strike')} left. `;
  if (!game.site.isSpeedKnown) {
    const goal = game.site.boulders > 0 ? 'Yellow is air, lilac is rock.' : 'Then mark the glow.';
    return `${mark}Slide the speed until the listeners agree most. ${goal}`;
  }
  if (game.strikes.length === 1) return `${mark}Strike somewhere else to sharpen it, or tap the glow to mark it.`;
  return game.site.boulders > 0
    ? `${mark}Yellow came back flipped, so it is air. Lilac is rock. Mark the yellow one.`
    : `${mark}Put the marker on the brightest glow, then dig.`;
}

/* Digging */

async function dig() {
  if (game.phase !== 'survey' || !game.marker || digsLeft() === 0) return;
  const session = game.session;
  const { x, depth } = game.marker;
  const hit = Sites.findHit(game.objects, x, depth);
  const isRepeat = hit && game.digs.some((old) => old.hit === hit);
  game.phase = 'busy';
  game.view = 'picture';
  setMessage('Digging.');
  updateControls();

  const newDig = { x, depth, hit, progress: 0 };
  game.digs.push(newDig);
  await animate(38, (share) => { newDig.progress = share; });
  if (session !== game.session) return;

  if (voidsFound() === game.site.voids) return finish('won');
  if (digsLeft() < game.site.voids - voidsFound()) return finish('lost', hit);
  game.phase = 'survey';
  setMessage(`${describeDig(hit, isRepeat)} ${countOf(digsLeft(), 'dig')} left.`);
  updateControls();
  draw();
}

function describeDig(hit, isRepeat) {
  if (isRepeat) return 'You already dug here.';
  if (!hit) return 'Only soil here.';
  return hit.kind === 'void' ? 'You found a void. There is another.' : 'That is a boulder, not a void.';
}

function finish(outcome, lastHit) {
  game.phase = outcome;
  if (outcome === 'won') {
    rememberSolved(game.site.id);
    const spare = strikesLeft() > 0 ? ` You had ${countOf(strikesLeft(), 'strike')} to spare.` : '';
    setMessage(`Found.${spare} ${isEverythingSolved() ? 'All five sites are surveyed. New ground is endless.' : game.site.lesson}`);
  } else {
    setMessage(`${describeDig(lastHit, false)} The outlines show what was really there.`);
  }
  updateControls();
  draw();
  showOnPhone(canvas.closest('.field'));
  find(outcome === 'won' ? 'nextButton' : 'againButton').focus({ preventScroll: true });
}

// Strikes once more near a void, this time with the buried objects in plain view.
async function replay() {
  const outcome = game.phase;
  const session = game.session;
  const firstVoid = game.objects.find((object) => object.kind === 'void');
  const strikeX = Math.min(17, firstVoid.x + 2); // close by, so the echo is easy to see
  game.phase = 'busy';
  game.isReplay = true;
  updateControls();
  const simulation = new WaveSimulation(game.site.speed, game.objects, strikeX);
  await runWave(REPLAY_FRAMES, [simulation], simulation);
  game.isReplay = false;
  if (session !== game.session) return updateControls();
  game.wave = null;
  game.phase = outcome;
  updateControls();
  draw();
}

/* Counting */

const strikesLeft = () => game.site.strikes - game.strikes.length;
const digsLeft = () => game.site.digs - game.digs.length;
const voidsFound = () => new Set(game.digs.map((old) => old.hit).filter((hit) => hit?.kind === 'void')).size;
const countOf = (count, noun) => `${count} ${noun}${count === 1 ? '' : 's'}`;

/* Remembering solved sites on this device */

function readSolved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // storage can be blocked; the game still works without it
  }
}

let solvedSites = readSolved();

function rememberSolved(siteId) {
  solvedSites = [...new Set([...solvedSites, siteId])];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(solvedSites));
  } catch {
    // Nothing to do: progress simply lasts until the page closes.
  }
}

const isEverythingSolved = () => Sites.SITES.every((site) => solvedSites.includes(site.id));

/* Drawing */

function draw() {
  const surface = Drawing.startDrawing(canvas);
  Drawing.drawGround(surface);
  Scenery.draw(surface.pen, game.site.id);

  const isOver = game.phase === 'won' || game.phase === 'lost' || game.isReplay;
  if (game.view === 'traces' && game.strikes.length > 0) {
    Drawing.drawTraces(surface, game.strikes.at(-1));
  } else {
    drawUnderground(surface, isOver);
  }
  Drawing.drawListeners(surface);
  Drawing.drawOldStrikes(surface, game.strikes);
  if (!isOver) Drawing.drawHammer(surface, game.hammerX, game.hammerLift);
}

function drawUnderground(surface, isOver) {
  if (game.picture && !game.isReplay) Drawing.drawPicture(surface, game.picture, game.brightest, game.clarity);
  if (game.wave) Drawing.drawWave(surface, game.wave, game.waveOpacity);
  Drawing.drawDepthScale(surface);

  const seen = isOver ? game.objects : game.digs.filter((old) => old.progress === 1 && old.hit).map((old) => old.hit);
  for (const object of seen) Drawing.drawObject(surface, object);
  if (game.isReplay) return;
  for (const old of game.digs) Drawing.drawShaft(surface, old, old.progress);
  if (game.marker && !isOver) Drawing.drawMarker(surface, game.marker);
}

function placeSurfaceLine() {
  const skyHeight = canvas.clientHeight * (Drawing.SKY_HEIGHT / (Drawing.SKY_HEIGHT + GROUND_DEPTH));
  const section = find('survey');
  const surface = canvas.getBoundingClientRect().top - section.getBoundingClientRect().top + skyHeight;
  section.style.setProperty('--surface', `${surface}px`);
  section.style.setProperty('--sky-height', `${skyHeight}px`);
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

// Calls update(share) once per frame with share going from just above 0 up to 1.
async function animate(frames, update) {
  const session = game.session;
  for (let frame = 1; frame <= frames && session === game.session; frame++) {
    update(frame / frames);
    if (reducedMotion.matches && frame < frames) continue;
    draw();
    await nextFrame();
  }
}

// On a phone the ground sticks to the top of the screen, so bring its panel back up.
function showOnPhone(element) {
  if (!window.matchMedia('(max-width: 860px)').matches) return;
  element.scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'auto' : 'smooth' });
}

/* Controls */

const setMessage = (text) => { find('message').textContent = text; };
const metres = (value) => `${value.toFixed(1)} m`;

function updateControls() {
  const { site, phase, marker, strikes } = game;
  const isSurvey = phase === 'survey';
  const isOver = phase === 'won' || phase === 'lost' || game.isReplay;

  find('surveyControls').hidden = isOver;
  find('resultControls').hidden = !isOver;
  find('nextButton').hidden = game.phase === 'lost';
  for (const id of ['nextButton', 'replayButton', 'againButton']) find(id).disabled = phase === 'busy';
  find('nextButton').textContent = nextSite() ? `Go to ${nextSite().name.toLowerCase()}` : 'Survey new ground';

  find('hammerControl').hidden = strikesLeft() === 0;
  find('hammerSlider').value = game.hammerX;
  find('hammerSlider').disabled = !isSurvey;
  find('hammerValue').textContent = metres(game.hammerX);
  find('strikeButton').disabled = !isSurvey;
  find('strikeButton').textContent = `Strike the ground (${strikesLeft()} left)`;

  find('speedControl').hidden = site.isSpeedKnown || strikes.length === 0;
  find('speedSlider').disabled = !isSurvey;
  find('speedSlider').value = game.speed;
  find('speedValue').textContent = `${game.speed} m/s`;

  find('markerControl').hidden = !marker;
  find('viewControl').hidden = strikes.length === 0;
  for (const id of ['markerAcross', 'markerDepth', 'pictureButton', 'tracesButton', 'digButton']) find(id).disabled = !isSurvey;
  find('digButton').textContent = `Dig at the marker (${digsLeft()} left)`;
  if (marker) {
    find('markerAcross').value = marker.x;
    find('markerDepth').value = marker.depth;
    find('markerAcrossValue').textContent = metres(marker.x);
    find('markerDepthValue').textContent = metres(marker.depth);
    find('markerReading').textContent = readMarker();
  }
  find('pictureButton').setAttribute('aria-pressed', game.view === 'picture');
  find('tracesButton').setAttribute('aria-pressed', game.view === 'traces');
  showSiteButtons();
}

// Says in words what the colour under the marker shows.
function readMarker() {
  const column = Math.floor(game.marker.x / Imaging.PIXEL);
  const row = Math.floor(game.marker.depth / Imaging.PIXEL);
  const pixel = row * Imaging.PICTURE_COLUMNS + column;
  const share = Imaging.strengthAt(game.picture, pixel) / game.brightest;
  if (share < 0.3) return 'Hardly any echo from here.';
  const strength = share > 0.7 ? 'Strong' : 'Weak';
  const isFlipped = Solver.voidLikeness(game.picture)[pixel] > 0;
  return isFlipped ? `${strength} echo, upside down: air.` : `${strength} echo, right way up: rock.`;
}

function nextSite() {
  const index = Sites.SITES.indexOf(game.site);
  return index === -1 ? null : Sites.SITES[index + 1] || null;
}

function buildSiteButtons() {
  for (const site of Sites.SITES) addSiteButton(site.id, () => startSite(site, 1));
  addSiteButton('random', startNewGround);
}

function addSiteButton(siteId, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.site = siteId;
  button.addEventListener('click', onClick);
  find('siteButtons').append(button);
}

function showSiteButtons() {
  for (const button of find('siteButtons').children) {
    const site = Sites.SITES.find((candidate) => candidate.id === button.dataset.site);
    const name = site ? site.name : 'New ground';
    button.textContent = solvedSites.includes(button.dataset.site) && site ? `${name}: found` : name;
    const isCurrent = game.site.id === button.dataset.site;
    button.setAttribute('aria-pressed', isCurrent);
    if (isCurrent) find('siteButtons').scrollLeft = button.offsetLeft - 20;
  }
}

function startNewGround() {
  const seed = 1 + Math.floor(Math.random() * 100000);
  startSite(Sites.makeRandomSite(seed), seed);
}

function moveHammer(x) {
  game.hammerX = Math.min(19, Math.max(1, x));
  updateControls();
  draw();
}

function moveMarker(x, depth) {
  game.marker = {
    x: Math.min(19.5, Math.max(0.5, x)),
    depth: Math.min(11.5, Math.max(1.5, depth)),
  };
  game.view = 'picture';
  updateControls();
  draw();
}

// Above the surface the pointer moves the hammer. Below it, the marker.
function handlePointer(event) {
  if (game.phase !== 'survey') return;
  const box = canvas.getBoundingClientRect();
  const scale = box.width / Physics.GROUND_WIDTH;
  const x = (event.clientX - box.left) / scale;
  const depth = (event.clientY - box.top) / scale - Drawing.SKY_HEIGHT;
  if (event.type === 'pointerdown') game.dragging = depth < 0.6 ? 'hammer' : 'marker';
  if (game.dragging === 'hammer' && strikesLeft() > 0) moveHammer(x);
  if (game.dragging === 'marker' && game.strikes.length > 0) moveMarker(x, depth);
}

function connectControls() {
  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture(event.pointerId);
    handlePointer(event);
  });
  canvas.addEventListener('pointermove', (event) => { if (game.dragging) handlePointer(event); });
  for (const type of ['pointerup', 'pointercancel']) {
    canvas.addEventListener(type, () => { game.dragging = null; });
  }

  find('hammerSlider').addEventListener('input', (event) => moveHammer(Number(event.target.value)));
  find('strikeButton').addEventListener('click', strike);
  find('speedSlider').addEventListener('input', (event) => {
    game.speed = Number(event.target.value);
    game.view = 'picture';
    rebuildPicture();
    updateControls();
    draw();
  });
  for (const id of ['markerAcross', 'markerDepth']) {
    find(id).addEventListener('input', () => {
      moveMarker(Number(find('markerAcross').value), Number(find('markerDepth').value));
    });
  }
  find('digButton').addEventListener('click', dig);
  find('pictureButton').addEventListener('click', () => showView('picture'));
  find('tracesButton').addEventListener('click', () => showView('traces'));
  find('replayButton').addEventListener('click', replay);
  find('againButton').addEventListener('click', () => {
    if (game.site.id === 'random') startNewGround();
    else startSite(game.site, game.seed + 1);
  });
  find('nextButton').addEventListener('click', () => {
    if (nextSite()) startSite(nextSite(), 1);
    else startNewGround();
    showOnPhone(find('siteButtons'));
  });
  find('soundButton').addEventListener('click', (event) => {
    const isOn = Sound.toggle();
    event.target.textContent = isOn ? 'Sound on' : 'Sound off';
    event.target.setAttribute('aria-pressed', isOn);
  });
}

function showView(view) {
  game.view = view;
  updateControls();
  draw();
}

buildSiteButtons();
connectControls();
new ResizeObserver(() => { placeSurfaceLine(); draw(); }).observe(canvas);
new ResizeObserver(placeSurfaceLine).observe(find('survey'));
startSite(Sites.SITES[0], 1);
placeSurfaceLine();
document.fonts.ready.then(() => { placeSurfaceLine(); draw(); });
}
