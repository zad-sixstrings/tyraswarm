import type { GameData } from '../engine/game';
import type { AchievementSpec, UnitSpec, UpgradeSpec } from '../engine/types';
import units from './units.json';
import upgrades from './upgrades.json';
import achievements from './achievements.json';

export const BASE_DATA: GameData = {
  units: units as unknown as UnitSpec[],
  upgrades: upgrades as unknown as UpgradeSpec[],
  achievements: achievements as unknown as AchievementSpec[],
};
