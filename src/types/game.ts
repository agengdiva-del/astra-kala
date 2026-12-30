export type GamePhase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

export type TransformationId = 'human' | 'garuda' | 'kurma' | 'naga';

export type WeatherMode = 'mist' | 'clear' | 'storm';
export type TimeOfDay = 'dawn' | 'dusk' | 'night';

export type SkillBranch = 'staff' | 'shadow' | 'spirit' | 'magic';

export interface SkillNode {
  id: string;
  name: string;
  branch: SkillBranch;
  tier: 1 | 2 | 3 | 4;
  cost: number;
  description: string;
  effectLabel: string;
  requires?: string;
}

export interface EquipmentRecipe {
  id: string;
  name: string;
  slot: 'weapon' | 'armor' | 'relic';
  tier: number;
  essenceCost: number;
  relicCost: number;
  attackBonus: number;
  defenseBonus: number;
  staminaBonus: number;
  description: string;
}

export interface NpcQuestState {
  talkedToHermit: boolean;
  spiritsDefeated: number;
  spiritsRequired: number;
  relicsFound: number;
  relicsTotal: number;
  bossDefeated: boolean;
  questClaimed: boolean;
}

export interface BossHudInfo {
  active: boolean;
  level: 1 | 2;
  name: string;
  title: string;
  portrait: string;
  hp: number;
  maxHp: number;
  posture: number;
  maxPosture: number;
  phase: 1 | 2;
  staggered: boolean;
  telegraphText: string;
}

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  energy: number;
  maxEnergy: number;
  focus: number;
  maxFocus: number;
  score: number;
  highScore: number;
  comboCount: number;
  scoreMultiplier: number;
  healsLeft: number;
  maxHeals: number;
  essence: number;
  relicShards: number;
  activeForm: TransformationId;
  formTimer: number;
  formCooldowns: Record<'garuda' | 'kurma' | 'naga', number>;
  skillCooldowns: { spin: number; dash: number; shield: number };
  shieldActive: boolean;
  shieldTimer: number;
  parryReadyWindow: boolean;
  counterReadyWindow: boolean;
  slowMoActive: boolean;
  lockOnActive: boolean;
  comboStep: number;
  boss: BossHudInfo;
  interactPrompt: string | null;
  combatBanner: string | null;
  quest: NpcQuestState;
  weather: WeatherMode;
  timeOfDay: TimeOfDay;
  ngPlusLevel: number;
  endingUnlocked: string | null;
}

export interface PlayerProgression {
  unlockedSkills: string[];
  equippedWeaponId: string;
  equippedArmorId: string;
  equippedRelicId: string;
  ownedEquipmentIds: string[];
  essence: number;
  relicShards: number;
  ngPlusLevel: number;
  highScore: number;
  level2Unlocked?: boolean;
}
