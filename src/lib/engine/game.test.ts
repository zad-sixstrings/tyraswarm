import { describe, expect, test } from 'vitest';
import { BASE_DATA } from '../data';
import { Decimal, Game } from './game';
import { fmt, fmtDuration } from './format';

const T0 = 1_700_000_000_000;
const n = (d: Decimal) => d.toNumber();

function fresh() {
  return Game.create(BASE_DATA, T0);
}

describe('a new game', () => {
  test('starts with 35 biomass and 10 larvae', () => {
    const g = fresh();
    expect(n(g.unit('meat').count())).toBe(35);
    expect(n(g.unit('larva').count())).toBe(10);
    expect(g.unit('meat').label).toBe('biomass');
  });
  test('the hatchery makes 1 larva per second', () => {
    const g = fresh();
    g.tick(T0 + 10_000);
    expect(n(g.unit('larva').count())).toBe(20);
    expect(n(g.unit('larva').velocity())).toBe(1);
  });
  test('tabs follow the data order', () => {
    expect(fresh().tabs.map((t) => t.name)).toEqual(['meat', 'larva', 'territory', 'energy', 'mutagen']);
  });
});

describe('buying units', () => {
  test('a ripper costs 10 biomass and 1 larva, and harvests 1 biomass/s', () => {
    const g = fresh();
    const r = g.unit('drone').buy(3);
    expect(n(r.num)).toBe(3);
    expect(n(g.unit('drone').count())).toBe(3);
    expect(n(g.unit('meat').count())).toBe(5);
    expect(n(g.unit('larva').count())).toBe(7);
    g.tick(T0 + 4000);
    expect(n(g.unit('meat').count())).toBe(17);
  });
  test('buy caps at what you can afford', () => {
    const g = fresh();
    expect(n(g.unit('drone').maxCostMet())).toBe(3);
    expect(n(g.unit('drone').buy(100).num)).toBe(3);
  });
  test('cannot buy when broke', () => {
    const g = fresh();
    g.unit('drone').buy(3);
    expect(() => g.unit('drone').buy(1)).toThrow();
  });
});

describe('production chains are exact polynomials', () => {
  test('tervigon > ripper > biomass is quadratic', () => {
    const g = fresh();
    g.unit('queen')._setCount(1);
    g.unit('drone')._setCount(0);
    g.unit('meat')._setCount(0);
    g.reify();
    // a tervigon spawns 2 rippers/s; each ripper harvests 1 biomass/s
    // rippers(t) = 2t, biomass(t) = 2 * t^2 / 2 = t^2
    g.tick(T0 + 10_000);
    expect(n(g.unit('drone').count())).toBe(20);
    expect(n(g.unit('meat').count())).toBe(100);
    expect(n(g.unit('meat').velocity())).toBe(20);
  });
  test('time estimates solve the polynomial', () => {
    const g = fresh();
    g.unit('queen')._setCount(1);
    g.unit('drone')._setCount(0);
    g.unit('meat')._setCount(0);
    g.reify();
    expect(n(g.unit('meat').estimateSecsUntilEarned(100))).toBeCloseTo(10, 5);
    // cubic: needs bisection
    g.unit('nest')._setCount(1);
    g.unit('queen')._setCount(0);
    g.reify();
    // queens = 3t, rippers = 3t^2, biomass = t^3 -> 1000 biomass at t=10
    const est = n(g.unit('meat').estimateSecsUntilEarned(1000));
    expect(Math.abs(est - 10)).toBeLessThan(0.3);
  });
  test('reify keeps counts continuous', () => {
    const g = fresh();
    g.unit('queen')._setCount(1);
    g.reify();
    g.tick(T0 + 7_000);
    const before = g.unit('meat').count();
    g.reify();
    expect(g.unit('meat').count().equals(before)).toBe(true);
  });
});

describe('upgrades', () => {
  test('hatchery upgrades cost 300 biomass, x10 each level, and add +1 larva/s', () => {
    const g = fresh();
    const h = g.upgrade('hatchery');
    expect(n(h.totalCost()[0].val)).toBe(300);
    g.unit('meat')._setCount(3300);
    g.reify();
    expect(n(h.maxCostMet())).toBe(2);
    h.buy(2);
    expect(n(g.unit('meat').count())).toBe(0);
    expect(n(h.count())).toBe(2);
    expect(n(g.unit('larva').velocity())).toBe(3);
    expect(n(h.totalCost()[0].val)).toBe(30000);
  });
  test('twin rippers double rippers per larva', () => {
    const g = fresh();
    g.unit('queen')._setCount(1);
    g.reify();
    g.upgrade('dronetwin').buy(1);
    expect(n(g.unit('drone').twinMult())).toBe(2);
    g.unit('drone').buy(1);
    expect(n(g.unit('drone').count())).toBe(2);
  });
  test('faster rippers double harvest', () => {
    const g = fresh();
    g.unit('drone')._setCount(100);
    g.unit('meat')._setCount(0);
    g.reify();
    g.upgrade('droneprod').buy(1);
    expect(n(g.unit('drone').count())).toBe(34);
    expect(n(g.unit('meat').velocity())).toBe(68);
  });
  test('one-shot synapse node upgrade', () => {
    const g = fresh();
    g.unit('meat')._setCount('4e12');
    g.reify();
    const up = g.upgrade('nexus1');
    expect(up.isVisible()).toBe(true);
    up.buy(1);
    expect(n(g.unit('nexus').count())).toBe(1);
    expect(n(g.unit('energy').count())).toBe(2000);
    expect(n(g.unit('energy').capValue()!)).toBe(10000);
    expect(up.isVisible()).toBe(false);
  });
});

