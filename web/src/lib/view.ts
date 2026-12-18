import type { Game, Tab, Unit } from './engine/game';

/** Bookkeeping units the player never sees. */
export const HIDDEN = new Set(['crystal', 'mtxEnergy', 'respecEnergy', 'ascension', 'freeRespec', 'invisiblehatchery']);

export const TAB_NAMES: Record<string, string> = {
  meat: 'Biomass',
  larva: 'Larvae',
  territory: 'Territory',
  energy: 'Synapse',
  mutagen: 'Mutagen',
};

/** One line on what each tab is for, shown under the tab's heading. */
export const TAB_BLURBS: Record<string, string> = {
  meat: 'The feeding chain. Every tier spawns the one below it, and rippers at the bottom harvest biomass.',
  larva: 'Larvae are the raw clay of the swarm. Grow hatcheries and expansions to spawn more of them.',
  territory: 'Warrior organisms infest territory. Territory pays for expansions.',
  energy: 'Synapse creatures channel psychic energy from the warp, spent on psychic powers.',
  mutagen: 'Stolen genetic code. Devour this world to activate it, then mutate the next swarm.',
};

export function visibleUnits(tab: Tab): Unit[] {
  return tab.sortedUnits().filter((u) => !HIDDEN.has(u.name) && u.isVisible());
}

export function visibleTabs(game: Game): Tab[] {
  return game.tabs.filter((t) => t.isVisible());
}

/** The unit to open when you switch to a tab. */
export function defaultSelection(tab: Tab): Unit | undefined {
  const units = visibleUnits(tab);
  const buyable = units.filter((u) => u.isBuyButtonVisible());
  if (tab.name === 'meat' || tab.name === 'territory') return buyable[buyable.length - 1] ?? units[0];
  return tab.leadunit;
}

export function title(u: Unit): string {
  const s = u.label.charAt(0).toUpperCase() + u.label.slice(1);
  return u.suffix ? `${s} ${u.suffix}` : s;
}

export function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
