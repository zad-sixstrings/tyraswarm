// Headless pacing simulator: a bot plays TyraSwarm like an attentive player and
// logs every "moment" (new organism, new adaptation, achievement, world devoured,
// biomass order of magnitude), so we can see where the game goes quiet.
//
//   npm run sim
//
// Not part of the normal test run. Results go to stdout and sim/out/*.json.

import { test } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import seedrandom from 'seedrandom';
import { BASE_DATA } from '../src/lib/data';
import { Decimal, Game, type Unit } from '../src/lib/engine/game';
import {
  ARMY,
  activeEvent,
  chooseNextFleet,
  claimEvent,
  installMechanics,
  tickEvents,
  worldKind,
} from '../src/lib/mechanics';

const MEAT_CHAIN = [
  'drone', 'queen', 'nest', 'greaterqueen', 'hive', 'hivequeen', 'empress', 'prophet', 'goddess',
  'pantheon', 'pantheon2', 'pantheon3', 'pantheon4', 'pantheon5',
  'overmind', 'overmind2', 'overmind3', 'overmind4', 'overmind5', 'overmind6',
];

export interface Moment {
  t: number; // seconds since the run started
  kind: 'unit' | 'upgrade' | 'achievement' | 'ascend' | 'magnitude' | 'event' | 'milestone';
  what: string;
}

export interface RunOptions {
  label: string;
  mechanics: boolean; // TyraSwarm's prey worlds / fleets / events, or the original game
  claimEvents?: boolean;
  fleet?: string;
  worldKind?: string; // force the first world's kind
  days: number;
  ascensions?: number; // stop after this many
  minStep?: number; // seconds between checks, early in each world
  maxStep?: number; // ... and late
}

export interface RunResult {
  label: string;
  moments: Moment[];
  ascensionsAt: number[];
  magnitudeAt: Record<number, number>; // log10(biomass) -> first time reached, first world only
  finalLog10Meat: number;
  diag: Record<string, unknown>[];
}

/** A start time whose seed gives the requested world kind. */
function seedFor(kindId?: string): number {
  const base = 1_700_000_000_000;
  if (!kindId) return base;
  for (let t = base; ; t++) if (worldKind(t).id === kindId) return t;
}

const D = (n: Decimal) => n.toNumber();

export function run(opts: RunOptions): RunResult {
  const start = seedFor(opts.worldKind);
  const game = Game.create(BASE_DATA, start);
  if (opts.mechanics) installMechanics(game);
  const rng = seedrandom(`sim:${opts.label}`);
  const moments: Moment[] = [];
  const diag: Record<string, unknown>[] = [];
  const ascensionsAt: number[] = [];
  const magnitudeAt: Record<number, number> = {};
  const t = () => (game.now - start) / 1000;

  const seenUnits = new Set<string>();
  const seenUpgrades = new Set<string>();
  const noteVisible = () => {
    for (const u of game.unitList) {
      if (!seenUnits.has(u.name) && !u.type.disabled && u.isVisible()) {
        seenUnits.add(u.name);
        if (t() > 0) moments.push({ t: t(), kind: 'unit', what: u.label });
      }
    }
    for (const up of game.upgradeList) {
      if (!seenUpgrades.has(up.name) && up.isVisible()) {
        seenUpgrades.add(up.name);
        if (t() > 0) moments.push({ t: t(), kind: 'upgrade', what: up.label });
      }
    }
  };
  noteVisible();
  game.on((e) => {
    if (e.kind === 'achievement') moments.push({ t: t(), kind: 'achievement', what: e.achievement.label });
    if (e.kind === 'mechanic' && e.toast) moments.push({ t: t(), kind: 'milestone', what: e.title ?? '' });
  });

  let worldStart = game.now;
  const end = start + opts.days * 86400_000;
  const minStep = opts.minStep ?? 5;
  const maxStep = opts.maxStep ?? 600;
  let lastMag = 0;
  let nexus5At: number | null = null;

  while (game.now < end) {
    const sinceWorld = (game.now - worldStart) / 1000;
    const step = Math.max(minStep, Math.min(maxStep, sinceWorld / 40));
    game.tick(game.now + step * 1000);
    if (opts.mechanics) tickEvents(game, rng);

    // --- act like a player
    if (opts.mechanics && opts.claimEvents && activeEvent(game)) {
      const r = claimEvent(game);
      if (r) moments.push({ t: t(), kind: 'event', what: r.kind.name });
    }
    act(game);
    if (nexus5At === null && game.upgrade('nexus5').count().greaterThan(0)) nexus5At = game.now;

    if (game.canAscend()) {
      diag.push({
        world: ascensionsAt.length + 1,
        days: +((game.now - worldStart) / 86400_000).toFixed(2),
        premutagen: game.unit('premutagen').count().toExponential(2),
        mutagenBefore: game.unit('mutagen').count().toExponential(2),
        hatchery: game.upgrade('hatchery').count().toNumber(),
        expansion: game.upgrade('expansion').count().toNumber(),
        energySpent: game.ascendEnergySpent().toExponential(2),
        energyRate: game.unit('energy').velocity().toFixed(2),
        energyCap: game.unit('energy').capValue()?.toExponential(2),
        nexus5At: nexus5At === null ? null : +((nexus5At - worldStart) / 86400_000).toFixed(2),
        mutations: game.upgradeList.filter((u) => u.name.startsWith('mutate') && u.count().greaterThan(0)).map((u) => u.name).join(','),
      });
      nexus5At = null;
      if (opts.mechanics) chooseNextFleet(game, opts.fleet ?? 'behemoth');
      game.ascend();
      ascensionsAt.push(t());
      moments.push({ t: t(), kind: 'ascend', what: `world ${ascensionsAt.length} devoured` });
      spendMutagen(game);
      worldStart = game.now;
      lastMag = 0;
      seenUnits.clear();
      seenUpgrades.clear();
      noteVisible();
      if (opts.ascensions && ascensionsAt.length >= opts.ascensions) break;
      continue;
    }

    const mag = Math.floor(Math.log10(Math.max(1, D(game.unit('meat').count()))));
    if (mag > lastMag) {
      for (let m = lastMag + 1; m <= mag; m++) {
        if (m >= 3 && m % 3 === 0) moments.push({ t: t(), kind: 'magnitude', what: `1e${m} biomass` });
        if (ascensionsAt.length === 0 && magnitudeAt[m] === undefined) magnitudeAt[m] = t();
      }
      lastMag = mag;
    }
    noteVisible();
  }

  return {
    label: opts.label,
    moments: moments.sort((a, b) => a.t - b.t),
    ascensionsAt,
    magnitudeAt,
    finalLog10Meat: Math.log10(Math.max(1, D(game.unit('meat').count()))),
    diag,
  };
}

