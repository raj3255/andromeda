export type HeroId = 'kael' | 'vex';

export type EnemyArchetype = 'stalker' | 'wraith' | 'weaver';

export type MimicState2D = 'STALK' | 'FRACTURE' | 'LUNGE' | 'STUNNED';

export interface UpgradeState {
  cosmicHeartLevel: number;
  continuumBondLevel: number;
  gravityBootsLevel: number;
}

export interface Afterimage2D {
  x: number;
  y: number;
  facing: 1 | -1;
  alpha: number;
  hero: HeroId;
}

export interface CoatNode2D {
  x: number;
  y: number;
}

export interface PlayerState2D {
  hero: HeroId;
  x: number;
  y: number; // Feet position
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  aimAngle: number;
  hp: number;
  maxHp: number;
  shieldActive: boolean;
  shieldEnergy: number;
  maxShieldEnergy: number;
  shieldParryTimer: number;
  shieldRegenDelay: number;
  shieldBrokenTimer: number;
  shieldTimer: number;
  shieldCooldown: number;
  shieldReflectFlash: number;
  grounded: boolean;
  jumpHeld: boolean;
  jumpsLeft: number;
  maxJumps: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  plungeActive: boolean;
  phantomEdgeTimer: number;
  dashTimer: number;
  dashCooldown: number;
  tagCooldown: number;
  invulnTimer: number;
  fireCooldown: number;
  shotCount: number;
  meleeComboStep: 0 | 1 | 2;
  meleeComboTimer: number;
  slashArcTimer: number;
  slashArcAngle: number;
  walkPhase: number;
  afterimages: Afterimage2D[];
  coatPoints: CoatNode2D[];
  karyX: number;
  karyY: number;
  karyTrail: CoatNode2D[];
  karySwoopTimer: number;
}

export interface MovingPlatformState2D {
  id: string;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  w: number;
  h: number;
  baseX: number;
  baseY: number;
  ampX: number;
  ampY: number;
  speed: number;
  phase: number;
}

export interface CheckpointState2D {
  id: string;
  x: number;
  y: number;
  label: string;
  activated: boolean;
}

export interface CrystalState2D {
  id: string;
  x: number;
  y: number;
  scale: number;
  hp: number;
  maxHp: number;
  shards: number;
  hitFlash: number;
}

export interface SlashFX2D {
  x: number;
  y: number;
  angle: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface FloorEruption2D {
  x: number;
  y: number;
  timer: number;      // Countdown telegraph before eruption
  activeTimer: number;// Active pillar duration
  width: number;
  damage: number;
  hitPlayer: boolean;
}

export interface Mimic2D {
  id: number;
  archetype: EnemyArchetype;
  x: number;
  y: number;
  vx: number;
  facing: 1 | -1;
  state: MimicState2D;
  hp: number;
  maxHp: number;
  stateTimer: number;
  attackCooldown: number;
  guardTimer: number;     // Wraith defensive blade stance blocking frontal bolts
  aegisHp: number;        // Weaver orbital barrier HP
  maxAegisHp: number;
  dashSlashTimer: number; // Wraith Iaido telegraph/lunge
  lungeTelegraph: number;
  lungeStrike: number;
  neckExtension: number;
  swayPhase: number;
  hitFlash: number;
  frozen: boolean;
  stasisDamage: number;
  spearAngles: number[];
  isElite: boolean;
  crackPopTimer: number;
}

export type BossPattern2D = 'idle' | 'slam' | 'scythe' | 'spiral' | 'eruption' | 'laser' | 'clash';

export interface Boss2D {
  active: boolean;
  defeated: boolean;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  phase: 1 | 2 | 3;
  poise: number;
  maxPoise: number;
  voidArmor: boolean;
  staggerTimer: number;
  supernovaReady: boolean;
  attackTimer: number;
  boulderTimer: number;
  hitFlash: number;
  frozen: boolean;
  stasisDamage: number;
  spearAngles: number[];
  pattern: BossPattern2D;
  patternTimer: number;
  clashWindowTimer: number;
  laserSweepAngle: number;
  maskOffsetX: number;
  maskOffsetY: number;
  swayPhase: number;
}

export interface Meteor2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  frozen: boolean;
  isBossBoulder: boolean;
  rot: number;
}

export interface Projectile2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fromPlayer: boolean;
  isPiercing?: boolean;
  parried?: boolean;
  damage: number;
  radius: number;
  life: number;
}

export interface GroundShockwave2D {
  x: number;
  y: number;
  vx: number;
  width: number;
  height: number;
  life: number;
  reflected?: boolean;
}

export interface Shard2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
}

export interface Particle2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  gravity?: number;
}

export interface FloatingText2D {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}
