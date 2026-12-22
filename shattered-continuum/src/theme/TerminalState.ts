import { UpgradeState } from '../game2d/Entities2D';
import { CrazyGamesSDK } from '../sdk/CrazyGamesSDK';

export type ThemeId = 'dorm' | 'anchor' | 'astraea' | 'vespera';
export type PageId = 'hub' | 'omen' | 'anchor' | 'play' | 'vespera' | 'dossiers';

export interface PersistedState {
  crtEnabled: boolean;
  sfxEnabled: boolean;
  themeOverride: ThemeId | null;
  shards: number;
  upgrades: UpgradeState;
  anchorLocked: boolean;
  bossDefeated: boolean;
}

const STORAGE_KEY = 'shattered_continuum_state_v1';

const DEFAULT_STATE: PersistedState = {
  crtEnabled: true,
  sfxEnabled: true,
  themeOverride: null,
  shards: 10,
  upgrades: {
    cosmicHeartLevel: 0,
    continuumBondLevel: 0,
    gravityBootsLevel: 0
  },
  anchorLocked: false,
  bossDefeated: false
};

let inMemoryState: PersistedState | null = null;

export function loadState(): PersistedState {
  try {
    const raw = CrazyGamesSDK.getDataItem(STORAGE_KEY);
    if (!raw) {
      return inMemoryState ? structuredClone(inMemoryState) : structuredClone(DEFAULT_STATE);
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const hydrated: PersistedState = {
      crtEnabled: parsed.crtEnabled ?? DEFAULT_STATE.crtEnabled,
      sfxEnabled: parsed.sfxEnabled ?? DEFAULT_STATE.sfxEnabled,
      themeOverride: parsed.themeOverride ?? null,
      shards: typeof parsed.shards === 'number' ? parsed.shards : DEFAULT_STATE.shards,
      upgrades: {
        cosmicHeartLevel: parsed.upgrades?.cosmicHeartLevel ?? 0,
        continuumBondLevel: parsed.upgrades?.continuumBondLevel ?? 0,
        gravityBootsLevel: parsed.upgrades?.gravityBootsLevel ?? 0
      },
      anchorLocked: parsed.anchorLocked ?? false,
      bossDefeated: parsed.bossDefeated ?? false
    };
    inMemoryState = hydrated;
    return structuredClone(hydrated);
  } catch {
    return inMemoryState ? structuredClone(inMemoryState) : structuredClone(DEFAULT_STATE);
  }
}

export function saveState(next: PersistedState): void {
  inMemoryState = structuredClone(next);
  try {
    CrazyGamesSDK.setDataItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Keep in-memory state if serialization fails
  }
}

export function updateState(mutator: (s: PersistedState) => void): PersistedState {
  const s = loadState();
  mutator(s);
  saveState(s);
  return s;
}
