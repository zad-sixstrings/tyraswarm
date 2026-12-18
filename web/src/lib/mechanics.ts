// TyraSwarm's own mechanics, layered on the ported Swarm Simulator engine:
//  - prey worlds: each world's type gives a trait
//  - hive fleets: before devouring a world, choose the lineage that seeds the next
//  - prey events: short-lived opportunities on the world, claimed by clicking
//  - Reclamation milestones: stages on the way to devouring a world
//  - the genetic codex: each kind of world devoured adds a permanent strand
//
// Bonuses are plain multipliers on the engine's existing stats, so they combine
// with upgrades and mutations the same way everything else does. Any change to
// them goes through game.withSave(), which reifies first: changing a multiplier
// without reifying would rewrite production retroactively.

import seedrandom from 'seedrandom';
import { Decimal, type Game, type Unit } from './engine/game';

export const ARMY = ['swarmling', 'stinger', 'spider', 'mosquito', 'locust', 'roach', 'giantspider', 'centipede', 'wasp', 'devourer', 'goon'];
const ARMY_SET = new Set(ARMY);

/** What a modifier applies to, and how it's described. */
type Target = 'biomass' | 'territory' | 'larvae' | 'energy' | 'psychic' | 'warriorTwins' | 'events';

export interface Modifier {
  target: Target;
  /** multiplier; for warriorTwins an extra organism per larva */
  val: number;
}

const TARGET_TEXT: Record<Target, string> = {
  biomass: 'biomass harvested',
  territory: 'territory infested',
  larvae: 'larvae spawned',
  energy: 'energy channelled',
  psychic: 'psychic power strength',
  warriorTwins: 'warriors per larva',
  events: 'prey events',
};

export function describeModifier(m: Modifier): string {
  if (m.target === 'warriorTwins') return `+${m.val} ${TARGET_TEXT[m.target]}`;
  if (m.target === 'events') return `${m.val}× as many ${TARGET_TEXT[m.target]}`;
  if (m.val >= 2) return `${m.val}× ${TARGET_TEXT[m.target]}`;
  const pct = Math.round((m.val - 1) * 100);
  return `${pct > 0 ? '+' : ''}${pct}% ${TARGET_TEXT[m.target]}`;
}

function applyModifier(m: Modifier, unit: Unit, stats: Record<string, Decimal>) {
  const mult = (stat: string) => (stats[stat] = (stats[stat] ?? new Decimal(1)).times(m.val));
  switch (m.target) {
    case 'biomass':
      if (unit.name === 'drone') mult('prod');
      break;
    case 'territory':
      if (ARMY_SET.has(unit.name)) mult('prod');
      break;
    case 'larvae':
      if (unit.name === 'invisiblehatchery') mult('prod');
      break;
    case 'energy':
      if (unit.name === 'nexus') mult('prod');
      break;
    case 'psychic':
      if (unit.name === 'energy') mult('power');
      break;
    case 'warriorTwins':
      if (ARMY_SET.has(unit.name)) stats.twinbase = (stats.twinbase ?? new Decimal(0)).plus(m.val);
      break;
    case 'events':
      break; // not a stat: see eventRate()
  }
}

// --- prey worlds ----------------------------------------------------------------

export interface WorldKind {
  id: string;
  kind: string;
  trait: string;
  text: string;
  mods: Modifier[];
}

/** Order matches the biomes in Planet.svelte: both pick with the first roll of the world seed. */
export const WORLD_KINDS: WorldKind[] = [
  {
    id: 'agri',
    kind: 'agri-world',
    trait: 'Fertile',
    text: 'Endless crops and herds. The swarm gorges itself and breeds without pause.',
    mods: [{ target: 'biomass', val: 2 }, { target: 'larvae', val: 1.2 }, { target: 'energy', val: 1.1 }],
  },
  {
    id: 'hive',
    kind: 'hive world',
    trait: 'Teeming',
    text: 'Billions packed into spires. Every block taken is a feast, and there is always more prey to hunt.',
    mods: [{ target: 'territory', val: 2 }, { target: 'events', val: 2 }],
  },
  {
    id: 'ice',
    kind: 'ice world',
    trait: 'Frozen silence',
    text: 'Cold and still. The warp rings clear here, and the synapse hears the Hive Mind louder.',
    mods: [{ target: 'energy', val: 1.2 }, { target: 'psychic', val: 1.25 }],
  },
  {
    id: 'ocean',
    kind: 'ocean world',
    trait: 'Rich seas',
    text: 'Warm oceans thick with life. Spawning pools brim, and the swarm drinks deep.',
    mods: [{ target: 'larvae', val: 1.3 }, { target: 'energy', val: 1.1 }],
  },
  {
    id: 'death',
    kind: 'death world',
    trait: 'Apex predators',
    text: 'Everything here kills. Its genetic code makes for fiercer warriors and sharper minds.',
    mods: [{ target: 'warriorTwins', val: 1 }, { target: 'psychic', val: 1.5 }, { target: 'energy', val: 1.1 }],
  },
];

