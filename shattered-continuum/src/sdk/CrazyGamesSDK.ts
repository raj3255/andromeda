export type CrazyGamesEnv = 'crazygames' | 'local' | 'poki' | 'disabled' | 'qa-mock';

interface CrazyGamesAdCallbacks {
  adStarted?: () => void;
  adFinished?: () => void;
  adError?: (error: unknown) => void;
}

interface RawCrazyGamesSDK {
  environment: 'crazygames' | 'local' | 'disabled';
  init: () => Promise<void>;
  game: {
    loadingStart: () => void;
    loadingStop: () => void;
    gameplayStart: () => void;
    gameplayStop: () => void;
    happytime: () => void;
  };
  ad: {
    requestAd: (adType: 'midgame' | 'rewarded', callbacks?: CrazyGamesAdCallbacks) => void;
  };
  data: {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
  };
}

interface RawPokiSDK {
  init: () => Promise<void>;
  gameLoadingFinished: () => void;
  gameplayStart: () => void;
  gameplayStop: () => void;
  commercialBreak: (onStart?: () => void) => Promise<void>;
  rewardedBreak: (onStart?: () => void) => Promise<boolean>;
  happyTime?: (intensity?: number) => void;
}

declare global {
  interface Window {
    CrazyGames?: {
      SDK?: RawCrazyGamesSDK;
    };
    PokiSDK?: RawPokiSDK;
  }
}

export interface QaSnapshot {
  env: CrazyGamesEnv;
  ready: boolean;
  gameplayActive: boolean;
  adInProgress: boolean;
  happytimeCount: number;
  midgameCount: number;
  rewardedCount: number;
}

type PauseListener = (paused: boolean) => void;

class PortalSDKBridge {
  private env: CrazyGamesEnv = 'disabled';
  private ready = false;
  private initPromise: Promise<void> | null = null;
  private loadingStarted = false;
  private loadingStopped = false;
  private loadingStartFlushed = false;
  private loadingStopFlushed = false;

  private wantGameplayActive = false;
  private gameplayActive = false;
  private adInProgress = false;
  private docHidden = typeof document !== 'undefined' ? document.hidden : false;
  private lastExternalPaused = this.docHidden;

  private happytimeCount = 0;
  private midgameCount = 0;
  private rewardedCount = 0;

  private memoryData = new Map<string, string>();
  private pauseListeners = new Set<PauseListener>();
  private visibilityBound = false;

  private getCrazySdk(): RawCrazyGamesSDK | null {
    if (typeof window === 'undefined') return null;
    return window.CrazyGames?.SDK ?? null;
  }

  private getPokiSdk(): RawPokiSDK | null {
    if (typeof window === 'undefined') return null;
    return window.PokiSDK ?? null;
  }

