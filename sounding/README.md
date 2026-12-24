# Sounding

**Find what you cannot see.** Strike the ground, listen to the echoes, and work out where a hidden void is before you dig.

Made for The Unknown Code, NYXORA'27 (Open Innovation).

## What it is

Voids form under roads, railways and hillsides, and nobody knows until the surface drops. Engineers look for them by sending waves into the ground and reading the echoes. Sounding turns that method into a game that anyone can play in a browser.

Each strike runs a real simulation of a wave crossing the ground. The program then builds a picture of what is buried from the echoes alone. It never looks at the answer.

## How to run it

There is nothing to install.

1. Unzip the folder.
2. Open `index.html` in Chrome, Edge, Firefox or Safari.

It works offline, on a computer or a phone.

## How to play

1. Slide the hammer along the surface and press **Strike the ground**.
2. Strike from a few different places. The glow gets sharper each time.
3. Put the marker on the glow by tapping it or using the sliders.
4. Press **Dig at the marker**.

| Site | What makes it harder |
| --- | --- |
| The road | One void. Learn the basics. |
| The railway | Two voids. |
| The playing field | A boulder that looks as bright as the void. |
| The harbour wall | The speed of sound in the soil is unknown. |
| The hillside | Unknown speed, a boulder, two voids and rain noise. |
| New ground | A different random site every time. |

## Main functions

- A 2D wave simulation (finite differences, 46,800 points, 837 time steps for each strike).
- A picture built from 22 recordings by the delay-and-sum method.
- Voids and boulders told apart by whether the echo comes back upside down.
- An unknown soil speed that you find by making the listeners agree.
- The raw echoes, for anyone who wants to check.
- A replay that shows the wave bouncing off what was hidden.
- Fourteen checks that run in the page.

## Technologies

HTML, CSS and JavaScript, with the Canvas and Web Audio browser features. No frameworks or libraries. The typeface is Overpass (SIL Open Font License, see `assets/fonts/OVERPASS-LICENSE.txt`).

## Tests

In the page, scroll to **Check the physics yourself** and press **Run the checks**.

From the command line, with [Node.js](https://nodejs.org) installed:

```
node tests/run.js        the fourteen checks, about 20 seconds
node tests/run.js 20     the same, plus 20 random grounds
```

## Files

| File | Job |
| --- | --- |
| `js/physics.js` | Simulates the wave |
| `js/imaging.js` | Turns echoes into a picture |
| `js/sites.js` | The sites, where things are hidden, and whether a dig hits |
| `js/solver.js` | A computer player, used by the checks |
| `js/checks.js` | The fourteen checks |
| `js/drawing.js`, `js/scenery.js` | Drawing |
| `js/sound.js` | The thud and the echo you hear |
| `js/game.js` | The game and its controls |
| `js/lesson.js` | "How it works" and the Checks section |
| `CODE-GUIDE.md` | The code explained in plain words |

## Use of AI

An AI assistant, Claude Code, was used to build this project. The details are in the AI Usage Declaration.
