// Descriptions with live numbers, for units and upgrades whose data text is "-" or empty.
// Ported from swarmsim-coffee/app/views/desc/**.

import type { Decimal } from './engine/game';
import { Unit, Upgrade } from './engine/game';
import { fmt, fmtDuration, fmtPercent } from './engine/format';

/** +12.34% style, for multipliers like 1.1234 */
function plusPct(n: Decimal | undefined): string {
  if (!n) return '+0%';
  return '+' + fmtPercent(n.minus(1), 2);
}
function stat(u: Unit, effectIndex: number, key: string): Decimal | undefined {
  const e = u.effect[effectIndex];
  if (!e) return undefined;
  return e.calcStats({}, {})[key];
}

export function describeUnit(u: Unit): string[] {
  const g = u.game;
  switch (u.name) {
    case 'cocoon':
      return [
        'A larva sealed inside a protective cyst. Cocooned larvae cannot be morphed into other organisms.',
        'Clone Larvae copies cocoons just like larvae, so cocoon the larvae you are saving for cloning.',
      ];
    case 'territory':
      return ['Your warrior organisms infest territory, fueling your expansion.'];
    case 'energy':
      return ['Psychic energy channelled from the warp. Your synapse creatures spend it to unleash psychic powers.'];
    case 'nexus':
      return [
        'Synapse nodes are the focal points of the Hive Mind\'s psychic energy, needed to unleash psychic powers.',
        'Each node is more expensive than the last, and your synapse creatures cannot channel more than five.',
      ];
    case 'premutagen':
      return [
        'Stolen genetic code, waiting in the reclamation pools. It does nothing until your hive fleet devours this world and moves on.',
      ];
    case 'mutagen':
      return [
        'Mutagen is genetic code stolen from the prey your swarm has devoured. Spend it on mutations that strengthen every swarm you seed from now on.',
      ];
    case 'nightbug':
      return [
        'Warp leeches writhe and glow near your synapse nodes, storing psychic energy in their swollen bodies.',
        `Your warp leeches store ${plusPct(stat(u, 0, 'capMult'))} more maximum energy. More have diminishing returns, up to ${maxPct(u)}.`,
      ];
    case 'moth':
      return [
        'Psychneuein are swarming psychic insects drawn to the warp-glow of your leeches. Energy pools wherever they gather.',
        `Your psychneuein generate ${plusPct(stat(u, 0, 'prod'))} more energy. More have diminishing returns, up to ${maxPct(u)}.`,
      ];
    case 'bat':
      return [
        'Malanthropes drift through the swarm, absorbing genetic essence and amplifying every psychic power.',
        `Your malanthropes make psychic powers ${plusPct(stat(u, 0, 'power'))} stronger. More have diminishing returns, up to ${maxPct(u)}.`,
      ];
    case 'mutanthatchery':
      return [`Larva production ${plusPct(stat(u, 0, 'prod'))}.`];
    case 'mutantbat':
      return [`All psychic powers ${plusPct(stat(u, 0, 'power'))} stronger.`];
    case 'mutantclone':
      return [`Clone Larvae's maximum ${plusPct(stat(u, 0, 'power.clonelarvae'))}.`];
    case 'mutantswarmwarp':
      return [`Swarmwarp ${plusPct(stat(u, 0, 'power.swarmwarp'))} stronger.`];
    case 'mutantrush':
      return [
        `Larva Rush ${plusPct(stat(u, 0, 'power.larvarush'))} stronger.`,
        `Biomass Rush ${plusPct(stat(u, 1, 'power.meatrush'))} stronger.`,
        `Territory Rush ${plusPct(stat(u, 2, 'power.territoryrush'))} stronger.`,
      ];
    case 'mutanteach':
      return [`When a hatchery or expansion spawns mutagen, it spawns ${plusPct(stat(u, 0, 'random.each'))} more.`];
    case 'mutantfreq': {
      const e0 = u.effect[0];
      return [
        `Your chance to spawn mutagen from a hatchery or expansion is ${e0?.unit ? fmtPercent(e0.unit.stat('random.freq', 0), 2) : '—'}.`,
      ];
    }
    case 'mutantnexus':
      return [
        `Energy generation ${plusPct(stat(u, 0, 'prod'))}, maximum energy ${plusPct(stat(u, 1, 'capMult'))}.`,
        `But ${plusPct(stat(u, 2, 'ascendCost'))} more energy must be spent to lower the cost of devouring a world.`,
      ];
    case 'mutantarmy':
      return [`All territory infested ${plusPct(stat(u, 0, 'prod'))}.`];
    case 'mutantmeat':
      return u.effect
        .filter((e) => e.unit?.isVisible())
        .map((e) => `${cap(e.unit!.plural)} are ${plusPct(e.calcStats({}, {}).prod)} more productive.`);
  }
  const d = u.type.l.description;
  return d && d !== '-' ? [d] : [];
}

