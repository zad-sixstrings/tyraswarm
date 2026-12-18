# TyraSwarm (web)

A Tyranid swarm idle game, rewritten in Svelte from [Swarm Simulator](https://www.swarmsim.com) by Evan Rosson, under the GPLv3. No Docker, Ruby or old Node needed: it runs anywhere Node 20+ runs (Linux, Windows, macOS).

It was made with AI assistance: see the [main README](../README.md) for credits and details.

## Play it while developing

```bash
cd web
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173). Edits show up instantly.

## Other commands

- `npm test`: run the engine and mechanics tests
- `npm run check`: type-check the Svelte and TypeScript code
- `npm run sim`: the pacing simulator. A bot plays every scenario (original rules, each world kind, each fleet) and reports when things unlock and the longest stretches with nothing new. Takes about 15 minutes; `SIM_ONLY=fleet npm run sim` runs the scenarios whose name contains "fleet"
- `npm run build`: build a static site into `dist/`, which can be hosted anywhere (GitHub Pages, Netlify, any web server) or opened from a local server

## Where things live

- `src/lib/engine/`: the game engine, ported from Swarm Simulator (units, upgrades, achievements, ascension, number formatting)
- `src/lib/data/`: the game data (organisms, adaptations, achievements), in JSON
- `src/lib/mechanics.ts`: TyraSwarm's own mechanics: prey worlds (each kind has a trait), hive fleets (chosen before devouring a world), prey events (claimable opportunities), Reclamation milestones (stages on the way to devouring a world, each adding energy), and the genetic codex (a permanent strand for each kind of world devoured)
- `sim/`: the pacing simulator
- `src/lib/components/`: the interface; `Planet.svelte` draws the world being devoured
- `src/lib/store.svelte.ts`: game state, the clock, saving and loading

Saves are kept in the browser's local storage under `tyraswarm-save-v1`. Use Options › Export to move a save between machines.

## Cheats while developing

In the browser console, in dev mode only:

```js
__tyra.game().unit('meat')._setCount(1e12)   // set any unit's count
__tyra.game().state.ext.nextEventAt = 0       // trigger a prey event now
__tyra.reset()                                // start over
```
