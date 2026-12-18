// App state: owns the Game, runs the clock, saves to localStorage, and turns
// game events into log lines and toasts for the UI.

import { BASE_DATA } from './data';
import { Decimal, Game, type GameEvent, type SaveState, type Unit, type Upgrade } from './engine/game';
import { fmt, fmtDuration, fmtInt } from './engine/format';
import { claimEvent, installMechanics, tickEvents } from './mechanics';
import { HIDDEN, TAB_BLURBS, TAB_NAMES, title } from './view';

const SAVE_KEY = 'tyraswarm-save-v1';
const UI_HZ = 10;
const AUTOSAVE_MS = 10_000;

export interface LogLine {
  id: number;
  text: string;
  tone: 'good' | 'bad' | 'info' | 'achievement';
  at: number;
}
export interface Toast {
  id: number;
  /** what kind of moment: 'Achievement', 'New organism', 'New brood' */
  kind: string;
  title: string;
  body: string;
  points?: number;
}

export const ui = $state({
  /** bumps 10x/second; read it in a $derived to re-render with the clock */
  t: 0,
  /** bumps whenever the Game object is replaced (import, reset) */
  gen: 0,
  tab: 'meat',
  selected: 'drone' as string | null,
  modal: null as null | 'achievements' | 'options' | 'welcome',
  log: [] as LogLine[],
  toasts: [] as Toast[],
  /** organisms unlocked for the first time ever and not looked at yet */
  fresh: {} as Record<string, true>,
  /** units/upgrades that just changed, for the purchase throb */
  pulse: {} as Record<string, number>,
  welcome: null as null | { secs: number; gains: { label: string; amount: string }[] },
  reducedMotion: false,
  /** how the world is shown: a flat map (default, cheap) or the rotating 3D globe */
  worldView: (typeof localStorage !== 'undefined' && localStorage.getItem('tyraswarm-world-view') === 'globe' ? 'globe' : 'map') as 'map' | 'globe',
});

let game: Game = load();
let unsubscribe = attach(game);
let nextId = 1;

export function getGame(): Game {
  return game;
}
// poke at the game from the browser console while developing: __tyra.game().unit('meat')._setCount(1e12)
if (import.meta.env.DEV) (globalThis as any).__tyra = { game: getGame, ui, reset: () => resetGame() };

function load(): Game {
  const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(SAVE_KEY) : null;
  if (raw) {
    try {
      const state = JSON.parse(raw) as SaveState;
      const g = new Game(BASE_DATA, state);
      installMechanics(g);
      queueMicrotask(() => welcomeBack(g));
      return g;
    } catch (e) {
      console.error('could not load save, starting fresh', e);
      localStorage.setItem(SAVE_KEY + '-corrupt-' + Date.now(), raw);
    }
  }
  const g = Game.create(BASE_DATA);
  installMechanics(g);
  queueMicrotask(() =>
    log('A splinter fleet has made planetfall. The Hive Mind turns its attention to this world.', 'info'),
  );
  return g;
}

function welcomeBack(g: Game) {
  const away = (g.now - (g.state.date.closed ?? g.state.date.reified)) / 1000;
  if (away < 60) return;
  const gains = ['meat', 'larva', 'territory', 'energy']
    .map((name) => g.unit(name))
    .filter((u) => u.isVisible())
    .map((u) => ({ unit: u, gain: u.count().minus(u.rawCount()) }))
    .filter(({ gain }) => gain.greaterThan(0))
    .map(({ unit, gain }) => ({ label: unit.plural, amount: fmtInt(gain.floor()) }));
  if (gains.length === 0) return;
  ui.welcome = { secs: away, gains };
  ui.modal = 'welcome';
  log(`The swarm fed while you slept: ${fmtDuration(away)} of growth.`, 'info');
}

function attach(g: Game) {
  return g.on((e: GameEvent) => {
    switch (e.kind) {
      case 'achievement':
        toast('Achievement', e.achievement.label, e.achievement.description(fmt), e.achievement.points);
        log(`Achievement: ${e.achievement.label}`, 'achievement');
        break;
      case 'firstSpawn':
        log(firstSpawnLine(e.unit), 'good');
        break;
      case 'ascend':
        log(`This world is a husk. The hive fleet moves on. Worlds devoured: ${fmt(e.ascensions)}.`, 'good');
        break;
      case 'mechanic':
        log(e.text, e.tone === 'bad' ? 'bad' : e.tone === 'good' ? 'good' : 'info');
        if (e.toast && e.title) toast(e.toast, e.title, e.text.slice(e.title.length + 2));
        break;
    }
  });
}

// --- discovery: the first time ever an organism or a brood appears, make it a moment

let discoverSilently = true; // the first pass after loading only records what's already there

function discover() {
  if (ui.selected && ui.fresh[ui.selected]) markSeen(ui.selected);
  const ext = game.state.ext as { seen?: string[] };
  const seen = new Set(ext.seen ?? []);
  const seenTabs = new Set([...seen].map((n) => game.unit(n)?.type.tab));
  const found: Unit[] = [];
  for (const u of game.unitList) {
    if (seen.has(u.name) || u.type.disabled || HIDDEN.has(u.name) || !u.isVisible()) continue;
    seen.add(u.name);
    found.push(u);
  }
  if (!found.length) {
    discoverSilently = false;
    return;
  }
  ext.seen = [...seen];
  if (discoverSilently) {
    discoverSilently = false;
    return;
  }
  const broods: string[] = [];
  const organisms: Unit[] = [];
  for (const u of found) {
    ui.fresh[u.name] = true;
    const tab = u.type.tab;
    if (tab && !seenTabs.has(tab)) {
      seenTabs.add(tab);
      broods.push(tab);
    } else organisms.push(u);
  }
  for (const tab of broods) toast('New brood', TAB_NAMES[tab] ?? tab, TAB_BLURBS[tab] ?? '');
  // a burst (coming back from a long absence) is one moment, not a wall of toasts
  if (organisms.length > 2) {
    const names = organisms.map(title);
    toast(`${organisms.length} new organisms`, names.slice(0, 3).join(', ') + (names.length > 3 ? ' and more' : ''), 'They are marked new in the brood.');
  } else for (const u of organisms) toast('New organism', title(u), flavour(u));
}

