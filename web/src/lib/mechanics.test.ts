import { describe, expect, test } from 'vitest';
import { BASE_DATA } from './data';
import { Game } from './engine/game';
import {
  CODEX,
  GENOME_ENERGY,
  STRAND_ENERGY,
  codexDepths,
  genomeComplete,
  MILESTONE_ENERGY,
  RECLAMATION,
  WORLD_KINDS,
  devourProgress,
  eventRate,
  milestonesPassed,
  activeEvent,
  chooseNextFleet,
  claimEvent,
  currentFleet,
  installMechanics,
  tickEvents,
  worldKind,
} from './mechanics';

/** A start time whose world is the given kind. */
function seedFor(kindId: string): number {
  for (let t = 1_700_000_000_000; ; t += 1) if (worldKind(t).id === kindId) return t;
}

function gameOn(kindId: string) {
  const t = seedFor(kindId);
  const g = Game.create(BASE_DATA, t);
  installMechanics(g);
  return g;
}

describe('prey worlds', () => {
  test('every kind of world comes up', () => {
    const seen = new Set<string>();
    for (let t = 0; t < 400; t++) seen.add(worldKind(t).id);
    expect([...seen].sort()).toEqual(WORLD_KINDS.map((k) => k.id).sort());
  });
  test('an agri-world feeds rippers twice as well', () => {
    const g = gameOn('agri');
    g.unit('drone')._setCount(10);
    g.reify();
    expect(g.unit('meat').velocity().toNumber()).toBeCloseTo(20);
  });
  test('no world has a penalty', () => {
    for (const k of WORLD_KINDS) for (const m of k.mods) expect(m.val).toBeGreaterThanOrEqual(1);
  });
  test('an ocean world spawns 30% more larvae', () => {
    const g = gameOn('ocean');
    expect(g.unit('larva').velocity().toNumber()).toBeCloseTo(1.3);
  });
  test('an ice world channels 20% more energy', () => {
    const plain = Game.create(BASE_DATA, seedFor('ice'));
    const g = gameOn('ice');
    for (const x of [plain, g]) {
      x.unit('nexus')._setCount(2);
      x.reify();
    }
    expect(g.unit('energy').velocity().dividedBy(plain.unit('energy').velocity()).toNumber()).toBeCloseTo(1.2);
  });
  test('a hive world has prey events twice as often', () => {
    expect(eventRate(gameOn('hive'))).toBe(2);
    expect(eventRate(gameOn('agri'))).toBe(1);
  });
});

describe('hive fleets', () => {
  test('the chosen fleet takes over on the next world', () => {
    const g = gameOn('agri');
    expect(currentFleet(g)).toBeUndefined();
    chooseNextFleet(g, 'behemoth');
    g.ascend(true);
    expect(currentFleet(g)?.id).toBe('behemoth');
  });
  test('Behemoth stacks with the world', () => {
    const g = gameOn('agri');
    chooseNextFleet(g, 'behemoth');
    g.ascend(true);
    g.unit('drone')._setCount(10);
    g.reify();
    const world = worldKind(g.state.date.restarted);
    const worldMult = world.mods.filter((m) => m.target === 'biomass').reduce((a, m) => a * m.val, 1);
    const gorger = 1.5; // the agri-world just devoured added the Gorger strand
    expect(g.unit('meat').velocity().toNumber()).toBeCloseTo(10 * 3 * worldMult * gorger);
  });
  test('Hydra spawns twin warriors', () => {
    const g = gameOn('agri');
    chooseNextFleet(g, 'hydra');
    g.ascend(true);
    expect(g.unit('swarmling').twinMult().toNumber()).toBe(2);
    expect(g.unit('drone').twinMult().toNumber()).toBe(1);
  });
});

describe('prey events', () => {
  test('first event arrives after 90s, can be claimed once', () => {
    const g = gameOn('agri');
    const t0 = g.now;
    tickEvents(g, () => 0);
    expect(activeEvent(g)).toBeNull();
    g.tick(t0 + 91_000);
    tickEvents(g, () => 0); // picks the first available kind: the convoy
    const e = activeEvent(g)!;
    expect(e.kind.id).toBe('convoy');
    const before = g.unit('meat').count();
    const r = claimEvent(g)!;
    expect(r.reward.toNumber()).toBeGreaterThanOrEqual(150);
    expect(g.unit('meat').count().minus(before).equals(r.reward)).toBe(true);
    expect(activeEvent(g)).toBeNull();
    expect(claimEvent(g)).toBeNull();
  });
  test('an unclaimed event expires after 45s', () => {
    const g = gameOn('agri');
    g.tick(g.now + 91_000);
    tickEvents(g, () => 0);
    expect(activeEvent(g)).not.toBeNull();
    g.tick(g.now + 46_000);
    tickEvents(g, () => 0);
    expect(activeEvent(g)).toBeNull();
  });
  test('rewards scale with production', () => {
    const g = gameOn('agri');
    g.unit('drone')._setCount(1000);
    g.reify();
    g.tick(g.now + 91_000);
    tickEvents(g, () => 0);
    // 1000 rippers * 2 (agri) * 180s
    expect(activeEvent(g)!.reward.toNumber()).toBe(360000);
  });
});

