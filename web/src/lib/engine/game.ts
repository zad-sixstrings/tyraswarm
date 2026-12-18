// The game engine: a TypeScript port of Swarm Simulator's CoffeeScript engine
// (swarmsim-coffee/app/scripts/services/{game,unit,upgrade,effect,achievement}.coffee).
//
// Unit counts are never "ticked". Each unit's count is a polynomial in the time
// since the last reify (c0 + c1*t + c2*t^2/2! + ...), built from every chain of
// producers above it. Buying anything first "reifies": it writes the current
// counts into the save state and restarts the clock. That is also what makes
// offline progress exact and free.

import Decimal from 'decimal.js';
import seedrandom from 'seedrandom';
import type { AchievementSpec, CostSpec, EffectSpec, RequireSpec, UnitSpec, UpgradeSpec } from './types';

export { Decimal };
export type Num = Decimal;
export type NumLike = Decimal | number | string;

export const UNIT_LIMIT = new Decimal('1e100000');
const ONE = new Decimal(1);
const ZERO = new Decimal(0);

const FACTORIALS: Decimal[] = [ONE];
function factorial(n: number): Decimal {
  while (FACTORIALS.length <= n) FACTORIALS.push(FACTORIALS[FACTORIALS.length - 1].times(FACTORIALS.length));
  return FACTORIALS[n];
}

function dmin(a: Decimal, b: NumLike): Decimal {
  return Decimal.min(a, b);
}

// ---------------------------------------------------------------------------
// Save state

export interface UnitStatistics {
  clicks: number;
  num: string;
  twinnum: string;
  elapsedFirst: number;
}

export interface SaveState {
  version: number;
  unittypes: Record<string, string>;
  upgrades: Record<string, string>;
  achievements: Record<string, number>;
  statistics: {
    clicks: number;
    byUnit: Record<string, UnitStatistics>;
    byUpgrade: Record<string, { clicks: number; num: string; elapsedFirst: number }>;
  };
  date: {
    started: number;
    reified: number;
    restarted: number;
    closed?: number;
    timers: Record<string, number>;
  };
  skippedMillis: number;
  watched: Record<string, number>;
  /** Extra state for TyraSwarm's own mechanics (see mechanics.ts). */
  ext: Record<string, unknown>;
}

export const SAVE_VERSION = 1;

export function newState(now: number = Date.now()): SaveState {
  return {
    version: SAVE_VERSION,
    unittypes: {},
    upgrades: {},
    achievements: {},
    statistics: { clicks: 0, byUnit: {}, byUpgrade: {} },
    date: { started: now, reified: now, restarted: now, timers: {} },
    skippedMillis: 0,
    watched: {},
    ext: {},
  };
}

// ---------------------------------------------------------------------------
// Caches, cleared at the same points the original cleared them.

class Cache {
  firstSpawn: Record<string, number> = {};
  lastPeriodicClear = 0;
  // periodic
  upgradeIsUpgradable = new Map<string, boolean>();
  upgradeEstimatePeriodic = new Map<string, Estimate>();
  // update
  stats = new Map<string, Record<string, Decimal>>();
  eachCost = new Map<string, Cost[]>();
  eachProduction = new Map<string, Record<string, Decimal>>();
  upgradeTotalCost = new Map<string, Cost[]>();
  producerPathProdEach = new Map<string, Decimal>();
  producerPathCoefficients = new Map<string, Decimal[]>();
  unitRawCount = new Map<string, Decimal>();
  unitCap = new Map<string, Decimal | undefined>();
  upgradeEstimateSafe = new Map<string, Estimate>();
  achievementPoints: number | undefined;
  // tick
  unitCount = new Map<string, Decimal>();
  velocity = new Map<string, Decimal>();
  totalProduction = new Map<string, Record<string, Decimal>>();
  upgradeMaxCostMet = new Map<string, Decimal>();
  unitMaxCostMet = new Map<string, Decimal>();
  // respec
  unitVisible = new Set<string>();
  upgradeVisible = new Set<string>();

  onPeriodic(now: number) {
    this.lastPeriodicClear = now;
    this.upgradeIsUpgradable.clear();
    this.upgradeEstimatePeriodic.clear();
  }
  onUpdate(now: number) {
    this.onPeriodic(now);
    this.onTick(now);
    this.stats.clear();
    this.eachCost.clear();
    this.eachProduction.clear();
    this.upgradeTotalCost.clear();
    this.producerPathProdEach.clear();
    this.producerPathCoefficients.clear();
    this.unitRawCount.clear();
    this.unitCap.clear();
    this.upgradeEstimateSafe.clear();
    this.achievementPoints = undefined;
  }
  onTick(now: number) {
    this.unitCount.clear();
    this.velocity.clear();
    this.totalProduction.clear();
    this.upgradeMaxCostMet.clear();
    this.unitMaxCostMet.clear();
    if (now - this.lastPeriodicClear >= 3000) this.onPeriodic(now);
  }
  onRespec() {
    this.unitVisible.clear();
    this.upgradeVisible.clear();
  }
}

export interface Cost {
  unit: Unit;
  val: Decimal;
  factor: Decimal;
}

interface Estimate {
  rawVal: Decimal;
  unit: Unit | null;
  now: number;
  cacheSafe: boolean;
}

// ---------------------------------------------------------------------------
// Effects

type EffectParent = Unit | Upgrade;

interface EffectType {
  onBuy?(e: Effect, game: Game, parent: EffectParent, level: Decimal): void;
  onBuyUnit?(e: Effect, game: Game, parent: EffectParent, num: Decimal): void;
  calcStats?(e: Effect, stats: Record<string, Decimal>, schema: Record<string, string>, level: Decimal): void;
  output?(e: Effect, game: Game, num?: Decimal, level?: Decimal): any;
  bank?(e: Effect, game: Game): Decimal;
  cap?(e: Effect, game: Game): Decimal | undefined;
}

function validateSchema(stat: string, schema: Record<string, string>, op: string) {
  schema[stat] ??= op;
  if (schema[stat] !== op) throw new Error(`conflicting stat operations for ${stat}: ${schema[stat]} vs ${op}`);
}

function romanize(num: number): string {
  const digits = String(+num).split('');
  const key = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM', '', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC', '', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  let roman = '';
  let i = 3;
  while (i--) roman = (key[+digits.pop()! + i * 10] || '') + roman;
  return Array(+digits.join('') + 1).join('M') + roman;
}