/** The cap of an asymptotic bonus, e.g. +200% */
function maxPct(u: Unit): string {
  const val = u.effect[0]?.val;
  return val == null ? '—' : '+' + fmtPercent(val - 1);
}
function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const MUTATE_TEXT: Record<string, string> = {
  mutatehatchery: 'Increases larva production.',
  mutatebat: 'Increases the power of all psychic powers.',
  mutateclone: "Increases Clone Larvae's maximum.",
  mutateswarmwarp: "Increases Swarmwarp's power.",
  mutaterush: 'Increases the power of Larva Rush, Biomass Rush and Territory Rush.',
  mutateeach: 'When a hatchery or expansion spawns mutagen, more mutagen is generated.',
  mutatefreq: 'Increases the chance of spawning mutagen when you grow a hatchery or expansion.',
  mutatenexus: 'Increases energy generated, but also the energy needed to devour a world.',
  mutatearmy: 'Increases the territory your warriors infest.',
  mutatemeat: 'Increases the production of every biomass organism.',
};

export function describeUpgrade(up: Upgrade): string[] {
  const u = up.unit;
  const out = (i: number) => up.effect[i]?.output() as Decimal | undefined;
  if (MUTATE_TEXT[up.name]) {
    return [MUTATE_TEXT[up.name], 'Each mutation unlocked makes the others cost more.'];
  }
  if (up.name.endsWith('empower')) {
    return [
      `Dramatically increase both your ${u.plural}' biomass cost and the territory they infest.`,
      `This will destroy all ${fmt(u.count().floor())} of your ${u.plural}.`,
    ];
  }
  switch (up.name) {
    case 'hatchery': {
      const lines = [`Each hatchery spawns ${fmt(up.effect[0].val)} more larva per second.`];
      const min = u.stat(`random.minlevel.hatchery`, 0);
      if (min.greaterThan(0) && up.count().greaterThanOrEqualTo(min))
        lines.push(`Your next hatchery has a ${fmtPercent(u.stat('random.freq', 0))} chance to award ${fmt(up.effect[1].outputNext().qty)} mutagen.`);
      return lines;
    }
    case 'expansion': {
      const lines = [
        `Each expansion increases your hatcheries' larva production by ${fmtPercent(up.effect[0].val - 1)}. Currently ×${fmt(u.stat('prod', 1))}.`,
      ];
      const min = u.stat(`random.minlevel.expansion`, 0);
      if (min.greaterThan(0) && up.count().greaterThanOrEqualTo(min))
        lines.push(`Your next expansion has a ${fmtPercent(u.stat('random.freq', 0))} chance to award ${fmt(up.effect[1].outputNext().qty)} mutagen.`);
      return lines;
    }
    case 'achievementbonus':
      return [`Larva production +${fmtPercent(up.effect[0].val * 10, 1)} for every 10 achievement points you have earned.`];
    case 'larvarush':
      return [`Instantly spawn ${fmt(out(0)!.plus(out(1)!))} larvae.`];
    case 'meatrush':
      return [`Instantly create ${fmt(out(0)!.plus(out(1)!))} biomass.`];
    case 'territoryrush':
      return [`Instantly infest ${fmt(out(0)!.plus(out(1)!))} territory.`];
    case 'swarmwarp':
      return [
        `Wrap your hive fleet in the Shadow in the Warp and leap ${fmtDuration(out(0))} forward in time, gaining all that production at once. Does not produce energy.`,
      ];
    case 'clonelarvae': {
      const e = up.effect[0];
      return [
        `Clone ${fmt(out(0))} new larvae, up to ${fmt(e.cap())} at a time.`,
        `You have ${fmt(e.bank())} larvae and cocoons available to clone.`,
      ];
    }
    case 'clonearmy':
      return [
        "Replicate your army's genetic template, spawning an identical copy. Unlike Clone Larvae, this has no cap.",
        ...up.effect
          .filter((e) => e.typeName === 'compoundUnit' && (e.output() as Decimal).greaterThan(0))
          .map((e) => `Creates ${fmt(e.output())} ${e.unit!.plural}.`),
      ];
  }
  const d = up.type.l.description;
  return d && d !== '-' ? [d] : [];
}
