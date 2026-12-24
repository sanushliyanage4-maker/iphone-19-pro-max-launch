# How the code works, in plain words

Read this beside the code. The competition asks you to understand what you submit, and the organisers may ask you about it.

## The whole program in five lines

1. `sites.js` hides some circles in the ground.
2. `physics.js` sends a wave through that ground and records it at 22 places.
3. `imaging.js` turns the recordings into a picture.
4. `game.js` lets the player mark a spot, then `sites.js` checks whether it hits.
5. `solver.js` plays the same game by itself, so the checks can prove it is winnable.

## 1. The wave (`physics.js`)

The ground is a grid of points 0.1 m apart. Each point has a height: how far it has been pushed.

The rule for every point is **acceleration = speed² × curvature**. Curvature is how different a point is from its four neighbours:

```
left + right + above + below - 4 × itself
```

If the neighbours are higher, the point gets pulled up. If they are lower, it gets pulled down. Repeating this 837 times makes a wave travel outwards. Nobody draws the circle. It appears because of the rule.

`step()` only needs two moments, now and before, to work out the next one. It writes the new moment over the old one and swaps them, which saves memory.

Three details matter:

- **Edges.** The grid has to stop somewhere, and a wave would bounce off the end. A 30-cell border slowly soaks it up (`edgeDamping`).
- **Voids.** Air cannot carry the push, so points inside a void are held at zero. That sends the wave back upside down.
- **Boulders.** Rock does not squash, so each point inside copies its mirror point just outside. That sends the wave back the right way up.

**Why 0.65 in `TIME_STEP`?** In one step the wave must not cross more than about 0.7 of a cell, or the numbers grow without limit. This is called the CFL condition.

## 2. Keeping only the echoes (`subtractTraces`)

The listeners hear the hammer directly, and it is far louder than any echo. So every strike runs twice, once with the objects and once on clean ground. Subtracting one from the other leaves only the echoes.

## 3. The picture (`imaging.js`)

Take one listener and one pixel. If something is buried at that pixel, the wave travelled from the hammer to the pixel, then up to the listener. The program knows both distances, so it knows exactly when the echo would have arrived. It looks at the recording at that moment and adds what it finds to the pixel.

Do that for every pixel, listener and strike. At a real object all the values agree and add up. Everywhere else they are random and cancel out.

`quarterTurn` makes a copy of the recording shifted by a quarter of a wave. Combining the two gives a smooth brightness without stripes.

## 4. Air or rock (`voidLikeness` in `solver.js`)

The balance between the recording and its quarter-turned copy is an angle. Voids and boulders sit about half a turn apart. The code averages over a small patch, because one pulse swings both ways as it passes.

## 5. Unknown speed

With the wrong speed, the program looks at the wrong moment in every recording, so the listeners disagree and the picture blurs. `agreementAt` divides the brightness found by the brightness there would be if every listener agreed perfectly.

## Questions the judges could ask

**Is the wave real or just an animation?** It is calculated point by point from the wave equation. Check 1 measures its speed.

**Does the picture cheat?** No. `buildPicture` is given the strikes and a speed. It is never given the objects.

**Why is the glow slightly above the centre of the void?** The echo comes from the nearest part of the surface, which is the top.

**How do you know every site can be won?** The computer player in `solver.js` wins them using only the recordings.

**What is not realistic?** Real ground has layers, waves of several kinds, and a surface that reflects. The objects here are perfect circles in even soil. It is also a flat slice, not a full 3D space.

## Make it yours

The rules ask for your own meaningful involvement. These changes are a good start, from easy to hard. Write down what you did, because it belongs in your AI Usage Declaration.

1. Change the words in `SITES` in `sites.js`, or base a site on a place you know.
2. Set `STRIKE_FREQUENCY` in `physics.js` to 150 and then 350. Which gives a sharper picture, and why? Put it back to 250 afterwards, because the void and rock colours are tuned for it.
3. Set `DIG_REACH` in `sites.js` to 0.2 and play. How much harder is it, and can the solver still win?
4. Design a sixth site: add it to `SITES`, draw its scene in `scenery.js` and check the solver can win it.
5. Add your own check to `checks.js`.

After each change, run the checks again.