const EFFECT_TYPES: Record<string, EffectType> = {
  addUnit: {
    onBuy(e, game) {
      e.unit!._addCount(this.output!(e, game));
    },
    onBuyUnit(e, game, _p, num) {
      e.unit!._addCount(this.output!(e, game, num));
    },
    output(e, _game, num = ONE) {
      return e.power().times(e.val).times(num);
    },
  },
  addUnitByVelocity: {
    onBuy(e, game) {
      e.unit!._addCount(this.output!(e, game));
    },
    output(e) {
      return e.unit!.velocity().times(e.val).times(e.power());
    },
  },
  addUnitTimed: {
    onBuy(e, game) {
      const thresholdMillis = Number(e.val2) * 1000;
      if (!e.unit2 || e.unit2.isVisible()) {
        if (e.unit!.isTimerReady(thresholdMillis)) {
          e.unit!._addCount(e.val);
          e.unit!.setTimer();
        }
      }
    },
  },
  addUnitRand: {
    onBuy(e, game, parent, level) {
      const out = this.output!(e, game, undefined, level);
      if (out.spawned) {
        if (e.unit!.count().isZero()) game.cache.firstSpawn[e.unit!.name] = game.now;
        e.unit!._addCount(out.qty);
      }
    },
    output(e, game, _num, level) {
      const parent = e.parent as Upgrade;
      level ??= parent.count();
      const minlevel = e.parentStat(`random.minlevel.${parent.name}`);
      if (level.greaterThanOrEqualTo(minlevel)) {
        const each = e.parentStat('random.each', 1);
        const prob = e.parentStat('random.freq');
        const baseqty = each.times(Decimal.pow(e.val, level));
        // Seeded per world and level, so reloading can't reroll a spawn.
        const rng = seedrandom(`${game.state.date.started}:[${game.state.date.restarted}, ${parent.name}, ${level}]`);
        const roll = rng();
        const spawned = level.equals(minlevel) || level.modulo(8).equals(0) || new Decimal(roll + '').lessThan(prob);
        const modqty = 0.9 + rng() * 0.2;
        const qty = baseqty.times(modqty + '').ceil();
        return { spawned, baseqty, qty };
      }
      return { spawned: false, baseqty: ZERO, qty: ZERO };
    },
  },
  compoundUnit: {
    bank(e) {
      let base = e.unit!.count();
      if (e.unit2) base = base.plus(e.unit2.count());
      return base;
    },
    cap(e) {
      if (e.val2 === '' || e.val2 == null) return undefined;
      let velocity = e.unit!.velocity();
      if (e.unit2) velocity = velocity.plus(e.unit2.velocity());
      return velocity.times(e.val2).times(e.power());
    },
    output(e, game) {
      const base = this.bank!(e, game);
      let ret = base.times(e.val - 1);
      const cap = this.cap!(e, game);
      if (cap) ret = Decimal.min(ret, cap);
      return ret;
    },
    onBuy(e, game) {
      e.unit!._addCount(this.output!(e, game));
    },
  },
  addUpgrade: {
    onBuy(e, game) {
      e.upgrade!._addCount(this.output!(e, game));
    },
    output(e) {
      return e.power().times(e.val);
    },
  },
  skipTime: {
    onBuy(e, game) {
      game.skipMillis(this.output!(e, game).toNumber() * 1000);
    },
    output(e) {
      return e.power().times(e.val);
    },
  },
  multStat: {
    calcStats(e, stats, schema, level) {
      validateSchema(e.stat!, schema, 'mult');
      stats[e.stat!] = (stats[e.stat!] ?? ONE).times(Decimal.pow(e.val, level));
    },
  },
  expStat: {
    calcStats(e, stats, schema, level) {
      validateSchema(e.stat!, schema, 'mult');
      stats[e.stat!] = (stats[e.stat!] ?? ONE).times(Decimal.pow(level, e.val).times(e.val2!).plus(1));
    },
  },
  asympStat: {
    calcStats(e, stats, schema, level) {
      validateSchema(e.stat!, schema, 'mult');
      const weight = level.times(e.val2!);
      stats[e.stat!] = (stats[e.stat!] ?? ONE).times(
        ONE.plus(new Decimal(e.val).minus(1).times(ONE.minus(ONE.dividedBy(weight.plus(1))))),
      );
    },
  },
  logStat: {
    calcStats(e, stats, schema, level) {
      validateSchema(e.stat!, schema, 'mult');
      const val3 = new Decimal(e.val3 ?? 1);
      const ratio = Decimal.log10(level.times(e.val).plus(e.val2!)).dividedBy(Decimal.log10(e.val2!));
      stats[e.stat!] = (stats[e.stat!] ?? ONE).times(val3.times(ratio.minus(1)).plus(1));
    },
  },
  addStat: {
    calcStats(e, stats, schema, level) {
      validateSchema(e.stat!, schema, 'add');
      stats[e.stat!] = (stats[e.stat!] ?? ZERO).plus(new Decimal(e.val).times(level));
    },
  },
  initStat: {
    calcStats(e, stats, schema) {
      validateSchema(e.stat!, schema, 'mult');
      stats[e.stat!] = (stats[e.stat!] ?? ONE).times(e.val);
    },
  },
  multStatPerAchievementPoint: {
    calcStats(e, stats, schema, level) {
      validateSchema(e.stat!, schema, 'mult');
      const points = e.game.achievementPoints();
      stats[e.stat!] = (stats[e.stat!] ?? ONE).times(Decimal.pow(ONE.plus(new Decimal(e.val).times(points)), level));
    },
  },
  suffix: {
    calcStats(e, stats, _schema, level) {
      let suffix: string;
      if (level.isZero()) suffix = '';
      else if (level.lessThan(3999)) suffix = romanize(level.plus(1).toNumber());
      else suffix = level.plus(1).toString();
      e.unit!.suffix = suffix;
      stats.empower = (stats.empower ?? ZERO).plus(level);
    },
  },
};

export class Effect {
  type: EffectType;
  typeName: string;
  unit?: Unit;
  unit2?: Unit;
  upgrade?: Upgrade;
  stat?: string;
  val: number;
  val2?: number | string;
  val3?: number;

  constructor(
    public game: Game,
    public parent: EffectParent,
    spec: EffectSpec,
  ) {
    this.typeName = spec.type;
    const type = EFFECT_TYPES[spec.type];
    if (!type) throw new Error(`unknown effect type ${spec.type}`);
    this.type = type;
    this.stat = spec.stat;
    this.val = spec.val;
    this.val2 = spec.val2;
    this.val3 = spec.val3;
    if (spec.unittype) this.unit = game.unit(spec.unittype);
    if (spec.unittype2) this.unit2 = game.unit(spec.unittype2);
    if (spec.upgradetype) this.upgrade = game.upgrade(spec.upgradetype);
  }
  parentUnit(): Unit {
    return this.parent instanceof Unit ? this.parent : this.parent.unit;
  }
  parentUpgrade(): Upgrade | null {
    return this.parent instanceof Upgrade ? this.parent : null;
  }
  parentStat(name: string, def?: NumLike): Decimal {
    return this.parentUnit().stat(name, def);
  }
  onBuy(level: Decimal) {
    this.type.onBuy?.(this, this.game, this.parent, level);
  }
  onBuyUnit(num: Decimal) {
    this.type.onBuyUnit?.(this, this.game, this.parent, num);
  }
  calcStats(stats: Record<string, Decimal>, schema: Record<string, string>, level: Decimal = this.parent.count()) {
    this.type.calcStats?.(this, stats, schema, level);
    return stats;
  }
  bank(): Decimal | undefined {
    return this.type.bank?.(this, this.game);
  }
  cap(): Decimal | undefined {
    return this.type.cap?.(this, this.game);
  }
  output(level?: Decimal): any {
    return this.type.output?.(this, this.game, undefined, level);
  }
  outputNext(): any {
    return this.output(this.parent.count().plus(1));
  }
  power(): Decimal {
    let ret = this.parentStat('power', 1);
    const up = this.parentUpgrade();
    if (up) ret = ret.times(this.parentStat(`power.${up.name}`, 1));
    return ret;
  }
}

