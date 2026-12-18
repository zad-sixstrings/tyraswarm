// Shapes of the game data in src/lib/data/*.json (ported from the original Swarm Simulator tables).

export interface Text {
  label: string;
  plural?: string;
  description: string;
  lol?: string;
  verb?: string;
  verbing?: string;
  verbone?: string;
  longdesc?: string;
}

export interface CostSpec {
  unittype: string;
  val: number;
  factor?: number;
}

export interface ProdSpec {
  unittype: string;
  val: number;
}

export interface RequireSpec {
  unittype?: string;
  upgrade?: string;
  upgradetype?: string;
  val: number;
  op?: string;
}

export interface EffectSpec {
  type: string;
  unittype?: string;
  unittype2?: string;
  upgradetype?: string;
  stat?: string;
  val: number;
  val2?: number | string;
  val3?: number;
}

export interface UnitSpec {
  name: string;
  tab: string;
  l: Text;
  column?: number;
  init?: number;
  tier?: number;
  ascendPreserve?: boolean;
  disabled?: boolean;
  unbuyable?: boolean;
  isBuyHidden?: boolean;
  showparent?: string;
  warnfirst?: { unittype: string; val: number; text: string }[];
  cost?: CostSpec[];
  prod?: ProdSpec[];
  requires?: RequireSpec[];
  effect?: EffectSpec[];
}

export interface UpgradeSpec {
  name: string;
  l: Text;
  class: string;
  unittype: string;
  maxlevel?: number;
  cost?: CostSpec[];
  requires?: RequireSpec[];
  effect?: EffectSpec[];
}

export interface AchievementSpec {
  name: string;
  l: Text;
  points: number;
  requires?: { unittype?: string; upgradetype?: string; event?: string; val: number | string }[];
  visible?: { unittype?: string; upgradetype?: string; val: number }[];
}