export function worldKind(seed: number): WorldKind {
  const rng = seedrandom(`world:${seed}`);
  return WORLD_KINDS[Math.floor(rng() * WORLD_KINDS.length)];
}

// --- hive fleets ----------------------------------------------------------------

export interface HiveFleet {
  id: string;
  name: string;
  text: string;
  mods: Modifier[];
}

export const HIVE_FLEETS: HiveFleet[] = [
  {
    id: 'behemoth',
    name: 'Behemoth',
    text: 'Overwhelming brute force. The swarm simply eats faster than anything can stop it.',
    mods: [{ target: 'biomass', val: 3 }, { target: 'larvae', val: 1.25 }, { target: 'energy', val: 1.15 }],
  },
  {
    id: 'kraken',
    name: 'Kraken',
    text: 'Swift tendrils that strike everywhere at once, hunting down every scrap of prey.',
    mods: [{ target: 'territory', val: 3 }, { target: 'events', val: 2 }, { target: 'energy', val: 1.15 }],
  },
  {
    id: 'leviathan',
    name: 'Leviathan',
    text: 'A dense synaptic web. The Shadow in the Warp hangs heavier, and the Hive Mind channels more power.',
    mods: [{ target: 'energy', val: 1.3 }, { target: 'psychic', val: 1.5 }],
  },
  {
    id: 'jormungandr',
    name: 'Jormungandr',
    text: 'The swarm comes from below. Vast hidden brood chambers spawn larvae beyond counting.',
    mods: [{ target: 'larvae', val: 1.5 }, { target: 'energy', val: 1.15 }],
  },
  {
    id: 'hydra',
    name: 'Hydra',
    text: 'Endless numbers. Every larva splits into twin warriors, and still more come.',
    mods: [{ target: 'warriorTwins', val: 1 }, { target: 'territory', val: 2 }, { target: 'energy', val: 1.15 }],
  },
];

// --- prey events ----------------------------------------------------------------

export interface PreyEventKind {
  id: string;
  name: string;
  text: string;
  action: string;
  /** unit rewarded, and seconds of its current production granted */
  unit: string;
  seconds: number;
  /** minimum reward, so early events still matter */
  floor: number;
  available(game: Game): boolean;
}

export const PREY_EVENTS: PreyEventKind[] = [
  {
    id: 'convoy',
    name: 'Imperial supply convoy',
    text: 'A column of grain haulers and livestock barges is fleeing for the spaceport.',
    action: 'Devour the convoy',
    unit: 'meat',
    seconds: 180,
    floor: 150,
    available: () => true,
  },
  {
    id: 'frenzy',
    name: 'Breeding frenzy',
    text: 'The brood chambers are swollen and ready. A surge of synaptic will could spawn a wave of larvae.',
    action: 'Trigger the frenzy',
    unit: 'larva',
    seconds: 150,
    floor: 40,
    available: () => true,
  },
  {
    id: 'cult',
    name: 'Genestealer Cult uprising',
    text: 'The cult rises in the underhive to welcome its gods, throwing open the gates of a fortified city.',
    action: 'Answer the cult',
    unit: 'territory',
    seconds: 240,
    floor: 25,
    available: (g) => g.unit('territory').isVisible(),
  },
  {
    id: 'choir',
    name: 'Astropathic choir',
    text: 'A choir of astropaths is screaming for help into the warp. Their minds burn bright.',
    action: 'Consume their minds',
    unit: 'energy',
    seconds: 300,
    floor: 500,
    available: (g) => g.unit('nexus').count().greaterThan(0),
  },
];

const EVENT_WINDOW_MS = 45_000;
const EVENT_GAP_MIN_MS = 4 * 60_000;
const EVENT_GAP_MAX_MS = 9 * 60_000;
const FIRST_EVENT_MS = 90_000;

export interface ActiveEvent {
  id: string;
  expires: number;
}

// --- reclamation milestones ------------------------------------------------------------
// The long last stretch of a world is gathering energy to devour it. These stages
// break it up: each is a moment, and each makes the synapse stronger for the rest
// of the world, so the end of a world speeds up instead of dragging.