// ---------------------------------------------------------------------------
// Producer paths: every chain of producers above a unit.

interface PathLink {
  parent: Unit;
  child: Unit;
  val: Decimal;
}

class ProducerPath {
  name: string;
  constructor(
    public unit: Unit,
    public path: PathLink[],
  ) {
    this.name = `${unit.name}:${path.map((p) => p.parent.name).join('>')}>${unit.name}`;
  }
  first() {
    return this.path[0];
  }
  degree() {
    return this.path.length;
  }
  prodEach(): Decimal {
    const cache = this.unit.game.cache.producerPathProdEach;
    let ret = cache.get(this.name);
    if (!ret) {
      ret = ONE;
      for (const link of this.path) {
        ret = ret.times(link.val.plus(link.parent.stat('base', 0)));
        ret = ret.times(link.parent.stat('prod', 1));
        ret = Decimal.min(ret, UNIT_LIMIT);
      }
      cache.set(this.name, ret);
    }
    return ret;
  }
  coefficient(count: Decimal = this.first().parent.rawCount()): Decimal {
    return count.floor().times(this.prodEach());
  }
  coefficientNow(): Decimal {
    return this.coefficient(this.first().parent.count());
  }
}

class ProducerPaths {
  list: ProducerPath[];
  byDegree: Map<number, ProducerPath[]> = new Map();
  constructor(
    public unit: Unit,
    raw: Unit[][],
  ) {
    this.list = raw.map((path) => {
      const tail = [...path, unit];
      return new ProducerPath(
        unit,
        path.map((parent, i) => {
          const child = tail[i + 1];
          return { parent, child, val: parent.prodByName[child.name].val };
        }),
      );
    });
    for (const p of this.list) {
      const d = p.degree();
      if (!this.byDegree.has(d)) this.byDegree.set(d, []);
      this.byDegree.get(d)!.push(p);
    }
  }
  getDegreeCoefficient(degree: number, now = false): Decimal {
    let ret = ZERO;
    for (const p of this.byDegree.get(degree) ?? []) ret = ret.plus(now ? p.coefficientNow() : p.coefficient());
    return ret;
  }
  getMaxDegree() {
    return this.getCoefficients().length - 1;
  }
  getCoefficients(): Decimal[] {
    const cache = this.unit.game.cache.producerPathCoefficients;
    let ret = cache.get(this.unit.name);
    if (!ret) {
      ret = this._getCoefficients(false);
      cache.set(this.unit.name, ret);
    }
    return ret;
  }
  _getCoefficients(now: boolean): Decimal[] {
    const ret: (Decimal | undefined)[] = [now ? this.unit.count() : this.unit.rawCount()];
    for (const p of this.list) {
      const c = now ? p.coefficientNow() : p.coefficient();
      if (!c.isZero()) ret[p.degree()] = (ret[p.degree()] ?? ZERO).plus(c);
    }
    return Array.from(ret, (c) => c ?? ZERO);
  }
  getCoefficientsNow() {
    return this._getCoefficients(true);
  }
  count(secs: Decimal): Decimal {
    let ret = ZERO;
    const coeffs = this.getCoefficients();
    for (let d = 0; d < coeffs.length; d++) {
      if (coeffs[d].isZero()) continue;
      ret = ret.plus(coeffs[d].times(Decimal.pow(secs, d)).dividedBy(factorial(d)));
    }
    return ret;
  }
}

// ---------------------------------------------------------------------------
// Units

export interface UnitRequire {
  unit?: Unit;
  upgrade?: Upgrade;
  val: Decimal;
  op?: string;
}

export class Unit {
  name: string;
  suffix = '';
  affectedBy: Effect[] = [];
  producedBy: Unit[] = [];
  prod: { unit: Unit; val: Decimal }[] = [];
  prodByName: Record<string, { unit: Unit; val: Decimal }> = {};
  cost: Cost[] = [];
  costByName: Record<string, Cost> = {};
  requires: UnitRequire[] = [];
  effect: Effect[] = [];
  upgrades: Upgrade[] = [];
  showparent?: Unit;
  tab?: Tab;
  paths!: ProducerPaths;

  constructor(
    public game: Game,
    public type: UnitSpec,
  ) {
    this.name = type.name;
  }

  get label() {
    return this.type.l.label;
  }
  get plural() {
    return this.type.l.plural || this.type.l.label;
  }

  _init() {
    const g = this.game;
    this.prod = (this.type.prod ?? []).map((p) => ({ unit: g.unit(p.unittype), val: new Decimal(p.val) }));
    for (const p of this.prod) {
      this.prodByName[p.unit.name] = p;
      p.unit.producedBy.push(this);
    }
    this.cost = (this.type.cost ?? []).map((c) => ({ unit: g.unit(c.unittype), val: new Decimal(c.val), factor: ONE }));
    for (const c of this.cost) this.costByName[c.unit.name] = c;
    this.showparent = this.type.showparent ? g.unit(this.type.showparent) : undefined;
    this.upgrades = g.upgradeList.filter(
      (u) => u.type.unittype === this.name || (this.showparent && u.type.unittype === this.showparent.name),
    );
    this.requires = (this.type.requires ?? []).map((r: RequireSpec) => ({
      unit: r.unittype ? g.unit(r.unittype) : undefined,
      upgrade: r.upgrade || r.upgradetype ? g.upgrade((r.upgrade || r.upgradetype)!) : undefined,
      val: new Decimal(r.val),
      op: r.op,
    }));
    this.effect = (this.type.effect ?? []).map((spec) => {
      const e = new Effect(g, this, spec);
      e.unit!.affectedBy.push(e);
      return e;
    });
  }
  _init2() {
    // every chain of producers above this unit, nearest parent last
    const paths: Unit[][] = [];
    const build = (producer: Unit, path: Unit[]) => {
      const p = [producer, ...path];
      paths.push(p);
      for (const next of producer.producedBy) build(next, p);
    };
    for (const producer of this.producedBy) build(producer, []);
    this.paths = new ProducerPaths(this, paths);
  }

