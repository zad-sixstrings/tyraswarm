# TyraSwarm

An idle game about a Tyranid hive fleet. Start with a few larvae and a small pile of biomass, grow a swarm of trillions, and devour world after world.

TyraSwarm is a fork of [Swarm Simulator](https://www.swarmsim.com) by Evan Rosson ([source](https://github.com/swarmsim/swarm)). Its engine, its core mechanics and most of its numbers come from Swarm Simulator, and that game's way of making numbers grow, and of always having something new about to unlock, is what TyraSwarm sets out to keep. If you enjoy TyraSwarm, go and play the original.

## Made with AI assistance

TyraSwarm was made with the help of AI. Most of the code, the Tyranid text and the balance work were written with Claude, Anthropic's AI model, working under the direction of the project's maintainer, who decided what to build and reviewed and play-tested the results. Commits written with Claude are marked with a `Co-Authored-By: Claude` line.

## Play it

The game lives in [`web/`](web/README.md). It needs only Node 20 or newer:

```bash
cd web
npm install
npm run dev
```

Then open the address it prints. The [web README](web/README.md) has the other commands, including the tests and the pacing simulator.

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

## What's in this repository

- `web/`: TyraSwarm, rewritten in Svelte and TypeScript. This is the game.
- `swarmsim-coffee/` and `tables/`: the original Swarm Simulator app (CoffeeScript and AngularJS), reskinned with the Tyranid names and text. [`tables/reskin_tyranid.py`](tables/reskin_tyranid.py) applies the names. It builds with the original toolchain through Docker; see the original README below.

## License and credits

- **License.** Swarm Simulator is released under the GNU General Public License v3, and so is TyraSwarm (see [LICENSE](LICENSE)).
- **Credits.** The original game, its design and its engine are Evan Rosson's work. The Swarm Simulator README is kept in full below.
- **Games Workshop.** TyraSwarm is an unofficial fan project, not affiliated with or endorsed by Games Workshop. Warhammer 40,000, Tyranids and the names of their creatures are trademarks of Games Workshop Ltd.

---

The original Swarm Simulator README follows.

# [Swarm Simulator](https://www.swarmsim.com)

- [production](https://www.swarmsim.com) ([alternate](https://netlify-www.swarmsim.com)): [![Netlify Status](https://api.netlify.com/api/v1/badges/70438cbc-039c-4d05-9f5b-f1a7fc26d0fc/deploy-status)](https://app.netlify.com/sites/swarmsim-www/deploys)
- [preprod](https://preprod.swarmsim.com) ([alternate](https://netlify-preprod.swarmsim.com)): [![Netlify Status](https://api.netlify.com/api/v1/badges/98a6d6c6-0c3d-4113-b2fc-5ff063dfe631/deploy-status)](https://app.netlify.com/sites/swarmsim-preprod/deploys)
- [![continuous integration](https://github.com/swarmsim/swarm/actions/workflows/ci.yml/badge.svg)](https://github.com/swarmsim/swarm/actions/workflows/ci.yml)
- [Edit the source code](CONTRIBUTING.md)

<!-- [![Dependency Status](https://david-dm.org/swarmsim/swarm.svg)](https://david-dm.org/swarmsim/swarm) -->
<!-- [![devDependency Status](https://david-dm.org/swarmsim/swarm/dev-status.svg)](https://david-dm.org/swarmsim/swarm#info=devDependencies) -->
<!-- [![Bower dependency Status](https://gemnasium.com/swarmsim/swarm.svg)](https://gemnasium.com/swarmsim/swarm) -->

Starting with only a few larvae and a small pile of meat, build a merciless swarm of trillions of giant alien bugs.

Built with love by Evan Rosson using
[Coffeescript](http://coffeescript.org),
[AngularJS](https://angularjs.org),
[Yeoman](http://yeoman.io)'s [generator-angular](https://github.com/yeoman/generator-angular),
Evan's own [swarm-numberformat](https://github.com/erosson/swarm-numberformat),
and [other libraries](https://github.com/swarmsim/swarm/blob/master/bower.json)
packaged by [Bower](http://bower.io/).
Inspired by [the best Starcraft race](https://en.wikipedia.org/wiki/Races_of_StarCraft#The_Zerg "I haven't violated copyright I think, please don't sue me Blizz").

- [Spreadsheet with game data](https://docs.google.com/spreadsheets/d/1ughCy983eK-SPIcDYPsjOitVZzY10WdI2MGGrmxzxF4/pubhtml),
  imported by [Tabletop](https://github.com/jsoma/tabletop).
  [Edit it, if you think you can](https://docs.google.com/spreadsheets/d/1ughCy983eK-SPIcDYPsjOitVZzY10WdI2MGGrmxzxF4/edit "spoiler: you can't").
- [Google Analytics](https://www.google.com/analytics/web/?hl=en#report/visitors-overview/a53523462w86246489p89488811/) >
  [realtime stats](https://www.google.com/analytics/web/?hl=en#realtime/rt-overview/a53523462w86246489p89488811/).
  - [Public stats](http://www.seethestats.com/site/swarmsim.github.io/STSlT5DxvZf)
- [Webmaster Tools](https://www.google.com/webmasters/tools/dashboard?hl=en&siteUrl=http://swarmsim.github.io/&authuser=0). [Links](https://www.google.com/webmasters/tools/external-links?hl=en&siteUrl=http://swarmsim.github.io/&authuser=0).
- Kongregate save sync server: [source](https://github.com/swarmsim/swarm-server), [prod environment](https://console.aws.amazon.com/elasticbeanstalk/home?region=us-east-1#/application/overview?applicationName=swarm-server)