  private bindVisibility(): void {
    if (this.visibilityBound || typeof document === 'undefined') return;
    this.visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      this.docHidden = document.hidden;
      this.notifyExternalPause();
    });
  }

  private notifyExternalPause(): void {
    const next = this.docHidden || this.adInProgress;
    if (next === this.lastExternalPaused) return;
    this.lastExternalPaused = next;
    for (const cb of this.pauseListeners) {
      try {
        cb(next);
      } catch {
        // Isolate subscriber errors
      }
    }
  }

  private flushLifecycle(): void {
    if (this.env === 'poki') {
      const poki = this.getPokiSdk();
      if (poki && this.loadingStopped && !this.loadingStopFlushed) {
        this.loadingStartFlushed = true;
        this.loadingStopFlushed = true;
        try {
          poki.gameLoadingFinished();
        } catch {
          // Ignore Poki host errors
        }
      }
    } else if (this.ready) {
      const raw = this.getCrazySdk();
      if (raw) {
        if (this.loadingStarted && !this.loadingStartFlushed) {
          this.loadingStartFlushed = true;
          try {
            raw.game.loadingStart();
          } catch {
            // Ignore SDK host errors
          }
        }
        if (this.loadingStopped && !this.loadingStopFlushed) {
          if (!this.loadingStartFlushed) {
            this.loadingStartFlushed = true;
            try {
              raw.game.loadingStart();
            } catch {
              // Ignore SDK host errors
            }
          }
          this.loadingStopFlushed = true;
          try {
            raw.game.loadingStop();
          } catch {
            // Ignore SDK host errors
          }
        }
      }
    }

    if (this.wantGameplayActive && !this.adInProgress && !this.gameplayActive) {
      this.emitGameplayStart();
    }
  }

  private emitGameplayStart(): void {
    if (this.gameplayActive) return;
    this.gameplayActive = true;
    if (this.env === 'poki') {
      try {
        this.getPokiSdk()?.gameplayStart();
      } catch {
        // Ignore Poki host errors
      }
      return;
    }
    if (this.ready) {
      try {
        this.getCrazySdk()?.game.gameplayStart();
      } catch {
        // Ignore SDK host errors
      }
    }
  }

  private emitGameplayStop(): void {
    if (!this.gameplayActive) return;
    this.gameplayActive = false;
    if (this.env === 'poki') {
      try {
        this.getPokiSdk()?.gameplayStop();
      } catch {
        // Ignore Poki host errors
      }
      return;
    }
    if (this.ready) {
      try {
        this.getCrazySdk()?.game.gameplayStop();
      } catch {
        // Ignore SDK host errors
      }
    }
  }

  public async init(allowQaMock = false): Promise<void> {
    this.bindVisibility();
    if (this.initPromise) {
      await this.initPromise;
      if (allowQaMock && !this.ready) {
        this.env = 'qa-mock';
      }
      return;
    }

    this.initPromise = (async () => {
      const poki = this.getPokiSdk();
      if (poki) {
        try {
          await poki.init();
          this.env = 'poki';
          this.ready = true;
        } catch {
          // Poki requires gameLoadingFinished even when ad blockers block ads
          this.env = allowQaMock ? 'qa-mock' : 'poki';
          this.ready = !allowQaMock;
        }
        this.flushLifecycle();
        return;
      }

      const raw = this.getCrazySdk();
      if (!raw) {
        this.env = allowQaMock ? 'qa-mock' : 'disabled';
        this.ready = false;
        this.flushLifecycle();
        return;
      }

      try {
        await raw.init();
        const detected = raw.environment;
        this.ready = detected === 'crazygames' || detected === 'local';
        if (this.ready) {
          this.env = detected;
        } else {
          this.env = allowQaMock ? 'qa-mock' : 'disabled';
        }
      } catch {
        this.ready = false;
        this.env = allowQaMock ? 'qa-mock' : 'disabled';
      }
      this.flushLifecycle();
    })();

    await this.initPromise;
  }

  public markLoadingStart(): void {
    if (this.loadingStarted) return;
    this.loadingStarted = true;
    if (this.env !== 'poki' && this.ready && !this.loadingStartFlushed) {
      this.loadingStartFlushed = true;
      try {
        this.getCrazySdk()?.game.loadingStart();
      } catch {
        // Ignore SDK host errors
      }
    }
  }

  public markLoadingStop(): void {
    if (this.loadingStopped) return;
    this.loadingStopped = true;
    if ((this.ready || this.env === 'poki') && !this.loadingStopFlushed) {
      this.flushLifecycle();
    }
  }

  public gameplayStart(): void {
    this.wantGameplayActive = true;
    if (this.adInProgress) return;
    this.emitGameplayStart();
  }

  public gameplayStop(): void {
    this.wantGameplayActive = false;
    this.emitGameplayStop();
  }

  public happytime(): void {
    this.happytimeCount++;
    if (this.env === 'poki') {
      try {
        this.getPokiSdk()?.happyTime?.(0.75);
      } catch {
        // Ignore Poki host errors
      }
      return;
    }
    if (!this.ready) return;
    try {
      this.getCrazySdk()?.game.happytime();
    } catch {
      // Ignore SDK host errors
    }
  }

  public onExternalPauseChange(listener: PauseListener): () => void {
    this.pauseListeners.add(listener);
    return () => {
      this.pauseListeners.delete(listener);
    };
  }

  public requestMidgameAd(onComplete: () => void): void {
    if (this.adInProgress) return;
    this.gameplayStop();
    this.adInProgress = true;
    this.notifyExternalPause();

    let settled = false;
    let safetyTimer = 0;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (safetyTimer) window.clearTimeout(safetyTimer);
      this.midgameCount++;
      this.adInProgress = false;
      this.notifyExternalPause();
      onComplete();
    };

    if (this.env === 'poki') {
      const poki = this.getPokiSdk();
      if (poki && this.ready) {
        safetyTimer = window.setTimeout(finish, 6000);
        try {
          void poki.commercialBreak(() => this.notifyExternalPause()).then(finish, finish);
        } catch {
          finish();
        }
      } else {
        finish();
      }
      return;
    }

    if (this.ready) {
      safetyTimer = window.setTimeout(finish, 6000);
      try {
        this.getCrazySdk()?.ad.requestAd('midgame', {
          adStarted: () => {
            this.notifyExternalPause();
          },
          adFinished: finish,
          adError: finish
        });
      } catch {
        finish();
      }
      return;
    }

    if (this.env === 'qa-mock') {
      window.setTimeout(finish, 120);
      return;
    }

    finish();
  }

  public requestRewardedAd(opts: { onReward: () => void; onError?: () => void }): void {
    if (this.adInProgress) return;
    this.gameplayStop();
    this.adInProgress = true;
    this.notifyExternalPause();

    let settled = false;
    let safetyTimer = 0;
    const finish = (rewarded: boolean) => {
      if (settled) return;
      settled = true;
      if (safetyTimer) window.clearTimeout(safetyTimer);
      this.adInProgress = false;
      this.notifyExternalPause();
      if (rewarded) {
        this.rewardedCount++;
        opts.onReward();
      } else {
        opts.onError?.();
      }
    };

    if (this.env === 'poki') {
      const poki = this.getPokiSdk();
      if (poki && this.ready) {
        safetyTimer = window.setTimeout(() => finish(false), 6000);
        try {
          void poki
            .rewardedBreak(() => this.notifyExternalPause())
            .then(
              (ok) => finish(Boolean(ok)),
              () => finish(false)
            );
        } catch {
          finish(false);
        }
      } else {
        finish(false);
      }
      return;
    }

    if (this.ready) {
      safetyTimer = window.setTimeout(() => finish(false), 6000);
      try {
        this.getCrazySdk()?.ad.requestAd('rewarded', {
          adStarted: () => {
            this.notifyExternalPause();
          },
          adFinished: () => finish(true),
          adError: () => finish(false)
        });
      } catch {
        finish(false);
      }
      return;
    }

    if (this.env === 'qa-mock') {
      window.setTimeout(() => finish(true), 120);
      return;
    }

    finish(false);
  }

  public getDataItem(key: string): string | null {
    if (this.memoryData.has(key)) {
      return this.memoryData.get(key) ?? null;
    }
    if (this.ready && (this.env === 'crazygames' || this.env === 'local')) {
      try {
        const v = this.getCrazySdk()?.data.getItem(key);
        if (typeof v === 'string') {
          this.memoryData.set(key, v);
          return v;
        }
      } catch {
        // Fallback to localStorage below
      }
    }
    try {
      const local = window.localStorage.getItem(key);
      if (typeof local === 'string') {
        this.memoryData.set(key, local);
        return local;
      }
    } catch {
      // Ignore blocked third-party storage SecurityError
    }
    return null;
  }

  public setDataItem(key: string, value: string): void {
    this.memoryData.set(key, value);
    if (this.ready && (this.env === 'crazygames' || this.env === 'local')) {
      try {
        this.getCrazySdk()?.data.setItem(key, value);
      } catch {
        // Ignore SDK data sync failures
      }
    }
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore blocked third-party storage SecurityError
    }
  }

  public getQaSnapshot(): QaSnapshot {
    return {
      env: this.env,
      ready: this.ready,
      gameplayActive: this.gameplayActive,
      adInProgress: this.adInProgress,
      happytimeCount: this.happytimeCount,
      midgameCount: this.midgameCount,
      rewardedCount: this.rewardedCount
    };
  }
}

export const CrazyGamesSDK = new PortalSDKBridge();