  rawCount(): Decimal {
    const cache = this.game.cache.unitRawCount;
    let ret = cache.get(this.name);
    if (!ret) {
      ret = new Decimal(this.game.state.unittypes[this.name] ?? 0);
      cache.set(this.name, ret);
    }
    return ret;
  }
  _setCount(val: NumLike) {
    this.game.state.unittypes[this.name] = new Decimal(val).toString();
    this.game.cache.onUpdate(this.game.now);
  }
  _addCount(val: NumLike) {
    this._setCount(this.rawCount().plus(val));
  }
  _subtractCount(val: NumLike) {
    this._addCount(new Decimal(val).negated());
  }

  _getCap(): Decimal | undefined {
    const cache = this.game.cache.unitCap;
    if (!cache.has(this.name)) {
      let ret: Decimal | undefined;
      if (this.hasStat('capBase')) {
        ret = this.stat('capBase').times(this.stat('capMult', 1)).plus(this.stat('capFlat', 0));
      }
      cache.set(this.name, ret);
    }
    return cache.get(this.name);
  }
  capValue(): Decimal | undefined {
    return this._getCap();
  }
  capped(val: Decimal): Decimal {
    const cap = this._getCap();
    return Decimal.min(val, cap ?? UNIT_LIMIT);
  }
  capPercent(): Decimal | undefined {
    const cap = this.capValue();
    if (cap) return this.count().dividedBy(cap);
  }
  capDurationSeconds(): number | undefined {
    const cap = this.capValue();
    if (cap) return this.estimateSecsUntilEarned(cap).toNumber();
  }

  count(): Decimal {
    const cache = this.game.cache.unitCount;
    let ret = cache.get(this.name);
    if (!ret) {
      ret = this._countInSecsFromNow();
      cache.set(this.name, ret);
    }
    return ret;
  }
  _countInSecsFromNow(secs: Decimal = ZERO): Decimal {
    return this._countInSecsFromReified(secs.plus(this.game.diffSeconds()));
  }
  _countInSecsFromReified(secs: Decimal): Decimal {
    return this.capped(this.paths.count(secs));
  }

  estimateSecsUntilEarned(target: NumLike): Decimal {
    const count = this.count();
    const num = new Decimal(target);
    const remaining = num.minus(count);
    if (remaining.lessThanOrEqualTo(0)) return ZERO;
    const degree = this.paths.getMaxDegree();
    const coeffs = this.paths.getCoefficientsNow();
    let ret = new Decimal(Infinity);
    let linear: Decimal | undefined;
    if (degree > 0) {
      if (coeffs[1] && !coeffs[1].isZero()) linear = ret = Decimal.min(ret, remaining.dividedBy(coeffs[1]));
      if (degree > 1) {
        const b = coeffs[1] ?? ZERO;
        let a = coeffs[2] ?? ZERO;
        if (!a.isZero()) {
          const c = remaining.negated();
          a = a.dividedBy(2);
          const disc = b.times(b).minus(a.times(c).times(4)).sqrt();
          ret = Decimal.min(ret, b.negated().plus(disc).dividedBy(a.times(2)));
        }
        if (degree > 2) {
          const maxSec = linear ?? remaining.dividedBy(this._countInSecsFromNow(ONE).minus(count));
          ret = maxSec.greaterThan(0) ? this._bisect(num, maxSec) : ONE;
        }
      }
    }
    return ret;
  }
  _bisect(num: Decimal, origMax: Decimal): Decimal {
    const f = (sec: Decimal) => num.minus(this._countInSecsFromNow(sec));
    let minSec = ZERO;
    let maxSec = origMax;
    let minVal = f(minSec);
    let midSec = maxSec;
    for (let i = 0; i < 50; i++) {
      midSec = maxSec.plus(minSec).dividedBy(2);
      const midVal = f(midSec);
      if (midVal.isZero() || maxSec.minus(minSec).dividedBy(2).lessThan(0.2)) break;
      if (midVal.isNegative() === minVal.isNegative()) {
        minSec = midSec;
        minVal = f(minSec);
      } else {
        maxSec = midSec;
      }
    }
    return midSec;
  }

  /** Everything that costs this unit. */
  spentResources(): (Unit | Upgrade)[] {
    return [...this.game.unitList, ...this.game.upgradeList].filter((u) => u.costByName[this.name]);
  }
  spent(ignores: Record<string, boolean> = {}): Decimal {
    let ret = ZERO;
    for (const u of this.game.unitList) {
      const c = u.costByName[this.name];
      if (c) ret = ret.plus(u.count().times(c.val));
    }
    for (const u of this.game.upgradeList) {
      if (u.costByName[this.name] && !ignores[u.name]) {
        const c = u.sumCost(u.count(), ZERO).find((c) => c.unit.name === this.name);
        ret = ret.plus(c?.val ?? 0);
      }
    }
    return ret;
  }

  _costMetPercent(): Decimal {
    let max = new Decimal(Infinity);
    for (const c of this.eachCost()) {
      if (c.val.greaterThan(0)) max = Decimal.min(max, c.unit.count().dividedBy(c.val));
    }
    return max;
  }

  isVisible(): boolean {
    if (this.type.disabled) return false;
    if (this.game.cache.unitVisible.has(this.name)) return true;
    const v = this._isVisible();
    if (v) this.game.cache.unitVisible.add(this.name);
    return v;
  }
  _isVisible(): boolean {
    if (this.count().greaterThan(0)) return true;
    for (const r of this.requires) {
      const have = (r.unit ?? r.upgrade)!.count();
      if (r.val.greaterThan(have)) {
        if (r.op !== 'OR') return false;
      } else if (r.op === 'OR') return true;
    }
    return true;
  }

  isBuyButtonVisible(): boolean {
    const each = this.eachCost();
    if (this.type.unbuyable || each.length === 0) return false;
    return each.every((c) => c.unit.isVisible());
  }
  maxCostMet(percent: NumLike = 1): Decimal {
    const key = `${this.name}:${percent}`;
    const cache = this.game.cache.unitMaxCostMet;
    let ret = cache.get(key);
    if (!ret) {
      ret = this._costMetPercent().times(percent).floor();
      cache.set(key, ret);
    }
    return ret;
  }
  isCostMet() {
    return this.maxCostMet().greaterThan(0);
  }
  isBuyable(ignoreCost = false) {
    return (this.isCostMet() || ignoreCost) && this.isBuyButtonVisible() && !this.type.unbuyable;
  }
  twinMult(): Decimal {
    return ONE.plus(this.stat('twinbase', 0)).times(this.stat('twin', 1));
  }
  buy(n: NumLike = 1): { num: Decimal; twinnum: Decimal } {
    if (!this.isCostMet()) throw new Error('We require more resources');
    if (!this.isBuyable()) throw new Error('Cannot buy that unit');
    const num = Decimal.min(n, this.maxCostMet());
    return this.game.withSave(() => {
      for (const c of this.eachCost()) c.unit._subtractCount(c.val.times(num));
      const twinnum = num.times(this.twinMult());
      this._addCount(twinnum);
      for (const e of this.effect) e.onBuyUnit(twinnum);
      if (this.name === 'energy') this.game.unit('mtxEnergy')._addCount(twinnum);
      this.game.recordBuyUnit(this, num, twinnum);
      return { num, twinnum };
    });
  }
  buyMax(percent: NumLike = 1) {
    return this.buy(this.maxCostMet(percent));
  }