function act(game: Game) {
  // 1. adaptations: the "Evolve all" button
  for (const up of game.availableAutobuyUpgrades()) if (up.isVisible()) up.buyMax();

  // 2. energy: nexus upgrades first, then keep under the cap
  for (const n of ['nexus1', 'nexus2', 'nexus3', 'nexus4', 'nexus5']) {
    const up = game.upgrade(n);
    if (up.isVisible() && up.isUpgradable()) up.buy(1);
  }
  const energy = game.unit('energy');
  if (energy.isVisible()) {
    const cap = energy.capValue();
    if (cap && energy.count().greaterThanOrEqualTo(cap.times(0.8))) {
      // a slice into the energy creatures, the rest into psychic powers
      for (const name of ['nightbug', 'moth', 'bat']) {
        const u = game.unit(name);
        if (u.isVisible() && u.maxCostMet(0.06).greaterThanOrEqualTo(1)) u.buyMax(0.06);
      }
      const powers = ['clonelarvae', 'larvarush', 'meatrush', 'territoryrush', 'clonearmy', 'swarmwarp']
        .map((n) => game.upgrade(n))
        .filter((u) => u.isVisible());
      for (let i = 0; i < 20 && energy.count().greaterThanOrEqualTo(cap.times(0.5)); i++) {
        const p = powers.find((u) => u.isUpgradable());
        if (!p) break;
        p.buy(1);
        // rotate so every power gets used
        powers.push(powers.shift()!);
      }
    }
  }

  // saving up: when the next synapse node only lacks larvae, don't spend them
  const nextNexus = ['nexus1', 'nexus2', 'nexus3', 'nexus4', 'nexus5'].map((n) => game.upgrade(n)).find((u) => u.count().isZero());
  if (nextNexus?.isVisible()) {
    const costs = nextNexus.totalCost();
    const onlyLarvae = costs.every((c) => c.unit.name === 'larva' || c.unit.count().greaterThanOrEqualTo(c.val));
    const larvaCost = costs.find((c) => c.unit.name === 'larva');
    if (onlyLarvae && larvaCost && game.unit('larva').count().lessThan(larvaCost.val)) return;
  }

  // 3. army: a quarter of what we can afford into the best warrior, for territory
  const army = ARMY.map((n) => game.unit(n)).filter((u) => u.isVisible() && u.isBuyable?.() !== false);
  const bestArmy = [...army].reverse().find((u) => u.maxCostMet(0.25).greaterThanOrEqualTo(1));
  if (bestArmy) bestArmy.buyMax(0.25);

  // 4. feeding chain: highest tier first, everything that's left
  for (const name of [...MEAT_CHAIN].reverse()) {
    const u: Unit = game.unit(name);
    if (u.isVisible() && u.maxCostMet().greaterThanOrEqualTo(1)) u.buyMax();
  }
}

function spendMutagen(game: Game) {
  const mutagen = game.unit('mutagen');
  // unlock mutations while each costs under half of what we have
  // the order a thoughtful player would take them: energy first, it gates devouring
  const ORDER = ['mutatenexus', 'mutatehatchery', 'mutaterush', 'mutateclone', 'mutatebat', 'mutateswarmwarp', 'mutatemeat', 'mutatearmy', 'mutateeach', 'mutatefreq'];
  const unlocks = ORDER.map((n) => game.upgrade(n));
  for (const up of unlocks) {
    if (up.count().isZero() && up.isVisible() && up.isUpgradable(0.5)) up.buy(1);
  }
  // spread the rest evenly over the mutant units we own
  const mutants = game.unitList.filter((u) => u.name.startsWith('mutant') && u.isVisible() && u.isBuyButtonVisible());
  if (!mutants.length) return;
  const each = mutagen.count().dividedBy(mutants.length).floor();
  if (each.lessThan(1)) return;
  for (const m of mutants) {
    const n = Decimal.min(each, m.maxCostMet());
    if (n.greaterThanOrEqualTo(1)) m.buy(n);
  }
}