describe('reclamation milestones', () => {
  function lateGame() {
    const g = gameOn('agri');
    g.unit('nexus')._setCount(5);
    g.unit('energy')._setCount(1000);
    g.reify();
    return g;
  }
  test('none before devouring begins', () => {
    const g = lateGame();
    tickEvents(g, () => 0.99);
    expect(milestonesPassed(g)).toBe(0);
  });
  test('spending energy passes them, each makes the synapse stronger', () => {
    const g = lateGame();
    const before = g.unit('energy').velocity().toNumber();
    const events: string[] = [];
    g.on((e) => e.kind === 'mechanic' && e.toast && events.push(e.title!));
    // spend energy: every 50,000 spent halves the devour cost
    g.unit('nightbug')._setCount(30000); // 10 energy each: 300k spent
    g.reify();
    for (let i = 0; i < 5; i++) tickEvents(g, () => 0.99);
    expect(devourProgress(g)).toBeGreaterThan(0.8);
    expect(milestonesPassed(g)).toBe(RECLAMATION.length);
    expect(events).toEqual(RECLAMATION.map((m) => m.name));
    expect(g.unit('energy').velocity().toNumber() / before).toBeCloseTo(MILESTONE_ENERGY ** 4);
  });
  test('devour progress never goes backwards', () => {
    const g = lateGame();
    g.unit('nightbug')._setCount(10000);
    g.reify();
    const p = devourProgress(g);
    g.unit('energy')._setCount(0); // spent it all on a psychic power
    g.reify();
    expect(devourProgress(g)).toBeGreaterThanOrEqual(p);
  });
  test('a new world starts the milestones over', () => {
    const g = lateGame();
    g.unit('nightbug')._setCount(30000);
    g.reify();
    tickEvents(g, () => 0.99);
    expect(milestonesPassed(g)).toBeGreaterThan(0);
    g.ascend(true);
    expect(milestonesPassed(g)).toBe(0);
  });
});

describe('genetic codex', () => {
  /** Devours the current world, landing on a world of the given kind. */
  function devourInto(g: Game, nextKind: string) {
    let t = g.now + 1;
    while (worldKind(t).id !== nextKind) t++;
    g.tick(t);
    g.ascend(true);
  }
  const energyMult = (g: Game) => {
    g.unit('nexus')._setCount(1);
    g.reify();
    return g.unit('nexus').stat('prod').toNumber();
  };

  test('devouring a world absorbs its strand, for good', () => {
    const g = gameOn('agri');
    expect(codexDepths(g)).toEqual({});
    const events: string[] = [];
    g.on((e) => e.kind === 'mechanic' && e.title && events.push(e.title));
    devourInto(g, 'ice');
    expect(codexDepths(g)).toEqual({ agri: 1 });
    expect(events).toContain('Gorger strand absorbed');
    devourInto(g, 'agri');
    expect(codexDepths(g)).toEqual({ agri: 1, ice: 1 });
  });
  test('a strand boosts its own target and energy, and deepens', () => {
    const g = gameOn('agri');
    const base = energyMult(gameOn('ocean'));
    devourInto(g, 'ocean');
    g.unit('drone')._setCount(10);
    g.reify();
    // ocean world gives no biomass bonus: the codex's 1.5× is all there is
    expect(g.unit('meat').velocity().toNumber()).toBeCloseTo(10 * 1.5);
    expect(energyMult(g) / base).toBeCloseTo(1 + STRAND_ENERGY);
    devourInto(g, 'agri'); // ocean absorbed
    devourInto(g, 'ocean'); // agri again: depth 2
    expect(codexDepths(g).agri).toBe(2);
    g.unit('drone')._setCount(10);
    g.reify();
    expect(g.unit('meat').velocity().toNumber()).toBeCloseTo(10 * 2);
  });
  test('a complete genome adds its own bonus once', () => {
    const g = gameOn('agri');
    const titles: string[] = [];
    g.on((e) => e.kind === 'mechanic' && e.title && titles.push(e.title));
    for (const next of ['hive', 'ice', 'ocean', 'death', 'agri']) {
      expect(genomeComplete(g)).toBe(false);
      devourInto(g, next);
    }
    expect(genomeComplete(g)).toBe(true);
    expect(titles.filter((t) => t === 'Genome complete')).toHaveLength(1);
    const withGenome = energyMult(g);
    const strands = (1 + STRAND_ENERGY) ** 4 * (1 + 0.1 + STRAND_ENERGY);
    const fresh = energyMult(gameOn('agri'));
    expect(withGenome / fresh).toBeCloseTo(strands * GENOME_ENERGY);
    devourInto(g, 'hive');
    expect(titles.filter((t) => t === 'Genome complete')).toHaveLength(1);
  });
  test('every world kind has a strand', () => {
    expect(CODEX.map((s) => s.kind).sort()).toEqual(WORLD_KINDS.map((k) => k.id).sort());
  });
});

describe('saves', () => {
  test('world bonuses survive a save and reload without changing counts', () => {
    const g = gameOn('agri');
    g.unit('drone')._setCount(10);
    g.reify();
    g.tick(g.now + 10_000);
    const meat = g.unit('meat').count();
    const g2 = new Game(BASE_DATA, JSON.parse(JSON.stringify(g.state)), g.now);
    installMechanics(g2);
    expect(g2.unit('meat').count().equals(meat)).toBe(true);
  });
});