  /** Upgrades shown with this unit (larvae show the hatchery's). */
  visibleUpgrades(): Upgrade[] {
    const list = this.showparent ? this.showparent.upgrades : this.upgrades;
    return list.filter((u) => u.isVisible());
  }
  isNewlyUpgradable(): boolean {
    return this.visibleUpgrades().some((u) => u.isNewlyUpgradable());
  }

  totalProduction(): Record<string, Decimal> {
    const cache = this.game.cache.totalProduction;
    let ret = cache.get(this.name);
    if (!ret) {
      ret = {};
      const count = this.count().floor();
      for (const [k, v] of Object.entries(this.eachProduction())) ret[k] = v.times(count);
      cache.set(this.name, ret);
    }
    return ret;
  }
  eachProduction(): Record<string, Decimal> {
    const cache = this.game.cache.eachProduction;
    let ret = cache.get(this.name);
    if (!ret) {
      ret = {};
      for (const p of this.prod) ret[p.unit.name] = p.val.plus(this.stat('base', 0)).times(this.stat('prod', 1));
      cache.set(this.name, ret);
    }
    return ret;
  }
  eachCost(): Cost[] {
    const cache = this.game.cache.eachCost;
    let ret = cache.get(this.name);
    if (!ret) {
      ret = this.cost.map((c) => ({
        ...c,
        val: c.val.times(this.stat('cost', 1)).times(this.stat(`cost.${c.unit.name}`, 1)),
      }));
      cache.set(this.name, ret);
    }
    return ret;
  }
  /** Speed at which other units are producing this one, per second. */
  velocity(): Decimal {
    const cache = this.game.cache.velocity;
    let ret = cache.get(this.name);
    if (!ret) {
      ret = Decimal.min(UNIT_LIMIT, this.paths.getDegreeCoefficient(1, true));
      cache.set(this.name, ret);
    }
    return ret;
  }

  hasStat(key: string, def?: NumLike): boolean {
    const s = this.stats()[key];
    return s != null && !(def != null && s.equals(def));
  }
  stat(key: string, def?: NumLike): Decimal {
    const s = this.stats()[key];
    if (s != null) return s;
    if (def == null) throw new Error(`no such stat ${this.name}.${key}`);
    return new Decimal(def);
  }
  stats(): Record<string, Decimal> {
    const cache = this.game.cache.stats;
    let stats = cache.get(this.name);
    if (!stats) {
      stats = {};
      const schema: Record<string, string> = {};
      for (const up of this.upgrades) up.calcStats(stats, schema);
      for (const e of this.affectedBy) e.calcStats(stats, schema, e.parent.count());
      this.game.mechanics.calcStats(this, stats, schema);
      cache.set(this.name, stats);
    }
    return stats;
  }

  statistics(): UnitStatistics | undefined {
    return this.game.state.statistics.byUnit[this.name];
  }

  // timers for the addUnitTimed effect
  timer(): number {
    return this.game.state.date.timers[this.name] ?? 0;
  }
  timerRemainingMillis(durationMillis: number): number {
    return Math.max(0, durationMillis - (this.game.now - this.timer()));
  }
  isTimerReady(durationMillis: number): boolean {
    return this.timerRemainingMillis(durationMillis) === 0;
  }
  setTimer() {
    this.game.state.date.timers[this.name] = this.game.now;
  }
}

// ---------------------------------------------------------------------------
// Upgrades

export class Upgrade {
  name: string;
  unit: Unit;
  cost: Cost[] = [];
  costByName: Record<string, Cost> = {};
  requires: { unit: Unit; val: Decimal }[] = [];
  effect: Effect[] = [];

  constructor(
    public game: Game,
    public type: UpgradeSpec,
  ) {
    this.name = type.name;
    this.unit = game.unit(type.unittype);
  }
  get label() {
    return this.type.l.label;
  }
  _init() {
    const g = this.game;
    this.cost = (this.type.cost ?? []).map((c: CostSpec) => {
      // one-shot upgrades may leave the factor blank (or 0): it's irrelevant, use 1
      const factor = this.type.maxlevel === 1 && !c.factor ? 1 : c.factor;
      if (!factor || factor <= 0) throw new Error(`upgrade ${this.name} cost without a factor`);
      const ret = { unit: g.unit(c.unittype), val: new Decimal(c.val), factor: new Decimal(factor) };
      this.costByName[ret.unit.name] = ret;
      return ret;
    });
    this.requires = (this.type.requires ?? []).map((r) => ({ unit: g.unit(r.unittype!), val: new Decimal(r.val) }));
    this.effect = (this.type.effect ?? []).map((spec) => new Effect(g, this, spec));
  }

  count(): Decimal {
    let ret = new Decimal(this.game.state.upgrades[this.name] ?? 0);
    if (this.type.maxlevel) ret = Decimal.min(this.type.maxlevel, ret);
    return ret;
  }
  _setCount(val: NumLike) {
    this.game.state.upgrades[this.name] = new Decimal(val).toString();
    this.game.cache.onUpdate(this.game.now);
  }
  _addCount(val: NumLike) {
    this._setCount(this.count().plus(val));
  }

  isVisible(): boolean {
    if (!this.unit.isVisible() && !this.unit.type.disabled) return false;
    if (this.type.maxlevel != null && this.count().greaterThanOrEqualTo(this.type.maxlevel)) return false;
    if (this.game.cache.upgradeVisible.has(this.name)) return true;
    const v = this._isVisible();
    if (v) this.game.cache.upgradeVisible.add(this.name);
    return v;
  }
  _isVisible(): boolean {
    if (this.count().greaterThan(0)) return true;
    return this.requires.every((r) => !r.val.greaterThan(r.unit.count()));
  }
  isMaxed(): boolean {
    return this.type.maxlevel != null && this.count().greaterThanOrEqualTo(this.type.maxlevel);
  }

