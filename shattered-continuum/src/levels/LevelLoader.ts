import { EnemyArchetype } from '../game2d/Entities2D';
import rawLevel from './astraea9.ldtk.json';

export type PlatformKind2D = 'dorm' | 'cliff' | 'ledge' | 'spire';

export interface PlatformDef2D {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: PlatformKind2D;
  jaggedProfile: [number, number][];
}

export interface MovingPlatformDef2D {
  id: string;
  baseX: number;
  baseY: number;
  w: number;
  h: number;
  ampX: number;
  ampY: number;
  speed: number;
  phase: number;
}

export interface VoidGeyserDef2D {
  id: string;
  x: number;
  y: number;
  boostVy: number;
}

export interface CheckpointDef2D {
  id: string;
  x: number;
  y: number;
  label: string;
}

export interface DestructibleCrystalDef2D {
  id: string;
  x: number;
  y: number;
  scale: number;
  hp: number;
  shards: number;
}

export interface RuinPillarDef2D {
  x: number;
  y: number;
  h: number;
  tilt: number;
}

export interface EnemySpawnDef2D {
  x: number;
  y: number;
  elite: boolean;
  archetype: EnemyArchetype;
}

export interface DiegeticRiftDef2D {
  id: 'dorm' | 'climax';
  videoSrc: string;
  x: number;
  y: number;
  w: number;
  h: number;
  portalTriggerX: number;
}

export interface ZoneDef2D {
  id: string;
  minX: number;
  maxX: number;
  name: string;
}

export interface LoadedAstraeaLevel {
  identifier: string;
  worldWidth: number;
  logicalWidth: number;
  logicalHeight: number;
  groundY: number;
  bossTriggerX: number;
  bossSpawnX: number;
  stellarCoreX: number;
  zones: ZoneDef2D[];
  platforms: PlatformDef2D[];
  movingPlatforms: MovingPlatformDef2D[];
  voidGeysers: VoidGeyserDef2D[];
  checkpoints: CheckpointDef2D[];
  destructibleCrystals: DestructibleCrystalDef2D[];
  ruinPillars: RuinPillarDef2D[];
  enemySpawns: EnemySpawnDef2D[];
  diegeticRifts: {
    dorm: DiegeticRiftDef2D;
    climax: DiegeticRiftDef2D;
  };
}

function buildCraggyProfile(
  w: number,
  h: number,
  kind: PlatformKind2D,
  seed: number
): [number, number][] {
  const pts: [number, number][] = [
    [0, 0],
    [w, 0]
  ];
  if (kind === 'ledge') {
    const steps = 7;
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      const x = t * w;
      const depth =
        i === 0 || i === steps
          ? h * 0.36
          : h * (0.76 + Math.sin(i * 2.1 + seed) * 0.44);
      pts.push([x, depth]);
    }
  } else {
    pts.push([w, h], [0, h]);
  }
  return pts;
}

/**
 * Loads and validates the LDtk-compatible Astraea-9 JSON level definition,
 * pre-computing deterministic rock silhouettes so 60 FPS rendering allocates zero arrays.
 */
export function loadAstraeaLevel(): LoadedAstraeaLevel {
  const platforms: PlatformDef2D[] = rawLevel.platforms.map((p, idx) => {
    const kind = p.kind as PlatformKind2D;
    return {
      id: p.id,
      x: p.x,
      y: p.y,
      w: p.w,
      h: p.h,
      kind,
      jaggedProfile: buildCraggyProfile(p.w, p.h, kind, idx)
    };
  });

  return {
    identifier: rawLevel.identifier,
    worldWidth: rawLevel.worldWidth,
    logicalWidth: rawLevel.logicalWidth,
    logicalHeight: rawLevel.logicalHeight,
    groundY: rawLevel.groundY,
    bossTriggerX: rawLevel.bossTriggerX,
    bossSpawnX: rawLevel.bossSpawnX,
    stellarCoreX: rawLevel.stellarCoreX,
    zones: rawLevel.zones,
    platforms,
    movingPlatforms: rawLevel.movingPlatforms,
    voidGeysers: rawLevel.voidGeysers,
    checkpoints: rawLevel.checkpoints,
    destructibleCrystals: rawLevel.destructibleCrystals,
    ruinPillars: rawLevel.ruinPillars,
    enemySpawns: rawLevel.enemySpawns.map((s) => ({
      ...s,
      archetype: (s.archetype ?? 'stalker') as EnemyArchetype
    })),
    diegeticRifts: {
      dorm: { ...rawLevel.diegeticRifts.dorm, id: 'dorm' },
      climax: { ...rawLevel.diegeticRifts.climax, id: 'climax' }
    }
  };
}