describe('psychic powers', () => {
  test('larva rush spawns larvae from velocity', () => {
    const g = fresh();
    g.unit('nexus')._setCount(1);
    g.unit('energy')._setCount(5000);
    g.reify();
    const before = g.unit('larva').count();
    g.upgrade('larvarush').buy(1);
    // 2400 seconds of larva production + 100k flat
    expect(n(g.unit('larva').count().minus(before))).toBe(102400);
  });
  test('swarmwarp skips 15 minutes of production', () => {
    const g = fresh();
    g.unit('nexus')._setCount(1);
    g.unit('energy')._setCount(5000);
    g.unit('drone')._setCount(10);
    g.unit('meat')._setCount(0);
    g.reify();
    g.upgrade('swarmwarp').buy(1);
    expect(n(g.unit('meat').count())).toBe(9000);
  });
});

describe('achievements', () => {
  test('first ripper earns "a good start"', () => {
    const g = fresh();
    const events: string[] = [];
    g.on((e) => e.kind === 'achievement' && events.push(e.achievement.name));
    g.unit('drone').buy(1);
    expect(events).toEqual(['drone1']);
    expect(g.achievementPoints()).toBe(10);
  });
  test('$REQUIRED is filled in', () => {
    const g = fresh();
    expect(g.achievements['drone2'].description(fmt)).toMatch(/^Spawn [\d,.KMB]+ rippers$/);
  });
});

describe('ascension', () => {
  test('costs 5M energy at first', () => {
    expect(n(fresh().ascendCost())).toBe(5e6);
  });
  test('devours the world: mutagen activates, units reset', () => {
    const g = fresh();
    g.unit('premutagen')._setCount(1234);
    g.unit('drone')._setCount(999);
    g.upgrade('hatchery')._setCount(5);
    g.reify();
    expect(g.canAscend()).toBe(false);
    expect(() => g.ascend()).toThrow();
    g.ascend(true);
    expect(n(g.unit('mutagen').count())).toBe(1234);
    expect(n(g.unit('premutagen').count())).toBe(0);
    expect(n(g.unit('ascension').count())).toBe(1);
    expect(n(g.unit('drone').count())).toBe(0);
    expect(n(g.unit('meat').count())).toBe(35);
    expect(n(g.upgrade('hatchery').count())).toBe(0);
    expect(g.achievements['ascension1'].isEarned()).toBe(true);
    expect(n(g.ascendCost())).toBeCloseTo(5.6e6, -3);
  });
});

describe('save state', () => {
  test('a JSON round trip restores the game exactly, including offline time', () => {
    const g = fresh();
    g.unit('drone').buy(3);
    const json = JSON.stringify(g.state);
    const g2 = new Game(BASE_DATA, JSON.parse(json), T0 + 60_000);
    expect(n(g2.unit('drone').count())).toBe(3);
    expect(n(g2.unit('meat').count())).toBe(5 + 180);
  });
});

describe('every unit and upgrade', () => {
  test('builds, and computes stats, costs and visibility without throwing', () => {
    const g = fresh();
    for (const u of g.unitList) {
      u.stats();
      u.count();
      u.eachCost();
      u.isVisible();
      u.velocity();
    }
    for (const up of g.upgradeList) {
      up.totalCost();
      up.isVisible();
      up.maxCostMet();
    }
  });
});

describe('formatting', () => {
  test('numbers', () => {
    expect(fmt(0)).toBe('0');
    expect(fmt(999)).toBe('999');
    expect(fmt(12345)).toBe('12,345');
    expect(fmt(1_234_567)).toBe('1.23M');
    expect(fmt(new Decimal('4.56e15'))).toBe('4.56Qa');
    expect(fmt(new Decimal('1.5e999'))).toBe('1.50e999');
  });
  test('durations', () => {
    expect(fmtDuration(45)).toBe('45s');
    expect(fmtDuration(3725)).toBe('1h 2m');
    expect(fmtDuration(Infinity)).toBe('never');
  });
});