  totalCost(): Cost[] {
    const cache = this.game.cache.upgradeTotalCost;
    let ret = cache.get(this.name);
    if (!ret) {
      ret = this._totalCost();
      cache.set(this.name, ret);
    }
    return ret;
  }
  _totalCost(count: Decimal = this.count().plus(this.unit.stat('upgradecost', 0))): Cost[] {
    return this.cost.map((c) => ({
      ...c,
      val: c.val
        .times(Decimal.pow(c.factor, count))
        .times(this.unit.stat('upgradecostmult', 1))
        .times(this.unit.stat(`upgradecostmult.${this.name}`, 1)),
    }));
  }
  /** Total cost of buying `num` more levels. */
  sumCost(num: Decimal, startCount?: Decimal): Cost[] {
    return this._totalCost(startCount).map((c) => ({
      ...c,
      val: c.factor.equals(1)
        ? c.val.times(num)
        : c.val.times(ONE.minus(Decimal.pow(c.factor, num)).dividedBy(ONE.minus(c.factor))),
    }));
  }
  isCostMet() {
    return this.maxCostMet().greaterThan(0);
  }
  maxCostMet(percent: NumLike = 1): Decimal {
    const key = `${this.name}:${percent}`;
    const cache = this.game.cache.upgradeMaxCostMet;
    let ret = cache.get(key);
    if (!ret) {
      ret = this._maxCostMet(new Decimal(percent));
      cache.set(key, ret);
    }
    return ret;
  }
  _maxCostMet(percent: Decimal): Decimal {
    let max = new Decimal(Infinity);
    if (this.type.maxlevel) max = new Decimal(this.type.maxlevel).minus(this.count());
    for (const c of this.totalCost()) {
      let m: Decimal;
      if (c.factor.equals(1)) m = c.unit.count().dividedBy(c.val);
      else
        m = ONE.minus(c.unit.count().times(percent).times(ONE.minus(c.factor)).dividedBy(c.val))
          .log()
          .dividedBy(c.factor.log());
      max = Decimal.min(max, m);
    }
    max = max.floor();
    if (max.greaterThanOrEqualTo(0)) {
      // sumCost can be more precise than the log formula above
      for (const c of this.sumCost(max)) {
        if (c.unit.count().lessThan(c.val)) return max.minus(1);
      }
    }
    return max;
  }
  isMaxAffordable() {
    return this.type.maxlevel != null && this.maxCostMet().greaterThanOrEqualTo(this.type.maxlevel);
  }
  /** Progress toward the next level, 0..1. */
  costMetPercent(): Decimal {
    if (this.isMaxAffordable()) return ONE;
    const met = this.maxCostMet();
    const costOfMet = Object.fromEntries(this.sumCost(met).map((c) => [c.unit.name, c.val]));
    let max = new Decimal(Infinity);
    for (const c of this.sumCost(met.plus(1))) {
      const have = c.unit.count().minus(costOfMet[c.unit.name]);
      const need = c.val.minus(costOfMet[c.unit.name]);
      max = Decimal.min(max, have.dividedBy(need));
    }
    return Decimal.min(1, Decimal.max(0, max));
  }
  /** Seconds until the next level is affordable, or Infinity. */
  estimateSecsUntilBuyable(): Decimal {
    if (this.isMaxAffordable()) return new Decimal(Infinity);
    const g = this.game;
    let cached = g.cache.upgradeEstimateSafe.get(this.name);
    if (!cached) {
      cached = g.cache.upgradeEstimatePeriodic.get(this.name);
      if (!cached) {
        cached = this._estimate();
        g.cache.upgradeEstimatePeriodic.set(this.name, cached);
      }
      if (cached.cacheSafe) g.cache.upgradeEstimateSafe.set(this.name, cached);
    }
    return Decimal.max(0, cached.rawVal.plus((cached.now - g.now) / 1000));
  }
  _estimate(): Estimate {
    let max: Estimate = { rawVal: ZERO, unit: null, now: this.game.now, cacheSafe: true };
    for (const c of this.sumCost(this.maxCostMet().plus(1))) {
      const secs = c.unit.estimateSecsUntilEarned(c.val);
      if (max.rawVal.lessThan(secs)) max = { rawVal: secs, unit: c.unit, now: this.game.now, cacheSafe: true };
      if (c.unit.paths.getMaxDegree() > 2) max.cacheSafe = false;
    }
    return max;
  }

  isAutobuyable(): boolean {
    return this.watchedAt() > 0;
  }
  watchedAt(): number {
    return this.game.state.watched[this.name] ?? (this.unit.type.tab !== 'mutagen' ? 1 : 0);
  }
  isUpgradable(costPercent: NumLike = 1): boolean {
    const key = `${this.name}:${costPercent}`;
    const cache = this.game.cache.upgradeIsUpgradable;
    let ret = cache.get(key);
    if (ret === undefined) {
      ret = this.type.class === 'upgrade' && this.isBuyable() && this.maxCostMet(costPercent).greaterThan(0);
      cache.set(key, ret);
    }
    return ret;
  }
  isNewlyUpgradable(): boolean {
    return this.watchedAt() > 0 && this.isUpgradable(1 / Math.max(this.watchedAt(), 1));
  }
  isBuyable() {
    return this.isCostMet() && this.isVisible();
  }
  buy(n: NumLike = 1): Decimal {
    if (!this.isCostMet()) throw new Error('We require more resources');
    if (!this.isBuyable()) throw new Error('Cannot buy that upgrade');
    const num = Decimal.min(n, this.maxCostMet());
    return this.game.withSave(() => {
      for (const c of this.sumCost(num)) c.unit._subtractCount(c.val);
      const count = this.count();
      this._addCount(num);
      const n = num.toNumber();
      for (let i = 0; i < n; i++) for (const e of this.effect) e.onBuy(count.plus(i + 1));
      this.game.recordBuyUpgrade(this, num);
      return num;
    });
  }
  /** Buys as many as affordable; buys nothing (and returns 0) when none are. */
  buyMax(percent: NumLike = 1): Decimal {
    const n = this.maxCostMet(percent);
    if (n.lessThanOrEqualTo(0) || !this.isCostMet()) return ZERO;
    return this.buy(n);
  }
  calcStats(stats: Record<string, Decimal>, schema: Record<string, string>) {
    const count = this.count();
    for (const e of this.effect) e.calcStats(stats, schema, count);
    return stats;
  }
}

// ---------------------------------------------------------------------------
// Achievements

