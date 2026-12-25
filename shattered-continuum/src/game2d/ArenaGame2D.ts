import { SoundFX } from '../audio/SoundFX';
import { RenderCache2D } from '../engine/RenderCache2D';
import {
  drawCosmicBubbleShield2D,
  drawHollowStalkerBoss2D,
  drawKael2D,
  drawKary2D,
  drawVex2D,
  drawVoidMimic2D
} from './AnimeSprites2D';
import { DiegeticRift2D, RiftKind } from './DiegeticRift2D';
import {
  Boss2D,
  CheckpointState2D,
  CrystalState2D,
  EnemyArchetype,
  FloatingText2D,
  FloorEruption2D,
  GroundShockwave2D,
  HeroId,
  Meteor2D,
  Mimic2D,
  MovingPlatformState2D,
  Particle2D,
  PlayerState2D,
  Projectile2D,
  Shard2D,
  SlashFX2D,
  UpgradeState
} from './Entities2D';
import { World2D } from './World2D';

export type StartMode2D = 'dorm' | 'zone1' | 'boss' | 'rift';

export interface ArenaCallbacks {
  onBossZoneEntered: () => void;
  onDormThresholdCrossed?: () => void;
  onHeroChanged?: (hero: HeroId) => void;
  onShardChange?: (totalShards: number) => void;
  onVictory: (shardsCollected: number) => void;
  onDefeat: (shardsCollected: number) => void;
  onRiftProximityChange?: (nearRift: RiftKind | null, climaxOpen: boolean) => void;
  onEnterNextWorldPortal?: () => void;
  onWaveUpdate?: (wave: number) => void;
  onTogglePause?: () => void;
}

const FIXED_DT = 1 / 60;

/**
 * Responsive Fixed-60Hz Action-Platformer Engine (Astraea-9):
 * - Zero edge-cropping dynamic viewport scaling (`viewW x viewH` adapts smoothly to any browser window)
 * - Clean pause/blur input hygiene & un-stalled Boss/Shockwave/Eruption update loops
 * - Hero Powers: 3/4-Hit Sword Combos + Crescent Waves, Aerial Plunge Slam, Pogo-Vault, Active Aether Shield & Perfect Parry [Q], Phantom Dodge Bullet-Time + Phantom Edge [Shift/RMB], Chrono-Stasis [E], Overdrive [F], Tag-Swap [Tab/1/2]
 * - 3 Distinct Villain AI Archetypes (`stalker`, `wraith`, `weaver`) + 3-Phase Hollow Stalker Boss with Poise Break & Blade Clash
 */
export class ArenaGame2D {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sfx: SoundFX;
  private world = new World2D();
  private diegeticRift: DiegeticRift2D;
  private callbacks: ArenaCallbacks;

  public active = false;
  private paused = false;
  private rafId = 0;
  private lastTime = 0;
  private accumulator = 0;
  private elapsed = 0;
  private fps = 60;
  private renderMs = 1.5;

  // Responsive dynamic logical viewport (prevents aspect cutoffs on any screen!)
  private viewW = 1280;
  private viewH = 720;
  private camX = 0;
  private camY = 0;
  private shakeTimer = 0;
  private shakeStrength = 0;
  private hitstopTimer = 0;
  private bulletTimeTimer = 0;

  private comboCount = 0;
  private comboTimer = 0;
  private gravitySurgeTimer = 0;
  private gravitySurgeCooldown = 9.0;

  public stellarShards = 0;
  public upgrades: UpgradeState = {
    cosmicHeartLevel: 0,
    continuumBondLevel: 0,
    gravityBootsLevel: 0
  };

  private player!: PlayerState2D;
  private respawnX = 195;
  private respawnY = 585;
  private mimics: Mimic2D[] = [];
  private meteors: Meteor2D[] = [];
  private projectiles: Projectile2D[] = [];
  private shockwaves: GroundShockwave2D[] = [];
  private eruptions: FloorEruption2D[] = [];
  private slashFX: SlashFX2D[] = [];
  private shards: Shard2D[] = [];
  private particles: Particle2D[] = [];
  private floatTexts: FloatingText2D[] = [];
  private movingPlatforms: MovingPlatformState2D[] = [];
  private checkpoints: CheckpointState2D[] = [];
  private crystals: CrystalState2D[] = [];
  private boss!: Boss2D;

  private domeActive = false;
  private domeX = 0;
  private domeY = 0;
  private domeRadius = 305;
  private domeTimer = 0;
  private domeCooldown = 0;
  private shieldPulseCooldown = 0;
  private reflectCounterCooldown = 0;
  private shieldMaxDuration = 3.2;
  private shieldHeld = false;
  private meteorSpawnTimer = 0.8;

  private supernovaCharge = 35;
  private supernovaBeamTimer = 0;
  private supernovaBeamAngle = 0;
  private bossIntroShown = false;
  private bossDefeatHoldTimer = 0;
  private climaxTriggered = false;

  public endlessWaveActive = false;
  private waveNumber = 0;
  private waveCooldown = 0;
  private nextMimicId = 100;

  private crossedDormThreshold = false;
  private shownCrackComms = false;
  private shownChasmComms = false;
  private shownFrozenJumpComms = false;
  private portalWarpTriggered = false;
  private lastReportedNearRift: RiftKind | null | undefined = undefined;
  private lastReportedClimaxOpen = false;

  private keys = new Set<string>();
  private mouseLogicalX = 640;
  private mouseLogicalY = 360;
  private renderScale = 1;
  private renderOffsetX = 0;
  private renderOffsetY = 0;
  private renderDpr = 1;
  private fireHeld = false;
  private mobileMoveX = 0;
  private touchMovePointerId: number | null = null;
  private touchActive = false;
  private touchLatched = false;
  private touchAimActive = false;

  private commsLines: string[] = [];
  private lastHud = {
    zone: '',
    shards: '',
    mimics: '',
    rank: '',
    fps: '',
    hpText: '',
    hpPct: '',
    shieldText: '',
    shieldPct: '',
    stasis: '',
    bossVisible: false,
    bossPct: '',
    bossPoisePct: '',
    bossTag: '',
    dashCd: '',
    shieldCd: '',
    freezeCd: '',
    novaPct: ''
  };

  // HUD DOM refs
  private hudRoot = document.getElementById('game-hud')!;
  private elZone = document.getElementById('hud-zone')!;
  private elShards = document.getElementById('hud-shards')!;
  private elMimics = document.getElementById('hud-mimics')!;
  private elRank = document.getElementById('hud-rank');
  private elFps = document.getElementById('hud-fps');
  private elHpText = document.getElementById('hud-hp-text')!;
  private elHpBar = document.getElementById('hud-hp-bar')!;
  private elShieldText = document.getElementById('hud-shield-text');
  private elShieldBar = document.getElementById('hud-shield-bar');
  private elStasis = document.getElementById('hud-stasis')!;
  private elComms = document.getElementById('hud-comms-text')!;
  private elBossWrap = document.getElementById('boss-bar-wrap')!;
  private elBossBar = document.getElementById('boss-hp-bar')!;
  private elBossPoiseBar = document.getElementById('boss-poise-bar');
  private elBossTag = document.getElementById('boss-armor-tag')!;
  private elCdDash = document.getElementById('cd-dash')!;
  private elCdShield = document.getElementById('cd-shield');
  private elCdFreeze = document.getElementById('cd-freeze')!;
  private elCdChirp = document.getElementById('cd-chirp');
  private elCdNova = document.getElementById('cd-nova')!;
  private elSlotDash = document.getElementById('slot-dash')!;
  private elSlotShield = document.getElementById('slot-shield');
  private elSlotFreeze = document.getElementById('slot-freeze')!;
  private elSlotChirp = document.getElementById('slot-chirp');
  private elSlotNova = document.getElementById('slot-nova')!;
  private elMobile = document.getElementById('mobile-controls');
  private elMobileNova = document.getElementById('m-btn-nova') as HTMLButtonElement | null;
  private elMobileFire = document.getElementById('m-btn-fire') as HTMLButtonElement | null;

  constructor(canvas: HTMLCanvasElement, sfx: SoundFX, callbacks: ArenaCallbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.sfx = sfx;
    this.callbacks = callbacks;
    RenderCache2D.init();
    this.diegeticRift = new DiegeticRift2D(
      this.world.level.diegeticRifts.dorm,
      this.world.level.diegeticRifts.climax
    );
    this.syncViewportMetrics();
    this.resetWorldState('dorm');
    this.bindInput();
    this.syncTouchMode();
  }

  private syncTouchMode(forceTouch = false): void {
    if (forceTouch) this.touchLatched = true;
    const paramsTouch =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('touch') === '1';
    const coarse =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
    const narrowOrTabletTouch =
      typeof window !== 'undefined' &&
      ((typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0 && window.innerWidth <= 1024) ||
        window.innerWidth <= 600);

    const enabled = this.touchLatched || paramsTouch || coarse || narrowOrTabletTouch;
    this.touchActive = enabled;
    if (enabled) this.touchAimActive = true;
    this.elMobile?.classList.toggle('hidden', !enabled);
    document.body.classList.toggle('touch-ui', enabled);
  }

  private applyTouchAutoAim(): void {
    let targetX: number | null = null;
    let targetY = this.player.y - 68;
    let bestDist = 680;

    for (const m of this.mimics) {
      const my = m.y - 68;
      const d = Math.hypot(m.x - this.player.x, my - (this.player.y - 76));
      if (d < bestDist) {
        bestDist = d;
        targetX = m.x;
        targetY = my;
      }
    }

    if (targetX === null && this.boss.active && !this.boss.defeated) {
      const bx = this.boss.staggerTimer > 0 ? this.boss.x + this.boss.maskOffsetX : this.boss.x;
      const by = this.boss.staggerTimer > 0 ? this.boss.y + this.boss.maskOffsetY : this.boss.y - 95;
      if (Math.hypot(bx - this.player.x, by - (this.player.y - 76)) < 760) {
        targetX = bx;
        targetY = by;
      }
    }

    if (targetX === null) {
      let bestCrystalDist = 460;
      for (const c of this.crystals) {
        const cy = c.y - 24;
        const d = Math.hypot(c.x - this.player.x, cy - (this.player.y - 76));
        if (d < bestCrystalDist) {
          bestCrystalDist = d;
          targetX = c.x;
          targetY = cy;
        }
      }
    }

    if (targetX !== null) {
      this.player.aimAngle = Math.atan2(targetY - (this.player.y - 76), targetX - this.player.x);
      if (this.fireHeld) {
        this.player.facing = targetX >= this.player.x ? 1 : -1;
      }
    } else {
      this.player.aimAngle = this.player.facing >= 0 ? 0 : Math.PI;
    }
  }

  private clearHeldInputs(): void {
    this.keys.clear();
    this.fireHeld = false;
    this.shieldHeld = false;
    this.mobileMoveX = 0;
    this.touchMovePointerId = null;
    document.getElementById('m-left')?.classList.remove('active-dir');
    document.getElementById('m-right')?.classList.remove('active-dir');
  }