function flavour(u: Unit): string {
  const { lol, description } = u.type.l;
  if (lol) return lol;
  if (description && description !== '-') return description.split('. ')[0] + '.';
  return '';
}

export function markSeen(name: string) {
  if (ui.fresh[name]) delete ui.fresh[name];
}

function firstSpawnLine(u: Unit): string {
  const tab = u.type.tab;
  if (tab === 'territory') return `The first ${u.plural} take the field.`;
  if (tab === 'energy') return `The first ${u.plural} answer the synaptic call.`;
  if (tab === 'mutagen') return `A new strain takes hold: ${u.label}.`;
  return `A new organism stirs within the brood: ${u.plural}.`;
}

export function log(text: string, tone: LogLine['tone'] = 'info') {
  ui.log = [{ id: nextId++, text, tone, at: Date.now() }, ...ui.log].slice(0, 60);
}

const MAX_TOASTS = 3;
const isMinor = (kind: string) => kind === 'New brood' || /new organisms?$/i.test(kind);

function toast(kind: string, title: string, body: string, points?: number) {
  const t = { id: nextId++, kind, title, body, points };
  const list = [...ui.toasts, t];
  // over the cap, unlock notices give way first: they're also marked "new" in the brood
  while (list.length > MAX_TOASTS) {
    const minor = list.findIndex((x) => isMinor(x.kind));
    list.splice(Math.max(minor, 0), 1);
  }
  ui.toasts = list;
  setTimeout(() => (ui.toasts = ui.toasts.filter((x) => x.id !== t.id)), 5000);
}

export function save() {
  game.state.date.closed = Date.now();
  localStorage.setItem(SAVE_KEY, JSON.stringify(game.state));
}

function pulse(name: string) {
  ui.pulse = { ...ui.pulse, [name]: Date.now() };
}

function act<T>(name: string, fn: () => T): T | undefined {
  try {
    const ret = fn();
    pulse(name);
    ui.t++;
    save();
    return ret;
  } catch (e) {
    log((e as Error).message, 'bad');
  }
}

export function buyUnit(u: Unit, num: Decimal | number) {
  return act(u.name, () => u.buy(num));
}
export function buyUnitMax(u: Unit, percent = 1) {
  return act(u.name, () => u.buyMax(percent));
}
export function buyUpgrade(up: Upgrade, num: Decimal | number = 1) {
  return act(up.name, () => up.buy(num));
}
export function buyUpgradeMax(up: Upgrade) {
  return act(up.name, () => up.buyMax());
}
export function buyAllUpgrades() {
  // adaptations share resources, so an earlier purchase can leave a later one unaffordable
  let bought = 0;
  for (const up of game.availableAutobuyUpgrades()) {
    if (act(up.name, () => up.buyMax())?.greaterThan(0)) bought++;
  }
  if (bought) log(`Evolved ${bought} adaptation${bought === 1 ? '' : 's'}.`, 'good');
}
export function claim() {
  const r = act('event', () => claimEvent(game));
  if (r) log(`${r.kind.name}: claimed ${fmt(r.reward)} ${game.unit(r.kind.unit).plural}.`, 'good');
}
export function ascend() {
  act('ascension', () => game.ascend());
  ui.tab = 'meat';
  ui.selected = 'drone';
}
export function respec(free: boolean) {
  act('mutagen', () => (free ? game.respecFree() : game.respec()));
  log('Your mutations dissolve back into raw genetic code.', 'info');
}

/** Exported saves are base64 JSON, so they paste cleanly. */
export function exportSave(): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(game.state))));
}
export function importSave(encoded: string) {
  const state = JSON.parse(decodeURIComponent(escape(atob(encoded.trim())))) as SaveState;
  replace(new Game(BASE_DATA, state));
  log('Genetic memory restored from an imported save.', 'good');
  game.event('import', { success: true });
}
export function resetGame() {
  replace(Game.create(BASE_DATA));
  ui.log = [];
  log('A new splinter fleet makes planetfall. The Hive Mind begins again.', 'info');
}
function replace(g: Game) {
  installMechanics(g);
  discoverSilently = true;
  ui.fresh = {};
  unsubscribe();
  game = g;
  unsubscribe = attach(g);
  ui.gen++;
  ui.tab = 'meat';
  ui.selected = 'drone';
  save();
}

export function setWorldView(view: 'map' | 'globe') {
  ui.worldView = view;
  localStorage.setItem('tyraswarm-world-view', view);
}

// --- clock

let started = false;
export function start() {
  if (started) return;
  started = true;
  ui.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastUi = 0;
  let lastSave = Date.now();
  const frame = () => {
    const now = Date.now();
    game.tick(now);
    tickEvents(game);
    if (now - lastUi >= 1000 / UI_HZ) {
      lastUi = now;
      discover();
      ui.t++;
    }
    if (now - lastSave >= AUTOSAVE_MS) {
      lastSave = now;
      save();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  // background tabs throttle rAF; keep counts honest anyway
  setInterval(() => game.tick(Date.now()), 1000);
  addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && save());
  addEventListener('pagehide', save);
}