export class Achievement {
  name: string;
  requires: { unit?: Unit; upgrade?: Upgrade; event?: string; val: any }[];
  visible: { unit?: Unit; upgrade?: Upgrade; val: Decimal }[];
  constructor(
    public game: Game,
    public type: AchievementSpec,
  ) {
    this.name = type.name;
    this.requires = (type.requires ?? []).map((r) => ({
      unit: r.unittype ? game.unit(r.unittype) : undefined,
      upgrade: r.upgradetype ? game.upgrade(r.upgradetype) : undefined,
      event: r.event,
      val: r.event ? (r.val ? JSON.parse(String(r.val)) : null) : new Decimal(r.val),
    }));
    this.visible = (type.visible ?? []).map((v) => ({
      unit: v.unittype ? game.unit(v.unittype) : undefined,
      upgrade: v.upgradetype ? game.upgrade(v.upgradetype) : undefined,
      val: new Decimal(v.val),
    }));
  }
  get label() {
    const l = this.type.l.label;
    return l.charAt(0).toUpperCase() + l.slice(1);
  }
  get points() {
    return this.type.points;
  }
  description(fmt: (n: Decimal) => string): string {
    const r = this.requires[0];
    if (r && (r.unit || r.upgrade)) return this.type.l.description.replace('$REQUIRED', fmt(r.val));
    return this.type.l.description;
  }
  isEarned() {
    return this.game.state.achievements[this.name] != null;
  }
  earn() {
    if (this.isEarned()) return;
    this.game.state.achievements[this.name] = this.game.elapsedStartMillis();
    this.game.cache.achievementPoints = undefined;
    // achievement points boost larva production: stats depend on them
    this.game.cache.onUpdate(this.game.now);
    this.game.emit({ kind: 'achievement', achievement: this });
  }
  pointsEarned() {
    return this.isEarned() ? this.type.points : 0;
  }
  isUnmasked(): boolean {
    if (this.visible.length === 0) return false;
    return this.visible.every((v) => !(v.unit ?? v.upgrade)!.count().lessThan(v.val));
  }
  progressMax(): Decimal | undefined {
    const r = this.requires[0];
    if (r && (r.unit || r.upgrade)) return r.val;
  }
  progressVal(): Decimal | undefined {
    const r = this.requires[0];
    if (r?.upgrade) return r.upgrade.count();
    if (r?.unit) {
      if (r.unit.type.unbuyable) return r.unit.count();
      return new Decimal(r.unit.statistics()?.twinnum ?? 0);
    }
  }
  progressPercent(): number {
    const max = this.progressMax();
    const val = this.progressVal();
    if (!max || !val || max.isZero()) return this.isEarned() ? 1 : 0;
    return Math.min(1, val.dividedBy(max).toNumber());
  }
}

// ---------------------------------------------------------------------------
// Tabs

export class Tab {
  units: Unit[] = [];
  constructor(
    public name: string,
    public leadunit: Unit,
  ) {}
  /** Highest tier first, empowered units sorted by their empower level. */
  sortedUnits(): Unit[] {
    return [...this.units].reverse();
  }
  isVisible() {
    return this.leadunit.isVisible();
  }
  isNewlyUpgradable() {
    return this.units.some((u) => u.isVisible() && u.isNewlyUpgradable());
  }
}

// ---------------------------------------------------------------------------
// Game

export type GameEvent =
  | { kind: 'achievement'; achievement: Achievement }
  | { kind: 'buyUnit'; unit: Unit; num: Decimal; twinnum: Decimal }
  | { kind: 'buyUpgrade'; upgrade: Upgrade; num: Decimal }
  | { kind: 'ascend'; ascensions: Decimal }
  | { kind: 'firstSpawn'; unit: Unit }
  | { kind: 'mechanic'; text: string; tone?: 'good' | 'bad' | 'info'; title?: string; toast?: string };

/** Hooks for TyraSwarm's own mechanics. The default does nothing. */
export interface Mechanics {
  calcStats(unit: Unit, stats: Record<string, Decimal>, schema: Record<string, string>): void;
  /** After a world is devoured; `devouredSeed` is the seed of the world that was just consumed. */
  onAscend?(game: Game, devouredSeed: number): void;
}
const NO_MECHANICS: Mechanics = { calcStats() {} };

export interface GameData {
  units: UnitSpec[];
  upgrades: UpgradeSpec[];
  achievements: AchievementSpec[];
}

export class Game {
  cache = new Cache();
  now: number;
  skippedMillis = 0;
  unitList: Unit[] = [];
  upgradeList: Upgrade[] = [];
  achievementList: Achievement[] = [];
  units: Record<string, Unit> = {};
  upgrades: Record<string, Upgrade> = {};
  achievements: Record<string, Achievement> = {};
  tabs: Tab[] = [];
  tabsByName: Record<string, Tab> = {};
  achievementPointsPossible: number;
  listeners: ((e: GameEvent) => void)[] = [];
  mechanics: Mechanics = NO_MECHANICS;

  constructor(
    public data: GameData,
    public state: SaveState,
    now: number = Date.now(),
  ) {
    this.now = Math.max(now, state.date.reified);
    for (const spec of data.units) {
      const u = new Unit(this, spec);
      this.unitList.push(u);
      this.units[u.name] = u;
    }
    for (const spec of data.upgrades) {
      const u = new Upgrade(this, spec);
      this.upgradeList.push(u);
      this.upgrades[u.name] = u;
    }
    for (const u of this.upgradeList) u._init();
    for (const u of this.unitList) u._init();
    for (const u of this.unitList) u._init2();
    for (const spec of data.achievements) {
      const a = new Achievement(this, spec);
      this.achievementList.push(a);
      this.achievements[a.name] = a;
    }
    this.achievementPointsPossible = this.achievementList.reduce((s, a) => s + a.points, 0);
    for (const u of this.unitList) {
      if (u.type.tab && !u.type.disabled) {
        let tab = this.tabsByName[u.type.tab];
        if (!tab) {
          tab = this.tabsByName[u.type.tab] = new Tab(u.type.tab, u);
          this.tabs.push(tab);
        }
        tab.units.push(u);
        u.tab = tab;
      }
    }
    this.cache.onUpdate(this.now);
  }

  /** Starts a brand new game, with every unit at its starting count. */
  static create(data: GameData, now: number = Date.now()): Game {
    const g = new Game(data, newState(now), now);
    for (const u of g.unitList) u._setCount(u.type.init ?? 0);
    return g;
  }

  unit(name: string): Unit {
    const u = this.units[name];
    if (!u) throw new Error(`no such unit ${name}`);
    return u;
  }
  upgrade(name: string): Upgrade {
    const u = this.upgrades[name];
    if (!u) throw new Error(`no such upgrade ${name}`);
    return u;
  }

  on(fn: (e: GameEvent) => void) {
    this.listeners.push(fn);
    return () => (this.listeners = this.listeners.filter((l) => l !== fn));
  }
  emit(e: GameEvent) {
    for (const l of this.listeners) l(e);
  }

  // --- time

  diffMillis(): number {
    return Math.max(0, this.now - this.state.date.reified) + this.skippedMillis;
  }
  diffSeconds(): Decimal {
    return new Decimal(this.diffMillis()).dividedBy(1000);
  }
  skipMillis(millis: number) {
    millis = Math.floor(millis);
    this.skippedMillis += millis;
    this.state.skippedMillis += millis;
    this.cache.onTick(this.now);
  }
  tick(now: number = Date.now()) {
    if (now >= this.now) {
      this.now = now;
      this.cache.onTick(now);
    }
  }
  elapsedStartMillis(): number {
    return this.now - this.state.date.started;
  }

  /** Writes current counts into the save state and restarts the production clock. */
  reify() {
    const secs = this.diffSeconds();
    const counts: [Unit, Decimal][] = this.unitList.map((u) => [u, u._countInSecsFromReified(secs)]);
    for (const [u, c] of counts) this.state.unittypes[u.name] = c.toString();
    this.skippedMillis = 0;
    this.state.date.reified = this.now;
    this.cache.onUpdate(this.now);
  }
  withSave<T>(fn: () => T): T {
    this.reify();
    const ret = fn();
    this.reify(); // again, for time skips
    this.cache.onUpdate(this.now);
    return ret;
  }