// --- reporting -------------------------------------------------------------------------

export function fmtT(s: number): string {
  if (s < 90) return `${Math.round(s)}s`;
  if (s < 5400) return `${(s / 60).toFixed(1)}m`;
  if (s < 172800) return `${(s / 3600).toFixed(1)}h`;
  return `${(s / 86400).toFixed(1)}d`;
}

/** The longest stretches with no moment at all, within the first world. */
export function gaps(r: RunResult, until = r.ascensionsAt[0] ?? Infinity, top = 8) {
  const ts = [0, ...r.moments.filter((m) => m.t <= until && m.kind !== 'event').map((m) => m.t)];
  const out: { from: number; to: number; len: number; next: string }[] = [];
  for (let i = 1; i < ts.length; i++) {
    const next = r.moments.find((m) => m.t === ts[i] && m.kind !== 'event');
    out.push({ from: ts[i - 1], to: ts[i], len: ts[i] - ts[i - 1], next: next ? `${next.kind}: ${next.what}` : '' });
  }
  return out.sort((a, b) => b.len - a.len).slice(0, top);
}

function report(r: RunResult) {
  const lines: string[] = [];
  lines.push(`\n=== ${r.label} ===`);
  lines.push(`worlds devoured at: ${r.ascensionsAt.map(fmtT).join(', ') || 'none'}`);
  const first = r.ascensionsAt[0] ?? Infinity;
  const inFirst = r.moments.filter((m) => m.t <= first && m.kind !== 'event');
  lines.push(`moments in world 1: ${inFirst.length} (${['unit', 'upgrade', 'achievement', 'magnitude', 'milestone'].map((k) => `${k} ${inFirst.filter((m) => m.kind === k).length}`).join(', ')})`);
  const mags = Object.entries(r.magnitudeAt).filter(([m]) => +m % 3 === 0);
  lines.push(`biomass in world 1: ${mags.map(([m, s]) => `1e${m}@${fmtT(s)}`).join('  ')}`);
  lines.push('longest quiet stretches in world 1:');
  for (const g of gaps(r)) lines.push(`  ${fmtT(g.len).padStart(6)}  (${fmtT(g.from)} -> ${fmtT(g.to)})  ended by ${g.next}`);
  // moments per hour-band in world 1
  const bands = [600, 3600, 4 * 3600, 12 * 3600, 86400, 3 * 86400, 7 * 86400, 30 * 86400];
  let prev = 0;
  const parts: string[] = [];
  for (const b of bands) {
    if (prev >= first) break;
    const n = inFirst.filter((m) => m.t > prev && m.t <= b).length;
    parts.push(`${fmtT(prev)}-${fmtT(Math.min(b, first))}: ${n}`);
    prev = b;
  }
  lines.push(`moments by period: ${parts.join(' | ')}`);
  for (const d of r.diag) lines.push(`  world ${JSON.stringify(d)}`);
  return lines.join('\n');
}

const RUNS: RunOptions[] = [
  { label: 'original rules', mechanics: false, days: 40, ascensions: 3 },
  { label: 'long run, original rules', mechanics: false, days: 120, ascensions: 8 },
  { label: 'long run, tyraswarm', mechanics: true, claimEvents: true, days: 120, ascensions: 8 },
  { label: 'tyraswarm, events claimed, behemoth', mechanics: true, claimEvents: true, days: 40, ascensions: 3 },
  { label: 'tyraswarm, events ignored, behemoth', mechanics: true, claimEvents: false, days: 40, ascensions: 3 },
  ...['agri', 'hive', 'ice', 'ocean', 'death'].map((k) => ({ label: `first world ${k}`, mechanics: true, claimEvents: true, worldKind: k, days: 40, ascensions: 1 })),
  ...['behemoth', 'kraken', 'leviathan', 'jormungandr', 'hydra'].map((f) => ({ label: `fleet ${f}`, mechanics: true, claimEvents: true, fleet: f, worldKind: 'agri', days: 60, ascensions: 3 })),
];

test('pacing', () => {
  mkdirSync('sim/out', { recursive: true });
  const only = process.env.SIM_ONLY;
  const all: RunResult[] = [];
  for (const o of RUNS) {
    if (only && !o.label.includes(only)) continue;
    const t0 = performance.now();
    const r = run(o);
    all.push(r);
    console.log(report(r) + `\n(simulated in ${((performance.now() - t0) / 1000).toFixed(1)}s)`);
  }
  writeFileSync('sim/out/pacing.json', JSON.stringify(all, null, 1));
}, 3_600_000);