  private bindInput(): void {
    const updateMouse = (clientX: number, clientY: number) => {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const px = (clientX - rect.left) * this.renderDpr;
      const py = (clientY - rect.top) * this.renderDpr;
      this.mouseLogicalX = (px - this.renderOffsetX) / this.renderScale;
      this.mouseLogicalY = (py - this.renderOffsetY) / this.renderScale;
    };

    window.addEventListener('resize', () => {
      this.syncViewportMetrics();
      this.syncTouchMode();
    });
    window.addEventListener('blur', () => this.clearHeldInputs());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.clearHeldInputs();
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.touchActive) this.touchAimActive = false;
      updateMouse(e.clientX, e.clientY);
    });
    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        this.syncTouchMode(true);
        updateMouse(e.clientX, e.clientY);
      }
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') {
        updateMouse(e.clientX, e.clientY);
      }
    });
    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.active || this.paused) return;
      const mouseCompat = (e as MouseEvent & { sourceCapabilities?: { firesTouchEvents?: boolean } }).sourceCapabilities?.firesTouchEvents;
      if (this.touchActive && mouseCompat) return;
      updateMouse(e.clientX, e.clientY);
      this.sfx.unlock();
      if (e.button === 0) {
        this.touchAimActive = false;
        this.fireHeld = true;
        const mouseWorldX = this.mouseLogicalX + this.camX;
        this.player.aimAngle = Math.atan2(
          this.mouseLogicalY + this.camY - (this.player.y - 76),
          mouseWorldX - this.player.x
        );
        this.player.facing = mouseWorldX >= this.player.x ? 1 : -1;
        this.tryPrimaryAttack();
      }
      if (e.button === 2) this.triggerDash();
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.fireHeld = false;
    });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('keydown', (e) => {
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (
          e.code === 'Space' ||
          e.code === 'ArrowUp' ||
          e.code === 'ArrowDown' ||
          e.code === 'ArrowLeft' ||
          e.code === 'ArrowRight' ||
          e.code === 'Tab'
        ) {
          e.preventDefault();
        }
      }
      if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
        e.preventDefault();
        this.callbacks.onTogglePause?.();
        return;
      }

      this.keys.add(e.code);
      if (!this.active || this.paused) return;

      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        if (!e.repeat) {
          this.player.jumpBufferTimer = 0.14;
        }
        this.player.jumpHeld = true;
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.triggerDash();
      } else if (e.code === 'KeyE') {
        this.castTimeFreeze();
      } else if (e.code === 'KeyQ') {
        if (!e.repeat) {
          this.activateShieldOrParry();
        }
        this.shieldHeld = true;
      } else if (e.code === 'KeyF') {
        this.castSupernovaStrike();
      } else if (e.code === 'Tab') {
        e.preventDefault();
        this.swapHero();
      } else if (e.code === 'Digit1') {
        this.swapHero('kael');
      } else if (e.code === 'Digit2') {
        this.swapHero('vex');
      } else if (e.code === 'Enter' && this.climaxTriggered && this.player.x >= 3500) {
        this.enterNextWorldPortal();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        this.player.jumpHeld = false;
        if (this.player.vy < -230) {
          this.player.vy *= 0.52;
        }
      } else if (e.code === 'KeyQ') {
        this.shieldHeld = false;
      }
    });

    const movePad = document.getElementById('m-move-pad');
    const leftBtn = document.getElementById('m-left');
    const rightBtn = document.getElementById('m-right');
    const setPadAxis = (clientX: number) => {
      if (!movePad) return;
      const r = movePad.getBoundingClientRect();
      const axis = clientX < r.left + r.width * 0.5 ? -1 : 1;
      this.mobileMoveX = axis;
      leftBtn?.classList.toggle('active-dir', axis < 0);
      rightBtn?.classList.toggle('active-dir', axis > 0);
    };
    const clearPadAxis = (pid?: number) => {
      if (pid !== undefined && this.touchMovePointerId !== null && pid !== this.touchMovePointerId) return;
      this.touchMovePointerId = null;
      this.mobileMoveX = 0;
      leftBtn?.classList.remove('active-dir');
      rightBtn?.classList.remove('active-dir');
    };
    movePad?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.syncTouchMode(e.pointerType === 'touch');
      this.sfx.unlock();
      this.touchMovePointerId = e.pointerId;
      try {
        movePad.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if synthetic event has no active pointer
      }
      setPadAxis(e.clientX);
    });
    movePad?.addEventListener('pointermove', (e) => {
      if (this.touchMovePointerId !== e.pointerId) return;
      e.preventDefault();
      setPadAxis(e.clientX);
    });
    movePad?.addEventListener('pointerup', (e) => clearPadAxis(e.pointerId));
    movePad?.addEventListener('pointercancel', (e) => clearPadAxis(e.pointerId));
    movePad?.addEventListener('lostpointercapture', () => clearPadAxis());

    this.elMobile?.querySelectorAll<HTMLButtonElement>('.m-act').forEach((btn) => {
      const act = btn.dataset.action;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.syncTouchMode(e.pointerType === 'touch');
        this.sfx.unlock();
        if (!this.active || this.paused) return;
        if (act === 'jump') {
          this.player.jumpBufferTimer = 0.14;
          this.player.jumpHeld = true;
        } else if (act === 'shield') {
          this.activateShieldOrParry();
          this.shieldHeld = true;
        } else if (act === 'dash') {
          this.triggerDash();
        } else if (act === 'freeze') {
          this.castTimeFreeze();
        } else if (act === 'nova') {
          this.castSupernovaStrike();
        } else if (act === 'plunge') {
          if (!this.player.grounded && !this.player.plungeActive) {
            this.player.plungeActive = true;
            this.player.vy = 1150;
            this.player.fireCooldown = 0.35;
            this.sfx.playSwordSlash(2);
            this.addFloatText(this.player.x, this.player.y - 95, 'METEOR PLUNGE!', '#ffd479', 1.15);
          } else if (this.player.grounded) {
            this.player.jumpBufferTimer = 0.14;
            this.player.jumpHeld = true;
          }
        } else if (act === 'fire') {
          this.touchAimActive = true;
          this.fireHeld = true;
          this.applyTouchAutoAim();
          this.tryPrimaryAttack();
        }
      });

      const releaseAct = (e: Event) => {
        e.stopPropagation();
        if (act === 'fire') this.fireHeld = false;
        if (act === 'jump') {
          this.player.jumpHeld = false;
          if (this.player.vy < -230) this.player.vy *= 0.52;
        }
        if (act === 'shield') this.shieldHeld = false;
      };
      btn.addEventListener('pointerup', releaseAct);
      btn.addEventListener('pointercancel', releaseAct);
    });
  }

  private syncViewportMetrics(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const vw = Math.max(320, window.innerWidth || 1280);
    const vh = Math.max(240, window.innerHeight || 720);
    const aspect = vw / vh;

    if (aspect >= 1.12) {
      // Desktop widescreen & mobile landscape framing
      this.viewH = 720;
      this.viewW = Math.max(960, Math.min(1680, Math.round(720 * aspect)));
    } else {
      // Mobile portrait framing
      this.viewW = 860;
      this.viewH = Math.min(1380, Math.round(860 / Math.max(0.42, aspect)));
    }

    const cw = Math.floor(vw * dpr);
    const ch = Math.floor(vh * dpr);
    const scale = Math.min(cw / this.viewW, ch / this.viewH);
    this.renderDpr = dpr;
    this.renderScale = scale;
    this.renderOffsetX = (cw - this.viewW * scale) * 0.5;
    this.renderOffsetY = (ch - this.viewH * scale) * 0.5;
  }

  public start(mode: StartMode2D = 'dorm'): void {
    this.stop();
    this.clearHeldInputs();
    this.resetWorldState(mode);
    this.syncViewportMetrics();
    this.active = true;
    this.paused = false;
    this.accumulator = 0;
    this.canvas.classList.remove('hidden');
    this.hudRoot.classList.remove('hidden');

    if (mode === 'dorm') {
      this.diegeticRift.startDormPlayback();
    } else if (mode === 'rift') {
      void this.diegeticRift.openClimaxRift(!this.sfx.muted);
      this.callbacks.onVictory(this.stellarShards);
    }

    this.callbacks.onHeroChanged?.(this.player.hero);
    if (this.elMobileFire) this.elMobileFire.textContent = '⚔ SABER';
    this.callbacks.onRiftProximityChange?.(this.getActiveRiftKind(), this.climaxTriggered);
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public stop(): void {
    this.active = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.diegeticRift.dispose();
    this.canvas.classList.add('hidden');
    this.hudRoot.classList.add('hidden');
    this.elBossWrap.classList.add('hidden');
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    this.diegeticRift.setPaused(p);
    if (p) {
      this.clearHeldInputs();
    } else {
      this.lastTime = performance.now();
    }
  }

  public reviveWithSupernova(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.clearHeldInputs();
    this.player.hp = this.player.maxHp;
    this.player.shieldEnergy = this.player.maxShieldEnergy;
    this.player.shieldCooldown = 0;
    this.player.shieldBrokenTimer = 0;
    this.player.invulnTimer = 2.2;
    this.player.vx = 0;
    this.player.vy = 0;
    this.supernovaCharge = 100;
    this.projectiles = this.projectiles.filter(
      (pr) => pr.fromPlayer || Math.hypot(pr.x - this.player.x, pr.y - (this.player.y - 54)) > 280
    );
    this.active = true;
    this.paused = false;
    this.diegeticRift.setPaused(false);
    this.canvas.classList.remove('hidden');
    this.hudRoot.classList.remove('hidden');
    this.sfx.playRadiantChirp();
    this.spawnBurst(this.player.x, this.player.y - 58, '#ffd479', 26, 320);
    this.addFloatText(this.player.x, this.player.y - 126, 'COSMIC REVIVE // OVERDRIVE 100%!', '#ffd479', 1.35);
    this.updateHUD();
    this.lastTime = performance.now();
    this.accumulator = 0;
    this.loop(this.lastTime);
  }

  public grantBonusShards(amount: number): void {
    this.stellarShards += amount;
    this.sfx.playShardPickup();
    this.spawnBurst(this.player.x, this.player.y - 72, '#ffd479', 16, 230);
    this.addFloatText(this.player.x, this.player.y - 120, `+${amount} BONUS SHARDS!`, '#ffd479', 1.3);
    this.updateHUD();
    this.callbacks.onShardChange?.(this.stellarShards);
  }

  public forceTestDefeat(): void {
    if (!this.active) return;
    this.player.hp = 0;
    this.active = false;
    this.diegeticRift.setPaused(true);
    this.updateHUD();
    this.callbacks.onDefeat(this.stellarShards);
  }

  public getFps(): number {
    return Math.max(1, Math.round(this.fps));
  }

  public getHero(): HeroId {
    return this.player.hero;
  }

  public getActiveRiftKind(): RiftKind | null {
    if (this.climaxTriggered && this.player.x >= 3200) return 'climax';
    if (this.player.x < 920) return 'dorm';
    return null;
  }

  public getRiftTelemetry(): string {
    const k = this.getActiveRiftKind() ?? (this.climaxTriggered ? 'climax' : 'dorm');
    return this.diegeticRift.getTelemetryLine(k);
  }

  public toggleRiftAudio(): boolean {
    const k: RiftKind = this.climaxTriggered && this.player.x >= 3000 ? 'climax' : 'dorm';
    return this.diegeticRift.toggleAudio(k);
  }

  public isRiftMuted(): boolean {
    const k: RiftKind = this.climaxTriggered && this.player.x >= 3000 ? 'climax' : 'dorm';
    return this.diegeticRift.isMuted(k);
  }

  public replayActiveRift(): void {
    const k: RiftKind = this.climaxTriggered && this.player.x >= 3000 ? 'climax' : 'dorm';
    this.diegeticRift.replay(k);
  }

  public swapHero(target?: HeroId): void {
    if (!this.active || this.paused) return;
    if (this.player.tagCooldown > 0) return;
    const nextHero: HeroId = target ?? (this.player.hero === 'kael' ? 'vex' : 'kael');
    if (nextHero === this.player.hero) return;

    this.player.hero = nextHero;
    this.player.tagCooldown = 0.95;
    this.player.fireCooldown = 0.04;
    this.player.invulnTimer = Math.max(this.player.invulnTimer, 0.35);

    this.sfx.playRadiantChirp();
    this.triggerShake(6, 0.16);
    const shockColor = nextHero === 'vex' ? '#ff4f79' : '#5cecff';
    this.spawnBurst(this.player.x, this.player.y - 58, shockColor, 18, 280);
    this.slashFX.push({
      x: this.player.x,
      y: this.player.y - 58,
      angle: 0,
      radius: 140,
      life: 0.24,
      maxLife: 0.24,
      color: shockColor
    });
    this.addFloatText(
      this.player.x,
      this.player.y - 124,
      nextHero === 'vex' ? 'TAG IN: VEX [KATANAS]' : 'TAG IN: KAEL [SABER]',
      shockColor,
      1.2
    );

    for (let i = this.mimics.length - 1; i >= 0; i--) {
      if (Math.hypot(this.mimics[i].x - this.player.x, this.mimics[i].y - this.player.y) < 195) {
        this.damageMimic(i, 36, true, true);
      }
    }
    for (let ci = this.crystals.length - 1; ci >= 0; ci--) {
      if (Math.hypot(this.crystals[ci].x - this.player.x, this.crystals[ci].y - this.player.y) < 195) {
        this.damageCrystal(ci, 40);
      }
    }

    this.pushComms(
      nextHero === 'vex'
        ? 'HERO #2 VEX // 4-HIT KATANA FLURRY + JET JUMP!'
        : 'HERO #1 KAEL // ASTRAL SABER + PLASMA LANCES!'
    );
    if (this.elMobileFire) {
      this.elMobileFire.textContent = nextHero === 'vex' ? '⚔ KATANAS' : '⚔ SABER';
    }
    this.callbacks.onHeroChanged?.(nextHero);
  }

  public startEndlessWaves(): void {
    if (!this.active) return;
    if (!this.climaxTriggered) {
      this.climaxTriggered = true;
      this.boss.defeated = true;
      void this.diegeticRift.openClimaxRift(!this.sfx.muted);
    }
    this.endlessWaveActive = true;
    this.waveNumber = 0;
    this.waveCooldown = 0.2;
    this.pushComms('ENDLESS BREACH // WRAITHS, WEAVERS & STALKERS INCOMING!');
  }

  private spawnEndlessWave(): void {
    this.waveNumber++;
    this.callbacks.onWaveUpdate?.(this.waveNumber);
    const count = Math.min(8, 3 + this.waveNumber);
    const types: EnemyArchetype[] = ['stalker', 'wraith', 'weaver'];
    for (let i = 0; i < count; i++) {
      const sx = 3440 + (i / count) * 920;
      const arch = types[i % types.length];
      const elite = this.waveNumber >= 2 && i % 2 === 1;
      this.mimics.push(this.makeEnemy(this.nextMimicId++, sx, this.world.groundY, arch, elite, this.waveNumber * 12));
    }
    this.addFloatText(this.player.x, this.player.y - 135, `RIFT WAVE ${this.waveNumber}!`, '#ff4f79', 1.35);
    this.pushComms(`RIFT WAVE ${this.waveNumber} // ${count} MULTIVERSE FOES BREACHED!`);
    this.sfx.playBambooCrack();
  }

  private makeEnemy(
    id: number,
    x: number,
    y: number,
    archetype: EnemyArchetype,
    elite: boolean,
    hpBonus = 0
  ): Mimic2D {
    const baseHp = archetype === 'wraith' ? 115 : archetype === 'weaver' ? 95 : 85;
    const maxHp = baseHp + (elite ? 45 : 0) + hpBonus;
    return {
      id,
      archetype,
      x,
      y,
      vx: 0,
      facing: -1,
      state: archetype === 'stalker' ? 'STALK' : 'LUNGE',
      hp: maxHp,
      maxHp,
      stateTimer: 0,
      attackCooldown: 1.0,
      guardTimer: 0,
      aegisHp: archetype === 'weaver' ? 55 : 0,
      maxAegisHp: archetype === 'weaver' ? 55 : 0,
      dashSlashTimer: 0,
      lungeTelegraph: 0,
      lungeStrike: 0,
      neckExtension: archetype === 'stalker' ? 0 : 1,
      swayPhase: Math.random() * Math.PI * 2,
      hitFlash: 0,
      frozen: false,
      stasisDamage: 0,
      spearAngles: [],
      isElite: elite,
      crackPopTimer: 0
    };
  }

  private resetWorldState(mode: StartMode2D): void {
    const lvl = this.world.level;
    const maxJumps = 2 + (this.upgrades.gravityBootsLevel > 0 ? 1 : 0);
    const startX =
      mode === 'dorm' ? 195 : mode === 'zone1' ? 565 : mode === 'boss' ? 3500 : 3515;

    this.respawnX = mode === 'dorm' ? 195 : startX;
    this.respawnY = lvl.groundY;

    this.player = {
      hero: 'kael',
      x: startX,
      y: lvl.groundY,
      prevX: startX,
      prevY: lvl.groundY,
      vx: 0,
      vy: 0,
      facing: 1,
      aimAngle: 0,
      hp: 100,
      maxHp: 100,
      shieldActive: false,
      shieldEnergy: 100,
      maxShieldEnergy: 100,
      shieldParryTimer: 0,
      shieldRegenDelay: 0,
      shieldBrokenTimer: 0,
      shieldTimer: 0,
      shieldCooldown: 0,
      shieldReflectFlash: 0,
      grounded: true,
      jumpHeld: false,
      jumpsLeft: maxJumps,
      maxJumps,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      plungeActive: false,
      phantomEdgeTimer: 0,
      dashTimer: 0,
      dashCooldown: 0,
      tagCooldown: 0,
      invulnTimer: 0,
      fireCooldown: 0,
      shotCount: 0,
      meleeComboStep: 0,
      meleeComboTimer: 0,
      slashArcTimer: 0,
      slashArcAngle: 0,
      walkPhase: 0,
      afterimages: [],
      coatPoints: [
        { x: startX, y: lvl.groundY - 58 },
        { x: startX - 14, y: lvl.groundY - 52 },
        { x: startX - 28, y: lvl.groundY - 46 },
        { x: startX - 42, y: lvl.groundY - 40 }
      ],
      karyX: startX - 46,
      karyY: lvl.groundY - 115,
      karyTrail: [],
      karySwoopTimer: 0
    };

    this.camX = Math.max(0, Math.min(this.world.worldWidth - this.viewW, this.player.x - this.viewW * 0.28));
    this.camY = Math.max(-420, Math.min(45, this.world.groundY - this.viewH * 0.81));
    this.domeActive = false;
    this.domeTimer = 0;
    this.domeCooldown = 0;
    this.shieldPulseCooldown = 0;
    this.reflectCounterCooldown = 0;
    this.supernovaCharge = mode === 'boss' || mode === 'rift' ? 75 : 35;
    this.supernovaBeamTimer = 0;
    this.bossDefeatHoldTimer = 0;
    this.hitstopTimer = 0;
    this.bulletTimeTimer = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.gravitySurgeTimer = 0;
    this.gravitySurgeCooldown = 8.0;

    this.endlessWaveActive = false;
    this.waveNumber = 0;
    this.waveCooldown = 0;
    this.portalWarpTriggered = false;
    this.lastReportedNearRift = undefined;
    this.lastReportedClimaxOpen = false;

    const pastDorm = mode !== 'dorm';
    this.crossedDormThreshold = pastDorm;
    this.bossIntroShown = mode === 'boss' || mode === 'rift';
    this.climaxTriggered = mode === 'rift';
    this.shownCrackComms = mode === 'boss' || mode === 'rift';
    this.shownChasmComms = mode === 'boss' || mode === 'rift';
    this.shownFrozenJumpComms = false;

    if (!this.climaxTriggered) {
      this.diegeticRift.closeClimaxRift();
    }

    this.meteors = [];
    this.projectiles = [];
    this.shockwaves = [];
    this.eruptions = [];
    this.slashFX = [];
    this.shards = [];
    this.particles = [];
    this.floatTexts = [];

    this.movingPlatforms = lvl.movingPlatforms.map((mp) => ({
      ...mp,
      x: mp.baseX,
      y: mp.baseY,
      prevX: mp.baseX,
      prevY: mp.baseY
    }));

    this.checkpoints = lvl.checkpoints.map((cp) => ({
      ...cp,
      activated: mode === 'boss' || mode === 'rift' ? cp.id === 'cp-spire' : false
    }));

    this.crystals = lvl.destructibleCrystals.map((c) => ({
      ...c,
      maxHp: c.hp,
      hitFlash: 0
    }));

    this.mimics = mode === 'boss' || mode === 'rift'
      ? []
      : lvl.enemySpawns.map((sp, idx) => this.makeEnemy(idx + 1, sp.x, sp.y, sp.archetype, sp.elite));

    this.boss = {
      active: mode === 'boss',
      defeated: mode === 'rift',
      x: lvl.bossSpawnX,
      y: lvl.groundY,
      hp: 780,
      maxHp: 780,
      phase: 1,
      poise: 0,
      maxPoise: 100,
      voidArmor: false,
      staggerTimer: 0,
      supernovaReady: false,
      attackTimer: 1.5,
      boulderTimer: 2.4,
      hitFlash: 0,
      frozen: false,
      stasisDamage: 0,
      spearAngles: [],
      pattern: 'idle',
      patternTimer: 0,
      clashWindowTimer: 0,
      laserSweepAngle: Math.PI,
      maskOffsetX: -148,
      maskOffsetY: -286,
      swayPhase: 0
    };

    this.commsLines = [];
    if (mode === 'dorm') {
      this.pushComms('DORM 4B FRACTURE // WALK RIGHT INTO ASTRAEA-9!');
      this.pushComms('POWERS // LMB SWORD • HOLD Q SHIELD • S+LMB PLUNGE • TAB VEX');
    } else if (mode === 'boss') {
      this.elBossWrap.classList.remove('hidden');
      this.pushComms('HOLLOW STALKER // BLOCK/PARRY [Q] • BUILD POISE • CLASH SWORDS!');
    } else if (mode === 'rift') {
      this.elBossWrap.classList.add('hidden');
      this.pushComms('BREACH OPEN // WALK RIGHT TO LEAP OR LAUNCH [∞ WAVES]!');
    } else {
      this.elBossWrap.classList.add('hidden');
      this.pushComms('ASTRAEA-9 // SWORD BREAKS WRAITH GUARD • S+ATK PLUNGE!');
    }
  }

  private pushComms(msg: string): void {
    if (this.commsLines[this.commsLines.length - 1] === msg) return;
    this.commsLines.push(msg);
    if (this.commsLines.length > 3) this.commsLines.shift();
    this.elComms.innerHTML = this.commsLines
      .map((line, i) =>
        `<div class="comms-line ${i === this.commsLines.length - 1 ? 'latest' : 'old'}">${line}</div>`
      )
      .join('');
  }

  private triggerShake(strength: number, duration = 0.2): void {
    this.shakeStrength = Math.max(this.shakeStrength, strength);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  private addFloatText(x: number, y: number, text: string, color: string, scale = 1): void {
    this.floatTexts.push({
      x,
      y,
      vy: -68,
      text,
      color,
      life: 0.72,
      maxLife: 0.72,
      scale
    });
  }

  private registerComboHit(amount = 1): void {
    this.comboCount += amount;
    this.comboTimer = 3.4;
  }

  private getRankLabel(): string {
    if (this.comboCount >= 32) return `SS // ${this.comboCount}x`;
    if (this.comboCount >= 22) return `S // ${this.comboCount}x`;
    if (this.comboCount >= 14) return `A // ${this.comboCount}x`;
    if (this.comboCount >= 8) return `B // ${this.comboCount}x`;
    if (this.comboCount >= 3) return `C // ${this.comboCount}x`;
    return `D // ${this.comboCount}x`;
  }

  private triggerDash(): void {
    if (this.player.dashCooldown > 0) return;
    this.player.dashTimer = 0.19;
    this.player.dashCooldown = this.player.hero === 'vex' ? 0.74 : 0.88;
    this.player.plungeActive = false;

    const moveDir =
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
    if (moveDir !== 0) {
      this.player.facing = moveDir > 0 ? 1 : -1;
    } else {
      this.player.facing = this.mouseLogicalX + this.camX >= this.player.x ? 1 : -1;
    }
    this.player.vy = Math.min(this.player.vy, 24);
    this.sfx.playDash();
    this.spawnBurst(
      this.player.x,
      this.player.y - 54,
      this.player.hero === 'vex' ? '#ff4f79' : '#5cecff',
      14,
      240
    );

    // Phantom Dodge near threats -> Bullet-Time + Dash Reset + PHANTOM EDGE 2.4x Sword Buff!
    const px = this.player.x;
    const py = this.player.y - 54;
    let nearThreat = false;
    for (const pr of this.projectiles) {
      if (!pr.fromPlayer && Math.hypot(pr.x - px, pr.y - py) < 88) {
        nearThreat = true;
        break;
      }
    }
    if (!nearThreat) {
      for (const sw of this.shockwaves) {
        if (Math.abs(sw.x - px) < 76 && this.player.y > sw.y - 76) {
          nearThreat = true;
          break;
        }
      }
    }
    if (!nearThreat) {
      for (const m of this.mimics) {
        if (
          (m.lungeTelegraph > 0 || m.lungeStrike > 0 || m.dashSlashTimer > 0) &&
          Math.hypot(m.x - px, m.y - this.player.y) < 138
        ) {
          nearThreat = true;
          break;
        }
      }
    }
    if (!nearThreat) {
      for (const er of this.eruptions) {
        if (Math.abs(er.x - px) < er.width) {
          nearThreat = true;
          break;
        }
      }
    }

    if (nearThreat && this.bulletTimeTimer <= 0) {
      this.bulletTimeTimer = 0.55;
      this.player.dashCooldown = 0;
      this.player.phantomEdgeTimer = 3.5;
      this.supernovaCharge = Math.min(100, this.supernovaCharge + 24);
      this.registerComboHit(3);
      this.sfx.playTimeFreeze();
      this.addFloatText(px, py - 38, 'PHANTOM DODGE // EDGE 2.4x!', '#ffd479', 1.25);
    }
  }

  private tryPrimaryAttack(): void {
    if (this.player.fireCooldown > 0) return;

    // Holding Down + Attack in mid-air -> AERIAL PLUNGE SLAM!
    if (!this.player.grounded && (this.keys.has('KeyS') || this.keys.has('ArrowDown')) && !this.player.plungeActive) {
      this.player.plungeActive = true;
      this.player.vy = 1150;
      this.player.fireCooldown = 0.35;
      this.sfx.playSwordSlash(2);
      this.addFloatText(this.player.x, this.player.y - 95, 'METEOR PLUNGE!', '#ffd479', 1.15);
      return;
    }

    this.performSwordAndCastCombo();
  }

  private performSwordAndCastCombo(): void {
    const isVex = this.player.hero === 'vex';
    this.player.fireCooldown = isVex ? 0.17 : 0.21;
    this.player.meleeComboTimer = 0.78;
    this.player.meleeComboStep = ((this.player.meleeComboStep + 1) % 3) as 0 | 1 | 2;
    this.player.slashArcTimer = 0.16;
    this.player.slashArcAngle = this.player.aimAngle;

    const phantomMult = this.player.phantomEdgeTimer > 0 ? 2.4 : 1.0;
    if (this.player.phantomEdgeTimer > 0) {
      this.player.phantomEdgeTimer = 0;
    }

    const baseMelee =
      ((isVex ? 36 : 38) + (this.player.meleeComboStep === 2 ? 16 : 0) + this.upgrades.cosmicHeartLevel * 10) *
      phantomMult;
    const reach = isVex ? 148 : 140;
    const hitCx = this.player.x + Math.cos(this.player.aimAngle) * 68;
    const hitCy = this.player.y - 62 + Math.sin(this.player.aimAngle) * 68;

    this.slashFX.push({
      x: this.player.x + Math.cos(this.player.aimAngle) * 28,
      y: this.player.y - 62 + Math.sin(this.player.aimAngle) * 28,
      angle: this.player.aimAngle,
      radius: this.player.meleeComboStep === 2 ? 132 : 106,
      life: 0.18,
      maxLife: 0.18,
      color: phantomMult > 1 ? '#ffd479' : isVex ? '#5cecff' : '#8ee8ff'
    });
    this.sfx.playSwordSlash(this.player.meleeComboStep);

    // 1. Slice enemy Void Orbs out of mid-air!
    for (const pr of this.projectiles) {
      if (!pr.fromPlayer && Math.hypot(pr.x - hitCx, pr.y - hitCy) <= 122) {
        pr.fromPlayer = true;
        pr.parried = true;
        pr.vx = Math.cos(this.player.aimAngle) * 1040;
        pr.vy = Math.sin(this.player.aimAngle) * 1040;
        pr.damage = 74;
        pr.life = 1.6;
        this.registerComboHit(2);
        this.supernovaCharge = Math.min(100, this.supernovaCharge + 10);
        this.addFloatText(pr.x, pr.y - 16, 'ORB SLICED!', '#5cecff', 1.1);
      }
    }

    // 2. Check Boss Clash & Sword Damage!
    let hitEnemyOrCrystal = false;
    if (this.boss.active && !this.boss.defeated) {
      const maskX = this.boss.x + this.boss.maskOffsetX;
      const maskY = this.boss.y + this.boss.maskOffsetY;
      if (this.boss.clashWindowTimer > 0 && (Math.hypot(maskX - hitCx, maskY - hitCy) < 165 || Math.hypot(this.boss.x - hitCx, this.boss.y - 95 - hitCy) < 165)) {
        this.resolveBossBladeClash();
        hitEnemyOrCrystal = true;
      } else if (Math.hypot(maskX - hitCx, maskY - hitCy) < reach || Math.hypot(this.boss.x - hitCx, this.boss.y - 95 - hitCy) < reach) {
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.018);
        this.damageBoss(baseMelee * 1.15, true, 16);
        hitEnemyOrCrystal = true;
      }
    }

    // 3. Cleave Mimics, Wraiths (breaks Void Guard!), & Weavers (breaks Aegis!)
    for (let i = this.mimics.length - 1; i >= 0; i--) {
      const m = this.mimics[i];
      const maskY = m.y - 82 - m.neckExtension * 124;
      if (Math.hypot(m.x - hitCx, m.y - 52 - hitCy) < reach || Math.hypot(m.x - hitCx, maskY - hitCy) < reach) {
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.016);
        this.spawnBurst(m.x, m.y - 56, isVex ? '#5cecff' : '#ffd479', 10, 210);
        this.damageMimic(i, baseMelee, phantomMult > 1, true);
        hitEnemyOrCrystal = true;
      }
    }

    // 4. Smash Crystals
    for (let ci = this.crystals.length - 1; ci >= 0; ci--) {
      const c = this.crystals[ci];
      if (Math.hypot(c.x - hitCx, c.y - 28 - hitCy) < 120) {
        this.damageCrystal(ci, baseMelee);
        hitEnemyOrCrystal = true;
      }
    }

    // Pogo-Vault bounce when down-slashing over foes/meteors in mid-air!
    if (!this.player.grounded && Math.sin(this.player.aimAngle) > 0.45) {
      let overMeteor = false;
      for (const met of this.meteors) {
        if (Math.hypot(met.x - hitCx, met.y - hitCy) < met.radius + 78) {
          overMeteor = true;
          break;
        }
      }
      if (hitEnemyOrCrystal || overMeteor) {
        this.player.vy = -610;
        this.player.dashCooldown = Math.min(this.player.dashCooldown, 0.1);
        this.sfx.playJump(true);
        this.addFloatText(this.player.x, this.player.y - 96, 'POGO VAULT!', '#5cecff', 1.0);
      }
    }

    // Ranged Energy Projection alongside Sword!
    if (!isVex) {
      const isFinisher = this.player.meleeComboStep === 2;
      const baseShot = 24 + this.upgrades.cosmicHeartLevel * 8;
      this.projectiles.push({
        x: this.player.x + Math.cos(this.player.aimAngle) * 28,
        y: this.player.y - 76 + Math.sin(this.player.aimAngle) * 28,
        vx: Math.cos(this.player.aimAngle) * (isFinisher ? 1300 : 1180),
        vy: Math.sin(this.player.aimAngle) * (isFinisher ? 1300 : 1180),
        fromPlayer: true,
        isPiercing: isFinisher,
        damage: Math.round((isFinisher ? baseShot * 1.55 : baseShot) * (phantomMult > 1 ? 1.5 : 1)),
        radius: isFinisher ? 15 : 9,
        life: 1.25
      });
    } else if (this.player.meleeComboStep === 2) {
      // Vex 3rd hit shoots a Piercing Crimson X-Wave!
      this.projectiles.push({
        x: hitCx,
        y: hitCy,
        vx: Math.cos(this.player.aimAngle) * 1080,
        vy: Math.sin(this.player.aimAngle) * 1080,
        fromPlayer: true,
        isPiercing: true,
        damage: Math.round(baseMelee * 1.1),
        radius: 16,
        life: 0.65
      });
    }
  }

  private fireReflectedBolt(
    originX: number,
    originY: number,
    damage: number,
    fallbackVx = 0,
    fallbackVy = 0
  ): void {
    let dirX = fallbackVx;
    let dirY = fallbackVy;
    if (this.boss.active && !this.boss.defeated) {
      dirX = this.boss.x + this.boss.maskOffsetX - originX;
      dirY = this.boss.y + this.boss.maskOffsetY - originY;
    } else if (this.mimics.length > 0) {
      let nearest = this.mimics[0];
      let bestDist = Infinity;
      for (const m of this.mimics) {
        const d = Math.hypot(m.x - originX, m.y - 60 - originY);
        if (d < bestDist) {
          bestDist = d;
          nearest = m;
        }
      }
      dirX = nearest.x - originX;
      dirY = nearest.y - 64 - originY;
    }
    const len = Math.max(1e-4, Math.hypot(dirX, dirY));
    const speed = 1140;
    const vx = len > 0.01 ? (dirX / len) * speed : this.player.facing * speed;
    const vy = len > 0.01 ? (dirY / len) * speed : 0;
    this.projectiles.push({
      x: originX,
      y: originY,
      vx,
      vy,
      fromPlayer: true,
      isPiercing: true,
      parried: true,
      damage,
      radius: 14,
      life: 1.9
    });
  }

  private activateShieldOrParry(): void {
    if (this.player.shieldActive) return;
    if (this.player.shieldCooldown > 0) {
      this.addFloatText(this.player.x, this.player.y - 98, 'SHIELD RECHARGING', '#ff6b8f', 0.95);
      return;
    }

    this.shieldMaxDuration = 3.2 + this.upgrades.continuumBondLevel * 0.35;
    this.player.shieldTimer = this.shieldMaxDuration;
    this.player.shieldActive = true;
    this.player.shieldParryTimer = this.shieldMaxDuration;
    this.player.shieldReflectFlash = 0.3;
    this.player.karySwoopTimer = 0.4;
    this.sfx.playShieldBlock(true);
    this.addFloatText(this.player.x, this.player.y - 114, 'COSMIC SHIELD // OMNI-REFLECT!', '#8cf6ff', 1.25);

    // Immediate activation pulse reflects nearby orbs, stuns close mimics & breaks Boss Void Armor!
    let parried = 0;
    for (const pr of this.projectiles) {
      if (!pr.fromPlayer && Math.hypot(pr.x - this.player.x, pr.y - (this.player.y - 56)) <= 125) {
        let tx = -pr.vx * 2.8;
        let ty = -pr.vy * 2.8;
        if (this.boss.active && !this.boss.defeated) {
          const dx = this.boss.x + this.boss.maskOffsetX - pr.x;
          const dy = this.boss.y + this.boss.maskOffsetY - pr.y;
          const len = Math.max(1e-4, Math.hypot(dx, dy));
          tx = (dx / len) * 1140;
          ty = (dy / len) * 1140;
        }
        pr.fromPlayer = true;
        pr.parried = true;
        pr.isPiercing = true;
        pr.vx = tx;
        pr.vy = ty;
        pr.damage = 84;
        pr.life = 1.9;
        parried++;
      }
    }
    if (parried > 0) {
      this.hitstopTimer = 0.03;
      this.registerComboHit(parried * 2);
      this.supernovaCharge = Math.min(100, this.supernovaCharge + 20);
      this.addFloatText(this.player.x, this.player.y - 134, `REFLECT BURST x${parried}!`, '#4af2a1', 1.25);
    }

    for (let i = this.mimics.length - 1; i >= 0; i--) {
      const m = this.mimics[i];
      if (Math.hypot(m.x - this.player.x, m.y - this.player.y) <= 150) {
        m.state = 'STUNNED';
        m.stateTimer = 2.4;
        m.guardTimer = 0;
        const burst = m.stasisDamage > 0 ? m.stasisDamage : 0;
        m.stasisDamage = 0;
        m.spearAngles = [];
        this.damageMimic(i, 36 + burst, true, true);
      }
    }

    if (this.boss.active && !this.boss.defeated) {
      const maskWorldX = this.boss.x + this.boss.maskOffsetX;
      const maskWorldY = this.boss.y + this.boss.maskOffsetY;
      if (this.boss.clashWindowTimer > 0 && Math.hypot(maskWorldX - this.player.x, maskWorldY - (this.player.y - 54)) <= 240) {
        this.resolveBossBladeClash();
        return;
      }
      if (Math.hypot(maskWorldX - this.player.x, maskWorldY - (this.player.y - 54)) <= 280 || Math.hypot(this.boss.x - this.player.x, this.boss.y - this.player.y) <= 280) {
        if (this.boss.voidArmor) {
          this.boss.voidArmor = false;
          this.boss.poise = Math.min(this.boss.maxPoise, this.boss.poise + 45);
          this.boss.supernovaReady = true;
          this.supernovaCharge = 100;
          this.sfx.playMaskShatter();
          this.spawnBurst(maskWorldX, maskWorldY, '#ffe484', 28, 320);
          this.pushComms('COSMIC SHIELD // VOID ARMOR CRACKED! PRESS [F] OVERDRIVE!');
        }
      }
    }
  }

  private resolveBossBladeClash(): void {
    this.boss.clashWindowTimer = 0;
    this.boss.pattern = 'idle';
    this.boss.voidArmor = false;
    this.boss.poise = this.boss.maxPoise;
    this.boss.staggerTimer = 4.6;
    this.boss.supernovaReady = true;
    this.supernovaCharge = 100;
    this.hitstopTimer = 0.065;
    this.triggerShake(14, 0.4);
    this.sfx.playBladeClash();
    const cx = (this.player.x + this.boss.x) * 0.5;
    const cy = this.player.y - 72;
    this.spawnBurst(cx, cy, '#ffd479', 36, 420);
    this.slashFX.push({
      x: cx,
      y: cy,
      angle: 0,
      radius: 220,
      life: 0.35,
      maxLife: 0.35,
      color: '#ffd479'
    });
    this.registerComboHit(5);
    this.addFloatText(cx, cy - 45, 'ANIME BLADE CLASH!!', '#ffd479', 1.45);
    this.pushComms('BLADE CLASH WON // BOSS STAGGERED 4.6s — UNLEASH EVERYTHING!');
    this.damageBoss(85, true, 100);
  }

  private castTimeFreeze(): void {
    if (this.domeCooldown > 0) return;
    this.domeActive = true;
    this.domeX = this.player.x;
    this.domeY = this.player.y - 54;
    this.domeRadius = 305 + this.upgrades.continuumBondLevel * 35;
    this.domeTimer = 4.2 + this.upgrades.continuumBondLevel * 0.8;
    this.domeCooldown = 5.0;
    this.player.karySwoopTimer = 0.6;
    this.sfx.playTimeFreeze();
    this.spawnBurst(this.player.karyX, this.player.karyY, '#ffe484', 16, 220);
    this.pushComms('CHRONO-STASIS // HIT FROZEN FOES TO STACK SPEARS');
  }

  private detonateAllChronoSpears(): void {
    for (let i = this.mimics.length - 1; i >= 0; i--) {
      const m = this.mimics[i];
      if (m.stasisDamage > 0) {
        const dmg = m.stasisDamage;
        m.stasisDamage = 0;
        m.spearAngles = [];
        this.addFloatText(m.x, m.y - 160, `STASIS BURST ${Math.round(dmg)}!`, '#ffd479', 1.2);
        this.damageMimic(i, dmg, true, true);
      }
    }
    if (this.boss.active && !this.boss.defeated && this.boss.stasisDamage > 0) {
      const dmg = this.boss.stasisDamage;
      this.boss.stasisDamage = 0;
      this.boss.spearAngles = [];
      this.addFloatText(
        this.boss.x + this.boss.maskOffsetX,
        this.boss.y + this.boss.maskOffsetY - 40,
        `STASIS BURST ${Math.round(dmg)}!`,
        '#ffd479',
        1.35
      );
      this.damageBoss(dmg, true, 32);
    }
  }

  private castSupernovaStrike(): void {
    if (this.supernovaCharge < 100 && !this.boss.supernovaReady) return;
    this.supernovaCharge = 0;
    this.boss.supernovaReady = false;
    this.hitstopTimer = 0.045;

    if (this.player.hero === 'vex') {
      this.slashFX.push({
        x: this.player.x,
        y: this.player.y - 54,
        angle: this.player.aimAngle,
        radius: 360,
        life: 0.34,
        maxLife: 0.34,
        color: '#ff4f79'
      });
      this.spawnBurst(this.player.x, this.player.y - 54, '#38f2ff', 30, 360);
      for (let i = this.mimics.length - 1; i >= 0; i--) {
        if (Math.hypot(this.mimics[i].x - this.player.x, this.mimics[i].y - this.player.y) < 430) {
          this.damageMimic(i, 175, true, true);
        }
      }
      if (this.boss.active && !this.boss.defeated) {
        this.damageBoss(195, true, 40);
      }
      this.pushComms('VEX // CRIMSON ECLIPSE SLASH OVERDRIVE!');
    } else {
      this.supernovaBeamTimer = 0.95;
      if (this.boss.active && !this.boss.defeated) {
        const targetX = this.boss.x + this.boss.maskOffsetX;
        const targetY = this.boss.y + this.boss.maskOffsetY;
        this.supernovaBeamAngle = Math.atan2(targetY - (this.player.y - 72), targetX - this.player.x);
        this.damageBoss(195, true, 40);
      } else {
        this.supernovaBeamAngle = this.player.aimAngle;
        for (let i = this.mimics.length - 1; i >= 0; i--) {
          if (Math.hypot(this.mimics[i].x - this.player.x, this.mimics[i].y - this.player.y) < 560) {
            this.damageMimic(i, 155, true, true);
          }
        }
      }
      this.pushComms('KAEL // SUPERNOVA OVERDRIVE!');
    }

    this.sfx.playSupernovaBeam();
    this.triggerShake(14, 0.52);
  }

  private spawnBurst(x: number, y: number, color: string, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.35 + Math.random() * 0.8);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 40,
        size: 2.8 + Math.random() * 4.0,
        life: 0.4 + Math.random() * 0.35,
        maxLife: 0.78,
        color,
        gravity: 360
      });
    }
  }

  private spawnShards(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.shards.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 240,
        vy: -240 - Math.random() * 140,
        age: 0
      });
    }
  }

  private damageCrystal(index: number, rawDmg: number): void {
    const c = this.crystals[index];
    if (!c) return;
    c.hp -= rawDmg;
    c.hitFlash = 0.14;
    this.spawnBurst(c.x, c.y - 24, '#5cecff', 8, 180);
    if (c.hp <= 0) {
      this.sfx.playMaskShatter();
      this.spawnBurst(c.x, c.y - 26, '#c8fbff', 20, 260);
      this.spawnShards(c.x, c.y - 22, c.shards);
      this.addFloatText(c.x, c.y - 45, `+${c.shards} SHARDS`, '#5cecff', 1.05);
      this.crystals.splice(index, 1);
    }
  }

  private damageMimic(index: number, rawDmg: number, bonusShatter: boolean, isMelee: boolean): void {
    const m = this.mimics[index];
    if (!m) return;

    // Wraith Odachi frontal guard deflects non-piercing ranged shots unless broken by Sword/Parry!
    if (m.archetype === 'wraith' && m.guardTimer > 0 && !isMelee && !bonusShatter) {
      this.sfx.playShieldBlock(false);
      this.addFloatText(m.x, m.y - 115, 'GUARDED! (USE SWORD)', '#ff8da8', 0.95);
      return;
    }

    if (m.archetype === 'wraith' && m.guardTimer > 0 && isMelee) {
      m.guardTimer = 0;
      m.state = 'STUNNED';
      m.stateTimer = 1.6;
      this.sfx.playBladeClash();
      this.addFloatText(m.x, m.y - 125, 'GUARD CRUSHED!', '#ffd479', 1.18);
    }

    // Weaver Aegis Shell absorbs damage first until shattered!
    if (m.aegisHp > 0 && !bonusShatter) {
      const aegisDmg = isMelee ? rawDmg * 1.45 : rawDmg;
      m.aegisHp = Math.max(0, m.aegisHp - aegisDmg);
      m.hitFlash = 0.12;
      this.addFloatText(m.x, m.y - 135, `AEGIS -${Math.round(aegisDmg)}`, '#d9a7ff', 0.95);
      if (m.aegisHp <= 0) {
        this.sfx.playMaskShatter();
        this.spawnBurst(m.x, m.y - 80, '#d9a7ff', 18, 250);
        this.addFloatText(m.x, m.y - 150, 'AEGIS SHATTERED!', '#ffd479', 1.15);
      }
      return;
    }

    if (m.frozen && !bonusShatter) {
      m.stasisDamage += rawDmg * 1.45;
      if (m.spearAngles.length < 10) m.spearAngles.push((Math.random() - 0.5) * 2.2);
      m.hitFlash = 0.1;
      this.registerComboHit(1);
      this.addFloatText(m.x, m.y - 140, `SPEAR +${Math.round(rawDmg)}`, '#ffd479', 0.95);
      return;
    }

    const mult = bonusShatter || m.state === 'STUNNED' ? 1.85 : 1.0;
    const total = Math.round(rawDmg * mult);
    m.hp -= total;
    m.hitFlash = 0.14;
    this.registerComboHit(1);
    this.addFloatText(
      m.x + (Math.random() - 0.5) * 20,
      m.y - 110 - m.neckExtension * 90,
      `${total}${mult > 1 ? ' CRIT!' : ''}`,
      mult > 1 ? '#ffd479' : '#eef4ff',
      mult > 1 ? 1.15 : 0.95
    );

    if (m.archetype === 'stalker' && m.state === 'STALK') this.triggerMimicFracture(m);

    if (m.hp <= 0) {
      this.hitstopTimer = 0.022;
      this.sfx.playMaskShatter();
      const maskY = m.y - 82 - m.neckExtension * 120;
      this.spawnBurst(m.x, maskY, '#fff3d1', 22, 300);
      this.spawnShards(m.x, m.y - 50, 4);
      this.supernovaCharge = Math.min(100, this.supernovaCharge + 18);
      this.mimics.splice(index, 1);
    }
  }

  private triggerMimicFracture(m: Mimic2D): void {
    if (m.state !== 'STALK') return;
    m.state = 'FRACTURE';
    m.stateTimer = 0.34;
    m.crackPopTimer = 0.8;
    this.sfx.playBambooCrack();
    this.triggerShake(4, 0.12);
    if (!this.shownCrackComms) {
      this.shownCrackComms = true;
      this.pushComms('BAMBOO-NECK FRACTURE // FREEZE [E] OR SHIELD PARRY [Q]!');
    }
  }

  private damageBoss(dmg: number, ignoreArmor = false, poiseGain = 8): void {
    if (!this.boss.active || this.boss.defeated) return;
    if (this.boss.frozen && !ignoreArmor) {
      this.boss.stasisDamage += dmg * 1.4;
      if (this.boss.spearAngles.length < 12) this.boss.spearAngles.push((Math.random() - 0.5) * 2.2);
      this.boss.hitFlash = 0.1;
      this.registerComboHit(1);
      return;
    }

    const staggerMult = this.boss.staggerTimer > 0 ? 1.4 : 1.0;
    const armorMult = this.boss.voidArmor && !ignoreArmor ? 0.28 : 1.0;
    const actual = Math.round(dmg * staggerMult * armorMult);
    this.boss.hp = Math.max(0, this.boss.hp - actual);
    this.boss.hitFlash = 0.14;
    this.supernovaCharge = Math.min(100, this.supernovaCharge + 6);
    this.registerComboHit(1);

    // Build Boss Stagger Poise (breaking 100 triggers 4.5s STAGGERED!)
    if (this.boss.staggerTimer <= 0) {
      this.boss.poise = Math.min(this.boss.maxPoise, this.boss.poise + poiseGain);
      if (this.boss.poise >= this.boss.maxPoise) {
        this.boss.poise = 0;
        this.boss.voidArmor = false;
        this.boss.staggerTimer = 4.5;
        this.boss.pattern = 'idle';
        this.boss.supernovaReady = true;
        this.supernovaCharge = 100;
        this.sfx.playMaskShatter();
        this.addFloatText(this.boss.x, this.boss.y - 210, 'POISE BROKEN! STAGGERED!', '#ffd479', 1.35);
      }
    }

    this.addFloatText(
      this.boss.x + this.boss.maskOffsetX + (Math.random() - 0.5) * 30,
      this.boss.y + this.boss.maskOffsetY - 24,
      this.boss.voidArmor && !ignoreArmor ? `${actual} ARMOR` : `${actual}`,
      ignoreArmor ? '#ffd479' : '#d9a7ff',
      ignoreArmor ? 1.25 : 1.0
    );

    // 3-Phase Progression: 100->65% (P1), 65->30% (P2), <=30% (P3)
    if (this.boss.phase === 1 && this.boss.hp <= this.boss.maxHp * 0.65) {
      this.boss.phase = 2;
      this.boss.voidArmor = true;
      this.sfx.playBambooCrack();
      this.triggerShake(11, 0.35);
      this.pushComms('BOSS PHASE 2 // ABYSSAL SHADOW STORM & ERUPTIONS!');
    } else if (this.boss.phase === 2 && this.boss.hp <= this.boss.maxHp * 0.3) {
      this.boss.phase = 3;
      this.boss.voidArmor = true;
      this.sfx.playBambooCrack();
      this.triggerShake(14, 0.45);
      this.pushComms('BOSS PHASE 3 // ABYSSAL CROWN — PREPARE FOR BLADE CLASHES!');
    }

    if (this.boss.hp <= 0 && !this.boss.defeated) {
      this.boss.defeated = true;
      this.boss.clashWindowTimer = 0;
      this.hitstopTimer = 0.05;
      this.sfx.playMaskShatter();
      this.triggerShake(15, 0.65);
      const maskX = this.boss.x + this.boss.maskOffsetX;
      const maskY = this.boss.y + this.boss.maskOffsetY;
      this.spawnBurst(maskX, maskY, '#fff8db', 40, 380);
      this.spawnShards(this.boss.x, this.boss.y - 80, 14);
      this.shockwaves = [];
      this.eruptions = [];
      this.projectiles = [];
      this.bossDefeatHoldTimer = 1.0;
      this.pushComms('STALKER SHATTERED // SKY BREACH TEARING OPEN!');
    }
  }

  private damagePlayer(dmg: number): void {
    if (this.player.invulnTimer > 0 || this.player.dashTimer > 0) return;
    if (this.boss.defeated && !this.endlessWaveActive) return;

    // Spherical Omni-Dodge & Auto-Reflect Shield Interception while active!
    if (this.player.shieldActive) {
      this.player.shieldReflectFlash = 0.26;
      if (this.boss.active && !this.boss.defeated && this.boss.clashWindowTimer > 0) {
        this.resolveBossBladeClash();
      }
      if (this.reflectCounterCooldown <= 0) {
        this.reflectCounterCooldown = 0.32;
        this.sfx.playShieldBlock(true);
        this.supernovaCharge = Math.min(100, this.supernovaCharge + 15);
        this.registerComboHit(2);
        this.spawnBurst(this.player.x, this.player.y - 56, '#8cf6ff', 10, 210);
        this.addFloatText(this.player.x, this.player.y - 116, 'OMNI-REFLECT!', '#8cf6ff', 1.2);
        this.fireReflectedBolt(this.player.x, this.player.y - 68, 82);
        for (let i = this.mimics.length - 1; i >= 0; i--) {
          const m = this.mimics[i];
          if (Math.hypot(m.x - this.player.x, m.y - this.player.y) <= 160) {
            m.state = 'STUNNED';
            m.stateTimer = 2.2;
            m.guardTimer = 0;
            this.damageMimic(i, 46, true, true);
          }
        }
      }
      return;
    }

    this.player.hp = Math.max(0, this.player.hp - dmg);
    this.player.invulnTimer = 0.72;
    this.player.plungeActive = false;
    this.comboCount = 0;
    this.sfx.playPlayerHit();
    this.triggerShake(8, 0.25);
    this.spawnBurst(this.player.x, this.player.y - 54, '#ff3e66', 14, 220);

    if (this.player.hp <= 0) {
      this.active = false;
      this.callbacks.onDefeat(this.stellarShards);
    }
  }

  private enterNextWorldPortal(): void {
    if (this.portalWarpTriggered) return;
    this.portalWarpTriggered = true;
    this.sfx.playRadiantChirp();
    this.callbacks.onEnterNextWorldPortal?.();
  }

  private isInsideDome(x: number, y: number): boolean {
    if (!this.domeActive) return false;
    return Math.hypot(x - this.domeX, y - this.domeY) <= this.domeRadius;
  }

  private loop = (now: number): void => {
    const frameDelta = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const rawDt = Math.min(frameDelta, 0.05);
    if (frameDelta > 0.001 && frameDelta <= 0.2) {
      this.fps = this.fps * 0.9 + (1 / frameDelta) * 0.1;
    }

    if (this.active) {
      if (!this.paused) {
        if (this.hitstopTimer > 0) {
          this.hitstopTimer -= rawDt;
        } else {
          this.accumulator += rawDt;
          let steps = 0;
          while (this.accumulator >= FIXED_DT && steps < 4) {
            this.fixedUpdate(FIXED_DT);
            this.accumulator -= FIXED_DT;
            steps++;
          }
        }
      }
      const interpAlpha = Math.max(0, Math.min(1, this.accumulator / FIXED_DT));
      const t0 = performance.now();
      this.render(rawDt, interpAlpha);
      const dtMs = performance.now() - t0;
      this.renderMs = this.renderMs * 0.85 + dtMs * 0.15;
      this.updateHUD();
    }

    if (this.active) {
      this.rafId = requestAnimationFrame(this.loop);
    }
  };

  private fixedUpdate(dt: number): void {
    this.elapsed += dt;
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.supernovaBeamTimer > 0) this.supernovaBeamTimer -= dt;
    if (this.bulletTimeTimer > 0) this.bulletTimeTimer -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.comboCount = 0;
    }

    if (this.player.x > 2800) this.diegeticRift.warmClimax();
    this.diegeticRift.update(dt, this.camX, this.viewW);

    if (this.climaxTriggered && this.particles.length < 150 && Math.random() < 0.4) {
      const cd = this.world.level.diegeticRifts.climax;
      this.particles.push({
        x: cd.x + Math.random() * cd.w,
        y: cd.y + Math.random() * cd.h,
        vx: -95 - Math.random() * 140,
        vy: 30 + (Math.random() - 0.5) * 90,
        size: 2.2 + Math.random() * 2.5,
        life: 0.75 + Math.random() * 0.5,
        maxLife: 1.25,
        color: Math.random() < 0.5 ? '#ff3b66' : '#5cecff',
        gravity: 90
      });
    }

    // Living black-shadow motes drifting off Boss & nearby Mimics
    if (this.boss.active && !this.boss.defeated && !this.boss.frozen && this.particles.length < 90 && Math.random() < 0.35) {
      const fromNeck = Math.random() < 0.42;
      const sx = fromNeck
        ? this.boss.x + this.boss.maskOffsetX * (0.25 + Math.random() * 0.75) + (Math.random() - 0.5) * 32
        : this.boss.x + (Math.random() - 0.5) * 165;
      const sy = fromNeck
        ? this.boss.y - 180 + (this.boss.maskOffsetY + 180) * Math.random()
        : this.boss.y - 14 - Math.random() * 175;
      this.particles.push({
        x: sx,
        y: sy,
        vx: (Math.random() - 0.5) * 68,
        vy: -38 - Math.random() * 72,
        size: 3.0 + Math.random() * 3.8,
        life: 0.55 + Math.random() * 0.5,
        maxLife: 1.05,
        color: Math.random() < 0.72 ? '#07030e' : '#7b2ce0',
        gravity: -65
      });
    }
    if (this.particles.length < 90 && this.mimics.length > 0 && Math.random() < 0.14) {
      const m = this.mimics[Math.floor(Math.random() * this.mimics.length)];
      if (!m.frozen && Math.abs(m.x - this.player.x) < 720) {
        this.particles.push({
          x: m.x + (Math.random() - 0.5) * 44,
          y: m.y - 12 - Math.random() * 88,
          vx: (Math.random() - 0.5) * 48,
          vy: -30 - Math.random() * 48,
          size: 2.5 + Math.random() * 2.8,
          life: 0.45 + Math.random() * 0.4,
          maxLife: 0.85,
          color: Math.random() < 0.75 ? '#07030e' : '#6526b8',
          gravity: -50
        });
      }
    }

    if ((this.player.x > 1880 && this.player.x < 3320) || (this.boss.active && !this.boss.defeated && this.boss.phase >= 2)) {
      if (this.gravitySurgeTimer > 0) {
        this.gravitySurgeTimer -= dt;
      } else {
        this.gravitySurgeCooldown -= dt;
        if (this.gravitySurgeCooldown <= 0) {
          this.gravitySurgeTimer = 3.5;
          this.gravitySurgeCooldown = 11.5;
          this.addFloatText(this.player.x, this.player.y - 125, 'GRAVITY SURGE // LOW-G', '#d9a7ff', 1.1);
        }
      }
    }

    const enemyDt = this.bulletTimeTimer > 0 ? dt * 0.26 : dt;

    this.domeCooldown = Math.max(0, this.domeCooldown - dt);
    this.shieldPulseCooldown = Math.max(0, this.shieldPulseCooldown - dt);
    this.reflectCounterCooldown = Math.max(0, this.reflectCounterCooldown - dt);
    this.player.dashCooldown = Math.max(0, this.player.dashCooldown - dt);
    this.player.tagCooldown = Math.max(0, this.player.tagCooldown - dt);
    this.player.invulnTimer = Math.max(0, this.player.invulnTimer - dt);
    this.player.fireCooldown = Math.max(0, this.player.fireCooldown - dt);
    this.player.slashArcTimer = Math.max(0, this.player.slashArcTimer - dt);
    this.player.phantomEdgeTimer = Math.max(0, this.player.phantomEdgeTimer - dt);
    this.player.karySwoopTimer = Math.max(0, this.player.karySwoopTimer - dt);
    this.player.coyoteTimer = Math.max(0, this.player.coyoteTimer - dt);
    this.player.jumpBufferTimer = Math.max(0, this.player.jumpBufferTimer - dt);
    this.player.shieldParryTimer = Math.max(0, this.player.shieldParryTimer - dt);
    this.player.shieldRegenDelay = Math.max(0, this.player.shieldRegenDelay - dt);
    this.player.shieldBrokenTimer = Math.max(0, this.player.shieldBrokenTimer - dt);
    this.player.shieldReflectFlash = Math.max(0, this.player.shieldReflectFlash - dt);

    if (this.player.meleeComboTimer > 0) {
      this.player.meleeComboTimer -= dt;
      if (this.player.meleeComboTimer <= 0) this.player.meleeComboStep = 0;
    }

    // Timed Spherical Omni-Dodge & Auto-Reflect Shield sustain & cooldown
    if (this.player.shieldTimer > 0) {
      this.player.shieldTimer = Math.max(0, this.player.shieldTimer - dt);
      this.player.shieldActive = this.player.shieldTimer > 0;
      this.player.shieldEnergy = (this.player.shieldTimer / Math.max(0.1, this.shieldMaxDuration)) * this.player.maxShieldEnergy;
      if (this.player.shieldTimer <= 0) {
        this.player.shieldCooldown = 4.8;
        this.player.shieldEnergy = 0;
      }
    } else if (this.player.shieldCooldown > 0) {
      this.player.shieldCooldown = Math.max(0, this.player.shieldCooldown - dt);
      this.player.shieldActive = false;
      this.player.shieldEnergy = (1 - this.player.shieldCooldown / 4.8) * this.player.maxShieldEnergy;
    } else {
      this.player.shieldActive = false;
      this.player.shieldEnergy = this.player.maxShieldEnergy;
    }

    if (this.domeActive) {
      this.domeTimer -= dt;
      if (this.domeTimer <= 0) {
        this.domeActive = false;
        this.detonateAllChronoSpears();
      }
    }

    for (const mp of this.movingPlatforms) {
      mp.prevX = mp.x;
      mp.prevY = mp.y;
      mp.x = mp.baseX + Math.sin(this.elapsed * mp.speed + mp.phase) * mp.ampX;
      mp.y = mp.baseY + Math.cos(this.elapsed * mp.speed + mp.phase) * mp.ampY;
    }

    this.player.prevX = this.player.x;
    this.player.prevY = this.player.y;

    const moveAxis =
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) +
      this.mobileMoveX;
    const clampedMove = Math.max(-1, Math.min(1, moveAxis));
    const maxSpeed = (this.player.hero === 'vex' ? 475 : 445) + this.upgrades.gravityBootsLevel * 40;

    if (this.player.dashTimer > 0) {
      this.player.dashTimer -= dt;
      this.player.vx = this.player.facing * (this.player.hero === 'vex' ? 1080 : 980);
      if (Math.random() < 0.78) {
        this.player.afterimages.push({
          x: this.player.x,
          y: this.player.y,
          facing: this.player.facing,
          alpha: 0.9,
          hero: this.player.hero
        });
      }
      if (this.player.hero === 'vex') {
        for (let i = this.mimics.length - 1; i >= 0; i--) {
          const m = this.mimics[i];
          if (Math.abs(m.x - this.player.x) < 44 && Math.abs(m.y - this.player.y) < 92 && m.hitFlash <= 0) {
            this.damageMimic(i, 38, false, true);
          }
        }
      }
    } else if (!this.player.plungeActive) {
      const targetVx = clampedMove * maxSpeed + (this.gravitySurgeTimer > 0 ? -42 : 0);
      const turning = clampedMove !== 0 && Math.sign(clampedMove) !== Math.sign(this.player.vx) && Math.abs(this.player.vx) > 25;
      const accel = this.player.grounded
        ? (clampedMove !== 0 ? (turning ? 7200 : 3400) : 3100)
        : (clampedMove !== 0 ? (turning ? 3800 : 2300) : 920);
      const delta = targetVx - this.player.vx;
      const maxStep = accel * dt;
      this.player.vx += Math.abs(delta) <= maxStep ? delta : Math.sign(delta) * maxStep;
      if (clampedMove !== 0) this.player.facing = clampedMove > 0 ? 1 : -1;
    } else {
      this.player.vx *= 0.85;
    }

    for (let i = this.player.afterimages.length - 1; i >= 0; i--) {
      this.player.afterimages[i].alpha -= dt * 5.2;
      if (this.player.afterimages[i].alpha <= 0) this.player.afterimages.splice(i, 1);
    }

    if (this.touchActive || this.touchAimActive) {
      this.applyTouchAutoAim();
    } else {
      const mouseWorldX = this.mouseLogicalX + this.camX;
      const mouseWorldY = this.mouseLogicalY + this.camY;
      this.player.aimAngle = Math.atan2(mouseWorldY - (this.player.y - 76), mouseWorldX - this.player.x);
      if (this.fireHeld) {
        this.player.facing = mouseWorldX >= this.player.x ? 1 : -1;
      }
    }

    if (this.player.jumpBufferTimer > 0 && !this.player.plungeActive) {
      if (this.player.grounded || this.player.coyoteTimer > 0) {
        this.player.vy = -730;
        this.player.grounded = false;
        this.player.coyoteTimer = 0;
        this.player.jumpBufferTimer = 0;
        this.player.jumpsLeft = this.player.maxJumps - 1;
        this.sfx.playJump(false);
      } else if (this.player.jumpsLeft > 0) {
        this.player.vy = -680;
        this.player.jumpsLeft--;
        this.player.jumpBufferTimer = 0;
        this.sfx.playJump(true);
        this.spawnBurst(this.player.x, this.player.y, '#5cecff', 9, 170);
      }
    }

    if (!this.player.plungeActive) {
      const baseGrav = this.gravitySurgeTimer > 0 ? 1380 : 1940;
      const grav = !this.player.grounded && Math.abs(this.player.vy) < 95 ? baseGrav * 0.58 : baseGrav;
      this.player.vy += grav * dt;
    }

    this.player.x = Math.max(35, Math.min(this.world.worldWidth - 45, this.player.x + this.player.vx * dt));
    this.player.y += this.player.vy * dt;

    if (this.player.grounded && Math.abs(this.player.vx) > 25) {
      this.player.walkPhase += dt * (Math.abs(this.player.vx) * 0.036);
    }

    let landed = false;
    const prevY = this.player.prevY;
    if (this.player.vy >= 0) {
      for (const p of this.world.platforms) {
        if (this.player.x + 16 >= p.x && this.player.x - 16 <= p.x + p.w) {
          if (prevY <= p.y + 14 && this.player.y >= p.y) {
            this.player.y = p.y;
            this.player.vy = 0;
            landed = true;
            break;
          }
        }
      }

      if (!landed) {
        for (const mp of this.movingPlatforms) {
          if (this.player.x + 16 >= mp.x && this.player.x - 16 <= mp.x + mp.w) {
            if (prevY <= mp.y + 16 && this.player.y >= mp.y) {
              this.player.y = mp.y;
              this.player.x += mp.x - mp.prevX;
              this.player.vy = 0;
              landed = true;
              break;
            }
          }
        }
      }

      if (!landed) {
        for (const met of this.meteors) {
          if (!met.frozen) continue;
          const topY = met.y - met.radius * 0.72;
          if (Math.abs(this.player.x - met.x) <= met.radius + 18) {
            if (prevY <= topY + 20 && this.player.y >= topY) {
              this.player.y = topY;
              this.player.vy = 0;
              landed = true;
              if (!this.shownFrozenJumpComms) {
                this.shownFrozenJumpComms = true;
                this.domeCooldown = Math.max(0, this.domeCooldown - 1.5);
                this.pushComms('CHRONO-VAULT // DOUBLE-JUMP ACROSS TO SPIRE!');
              }
              break;
            }
          }
        }
      }
    }

    if (landed) {
      if (this.player.plungeActive) {
        this.player.plungeActive = false;
        this.executePlungeImpact();
      }
      this.player.grounded = true;
      this.player.coyoteTimer = 0.13;
      this.player.jumpsLeft = this.player.maxJumps;
    } else {
      this.player.grounded = false;
    }

    for (const g of this.world.level.voidGeysers) {
      if (Math.abs(this.player.x - g.x) < 30 && Math.abs(this.player.y - g.y) < 30 && this.player.vy >= -200) {
        this.player.plungeActive = false;
        this.player.vy = g.boostVy;
        this.player.grounded = false;
        this.player.jumpsLeft = this.player.maxJumps - 1;
        this.sfx.playJump(true);
        this.spawnBurst(g.x, g.y - 12, '#5cecff', 14, 230);
      }
    }

    for (const cp of this.checkpoints) {
      if (!cp.activated && Math.hypot(this.player.x - cp.x, this.player.y - cp.y) < 62) {
        cp.activated = true;
        this.respawnX = cp.x;
        this.respawnY = cp.y;
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 25);
        this.sfx.playShardPickup();
        this.spawnBurst(cp.x, cp.y - 52, '#4af2a1', 18, 220);
        this.addFloatText(cp.x, cp.y - 84, `CHECKPOINT: ${cp.label} (+25 HP)`, '#4af2a1', 1.05);
        this.pushComms(`ANCHOR SAVED // ${cp.label}`);
      }
    }

    if (this.player.y > this.world.logicalHeight + 90) {
      this.player.plungeActive = false;
      this.player.x = this.respawnX;
      this.player.y = this.respawnY - 24;
      this.player.vx = 0;
      this.player.vy = 0;
      this.damagePlayer(10);
      this.pushComms('ANCHOR RESCUE // RETURNED TO LAST CHECKPOINT');
    }

    // Verlet cloth + Kary trail
    const coatRootX = this.player.x - this.player.facing * 6;
    const coatRootY = this.player.y - 56;
    this.player.coatPoints[0] = { x: coatRootX, y: coatRootY };
    for (let i = 1; i < this.player.coatPoints.length; i++) {
      const prev = this.player.coatPoints[i - 1];
      const cur = this.player.coatPoints[i];
      const targetX = prev.x - this.player.facing * 14 - this.player.vx * 0.015;
      const targetY = prev.y + 7 + Math.sin(this.elapsed * 9 + i) * 3;
      cur.x += (targetX - cur.x) * Math.min(1, dt * 18);
      cur.y += (targetY - cur.y) * Math.min(1, dt * 18);
    }

    const targetKaryX = this.player.shieldActive
      ? this.player.x - this.player.facing * 38
      : this.player.x + (this.player.karySwoopTimer > 0 ? this.player.facing * 54 : -this.player.facing * 44);
    const targetKaryY = this.player.shieldActive
      ? this.player.y - 98 + Math.sin(this.elapsed * 4.2) * 5
      : this.player.y - 114 + Math.sin(this.elapsed * 3.5) * 9;
    this.player.karyX += (targetKaryX - this.player.karyX) * Math.min(1, dt * 16);
    this.player.karyY += (targetKaryY - this.player.karyY) * Math.min(1, dt * 16);
    this.player.karyTrail.unshift({ x: this.player.karyX, y: this.player.karyY });
    if (this.player.karyTrail.length > 8) this.player.karyTrail.pop();

    // Responsive Camera framing ground + Boss/Rift inside any viewport ratio!
    const targetCamX = Math.max(
      0,
      Math.min(this.world.worldWidth - this.viewW, this.player.x - this.viewW * 0.31 + this.player.facing * 75)
    );
    const baseCamY = this.world.groundY - this.viewH * 0.81;
    const targetCamY = Math.max(-420, Math.min(45, baseCamY + (this.player.y - this.world.groundY) * 0.14));
    this.camX += (targetCamX - this.camX) * Math.min(1, dt * 14);
    this.camY += (targetCamY - this.camY) * Math.min(1, dt * 10);

    if (this.fireHeld) this.tryPrimaryAttack();

    if (!this.crossedDormThreshold && this.player.x >= this.world.level.diegeticRifts.dorm.portalTriggerX) {
      this.crossedDormThreshold = true;
      this.respawnX = 545;
      this.respawnY = this.world.groundY;
      this.sfx.playRadiantChirp();
      this.spawnBurst(this.player.x, this.player.y - 54, '#ffd479', 26, 260);
      this.addFloatText(this.player.x, this.player.y - 125, 'ENTERED ANDROMEDA // ASTRAEA-9!', '#ffd479', 1.3);
      this.pushComms('KARY // BATTLE STALKERS, WRAITHS & WEAVERS TO REACH SPIRE!');
      this.callbacks.onDormThresholdCrossed?.();
    }

    if (!this.shownChasmComms && this.player.x > 1860) {
      this.shownChasmComms = true;
      this.pushComms('METEOR CHASM // FREEZE METEORS [E] OR POGO-SLASH DOWN!');
    }

    if (!this.boss.active && !this.boss.defeated && this.player.x >= this.world.level.bossTriggerX) {
      this.boss.active = true;
      this.elBossWrap.classList.remove('hidden');
      if (!this.bossIntroShown) {
        this.bossIntroShown = true;
        this.callbacks.onBossZoneEntered();
      }
      this.pushComms('THE HOLLOW STALKER // [Q] SHIELD • SWORD CLASH • BUILD POISE!');
    }

    if (this.climaxTriggered && !this.portalWarpTriggered && this.player.x >= this.world.level.diegeticRifts.climax.portalTriggerX) {
      this.enterNextWorldPortal();
    }

    const nearRift = this.getActiveRiftKind();
    if (nearRift !== this.lastReportedNearRift || this.climaxTriggered !== this.lastReportedClimaxOpen) {
      this.lastReportedNearRift = nearRift;
      this.lastReportedClimaxOpen = this.climaxTriggered;
      this.callbacks.onRiftProximityChange?.(nearRift, this.climaxTriggered);
    }

    this.updateMeteors(enemyDt);
    this.updateMimics(enemyDt);
    this.updateBoss(enemyDt);
    this.updateEruptions(enemyDt);
    this.updateProjectilesAndShards(dt, enemyDt);

    for (const c of this.crystals) {
      if (c.hitFlash > 0) c.hitFlash = Math.max(0, c.hitFlash - dt);
    }

    for (let i = this.slashFX.length - 1; i >= 0; i--) {
      this.slashFX[i].life -= dt;
      if (this.slashFX[i].life <= 0) this.slashFX.splice(i, 1);
    }

    for (let i = this.floatTexts.length - 1; i >= 0; i--) {
      const ft = this.floatTexts[i];
      ft.life -= dt;
      ft.y += ft.vy * dt;
      if (ft.life <= 0) this.floatTexts.splice(i, 1);
    }

    if (this.boss.defeated && !this.climaxTriggered) {
      this.bossDefeatHoldTimer -= dt;
      if (this.bossDefeatHoldTimer <= 0) {
        this.climaxTriggered = true;
        this.elBossWrap.classList.add('hidden');
        void this.diegeticRift.openClimaxRift(!this.sfx.muted);
        this.callbacks.onVictory(this.stellarShards);
        this.pushComms('SKY BREACH OPEN // WALK RIGHT TO LEAP OR LAUNCH [∞ WAVES]!');
      }
    }

    if (this.endlessWaveActive && this.mimics.length === 0) {
      this.waveCooldown -= dt;
      if (this.waveCooldown <= 0) {
        this.waveCooldown = 2.0;
        this.spawnEndlessWave();
      }
    }
  }

  private executePlungeImpact(): void {
    this.sfx.playShockwaveSlam();
    this.triggerShake(10, 0.25);
    this.spawnBurst(this.player.x, this.player.y - 8, '#ffd479', 22, 310);
    this.slashFX.push({
      x: this.player.x,
      y: this.player.y - 12,
      angle: 0,
      radius: 175,
      life: 0.25,
      maxLife: 0.25,
      color: '#ffd479'
    });
    const plungeDmg = 62 + this.upgrades.cosmicHeartLevel * 12;
    for (let i = this.mimics.length - 1; i >= 0; i--) {
      if (Math.hypot(this.mimics[i].x - this.player.x, this.mimics[i].y - this.player.y) < 195) {
        this.damageMimic(i, plungeDmg, true, true);
      }
    }
    for (let ci = this.crystals.length - 1; ci >= 0; ci--) {
      if (Math.hypot(this.crystals[ci].x - this.player.x, this.crystals[ci].y - this.player.y) < 185) {
        this.damageCrystal(ci, plungeDmg);
      }
    }
    if (this.boss.active && !this.boss.defeated && Math.hypot(this.boss.x - this.player.x, this.boss.y - this.player.y) < 220) {
      this.damageBoss(plungeDmg, true, 20);
    }
  }

  private updateMeteors(dt: number): void {
    this.meteorSpawnTimer -= dt;
    const inChasm = this.player.x > 1800 && this.player.x < 3320;
    const inCombat = this.player.x > 520 && (!this.climaxTriggered || this.endlessWaveActive);
    if (inCombat && this.meteorSpawnTimer <= 0 && this.meteors.length < 7) {
      this.meteorSpawnTimer = inChasm ? 0.9 : 1.75;
      const targetX = inChasm ? 2100 + Math.random() * 1050 : this.camX + 340 + Math.random() * 760;
      this.meteors.push({
        x: targetX + 180,
        y: -50,
        vx: -105,
        vy: 315 + Math.random() * 75,
        radius: 32 + Math.random() * 10,
        frozen: false,
        isBossBoulder: false,
        rot: 0
      });
    }

    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.frozen = this.isInsideDome(m.x, m.y);
      if (m.frozen) continue;

      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.rot += dt * 3.2;

      // Auto-reflect incoming meteors & Boss boulders when spherical bubble shield is active!
      if (this.player.shieldActive && Math.hypot(m.x - this.player.x, m.y - (this.player.y - 56)) < m.radius + 94) {
        this.player.shieldReflectFlash = 0.28;
        this.sfx.playShieldBlock(true);
        this.spawnBurst(m.x, m.y, '#8cf6ff', 14, 240);
        this.spawnShards(m.x, m.y, 2);
        this.fireReflectedBolt(m.x, m.y, 96, -m.vx, -m.vy);
        this.registerComboHit(2);
        this.addFloatText(m.x, m.y - 24, 'METEOR REFLECTED!', '#8cf6ff', 1.2);
        this.meteors.splice(i, 1);
        continue;
      }

      const overGround = m.x <= 1880 || m.x >= 3320;
      if (overGround && m.y + m.radius >= this.world.groundY) {
        this.sfx.playMeteorImpact();
        this.spawnBurst(m.x, this.world.groundY - 10, '#ff8828', 14, 240);
        if (Math.hypot(m.x - this.player.x, this.world.groundY - this.player.y) < m.radius * 2.1) {
          this.damagePlayer(m.isBossBoulder ? 20 : 14);
        }
        this.meteors.splice(i, 1);
        continue;
      }

      if (m.y > this.world.logicalHeight + 120) this.meteors.splice(i, 1);
    }
  }

  private updateMimics(dt: number): void {
    for (const m of this.mimics) {
      m.hitFlash = Math.max(0, m.hitFlash - dt);
      m.crackPopTimer = Math.max(0, m.crackPopTimer - dt);
      m.guardTimer = Math.max(0, m.guardTimer - dt);
      m.dashSlashTimer = Math.max(0, m.dashSlashTimer - dt);
      m.lungeTelegraph = Math.max(0, m.lungeTelegraph - dt);
      m.lungeStrike = Math.max(0, m.lungeStrike - dt);

      const maskY = m.y - 82 - m.neckExtension * 124;
      m.frozen = this.isInsideDome(m.x, m.y - 50) || this.isInsideDome(m.x, maskY);
      if (m.frozen) continue;

      const dx = this.player.x - m.x;
      const absDx = Math.abs(dx);
      m.facing = dx >= 0 ? 1 : -1;

      if (m.state === 'STUNNED') {
        m.stateTimer -= dt;
        if (m.stateTimer <= 0) m.state = 'LUNGE';
        continue;
      }

      if (m.archetype === 'wraith') {
        // Void Blade Duelist AI: sprint, raise blade guard, execute Crimson Iaido Dash-Slash!
        if (m.dashSlashTimer > 0) {
          if (m.dashSlashTimer < 0.25) {
            m.x += m.facing * 520 * dt;
            if (Math.abs(this.player.x - m.x) < 75 && Math.abs(this.player.y - m.y) < 88) {
              this.damagePlayer(16);
            }
          }
        } else {
          if (absDx < 580 && absDx > 95) m.x += m.facing * 150 * dt;
          m.attackCooldown -= dt;
          if (m.attackCooldown <= 0 && absDx < 540) {
            if (absDx > 190 && Math.random() < 0.45) {
              m.guardTimer = 1.25;
              m.attackCooldown = 1.4;
            } else {
              m.dashSlashTimer = 0.58; // 0.33s telegraph crouch -> 0.25s fast crimson dash-slash
              m.attackCooldown = 2.0;
            }
          }
        }
        continue;
      }

      if (m.archetype === 'weaver') {
        // Abyssal Aegis Weaver AI: keep distance, cast Floor Eruption Sigils + Void Orbs
        if (absDx < 220) m.x -= m.facing * 75 * dt;
        else if (absDx > 480 && absDx < 700) m.x += m.facing * 85 * dt;
        m.attackCooldown -= dt;
        if (m.attackCooldown <= 0 && absDx < 680) {
          if (Math.random() < 0.52) {
            this.eruptions.push({
              x: this.player.x,
              y: this.world.groundY,
              timer: 0.85,
              activeTimer: 0.45,
              width: 66,
              damage: 16,
              hitPlayer: false
            });
          } else {
            const ang = Math.atan2(this.player.y - 56 - (m.y - 105), this.player.x - m.x);
            this.projectiles.push({
              x: m.x,
              y: m.y - 105,
              vx: Math.cos(ang) * 410,
              vy: Math.sin(ang) * 410,
              fromPlayer: false,
              damage: 12,
              radius: 11,
              life: 3.0
            });
          }
          m.attackCooldown = 2.25;
        }
        continue;
      }

      // Bamboo-Neck Void Stalker AI
      if (m.state === 'STALK') {
        if (absDx < 520 && absDx > 48) m.x += m.facing * 98 * dt;
        if (absDx <= 290) this.triggerMimicFracture(m);
      } else if (m.state === 'FRACTURE') {
        m.stateTimer -= dt;
        if (m.stateTimer <= 0) {
          m.neckExtension = Math.min(1, m.neckExtension + dt * 4.8);
          if (m.neckExtension >= 1) {
            m.state = 'LUNGE';
            m.attackCooldown = 0.9;
          }
        }
      } else if (m.state === 'LUNGE') {
        m.neckExtension = Math.min(1, m.neckExtension + dt * 4);
        if (absDx > 135 && absDx < 580 && m.lungeTelegraph <= 0) {
          m.x += m.facing * 125 * dt;
        }
        m.attackCooldown -= dt;
        if (m.attackCooldown <= 0 && absDx < 640) {
          if (absDx < 145) {
            m.lungeTelegraph = 0.35;
            m.attackCooldown = 1.9;
          } else {
            const origY = m.y - 84 - m.neckExtension * 124;
            const ang = Math.atan2(this.player.y - 56 - origY, this.player.x - m.x);
            for (const off of [-0.14, 0.14]) {
              this.projectiles.push({
                x: m.x,
                y: origY,
                vx: Math.cos(ang + off) * 430,
                vy: Math.sin(ang + off) * 430,
                fromPlayer: false,
                damage: 11,
                radius: 10,
                life: 2.8
              });
            }
            m.attackCooldown = 2.1 + Math.random() * 0.6;
          }
        }

        if (m.lungeTelegraph > 0 && m.lungeTelegraph - dt <= 0) {
          m.lungeStrike = 0.22;
          if (Math.abs(this.player.x - m.x) < 135 && Math.abs(this.player.y - m.y) < 110) {
            this.damagePlayer(15);
          }
        }
      }
    }
  }

  private updateBoss(dt: number): void {
    // Always advance active Boss & reflected shockwaves cleanly!
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      if (!this.isInsideDome(sw.x, sw.y)) sw.x += sw.vx * dt;
      sw.life -= dt;
      if (sw.reflected) {
        if (this.boss.active && !this.boss.defeated && Math.abs(sw.x - this.boss.x) < 78) {
          this.damageBoss(95, true, 32);
          this.spawnBurst(sw.x, sw.y - 24, '#8cf6ff', 16, 260);
          this.shockwaves.splice(i, 1);
          continue;
        }
        let hitMimic = false;
        for (let mi = this.mimics.length - 1; mi >= 0; mi--) {
          if (Math.abs(sw.x - this.mimics[mi].x) < 48) {
            this.damageMimic(mi, 95, true, true);
            hitMimic = true;
          }
        }
        if (hitMimic) {
          this.shockwaves.splice(i, 1);
          continue;
        }
      } else if (
        this.player.shieldActive &&
        Math.abs(sw.x - this.player.x) < 96 &&
        this.player.y > sw.y - sw.height - 75
      ) {
        sw.reflected = true;
        sw.vx = -sw.vx * 1.45;
        sw.life = 2.6;
        this.player.shieldReflectFlash = 0.28;
        this.sfx.playShieldBlock(true);
        this.registerComboHit(2);
        this.addFloatText(this.player.x, this.player.y - 108, 'WAVE REFLECTED!', '#8cf6ff', 1.2);
        continue;
      } else if (Math.abs(sw.x - this.player.x) < 28 && this.player.y > sw.y - sw.height) {
        this.damagePlayer(15);
        this.shockwaves.splice(i, 1);
        continue;
      }
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }

    if (!this.boss.active || this.boss.defeated) return;
    this.boss.hitFlash = Math.max(0, this.boss.hitFlash - dt);
    this.boss.staggerTimer = Math.max(0, this.boss.staggerTimer - dt);
    this.boss.clashWindowTimer = Math.max(0, this.boss.clashWindowTimer - dt);

    const maskX = this.boss.x + this.boss.maskOffsetX;
    const maskY = this.boss.y + this.boss.maskOffsetY;
    this.boss.frozen = this.isInsideDome(maskX, maskY) || this.isInsideDome(this.boss.x, this.boss.y - 95);
    if (this.boss.frozen) return;

    this.boss.swayPhase += dt * (this.boss.phase === 3 ? 3.2 : this.boss.phase === 2 ? 2.6 : 1.9);

    if (this.boss.staggerTimer > 0) {
      // Mask lowers cleanly to strike height while staying clear of the cloak
      this.boss.maskOffsetX += (-148 - this.boss.maskOffsetX) * Math.min(1, dt * 8);
      this.boss.maskOffsetY += (-158 - this.boss.maskOffsetY) * Math.min(1, dt * 8);
      return;
    }

    if (this.boss.pattern === 'clash') {
      this.boss.patternTimer -= dt;
      this.boss.maskOffsetX += (this.player.x + 115 - this.boss.x - this.boss.maskOffsetX) * Math.min(1, dt * 10);
      this.boss.maskOffsetY += (-142 - this.boss.maskOffsetY) * Math.min(1, dt * 10);
      if (this.boss.patternTimer <= 0) {
        if (this.boss.clashWindowTimer > 0) {
          this.boss.clashWindowTimer = 0;
          this.damagePlayer(22);
        }
        this.boss.pattern = 'idle';
      }
    } else if (this.boss.pattern === 'slam') {
      this.boss.patternTimer -= dt;
      if (this.boss.patternTimer > 0.7) {
        this.boss.maskOffsetY += (-188 - this.boss.maskOffsetY) * Math.min(1, dt * 12);
        this.boss.maskOffsetX += (-168 - this.boss.maskOffsetX) * Math.min(1, dt * 12);
      } else if (this.boss.patternTimer <= 0) {
        this.boss.pattern = 'idle';
      }
    } else if (this.boss.pattern === 'scythe') {
      this.boss.patternTimer -= dt;
      if (this.boss.patternTimer <= 0.35 && this.boss.patternTimer > 0) {
        if (this.player.x > this.boss.x - 520 && this.player.x < this.boss.x && this.player.y > this.boss.y - 115) {
          this.damagePlayer(18);
        }
      } else if (this.boss.patternTimer <= 0) {
        this.boss.pattern = 'idle';
      }
    } else if (this.boss.pattern === 'laser') {
      this.boss.patternTimer -= dt;
      if (this.boss.patternTimer <= 0.75 && this.boss.patternTimer > 0) {
        this.boss.laserSweepAngle -= dt * (this.boss.phase === 3 ? 0.85 : 0.65);
        const dx = this.player.x - maskX;
        const dy = this.player.y - 54 - maskY;
        const dist = Math.hypot(dx, dy);
        const angleToPlayer = Math.atan2(dy, dx);
        const diff = Math.abs(
          Math.atan2(
            Math.sin(angleToPlayer - this.boss.laserSweepAngle),
            Math.cos(angleToPlayer - this.boss.laserSweepAngle)
          )
        );
        if (dist < 1050 && diff < 0.065) {
          this.damagePlayer(18);
        }
      } else if (this.boss.patternTimer <= 0) {
        this.boss.pattern = 'idle';
      }
    } else {
      const baseH = this.boss.phase >= 2 ? -305 : -286;
      const targetX = -148 + Math.sin(this.boss.swayPhase) * 28;
      const targetY = baseH + Math.cos(this.boss.swayPhase * 1.3) * 18;
      this.boss.maskOffsetX += (targetX - this.boss.maskOffsetX) * Math.min(1, dt * 6);
      this.boss.maskOffsetY += (targetY - this.boss.maskOffsetY) * Math.min(1, dt * 6);
    }

    this.boss.attackTimer -= dt;
    if (this.boss.attackTimer <= 0 && this.boss.pattern === 'idle') {
      const roll = Math.random();
      if (this.boss.phase >= 2 && roll < 0.22) {
        // Execution Blade Clash Window!
        this.boss.pattern = 'clash';
        this.boss.patternTimer = 0.82;
        this.boss.clashWindowTimer = 0.8;
        this.sfx.playBambooCrack();
        this.pushComms('⚔ BLADE CLASH INCOMING! PRESS [LMB] SWORD OR [Q] SHIELD!');
      } else if (roll < 0.42) {
        // Titan Slam + Shockwave
        this.boss.pattern = 'slam';
        this.boss.patternTimer = 1.25;
        this.sfx.playShockwaveSlam();
        this.triggerShake(8, 0.25);
        this.shockwaves.push({
          x: this.boss.x - 50,
          y: this.world.groundY,
          vx: -480,
          width: 34,
          height: 36,
          life: 2.5
        });
      } else if (roll < 0.62) {
        // Pendulum Horizontal Scythe Sweep (jump or dodge or block!)
        this.boss.pattern = 'scythe';
        this.boss.patternTimer = 1.15;
        this.sfx.playSwordSlash(1);
      } else if (roll < 0.82) {
        // 5-Orb Void Fan (slice or Shield Parry!)
        const baseAng = Math.atan2(this.player.y - 56 - maskY, this.player.x - maskX);
        const offsets = this.boss.phase >= 2 ? [-0.36, -0.18, 0, 0.18, 0.36] : [-0.24, -0.08, 0.08, 0.24];
        for (const off of offsets) {
          this.projectiles.push({
            x: maskX,
            y: maskY,
            vx: Math.cos(baseAng + off) * 450,
            vy: Math.sin(baseAng + off) * 450,
            fromPlayer: false,
            damage: 12,
            radius: 12,
            life: 2.8
          });
        }
      } else if (this.boss.phase >= 2 && roll < 0.92) {
        // Abyssal Floor Eruptions spanning around player
        for (let k = -1; k <= 1; k++) {
          this.eruptions.push({
            x: Math.max(3360, Math.min(4400, this.player.x + k * 145)),
            y: this.world.groundY,
            timer: 0.95,
            activeTimer: 0.5,
            width: 68,
            damage: 17,
            hitPlayer: false
          });
        }
      } else {
        this.boss.pattern = 'laser';
        this.boss.patternTimer = 1.5;
        this.boss.laserSweepAngle = Math.PI - 0.12;
      }
      this.boss.attackTimer = this.boss.phase === 3 ? 1.45 : this.boss.phase === 2 ? 1.7 : 2.0;
    }

    if (this.boss.phase >= 2) {
      this.boss.boulderTimer -= dt;
      if (this.boss.boulderTimer <= 0) {
        this.boss.boulderTimer = this.boss.phase === 3 ? 1.9 : 2.5;
        this.meteors.push({
          x: 3560 + Math.random() * 440,
          y: -60,
          vx: -35,
          vy: 295,
          radius: 44,
          frozen: false,
          isBossBoulder: true,
          rot: 0
        });
      }
    }
  }

  private updateEruptions(dt: number): void {
    for (let i = this.eruptions.length - 1; i >= 0; i--) {
      const er = this.eruptions[i];
      if (er.timer > 0) {
        er.timer -= dt;
      } else {
        if (er.activeTimer === 0.45 || er.activeTimer === 0.5) {
          this.sfx.playShockwaveSlam();
          this.spawnBurst(er.x, er.y - 20, '#ff3e66', 10, 220);
        }
        er.activeTimer -= dt;
        if (!er.hitPlayer && Math.abs(this.player.x - er.x) < er.width * 0.5 && this.player.y > er.y - 125) {
          er.hitPlayer = true;
          this.damagePlayer(er.damage);
        }
        if (er.activeTimer <= 0) {
          this.eruptions.splice(i, 1);
        }
      }
    }
  }

  private updateProjectilesAndShards(playerDt: number, enemyDt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      if (!pr.fromPlayer && this.isInsideDome(pr.x, pr.y)) continue;

      const stepDt = pr.fromPlayer ? playerDt : enemyDt;
      pr.life -= stepDt;
      pr.x += pr.vx * stepDt;
      pr.y += pr.vy * stepDt;

      if (pr.fromPlayer) {
        let consumed = false;
        for (let mi = this.mimics.length - 1; mi >= 0; mi--) {
          const m = this.mimics[mi];
          const maskY = m.y - 82 - m.neckExtension * 124;
          const hitMask = m.neckExtension > 0.25 && Math.hypot(pr.x - m.x, pr.y - maskY) < 38;
          const hitBody = Math.hypot(pr.x - m.x, pr.y - (m.y - 52)) < 36;
          if (hitMask || hitBody) {
            this.spawnBurst(pr.x, pr.y, pr.parried ? '#4af2a1' : '#ffd55c', 8, 170);
            this.damageMimic(mi, pr.damage, Boolean(pr.parried || pr.isPiercing), false);
            if (!pr.isPiercing) {
              this.projectiles.splice(i, 1);
              consumed = true;
              break;
            }
          }
        }
        if (consumed) continue;

        for (let ci = this.crystals.length - 1; ci >= 0; ci--) {
          const c = this.crystals[ci];
          if (Math.hypot(pr.x - c.x, pr.y - (c.y - 24)) < 34) {
            this.damageCrystal(ci, pr.damage);
            if (!pr.isPiercing) {
              this.projectiles.splice(i, 1);
              consumed = true;
              break;
            }
          }
        }
        if (consumed) continue;

        if (this.boss.active && !this.boss.defeated) {
          const maskX = this.boss.x + this.boss.maskOffsetX;
          const maskY = this.boss.y + this.boss.maskOffsetY;
          const hitMask = Math.hypot(pr.x - maskX, pr.y - maskY) < 56;
          const hitBody = Math.hypot(pr.x - this.boss.x, pr.y - (this.boss.y - 105)) < 74;
          if (hitMask || hitBody) {
            this.spawnBurst(pr.x, pr.y, hitMask ? '#ffe484' : '#b66cff', 9, 180);
            this.damageBoss(hitMask ? pr.damage * 1.35 : pr.damage * 0.75, Boolean(pr.parried), 6);
            this.projectiles.splice(i, 1);
            continue;
          }
        }
      } else {
        const hitDist = this.player.shieldActive ? 98 : 26;
        if (Math.hypot(pr.x - this.player.x, pr.y - (this.player.y - 56)) < hitDist) {
          if (this.player.shieldActive) {
            this.player.shieldReflectFlash = 0.26;
            this.sfx.playShieldBlock(true);
            this.supernovaCharge = Math.min(100, this.supernovaCharge + 12);
            this.registerComboHit(2);
            let rx = -pr.vx;
            let ry = -pr.vy;
            if (this.boss.active && !this.boss.defeated) {
              rx = this.boss.x + this.boss.maskOffsetX - pr.x;
              ry = this.boss.y + this.boss.maskOffsetY - pr.y;
            } else if (this.mimics.length > 0) {
              let best = this.mimics[0];
              let bestD = Infinity;
              for (const m of this.mimics) {
                const d = Math.hypot(m.x - pr.x, m.y - 60 - pr.y);
                if (d < bestD) {
                  bestD = d;
                  best = m;
                }
              }
              rx = best.x - pr.x;
              ry = best.y - 64 - pr.y;
            }
            const rLen = Math.max(1e-4, Math.hypot(rx, ry));
            pr.fromPlayer = true;
            pr.parried = true;
            pr.isPiercing = true;
            pr.vx = (rx / rLen) * 1140;
            pr.vy = (ry / rLen) * 1140;
            pr.damage = 84;
            pr.life = 1.9;
            this.addFloatText(pr.x, pr.y - 18, 'ORB REFLECTED!', '#8cf6ff', 1.15);
            continue;
          }
          this.damagePlayer(pr.damage);
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      if (pr.life <= 0) this.projectiles.splice(i, 1);
    }

    for (let i = this.shards.length - 1; i >= 0; i--) {
      const s = this.shards[i];
      s.age += playerDt;
      s.vy += 880 * playerDt;
      s.x += s.vx * playerDt;
      s.y += s.vy * playerDt;
      if (s.y > this.world.groundY - 12 && (s.x <= 1880 || s.x >= 3320)) {
        s.y = this.world.groundY - 12;
        s.vy *= -0.4;
        s.vx *= 0.75;
      }
      const dist = Math.hypot(s.x - this.player.x, s.y - (this.player.y - 46));
      if (dist < 240 && s.age > 0.15) {
        const a = Math.atan2(this.player.y - 46 - s.y, this.player.x - s.x);
        s.x += Math.cos(a) * 520 * playerDt;
        s.y += Math.sin(a) * 520 * playerDt;
      }
      if (dist < 34) {
        this.stellarShards++;
        this.callbacks.onShardChange?.(this.stellarShards);
        this.sfx.playShardPickup();
        this.shards.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= playerDt;
      pt.vy += (pt.gravity ?? 0) * playerDt;
      pt.x += pt.vx * playerDt;
      pt.y += pt.vy * playerDt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
  }

  private render(dt: number, interpAlpha: number): void {
    const ctx = this.ctx;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const vw = Math.max(320, window.innerWidth || 1280);
    const vh = Math.max(240, window.innerHeight || 720);
    const cw = Math.floor(vw * dpr);
    const ch = Math.floor(vh * dpr);
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }

    this.syncViewportMetrics();

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#060412';
    ctx.fillRect(0, 0, cw, ch);

    ctx.translate(this.renderOffsetX, this.renderOffsetY - this.camY * this.renderScale);
    ctx.scale(this.renderScale, this.renderScale);

    if (this.shakeTimer > 0) {
      ctx.translate(
        (Math.random() - 0.5) * this.shakeStrength * 2,
        (Math.random() - 0.5) * this.shakeStrength * 2
      );
    }

    // Background fills dynamic viewW x viewH across desktop landscape & mobile portrait
    const drawBottom = Math.max(this.viewH, this.camY + this.viewH + 80);
    this.world.drawBackground(ctx, this.camX, this.elapsed, this.boss.defeated, this.gravitySurgeTimer > 0, this.viewW, this.viewH, this.camY);

    this.diegeticRift.drawDormRift(ctx, this.camX, this.world.groundY, this.elapsed, this.viewW);
    this.diegeticRift.drawClimaxRift(ctx, this.camX, this.world.groundY, this.elapsed, this.viewW);

    this.world.drawForeground(
      ctx,
      this.camX,
      this.elapsed,
      dt,
      this.boss.defeated,
      this.movingPlatforms,
      this.checkpoints,
      this.crystals,
      this.viewW,
      drawBottom
    );

    if (this.domeActive) this.drawTimeFreezeDome2D(ctx);

    // Abyssal Floor Eruptions (Weaver & Boss Phase 2/3)
    for (const er of this.eruptions) {
      const sx = er.x - this.camX;
      if (er.timer > 0) {
        ctx.fillStyle = 'rgba(255, 42, 85, 0.35)';
        ctx.fillRect(sx - er.width * 0.5, er.y - 8, er.width, 8);
        ctx.strokeStyle = '#ff4f79';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - er.width * 0.5, er.y - 12, er.width, 12);
      } else {
        RenderCache2D.drawGlow(ctx, 'crimson', sx, er.y - 70, er.width * 1.1, 0.85);
        ctx.fillStyle = '#ff3b66';
        ctx.beginPath();
        ctx.moveTo(sx - er.width * 0.45, er.y);
        ctx.lineTo(sx, er.y - 140);
        ctx.lineTo(sx + er.width * 0.45, er.y);
        ctx.closePath();
        ctx.fill();
      }
    }

    for (const m of this.meteors) {
      if (m.x + 120 < this.camX || m.x - 120 > this.camX + this.viewW) continue;
      this.drawMeteor2D(ctx, m);
    }
    for (const m of this.mimics) {
      if (m.x + 180 < this.camX || m.x - 180 > this.camX + this.viewW) continue;
      drawVoidMimic2D(ctx, m, this.camX, this.elapsed);
    }
    drawHollowStalkerBoss2D(ctx, this.boss, this.camX, this.elapsed);

    for (const sw of this.shockwaves) {
      const sx = sw.x - this.camX;
      ctx.fillStyle = sw.reflected ? '#6ef3ff' : 'rgba(182, 92, 255, 0.85)';
      ctx.beginPath();
      ctx.moveTo(sx, sw.y);
      ctx.lineTo(sx - 18, sw.y - sw.height);
      ctx.lineTo(sx + 16, sw.y);
      ctx.closePath();
      ctx.fill();
    }

    const savedX = this.player.x;
    const savedY = this.player.y;
    this.player.x = this.player.prevX + (savedX - this.player.prevX) * interpAlpha;
    this.player.y = this.player.prevY + (savedY - this.player.prevY) * interpAlpha;
    if (this.player.hero === 'vex') {
      drawVex2D(ctx, this.player, this.camX, this.elapsed);
    } else {
      drawKael2D(ctx, this.player, this.camX, this.elapsed, this.fireHeld);
    }
    drawKary2D(ctx, this.player, this.camX, this.elapsed);
    drawCosmicBubbleShield2D(ctx, this.player, this.camX, this.elapsed);
    this.player.x = savedX;
    this.player.y = savedY;

    for (const sf of this.slashFX) {
      const a = Math.max(0, sf.life / sf.maxLife);
      ctx.save();
      ctx.translate(sf.x - this.camX, sf.y);
      ctx.rotate(sf.angle);
      ctx.globalAlpha = a;
      ctx.strokeStyle = sf.color;
      ctx.lineWidth = sf.radius > 160 ? 11 : 7;
      ctx.beginPath();
      if (sf.radius > 135) {
        ctx.arc(0, 0, sf.radius * (1.15 - a * 0.3), 0, Math.PI * 2);
      } else {
        ctx.arc(0, 0, sf.radius, -1.05, 1.05);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (this.supernovaBeamTimer > 0) this.drawSupernovaBeam2D(ctx);

    for (const pr of this.projectiles) {
      const sx = pr.x - this.camX;
      ctx.save();
      ctx.translate(sx, pr.y);
      if (pr.fromPlayer) {
        const ang = Math.atan2(pr.vy, pr.vx);
        ctx.rotate(ang);
        RenderCache2D.drawGlow(ctx, pr.parried ? 'emerald' : pr.isPiercing ? 'violet' : 'gold', 0, 0, 22, 0.72);
        ctx.fillStyle = pr.parried ? '#4af2a1' : pr.isPiercing ? '#d9a7ff' : '#ffe484';
        const len = pr.isPiercing ? 34 : 22;
        ctx.beginPath();
        ctx.moveTo(len * 0.5, 0);
        ctx.lineTo(-len * 0.5, -4.5);
        ctx.lineTo(-len * 0.5, 4.5);
        ctx.closePath();
        ctx.fill();
      } else {
        RenderCache2D.drawGlow(ctx, 'crimson', 0, 0, pr.radius * 2.1, 0.75);
        ctx.fillStyle = '#ff2e63';
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const s of this.shards) {
      const sx = s.x - this.camX;
      RenderCache2D.drawGlow(ctx, 'gold', sx, s.y, 18, 0.75);
      ctx.save();
      ctx.translate(sx, s.y);
      ctx.rotate(this.elapsed * 4);
      ctx.fillStyle = '#ffe688';
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(8, 0);
      ctx.lineTo(0, 11);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - this.camX - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    for (const ft of this.floatTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life / ft.maxLife);
      ctx.fillStyle = ft.color;
      ctx.strokeStyle = '#07040e';
      ctx.lineWidth = 3.5;
      ctx.font = `900 ${Math.round(14 * ft.scale)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.strokeText(ft.text, ft.x - this.camX, ft.y);
      ctx.fillText(ft.text, ft.x - this.camX, ft.y);
      ctx.restore();
    }

    if (this.bulletTimeTimer > 0) {
      ctx.strokeStyle = 'rgba(92, 236, 255, 0.72)';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, this.camY + 5, this.viewW - 10, this.viewH - 10);
    }

    // Aiming reticle drawn cleanly at logical mouse coords
    const mx = this.mouseLogicalX;
    const my = this.mouseLogicalY + this.camY;
    ctx.strokeStyle = this.player.hero === 'vex' ? 'rgba(92, 236, 255, 0.9)' : 'rgba(255, 214, 102, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mx, my, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff5cf';
    ctx.beginPath();
    ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawTimeFreezeDome2D(ctx: CanvasRenderingContext2D): void {
    const sx = this.domeX - this.camX;
    const sy = this.domeY;
    const r = this.domeRadius;
    const flicker = this.domeTimer < 1.0 ? 0.55 + Math.sin(this.elapsed * 24) * 0.35 : 1;
    const domeCanvas = RenderCache2D.getHexDomeCanvas();

    ctx.save();
    ctx.globalAlpha = flicker;
    ctx.drawImage(domeCanvas, sx - r, sy - r, r * 2, r * 2);
    ctx.restore();
  }

  private drawMeteor2D(ctx: CanvasRenderingContext2D, m: Meteor2D): void {
    const sx = m.x - this.camX;
    ctx.save();
    ctx.translate(sx, m.y);

    if (!m.frozen) {
      ctx.fillStyle = 'rgba(255, 130, 35, 0.55)';
      ctx.beginPath();
      ctx.moveTo(-m.radius * 0.7, -m.radius * 0.5);
      ctx.lineTo(m.radius * 1.9, -m.radius * 2.5);
      ctx.lineTo(m.radius * 0.8, m.radius * 0.4);
      ctx.closePath();
      ctx.fill();
    }

    ctx.save();
    ctx.rotate(m.rot);
    ctx.fillStyle = m.frozen ? '#524022' : '#422018';
    ctx.strokeStyle = m.frozen ? '#ffe484' : '#ff8c28';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rad = m.radius * (i % 2 === 0 ? 1.0 : 0.82);
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (m.frozen) {
      RenderCache2D.drawGlow(ctx, 'gold', 0, -m.radius * 0.72, m.radius * 0.85, 0.55);
      ctx.strokeStyle = '#fff5bd';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-m.radius, -m.radius * 0.72);
      ctx.lineTo(m.radius, -m.radius * 0.72);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawSupernovaBeam2D(ctx: CanvasRenderingContext2D): void {
    const sx = this.player.x - this.camX;
    const sy = this.player.y - 72;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(this.supernovaBeamAngle);
    ctx.globalAlpha = Math.min(1, this.supernovaBeamTimer * 1.4);

    ctx.fillStyle = 'rgba(182, 92, 255, 0.55)';
    ctx.fillRect(0, -44, 1400, 88);
    ctx.fillStyle = 'rgba(255, 210, 85, 0.88)';
    ctx.fillRect(0, -24, 1400, 48);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, -10, 1400, 20);
    ctx.restore();
  }

  private updateHUD(): void {
    const z = this.world.getZoneName(this.player.x);
    if (z !== this.lastHud.zone) {
      this.lastHud.zone = z;
      this.elZone.textContent = z;
    }

    const sh = String(this.stellarShards);
    if (sh !== this.lastHud.shards) {
      this.lastHud.shards = sh;
      this.elShards.textContent = sh;
    }

    const mm = this.endlessWaveActive ? `W${this.waveNumber} (${this.mimics.length})` : String(this.mimics.length);
    if (mm !== this.lastHud.mimics) {
      this.lastHud.mimics = mm;
      this.elMimics.textContent = mm;
    }

    const rk = this.getRankLabel();
    if (this.elRank && rk !== this.lastHud.rank) {
      this.lastHud.rank = rk;
      this.elRank.textContent = rk;
    }

    const fpsLabel = `${this.getFps()} FPS · ${this.renderMs.toFixed(1)}ms`;
    if (this.elFps && fpsLabel !== this.lastHud.fps) {
      this.lastHud.fps = fpsLabel;
      this.elFps.textContent = fpsLabel;
    }

    const hpText = `${Math.ceil(this.player.hp)} / ${this.player.maxHp}`;
    if (hpText !== this.lastHud.hpText) {
      this.lastHud.hpText = hpText;
      this.elHpText.textContent = hpText;
    }

    const hpPct = `${(this.player.hp / this.player.maxHp) * 100}%`;
    if (hpPct !== this.lastHud.hpPct) {
      this.lastHud.hpPct = hpPct;
      this.elHpBar.style.width = hpPct;
    }

    const shPctNum = Math.round((this.player.shieldEnergy / this.player.maxShieldEnergy) * 100);
    const shText = this.player.shieldActive
      ? `ACTIVE ${this.player.shieldTimer.toFixed(1)}s`
      : this.player.shieldCooldown > 0
        ? `CD ${this.player.shieldCooldown.toFixed(1)}s`
        : 'READY';
    if (this.elShieldText && shText !== this.lastHud.shieldText) {
      this.lastHud.shieldText = shText;
      this.elShieldText.textContent = shText;
    }
    const shPct = `${shPctNum}%`;
    if (this.elShieldBar && shPct !== this.lastHud.shieldPct) {
      this.lastHud.shieldPct = shPct;
      this.elShieldBar.style.width = shPct;
    }

    const st = this.player.phantomEdgeTimer > 0
      ? 'EDGE 2.4x!'
      : this.domeActive
        ? `STASIS ${this.domeTimer.toFixed(1)}s`
        : '';
    if (st !== this.lastHud.stasis) {
      this.lastHud.stasis = st;
      this.elStasis.textContent = st;
    }

    const bossVis = this.boss.active && !this.boss.defeated;
    if (bossVis !== this.lastHud.bossVisible) {
      this.lastHud.bossVisible = bossVis;
      this.elBossWrap.classList.toggle('hidden', !bossVis);
    }
    if (bossVis) {
      const bPct = `${(this.boss.hp / this.boss.maxHp) * 100}%`;
      if (bPct !== this.lastHud.bossPct) {
        this.lastHud.bossPct = bPct;
        this.elBossBar.style.width = bPct;
      }
      const pPct = `${(this.boss.poise / this.boss.maxPoise) * 100}%`;
      if (this.elBossPoiseBar && pPct !== this.lastHud.bossPoisePct) {
        this.lastHud.bossPoisePct = pPct;
        this.elBossPoiseBar.style.width = pPct;
      }
      const bTag = this.boss.clashWindowTimer > 0
        ? '⚔ CLASH NOW! [LMB / Q]'
        : this.boss.staggerTimer > 0
          ? 'STAGGERED! [F] OVERDRIVE!'
          : this.boss.voidArmor
            ? `PHASE ${this.boss.phase} // VOID ARMOR [Q / SWORD]`
            : `PHASE ${this.boss.phase} // POISE ${Math.round(this.boss.poise)}%`;
      if (bTag !== this.lastHud.bossTag) {
        this.lastHud.bossTag = bTag;
        this.elBossTag.textContent = bTag;
      }
    }

    if (this.elSlotShield && this.elCdShield) {
      const shCd = this.player.shieldCooldown > 0 ? this.player.shieldCooldown : 0;
      this.lastHud.shieldCd = this.setCooldown(this.elSlotShield, this.elCdShield, shCd, this.lastHud.shieldCd);
    }
    this.lastHud.dashCd = this.setCooldown(this.elSlotDash, this.elCdDash, this.player.dashCooldown, this.lastHud.dashCd);
    this.lastHud.freezeCd = this.setCooldown(this.elSlotFreeze, this.elCdFreeze, this.domeCooldown, this.lastHud.freezeCd);
    if (this.elSlotChirp && this.elCdChirp) {
      this.setCooldown(this.elSlotChirp, this.elCdChirp, this.shieldPulseCooldown, '');
    }

    const novaReady = this.supernovaCharge >= 100 || this.boss.supernovaReady;
    const novaText = novaReady ? 'READY' : `${Math.floor(this.supernovaCharge)}%`;
    if (novaText !== this.lastHud.novaPct) {
      this.lastHud.novaPct = novaText;
      this.elMobileNova?.classList.toggle('ready', novaReady);
      if (novaReady) {
        this.elSlotNova.classList.add('ready');
        this.elCdNova.classList.remove('active');
        this.elCdNova.textContent = '';
      } else {
        this.elSlotNova.classList.remove('ready');
        this.elCdNova.classList.add('active');
        this.elCdNova.textContent = novaText;
      }
    }
  }

  private setCooldown(slot: HTMLElement, cdEl: HTMLElement, cd: number, prev: string): string {
    const label = cd > 0.05 ? cd.toFixed(1) : 'READY';
    if (label === prev) return prev;
    if (label === 'READY') {
      slot.classList.add('ready');
      cdEl.classList.remove('active');
      cdEl.textContent = '';
    } else {
      slot.classList.remove('ready');
      cdEl.classList.add('active');
      cdEl.textContent = label;
    }
    return label;
  }
}