export interface Milestone {
  at: number; // devour progress, 0..1
  name: string;
  text: string;
}

export const MILESTONE_ENERGY = 1.1;

export const RECLAMATION: Milestone[] = [
  { at: 0.2, name: 'The sky thins', text: 'Spore chimneys strip the atmosphere away. The Shadow in the Warp deepens.' },
  { at: 0.4, name: 'The oceans drain', text: 'Capillary towers drink the seas dry. The synapse grows stronger on the flood of biomass.' },
  { at: 0.6, name: 'The digestion pools', text: 'The surface is rendered down in vast digestion pools. The Hive Mind is almost sated.' },
  { at: 0.8, name: 'Bedrock bared', text: 'Nothing is left but rock. The hive ships descend for the final harvest.' },
];

export function milestonesPassed(game: Game): number {
  return ext(game).milestones ?? 0;
}

function tickMilestones(game: Game) {
  const e = ext(game);
  const passed = e.milestones ?? 0;
  if (passed >= RECLAMATION.length || game.unit('nexus').count().isZero()) return;
  const next = RECLAMATION[passed];
  if (devourProgress(game) < next.at) return;
  game.withSave(() => {
    e.milestones = passed + 1;
  });
  game.emit({
    kind: 'mechanic',
    tone: 'good',
    title: next.name,
    toast: 'Reclamation',
    text: `${next.name}. ${next.text} +${Math.round((MILESTONE_ENERGY - 1) * 100)}% energy channelled on this world.`,
  });
}

// --- the genetic codex ---------------------------------------------------------------
// Devouring a world absorbs its genetic code for good. Each kind of world has its own
// strand; devouring another world of that kind deepens it. Every strand also feeds the
// synapse, so the codex speeds up devouring (the part of the game energy controls), and
// a complete genome, all five kinds at least once, adds a bonus of its own. It gives a
// goal that spans worlds: a hive that has never eaten an ice world wants one.

export interface Strand {
  kind: string; // WorldKind id
  name: string;
  text: string;
  /** the strand's own effect per depth */
  per: Modifier;
}

/** Energy channelled per depth of any strand. */
export const STRAND_ENERGY = 0.05;
/** Energy channelled once every strand is held. */
export const GENOME_ENERGY = 1.25;

export const CODEX: Strand[] = [
  { kind: 'agri', name: 'Gorger strand', text: 'Guts that digest anything, from grain to ceramite.', per: { target: 'biomass', val: 0.5 } },
  { kind: 'hive', name: 'Spire strand', text: 'Instincts honed in endless hab-blocks. The swarm swarms faster.', per: { target: 'territory', val: 0.5 } },
  { kind: 'ice', name: 'Warp-echo strand', text: 'Minds tuned to the silence between worlds.', per: { target: 'psychic', val: 0.1 } },
  { kind: 'ocean', name: 'Spawning strand', text: 'The fertility of warm seas, folded into every pool.', per: { target: 'larvae', val: 0.1 } },
  { kind: 'death', name: 'Apex strand', text: 'The cunning of predators that hunted everything else to extinction.', per: { target: 'energy', val: 0.1 } },
];

export function codexDepths(game: Game): Record<string, number> {
  return ext(game).codex ?? {};
}

export function strandMods(strand: Strand, depth: number): Modifier[] {
  if (!depth) return [];
  const own = { target: strand.per.target, val: 1 + strand.per.val * depth };
  const energy = { target: 'energy' as const, val: 1 + STRAND_ENERGY * depth };
  if (own.target === 'energy') return [{ target: 'energy', val: own.val + STRAND_ENERGY * depth }];
  return [own, energy];
}

export function genomeComplete(game: Game): boolean {
  const d = codexDepths(game);
  return CODEX.every((s) => (d[s.kind] ?? 0) > 0);
}

function codexMods(game: Game): Modifier[] {
  const d = codexDepths(game);
  const mods = CODEX.flatMap((s) => strandMods(s, d[s.kind] ?? 0));
  if (genomeComplete(game)) mods.push({ target: 'energy', val: GENOME_ENERGY });
  return mods;
}

