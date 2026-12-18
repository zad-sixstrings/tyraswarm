# TyraSwarm

A Tyranid-themed reskin of [Swarm Simulator](https://www.swarmsim.com). Starting with only a few larvae and a small pile of biomass, grow a hive fleet of trillions and devour world after world.

The game mechanics, balance and code are Swarm Simulator's, by Evan Rosson, used under the GPLv3 (see [LICENSE](LICENSE)). Only the names and flavour text have changed. Unit and upgrade IDs are unchanged, so saves stay compatible.

TyraSwarm is an unofficial fan project. It is not affiliated with or endorsed by Games Workshop. Warhammer 40,000, Tyranids and the names of their creatures are trademarks of Games Workshop Ltd.

The Tyranid names live in the `tables/src/*/data.ts` files, and are applied by [`tables/reskin_tyranid.py`](tables/reskin_tyranid.py). Per-unit descriptions with live numbers are in `swarmsim-coffee/app/views/desc/`.

A rewrite in Svelte lives in [`web/`](web/README.md): a new interface, a world you watch being devoured, and new mechanics on top of the same engine (prey worlds, hive fleets, prey events, Reclamation milestones and the genetic codex). It runs with just Node: `cd web && npm install && npm run dev`.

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
