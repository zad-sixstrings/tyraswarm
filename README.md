# TyraSwarm

An idle game about a Tyranid hive fleet. Start with a few larvae and a small pile of biomass, grow a swarm of trillions, and devour world after world.

TyraSwarm is a fork of [Swarm Simulator](https://www.swarmsim.com) by Evan Rosson ([source](https://github.com/swarmsim/swarm)). Its engine, its core mechanics and most of its numbers come from Swarm Simulator, and that game's way of making numbers grow, and of always having something new about to unlock, is what TyraSwarm sets out to keep. If you enjoy TyraSwarm, go and play the original.

## Made with AI assistance

TyraSwarm was made with the help of AI. Most of the code, the Tyranid text and the balance work were written with Claude, Anthropic's AI model, working under the direction of the project's maintainer, who decided what to build and reviewed and play-tested the results. Commits written with Claude are marked with a `Co-Authored-By: Claude` line.

## Play it

```bash
npm install
npm run dev
```

It needs Node 20 or newer and runs on Linux, Windows and macOS. Open the address it prints (usually http://localhost:5173); edits show up instantly.

## What's different from Swarm Simulator

- **Tyranid lore throughout.** Every unit, upgrade and achievement has been renamed and rewritten as part of a Tyranid hive fleet.
- **A new interface** with a drawn world that is visibly consumed as you play, either as a flat map or a 3D globe.
- **New mechanics on the same engine:**
  - prey worlds, where each kind of world has its own trait;
  - hive fleets, chosen before you devour a world;
  - prey events, short-lived opportunities to claim;
  - Reclamation milestones, stages on the way to devouring a world;
  - the genetic codex, a permanent strand for each kind of world devoured.
- **Rebalanced pacing,** checked with a simulator that plays the game, so there are no multi-day stretches with nothing new to unlock.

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

## License and credits

- **License.** Swarm Simulator is released under the GNU General Public License v3, and so is TyraSwarm (see [LICENSE](LICENSE)).
- **Credits.** The original game, its design and its engine are Evan Rosson's work. This repository started as a fork of [swarmsim/swarm](https://github.com/swarmsim/swarm), and its history is kept.
- **Games Workshop.** TyraSwarm is an unofficial fan project, not affiliated with or endorsed by Games Workshop. Warhammer 40,000, Tyranids and the names of their creatures are trademarks of Games Workshop Ltd.