/** Adds the devoured world's strand. Runs inside ascend()'s withSave. */
function absorb(game: Game, devouredSeed: number) {
  const e = ext(game);
  const kind = worldKind(devouredSeed);
  const strand = CODEX.find((s) => s.kind === kind.id)!;
  const wasComplete = genomeComplete(game);
  const depth = (e.codex?.[kind.id] ?? 0) + 1;
  e.codex = { ...e.codex, [kind.id]: depth };
  const title = depth === 1 ? `${strand.name} absorbed` : `${strand.name} deepened`;
  game.emit({
    kind: 'mechanic',
    tone: 'good',
    title,
    toast: 'Genetic codex',
    text: `${title}. ${strand.text} Now ${strandMods(strand, depth).map(describeModifier).join(', ')}, for good.`,
  });
  if (!wasComplete && genomeComplete(game)) {
    game.emit({
      kind: 'mechanic',
      tone: 'good',
      title: 'Genome complete',
      toast: 'Genetic codex',
      text: `Genome complete. The hive holds the code of every kind of world. ${describeModifier({ target: 'energy', val: GENOME_ENERGY })}, for good.`,
    });
  }
}

// --- state -------------------------------------------------------------------------

interface Ext {
  devourMax?: number;
  /** Reclamation milestones passed on this world */
  milestones?: number;
  fleet?: string;
  nextFleet?: string;
  event?: ActiveEvent | null;
  nextEventAt?: number;
  eventsClaimed?: number;
  /** genetic codex: depth of each world kind's strand, by WorldKind id */
  codex?: Record<string, number>;
}

function ext(game: Game): Ext {
  return game.state.ext as Ext;
}

export function currentWorld(game: Game): WorldKind {
  return worldKind(game.state.date.restarted);
}
export function currentFleet(game: Game): HiveFleet | undefined {
  return HIVE_FLEETS.find((f) => f.id === ext(game).fleet);
}
export function nextFleet(game: Game): HiveFleet | undefined {
  return HIVE_FLEETS.find((f) => f.id === ext(game).nextFleet);
}
export function chooseNextFleet(game: Game, id: string) {
  ext(game).nextFleet = id;
}

export function installMechanics(game: Game) {
  game.mechanics = {
    calcStats(unit, stats) {
      for (const m of currentWorld(game).mods) applyModifier(m, unit, stats);
      const fleet = currentFleet(game);
      if (fleet) for (const m of fleet.mods) applyModifier(m, unit, stats);
      const passed = ext(game).milestones ?? 0;
      if (passed) applyModifier({ target: 'energy', val: MILESTONE_ENERGY ** passed }, unit, stats);
      for (const m of codexMods(game)) applyModifier(m, unit, stats);
    },
    onAscend(g, devouredSeed) {
      absorb(g, devouredSeed);
      const e = ext(g);
      e.fleet = e.nextFleet;
      e.nextFleet = undefined;
      e.event = null;
      e.nextEventAt = g.now + FIRST_EVENT_MS;
      e.devourMax = 0;
      e.milestones = 0;
    },
  };
  ext(game).nextEventAt ??= game.now + FIRST_EVENT_MS;
  game.cache.onUpdate(game.now);
}

/** How often prey events come, from the world and the fleet. */
export function eventRate(game: Game): number {
  const mods = [...currentWorld(game).mods, ...(currentFleet(game)?.mods ?? [])];
  return mods.filter((m) => m.target === 'events').reduce((a, m) => a * m.val, 1);
}

/** Called by the clock. Spawns and expires prey events, and passes milestones. */
export function tickEvents(game: Game, rng: () => number = Math.random) {
  tickMilestones(game);
  const e = ext(game);
  if (e.event && game.now >= e.event.expires) {
    const kind = PREY_EVENTS.find((k) => k.id === e.event!.id);
    e.event = null;
    e.nextEventAt = game.now + gap(rng, game);
    if (kind) game.emit({ kind: 'mechanic', text: `The moment passes: ${kind.name.toLowerCase()} slipped away.`, tone: 'info' });
    return;
  }
  if (!e.event && game.now >= (e.nextEventAt ?? 0)) {
    const options = PREY_EVENTS.filter((k) => k.available(game));
    const kind = options[Math.floor(rng() * options.length)];
    e.event = { id: kind.id, expires: game.now + EVENT_WINDOW_MS };
    game.emit({ kind: 'mechanic', text: `${kind.name}. ${kind.text}`, tone: 'info' });
  }
}

function gap(rng: () => number, game: Game) {
  return (EVENT_GAP_MIN_MS + rng() * (EVENT_GAP_MAX_MS - EVENT_GAP_MIN_MS)) / eventRate(game);
}

export function activeEvent(game: Game): { kind: PreyEventKind; remainingMs: number; reward: Decimal } | null {
  const e = ext(game).event;
  if (!e) return null;
  const kind = PREY_EVENTS.find((k) => k.id === e.id);
  if (!kind) return null;
  return { kind, remainingMs: Math.max(0, e.expires - game.now), reward: eventReward(game, kind) };
}