  // --- statistics and achievements (the original's command + listener plumbing)

  recordBuyUnit(unit: Unit, num: Decimal, twinnum: Decimal) {
    const stats = this.state.statistics;
    stats.clicks += 1;
    let s = stats.byUnit[unit.name];
    const first = !s;
    if (!s) s = stats.byUnit[unit.name] = { clicks: 0, num: '0', twinnum: '0', elapsedFirst: this.elapsedStartMillis() };
    s.clicks += 1;
    s.num = new Decimal(s.num).plus(num).toString();
    s.twinnum = new Decimal(s.twinnum).plus(twinnum).toString();
    if (first) this.emit({ kind: 'firstSpawn', unit });
    this.emit({ kind: 'buyUnit', unit, num, twinnum });
    this.checkAchievements();
  }
  recordBuyUpgrade(upgrade: Upgrade, num: Decimal) {
    const stats = this.state.statistics;
    stats.clicks += 1;
    let s = stats.byUpgrade[upgrade.name];
    if (!s) s = stats.byUpgrade[upgrade.name] = { clicks: 0, num: '0', elapsedFirst: this.elapsedStartMillis() };
    s.clicks += 1;
    s.num = new Decimal(s.num).plus(num).toString();
    this.emit({ kind: 'buyUpgrade', upgrade, num });
    this.checkAchievements();
  }
  checkAchievements() {
    for (const a of this.achievementList) {
      if (a.isEarned()) continue;
      for (const r of a.requires) {
        if (r.event) continue;
        let count: Decimal | undefined;
        if (r.upgrade) count = r.upgrade.count();
        else if (r.unit) {
          // statistics count only what you bought, not what producers made
          count = r.unit.type.unbuyable ? r.unit.count() : new Decimal(r.unit.statistics()?.twinnum ?? 0);
        }
        if (count && count.greaterThanOrEqualTo(r.val)) a.earn();
      }
    }
  }
  /** Event achievements, like finding a secret. */
  event(name: string, params: Record<string, unknown> = {}) {
    for (const a of this.achievementList) {
      for (const r of a.requires) {
        if (r.event !== name) continue;
        if (r.val && Object.entries(r.val).some(([k, v]) => params[k] !== v)) continue;
        a.earn();
      }
    }
  }
  achievementPoints(): number {
    if (this.cache.achievementPoints === undefined) {
      this.cache.achievementPoints = this.achievementList.reduce((s, a) => s + a.pointsEarned(), 0);
    }
    return this.cache.achievementPoints;
  }

  // --- upgrades shortcuts

  availableUpgrades(costPercent: NumLike = 1): Upgrade[] {
    return this.upgradeList.filter((u) => u.isVisible() && u.isUpgradable(costPercent));
  }
  availableAutobuyUpgrades(costPercent: NumLike = 1): Upgrade[] {
    return this.availableUpgrades(costPercent).filter((u) => u.isAutobuyable());
  }

  // --- ascension: devour the world, carry its genetic code to the next one

  ascendEnergySpent(): Decimal {
    return this.unit('energy').spent();
  }
  ascendCost(spentOverride?: Decimal): Decimal {
    const spent = spentOverride ?? this.ascendEnergySpent();
    const ascends = this.unit('ascension').count();
    const penalty = Decimal.pow(1.12, ascends);
    const costVelocity = new Decimal(50000).times(this.unit('mutagen').stat('ascendCost', 1));
    return penalty.times(5e6).dividedBy(Decimal.pow(2, spent.dividedBy(costVelocity))).ceil();
  }
  ascendCostPercent(cost = this.ascendCost()): Decimal {
    return Decimal.min(1, this.unit('energy').count().dividedBy(cost));
  }
  ascendCostCapDiff(cost = this.ascendCost()): Decimal {
    return cost.minus(this.unit('energy').capValue() ?? 0);
  }
  ascendCostDurationSecs(cost = this.ascendCost()): number | undefined {
    const energy = this.unit('energy');
    const cap = energy.capValue();
    if (cap && cost.lessThan(cap)) return energy.estimateSecsUntilEarned(cost).toNumber();
  }
  canAscend(): boolean {
    return this.ascendCostPercent().greaterThanOrEqualTo(1);
  }
  ascend(free = false) {
    if (!free && !this.canAscend()) throw new Error('We require more resources (ascension cost)');
    this.withSave(() => {
      const premutagen = this.unit('premutagen');
      const mutagen = this.unit('mutagen');
      const ascension = this.unit('ascension');
      mutagen._addCount(premutagen.count());
      premutagen._setCount(0);
      ascension._addCount(1);
      const devouredSeed = this.state.date.restarted;
      this.state.date.restarted = this.now;
      if (ascension.count().modulo(3).isZero()) this.unit('freeRespec')._addCount(1);
      for (const u of this.unitList) if (!u.type.ascendPreserve) u._setCount(u.type.init ?? 0);
      for (const up of this.upgradeList) if (up.unit.type.tab !== 'mutagen') up._setCount(0);
      this.cache.onRespec();
      this.mechanics.onAscend?.(this, devouredSeed);
    });
    this.emit({ kind: 'ascend', ascensions: this.unit('ascension').count() });
    for (const a of this.achievementList) {
      const r = a.requires[0];
      if (r?.unit?.name === 'ascension' && this.unit('ascension').count().greaterThanOrEqualTo(r.val)) a.earn();
    }
  }

  readonly respecCostRate = 0.3;
  respecCost(): Decimal {
    return this.ascendCost().times(this.respecCostRate).ceil();
  }
  isRespecCostMet(): boolean {
    return this.unit('energy').count().greaterThanOrEqualTo(this.respecCost());
  }
  respecSpent(): Decimal {
    const mutagen = this.unit('mutagen');
    const ignores: Record<string, boolean> = {};
    for (const up of mutagen.upgrades) ignores[up.name] = true;
    return mutagen.spent(ignores).minus(this.upgrade('mutatehidden').count());
  }
  respec() {
    this.withSave(() => {
      if (!this.isRespecCostMet()) throw new Error('We require more resources');
      const cost = this.respecCost();
      this.unit('energy')._subtractCount(cost);
      const spent = this.ascendEnergySpent().minus(cost);
      this.unit('respecEnergy')._addCount(spent);
      this._respec();
    });
  }
  respecFree() {
    this.withSave(() => {
      if (!this.unit('freeRespec').count().greaterThan(0)) throw new Error('We require more resources');
      this.unit('freeRespec')._subtractCount(1);
      this._respec();
    });
  }
  _respec() {
    const mutagen = this.unit('mutagen');
    const spent = this.respecSpent();
    for (const r of mutagen.spentResources()) r._setCount(0);
    mutagen._addCount(spent.floor());
    this.cache.onRespec();
  }
}