export function eventReward(game: Game, kind: PreyEventKind): Decimal {
  const unit = game.unit(kind.unit);
  const fromProduction = unit.velocity().times(kind.seconds);
  return Decimal.max(kind.floor, fromProduction).floor();
}

export function claimEvent(game: Game): { kind: PreyEventKind; reward: Decimal } | null {
  const active = activeEvent(game);
  if (!active) return null;
  const e = ext(game);
  return game.withSave(() => {
    const unit = game.unit(active.kind.unit);
    // energy is capped: a choir can top you up, not overflow
    const room = unit.capValue();
    const reward = room ? Decimal.min(active.reward, Decimal.max(0, room.minus(unit.count()))) : active.reward;
    unit._addCount(reward);
    e.event = null;
    e.eventsClaimed = (e.eventsClaimed ?? 0) + 1;
    e.nextEventAt = game.now + gap(Math.random, game);
    return { kind: active.kind, reward };
  });
}

// --- the prey world's progress and story --------------------------------------------

/**
 * How much of the current world has been consumed, 0..1. Biomass carries the
 * first 60% (log scale, up to the first synapse node's price); gathering the
 * energy to devour the world carries the rest.
 */
export function worldProgress(game: Game): number {
  const meat = game.unit('meat').count();
  const biomass = Math.min(1, Decimal.log10(meat.plus(1)).toNumber() / 13);
  if (game.unit('nexus').count().isZero()) return 0.6 * biomass;
  return consumedAt(devourProgress(game));
}

/** Biomass carries a world to 60% consumed; devouring it carries the rest. */
export function consumedAt(devour: number): number {
  return 0.6 + 0.4 * devour;
}

/**
 * Progress toward devouring the world, 0..1, that never goes backwards.
 * Energy / cost would drop every time a psychic power is used, though spending
 * energy is progress: every 50,000 spent halves the cost. So most of the bar is
 * the halvings done out of those needed to bring the cost within the energy cap,
 * and the last stretch is filling the cap.
 */
export function devourProgress(game: Game): number {
  const energy = game.unit('energy');
  const cost = game.ascendCost();
  if (energy.count().greaterThanOrEqualTo(cost)) return 1;
  const base = game.ascendCost(new Decimal(0));
  const cap = energy.capValue() ?? new Decimal(1);
  const needed = Decimal.log2(base.dividedBy(cap)).toNumber();
  const done = Decimal.log2(base.dividedBy(cost)).toNumber();
  const p =
    cost.greaterThan(cap) && needed > 0
      ? 0.85 * Math.min(1, Math.max(0, done / needed))
      : 0.85 + 0.15 * energy.count().dividedBy(cost).toNumber();
  // a high-water mark per world, so the planet never heals
  const e = ext(game);
  e.devourMax = Math.max(e.devourMax ?? 0, Math.min(0.999, p));
  return e.devourMax;
}

const SYLLABLES = ['kas', 'dor', 'vel', 'ith', 'mar', 'ane', 'thul', 'ora', 'cad', 'ixa', 'phel', 'run', 'sev', 'ost', 'gal', 'tar', 'ny', 'chor'];
const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'IX', 'XII', 'Prime', 'Minoris', 'Secundus'];

/** Same seed as the planet renderer, so the name matches what you see. */
export function worldName(seed: number): { name: string; kind: string } {
  const name = seedrandom(`name:${seed}`);
  const n = 2 + Math.floor(name() * 2);
  let word = '';
  for (let i = 0; i < n; i++) word += SYLLABLES[Math.floor(name() * SYLLABLES.length)];
  word = word.charAt(0).toUpperCase() + word.slice(1);
  return { name: `${word} ${NUMERALS[Math.floor(name() * NUMERALS.length)]}`, kind: worldKind(seed).kind };
}

/** The phases of a Tyranid invasion, as the world's progress advances. */
export function worldStage(progress: number): { name: string; text: string } {
  if (progress < 0.12) return { name: 'Shadow in the Warp', text: 'Astropaths scream into silence. The world does not yet know it is prey.' };
  if (progress < 0.35) return { name: 'Invasion', text: 'Spore clouds darken the sky. The swarm spills out from the landing sites.' };
  if (progress < 0.6) return { name: 'Consumption', text: 'The cities fall silent. Everything that lives is being broken down into biomass.' };
  if (progress < 1) return { name: 'Reclamation', text: 'Capillary towers drink the oceans dry. Soon only bare rock will remain.' };
  return { name: 'Husk', text: 'Nothing is left worth taking. The hive fleet is ready to move on.' };
}
