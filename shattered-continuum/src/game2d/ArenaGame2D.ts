import { SoundFX } from '../audio/SoundFX';
import { RenderCache2D } from '../engine/RenderCache2D';
import {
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
  FloatingText2D,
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
}

const FIXED_DT = 1 / 60;

/**
 * Zero-Latency Fixed-Timestep 2D Action-Platformer Engine (Astraea-9):
 * - LittleJS-style 60Hz deterministic accumulator + render interpolation & RenderCache2D blitting
 * - Godot / platformer physics: accel/friction, 2.3x turn boost, variable jump cut, apex hang,
 *   coyote time, jump buffer, ledge corner-snap, moving platforms, Void updraft geysers, checkpoints
 * - Kaplay / Phaser Dual-Hero Tag-Swap ([1] KAEL ranged Lances | [2] VEX Twin Blade melee + orb slice)
 * - Diegetic In-World Video Rifts: act1_video.mp4 in Zone 0 & rift_finale.mp4 in Zone 3 sky
 * - Post-Boss Endless Rift Wave Survival & Dirty-Checked Bitburner Comms HUD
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
  private respawnX = 180;
  private respawnY = 585;
  private mimics: Mimic2D[] = [];
  private meteors: Meteor2D[] = [];
  private projectiles: Projectile2D[] = [];
  private shockwaves: GroundShockwave2D[] = [];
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
  private chirpCooldown = 0;
  private meteorSpawnTimer = 0.8;

  private supernovaCharge = 35;
  private supernovaBeamTimer = 0;
  private supernovaBeamAngle = 0;
  private bossIntroShown = false;
  private bossDefeatHoldTimer = 0;
  private climaxTriggered = false;

  // Endless Rift Wave Survival after Boss Victory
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

  // 1:1 Hardware Cursor Mapping
  private keys = new Set<string>();
  private mouseLogicalX = 640;
  private mouseLogicalY = 360;
  private renderScale = 1;
  private renderOffsetX = 0;
  private renderOffsetY = 0;
  private renderDpr = 1;
  private fireHeld = false;
  private mobileMoveX = 0;

  // Bitburner 3-line rolling comms & dirty-checked HUD cache
  private commsLines: string[] = [];
  private lastHud = {
    zone: '',
    shards: '',
    mimics: '',
    rank: '',
    fps: '',
    hpText: '',
    hpPct: '',
    stasis: '',
    bossVisible: false,
    bossPct: '',
    bossTag: '',
    dashCd: '',
    freezeCd: '',
    chirpCd: '',
    novaPct: '',
    hero: '' as string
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
  private elStasis = document.getElementById('hud-stasis')!;
  private elComms = document.getElementById('hud-comms-text')!;
  private elBossWrap = document.getElementById('boss-bar-wrap')!;
  private elBossBar = document.getElementById('boss-hp-bar')!;
  private elBossTag = document.getElementById('boss-armor-tag')!;
  private elCdDash = document.getElementById('cd-dash')!;
  private elCdFreeze = document.getElementById('cd-freeze')!;
  private elCdChirp = document.getElementById('cd-chirp')!;
  private elCdNova = document.getElementById('cd-nova')!;
  private elSlotDash = document.getElementById('slot-dash')!;
  private elSlotFreeze = document.getElementById('slot-freeze')!;
  private elSlotChirp = document.getElementById('slot-chirp')!;
  private elSlotNova = document.getElementById('slot-nova')!;
  private elMobile = document.getElementById('mobile-controls')!;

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
    this.resetWorldState('dorm');
    this.bindInput();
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

    window.addEventListener('resize', () => this.syncViewportMetrics());
    window.addEventListener('mousemove', (e) => updateMouse(e.clientX, e.clientY));
    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.active || this.paused) return;
      updateMouse(e.clientX, e.clientY);
      this.sfx.unlock();
      if (e.button === 0) {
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
      this.keys.add(e.code);
      if (!this.active || this.paused) return;

      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (!e.repeat) {
          this.player.jumpBufferTimer = 0.14;
        }
        this.player.jumpHeld = true;
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.triggerDash();
      } else if (e.code === 'KeyE') {
        this.castTimeFreeze();
      } else if (e.code === 'KeyQ') {
        this.castRadiantChirp();
      } else if (e.code === 'KeyF') {
        this.castSupernovaStrike();
      } else if (e.code === 'Tab') {
        e.preventDefault();
        this.swapHero();
      } else if (e.code === 'Digit1') {
        this.swapHero('kael');
      } else if (e.code === 'Digit2') {
        this.swapHero('vex');
      } else if (e.code === 'Enter' && this.climaxTriggered && this.player.x >= 3600) {
        this.enterNextWorldPortal();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'Space' || e.code === 'KeyW' || e.code === 'ArrowUp') {
        this.player.jumpHeld = false;
        // Godot variable jump height: cutting jump short yields crisp precision hops
        if (this.player.vy < -230) {
          this.player.vy *= 0.52;
        }
      }
    });

    if (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window) {
      this.elMobile.classList.remove('hidden');
      const leftBtn = document.getElementById('m-left');
      const rightBtn = document.getElementById('m-right');
      leftBtn?.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.mobileMoveX = -1;
      });
      leftBtn?.addEventListener('touchend', () => (this.mobileMoveX = 0));
      rightBtn?.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.mobileMoveX = 1;
      });
      rightBtn?.addEventListener('touchend', () => (this.mobileMoveX = 0));

      this.elMobile.querySelectorAll<HTMLButtonElement>('.m-act').forEach((btn) => {
        const act = btn.dataset.action;
        btn.addEventListener('touchstart', (e) => {
          e.preventDefault();
          if (!this.active || this.paused) return;
          if (act === 'jump') {
            this.player.jumpBufferTimer = 0.14;
            this.player.jumpHeld = true;
          }
          if (act === 'dash') this.triggerDash();
          if (act === 'freeze') this.castTimeFreeze();
          if (act === 'chirp') this.castRadiantChirp();
          if (act === 'nova') this.castSupernovaStrike();
          if (act === 'swap') this.swapHero();
          if (act === 'fire') {
            this.fireHeld = true;
            this.tryPrimaryAttack();
          }
        });
        btn.addEventListener('touchend', () => {
          if (act === 'fire') this.fireHeld = false;
          if (act === 'jump') this.player.jumpHeld = false;
        });
      });
    }
  }

  private syncViewportMetrics(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const vw = Math.max(320, window.innerWidth || 1280);
    const vh = Math.max(240, window.innerHeight || 720);
    const cw = Math.floor(vw * dpr);
    const ch = Math.floor(vh * dpr);
    this.renderDpr = dpr;
    this.renderScale = Math.max(cw / this.world.logicalWidth, ch / this.world.logicalHeight);
    this.renderOffsetX = (cw - this.world.logicalWidth * this.renderScale) / 2;
    this.renderOffsetY = (ch - this.world.logicalHeight * this.renderScale) / 2;
  }

  public start(mode: StartMode2D = 'dorm'): void {
    this.stop();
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

  public setPaused(p: boolean): void {
    this.paused = p;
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

  public getRiftVideoElement(kind?: RiftKind): HTMLVideoElement {
    const k = kind ?? (this.climaxTriggered ? 'climax' : 'dorm');
    return this.diegeticRift.getVideoElement(k);
  }

  public swapHero(target?: HeroId): void {
    if (!this.active || this.paused) return;
    if (this.player.tagCooldown > 0) return;
    const nextHero: HeroId = target ?? (this.player.hero === 'kael' ? 'vex' : 'kael');
    if (nextHero === this.player.hero) return;

    this.player.hero = nextHero;
    this.player.tagCooldown = 1.05;
    this.player.fireCooldown = 0.05;
    this.player.invulnTimer = Math.max(this.player.invulnTimer, 0.35);

    this.sfx.playRadiantChirp();
    this.triggerShake(6, 0.16);
    const shockColor = nextHero === 'vex' ? '#ff4f79' : '#5cecff';
    this.spawnBurst(this.player.x, this.player.y - 58, shockColor, 22, 290);
    this.slashFX.push({
      x: this.player.x,
      y: this.player.y - 58,
      angle: 0,
      radius: 135,
      life: 0.24,
      maxLife: 0.24,
      color: shockColor
    });
    this.addFloatText(
      this.player.x,
      this.player.y - 124,
      nextHero === 'vex' ? 'TAG IN: VEX [BLADES]' : 'TAG IN: KAEL [LANCE]',
      shockColor,
      1.2
    );

    // Continuum Tag Shockwave hits nearby Mimics & Crystals
    for (let i = this.mimics.length - 1; i >= 0; i--) {
      if (Math.hypot(this.mimics[i].x - this.player.x, this.mimics[i].y - this.player.y) < 190) {
        this.damageMimic(i, 32, false);
      }
    }
    for (let ci = this.crystals.length - 1; ci >= 0; ci--) {
      if (Math.hypot(this.crystals[ci].x - this.player.x, this.crystals[ci].y - this.player.y) < 190) {
        this.damageCrystal(ci, 40);
      }
    }

    this.pushComms(
      nextHero === 'vex'
        ? 'HERO #2 VEX // TWIN BLADES SLICE VOID ORBS OUT OF AIR!'
        : 'HERO #1 KAEL // COSMIC PLASMA LANCES & SUPERNOVA!'
    );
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
    this.pushComms('ENDLESS BREACH // VOID SWARMS POURING FROM RIFT!');
  }

  private spawnEndlessWave(): void {
    this.waveNumber++;
    this.callbacks.onWaveUpdate?.(this.waveNumber);
    const count = Math.min(8, 3 + this.waveNumber);
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const sx = 3420 + (i / count) * 980 + side * 40;
      const elite = this.waveNumber >= 2 && i % 2 === 1;
      this.mimics.push({
        id: this.nextMimicId++,
        x: Math.max(3370, Math.min(4580, sx)),
        y: this.world.groundY,
        vx: 0,
        facing: sx > this.player.x ? -1 : 1,
        state: 'STALK',
        hp: elite ? 120 + this.waveNumber * 12 : 70 + this.waveNumber * 8,
        maxHp: elite ? 120 + this.waveNumber * 12 : 70 + this.waveNumber * 8,
        stateTimer: 0,
        attackCooldown: 1.0,
        lungeTelegraph: 0,
        lungeStrike: 0,
        neckExtension: 0,
        swayPhase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        frozen: false,
        stasisDamage: 0,
        spearAngles: [],
        isElite: elite,
        crackPopTimer: 0
      });
    }
    this.addFloatText(this.player.x, this.player.y - 135, `RIFT WAVE ${this.waveNumber}!`, '#ff4f79', 1.35);
    this.pushComms(`RIFT WAVE ${this.waveNumber} // ${count} VOID MIMICS BREACHED!`);
    this.sfx.playBambooCrack();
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
      grounded: true,
      jumpHeld: false,
      jumpsLeft: maxJumps,
      maxJumps,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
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

    this.camX = Math.max(0, Math.min(this.world.worldWidth - this.world.logicalWidth, this.player.x - 360));
    this.camY = 0;
    this.domeActive = false;
    this.domeTimer = 0;
    this.domeCooldown = 0;
    this.chirpCooldown = 0;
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

    this.mimics = mode === 'boss' || mode === 'rift' ? [] : this.createStageMimics();

    this.boss = {
      active: mode === 'boss',
      defeated: mode === 'rift',
      x: lvl.bossSpawnX,
      y: lvl.groundY,
      hp: 520,
      maxHp: 520,
      phase: 1,
      voidArmor: false,
      staggerTimer: 0,
      supernovaReady: false,
      attackTimer: 1.6,
      boulderTimer: 2.2,
      hitFlash: 0,
      frozen: false,
      stasisDamage: 0,
      spearAngles: [],
      pattern: 'idle',
      patternTimer: 0,
      laserSweepAngle: Math.PI,
      maskOffsetX: -48,
      maskOffsetY: -345,
      swayPhase: 0
    };

    this.commsLines = [];
    if (mode === 'dorm') {
      this.pushComms('DORM 4B FRACTURE // WALK RIGHT INTO ASTRAEA-9!');
      this.pushComms('TIP // [TAB] SWAP HEROES KAEL <-> VEX ANYTIME!');
    } else if (mode === 'boss') {
      this.elBossWrap.classList.remove('hidden');
      this.pushComms('HOLLOW STALKER // [Q] PARRY ORBS • [E] STASIS • [TAB] VEX');
    } else if (mode === 'rift') {
      this.elBossWrap.classList.add('hidden');
      this.pushComms('BREACH OPEN // WALK RIGHT TO LEAP OR [∞ WAVES]!');
    } else {
      this.elBossWrap.classList.add('hidden');
      this.pushComms('ASTRAEA-9 // [LMB] ATTACK • [SHIFT] DASH • [TAB] HERO SWAP');
    }
  }

  private createStageMimics(): Mimic2D[] {
    return this.world.level.enemySpawns.map((sp, idx) => ({
      id: idx + 1,
      x: sp.x,
      y: sp.y,
      vx: 0,
      facing: -1,
      state: 'STALK',
      hp: sp.elite ? 125 : 75,
      maxHp: sp.elite ? 125 : 75,
      stateTimer: 0,
      attackCooldown: 1.1,
      lungeTelegraph: 0,
      lungeStrike: 0,
      neckExtension: 0,
      swayPhase: Math.random() * Math.PI * 2,
      hitFlash: 0,
      frozen: false,
      stasisDamage: 0,
      spearAngles: [],
      isElite: sp.elite,
      crackPopTimer: 0
    }));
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
    this.comboTimer = 3.2;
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
    this.player.dashTimer = 0.18;
    this.player.dashCooldown = this.player.hero === 'vex' ? 0.78 : 0.92;

    const moveDir =
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
    if (moveDir !== 0) {
      this.player.facing = moveDir > 0 ? 1 : -1;
    } else {
      this.player.facing = this.mouseLogicalX + this.camX >= this.player.x ? 1 : -1;
    }
    this.player.vy = Math.min(this.player.vy, 28);
    this.sfx.playDash();
    this.spawnBurst(
      this.player.x,
      this.player.y - 54,
      this.player.hero === 'vex' ? '#ff4f79' : '#5cecff',
      14,
      240
    );

    // Perfect-Dodge Bullet-Time Check ("Continuum Counter")
    const px = this.player.x;
    const py = this.player.y - 54;
    let nearThreat = false;
    for (const pr of this.projectiles) {
      if (!pr.fromPlayer && Math.hypot(pr.x - px, pr.y - py) < 80) {
        nearThreat = true;
        break;
      }
    }
    if (!nearThreat) {
      for (const sw of this.shockwaves) {
        if (Math.abs(sw.x - px) < 72 && this.player.y > sw.y - 72) {
          nearThreat = true;
          break;
        }
      }
    }
    if (!nearThreat) {
      for (const m of this.mimics) {
        if ((m.lungeTelegraph > 0 || m.lungeStrike > 0) && Math.hypot(m.x - px, m.y - this.player.y) < 130) {
          nearThreat = true;
          break;
        }
      }
    }

    if (nearThreat && this.bulletTimeTimer <= 0) {
      this.bulletTimeTimer = 0.38;
      this.player.dashCooldown = 0;
      this.supernovaCharge = Math.min(100, this.supernovaCharge + 22);
      this.registerComboHit(3);
      this.sfx.playTimeFreeze();
      this.addFloatText(px, py - 35, 'CONTINUUM COUNTER!', '#5cecff', 1.25);
    }
  }

  private tryPrimaryAttack(): void {
    if (this.player.fireCooldown > 0) return;

    if (this.player.hero === 'vex') {
      this.performVexSlash();
      return;
    }

    this.player.fireCooldown = 0.105;
    this.player.shotCount++;
    const isPiercing = this.player.shotCount % 4 === 0;
    const baseDmg = 26 + this.upgrades.cosmicHeartLevel * 9;
    const speedBolt = isPiercing ? 1340 : 1200;
    this.projectiles.push({
      x: this.player.x + Math.cos(this.player.aimAngle) * 28,
      y: this.player.y - 76 + Math.sin(this.player.aimAngle) * 28,
      vx: Math.cos(this.player.aimAngle) * speedBolt,
      vy: Math.sin(this.player.aimAngle) * speedBolt,
      fromPlayer: true,
      isPiercing,
      damage: isPiercing ? Math.round(baseDmg * 1.6) : baseDmg,
      radius: isPiercing ? 13 : 9,
      life: 1.3
    });
    this.sfx.playCosmicBolt();
  }

  private performVexSlash(): void {
    this.player.fireCooldown = 0.21;
    this.player.meleeComboTimer = 0.72;
    this.player.meleeComboStep = ((this.player.meleeComboStep + 1) % 3) as 0 | 1 | 2;
    this.player.slashArcTimer = 0.16;
    this.player.slashArcAngle = this.player.aimAngle;

    // Slight forward momentum snap for snappy melee feel
    if (!this.player.grounded) {
      this.player.vy = Math.min(this.player.vy, 65);
    }

    const stepDmg = (this.player.meleeComboStep === 2 ? 48 : 34) + this.upgrades.cosmicHeartLevel * 10;
    const sx = this.player.x + Math.cos(this.player.aimAngle) * 72;
    const sy = this.player.y - 62 + Math.sin(this.player.aimAngle) * 72;

    this.slashFX.push({
      x: this.player.x + Math.cos(this.player.aimAngle) * 32,
      y: this.player.y - 62 + Math.sin(this.player.aimAngle) * 32,
      angle: this.player.aimAngle,
      radius: this.player.meleeComboStep === 2 ? 122 : 98,
      life: 0.18,
      maxLife: 0.18,
      color: this.player.meleeComboStep === 2 ? '#ff4f79' : '#5cecff'
    });
    this.sfx.playCosmicBolt();

    // Slice enemy Void Orbs out of the air!
    for (const pr of this.projectiles) {
      if (!pr.fromPlayer && Math.hypot(pr.x - sx, pr.y - sy) <= 115) {
        pr.fromPlayer = true;
        pr.parried = true;
        pr.vx = Math.cos(this.player.aimAngle) * 980;
        pr.vy = Math.sin(this.player.aimAngle) * 980;
        pr.damage = 68;
        pr.life = 1.6;
        this.registerComboHit(2);
        this.supernovaCharge = Math.min(100, this.supernovaCharge + 10);
        this.addFloatText(pr.x, pr.y - 16, 'ORB SLICED!', '#5cecff', 1.1);
      }
    }

    // Cleave Mimics inside slash reach
    for (let i = this.mimics.length - 1; i >= 0; i--) {
      const m = this.mimics[i];
      const maskY = m.y - 82 - m.neckExtension * 124;
      if (Math.hypot(m.x - sx, m.y - 52 - sy) < 118 || Math.hypot(m.x - sx, maskY - sy) < 115) {
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.018);
        this.spawnBurst(m.x, m.y - 56, '#5cecff', 10, 210);
        this.damageMimic(i, stepDmg, false);
      }
    }

    // Break crystals cleanly with melee
    for (let ci = this.crystals.length - 1; ci >= 0; ci--) {
      const c = this.crystals[ci];
      if (Math.hypot(c.x - sx, c.y - 28 - sy) < 115) {
        this.damageCrystal(ci, stepDmg);
      }
    }

    // Cleave Boss if in blade range
    if (this.boss.active && !this.boss.defeated) {
      const maskX = this.boss.x + this.boss.maskOffsetX;
      const maskY = this.boss.y + this.boss.maskOffsetY;
      if (
        Math.hypot(maskX - sx, maskY - sy) < 125 ||
        Math.hypot(this.boss.x - sx, this.boss.y - 95 - sy) < 130
      ) {
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.02);
        this.damageBoss(stepDmg * 1.15, false);
      }
    }

    // 3rd combo hit fires a piercing Cyber-Blade Cross Wave!
    if (this.player.meleeComboStep === 2) {
      this.projectiles.push({
        x: sx,
        y: sy,
        vx: Math.cos(this.player.aimAngle) * 1050,
        vy: Math.sin(this.player.aimAngle) * 1050,
        fromPlayer: true,
        isPiercing: true,
        damage: Math.round(stepDmg * 1.1),
        radius: 15,
        life: 0.6
      });
    }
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
    this.spawnBurst(this.player.karyX, this.player.karyY, '#ffe484', 18, 220);
    this.pushComms('CHRONO-STASIS // HIT FROZEN FOES TO STACK SPEARS');
  }

  private castRadiantChirp(): void {
    if (this.chirpCooldown > 0) return;
    this.chirpCooldown = 4.8;
    this.player.karySwoopTimer = 0.75;
    this.sfx.playRadiantChirp();
    this.triggerShake(7, 0.2);
    this.spawnBurst(this.player.karyX, this.player.karyY, '#fff3a8', 24, 300);

    let parriedCount = 0;
    for (const pr of this.projectiles) {
      if (!pr.fromPlayer && Math.hypot(pr.x - this.player.x, pr.y - (this.player.y - 56)) <= 275) {
        pr.fromPlayer = true;
        pr.parried = true;
        pr.vx = -pr.vx * 2.8;
        pr.vy = -pr.vy * 2.8;
        pr.damage = 72;
        pr.life = 1.8;
        parriedCount++;
      }
    }
    if (parriedCount > 0) {
      this.hitstopTimer = 0.03;
      this.registerComboHit(parriedCount * 2);
      this.addFloatText(this.player.x, this.player.y - 110, `PARRY x${parriedCount}!`, '#4af2a1', 1.3);
      this.sfx.playMaskShatter();
    }

    for (let i = this.mimics.length - 1; i >= 0; i--) {
      const m = this.mimics[i];
      if (Math.hypot(m.x - this.player.x, m.y - this.player.y) <= 290) {
        m.state = 'STUNNED';
        m.stateTimer = 2.6;
        const burst = m.stasisDamage > 0 ? m.stasisDamage : 0;
        m.stasisDamage = 0;
        m.spearAngles = [];
        this.damageMimic(i, 42 + burst, true);
      }
    }

    if (this.boss.active && !this.boss.defeated) {
      const maskWorldX = this.boss.x + this.boss.maskOffsetX;
      const maskWorldY = this.boss.y + this.boss.maskOffsetY;
      const distToMask = Math.hypot(maskWorldX - this.player.x, maskWorldY - (this.player.y - 54));
      const distToBody = Math.hypot(this.boss.x - this.player.x, this.boss.y - this.player.y);
      if (distToMask <= 325 || distToBody <= 310) {
        if (this.boss.voidArmor) {
          this.boss.voidArmor = false;
          this.boss.staggerTimer = 5.5;
          this.boss.supernovaReady = true;
          this.supernovaCharge = 100;
          this.hitstopTimer = 0.04;
          this.sfx.playMaskShatter();
          this.spawnBurst(maskWorldX, maskWorldY, '#ffe484', 32, 340);
          this.pushComms('MASK ARMOR SHATTERED // PRESS [F] SUPERNOVA!');
        } else {
          const burst = this.boss.stasisDamage;
          this.boss.stasisDamage = 0;
          this.boss.spearAngles = [];
          this.damageBoss(45 + burst, true);
        }
      }
    }
  }

  private detonateAllChronoSpears(): void {
    for (let i = this.mimics.length - 1; i >= 0; i--) {
      const m = this.mimics[i];
      if (m.stasisDamage > 0) {
        const dmg = m.stasisDamage;
        m.stasisDamage = 0;
        m.spearAngles = [];
        this.addFloatText(m.x, m.y - 160, `STASIS BURST ${Math.round(dmg)}!`, '#ffd479', 1.2);
        this.damageMimic(i, dmg, true);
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
      this.damageBoss(dmg, true);
    }
  }

  private castSupernovaStrike(): void {
    if (this.supernovaCharge < 100 && !this.boss.supernovaReady) return;
    this.supernovaCharge = 0;
    this.boss.supernovaReady = false;
    this.hitstopTimer = 0.045;

    if (this.player.hero === 'vex') {
      // Vex: Crimson Eclipse Radial Storm
      this.slashFX.push({
        x: this.player.x,
        y: this.player.y - 54,
        angle: this.player.aimAngle,
        radius: 360,
        life: 0.34,
        maxLife: 0.34,
        color: '#ff4f79'
      });
      this.spawnBurst(this.player.x, this.player.y - 54, '#38f2ff', 36, 360);
      for (let i = this.mimics.length - 1; i >= 0; i--) {
        if (Math.hypot(this.mimics[i].x - this.player.x, this.mimics[i].y - this.player.y) < 420) {
          this.damageMimic(i, 165, true);
        }
      }
      if (this.boss.active && !this.boss.defeated) {
        this.damageBoss(185, true);
      }
      this.pushComms('VEX // CRIMSON ECLIPSE SLASH NOVA!');
    } else {
      this.supernovaBeamTimer = 0.95;
      if (this.boss.active && !this.boss.defeated) {
        const targetX = this.boss.x + this.boss.maskOffsetX;
        const targetY = this.boss.y + this.boss.maskOffsetY;
        this.supernovaBeamAngle = Math.atan2(targetY - (this.player.y - 72), targetX - this.player.x);
        this.damageBoss(185, true);
      } else {
        this.supernovaBeamAngle = this.player.aimAngle;
        for (let i = this.mimics.length - 1; i >= 0; i--) {
          if (Math.hypot(this.mimics[i].x - this.player.x, this.mimics[i].y - this.player.y) < 560) {
            this.damageMimic(i, 145, true);
          }
        }
      }
      this.pushComms('KAEL // SUPERNOVA STRIKE!');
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
        size: 2.8 + Math.random() * 4.2,
        life: 0.42 + Math.random() * 0.36,
        maxLife: 0.8,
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
      this.spawnBurst(c.x, c.y - 26, '#c8fbff', 22, 260);
      this.spawnShards(c.x, c.y - 22, c.shards);
      this.addFloatText(c.x, c.y - 45, `+${c.shards} SHARDS`, '#5cecff', 1.05);
      this.crystals.splice(index, 1);
    }
  }

  private damageMimic(index: number, rawDmg: number, bonusShatter: boolean): void {
    const m = this.mimics[index];
    if (!m) return;
    if (m.frozen && !bonusShatter) {
      m.stasisDamage += rawDmg * 1.45;
      if (m.spearAngles.length < 10) m.spearAngles.push((Math.random() - 0.5) * 2.2);
      m.hitFlash = 0.1;
      this.registerComboHit(1);
      this.addFloatText(m.x, m.y - 140, `SPEAR +${Math.round(rawDmg)}`, '#ffd479', 0.95);
      return;
    }

    const mult = bonusShatter || m.state === 'STUNNED' ? 2.0 : 1.0;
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

    if (m.state === 'STALK') this.triggerMimicFracture(m);

    if (m.hp <= 0) {
      this.hitstopTimer = 0.022;
      this.sfx.playMaskShatter();
      const maskY = m.y - 82 - m.neckExtension * 120;
      this.spawnBurst(m.x, maskY, '#fff3d1', 24, 300);
      this.spawnBurst(m.x, m.y - 54, '#b66cff', 14, 200);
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
      this.pushComms('BAMBOO-NECK FRACTURE // FREEZE [E] OR PARRY [Q]!');
    }
  }

  private damageBoss(dmg: number, ignoreArmor = false): void {
    if (!this.boss.active || this.boss.defeated) return;
    if (this.boss.frozen && !ignoreArmor) {
      this.boss.stasisDamage += dmg * 1.4;
      if (this.boss.spearAngles.length < 12) this.boss.spearAngles.push((Math.random() - 0.5) * 2.2);
      this.boss.hitFlash = 0.1;
      this.registerComboHit(1);
      return;
    }

    const actual = Math.round(this.boss.voidArmor && !ignoreArmor ? dmg * 0.25 : dmg);
    this.boss.hp = Math.max(0, this.boss.hp - actual);
    this.boss.hitFlash = 0.14;
    this.supernovaCharge = Math.min(100, this.supernovaCharge + 6);
    this.registerComboHit(1);

    this.addFloatText(
      this.boss.x + this.boss.maskOffsetX + (Math.random() - 0.5) * 30,
      this.boss.y + this.boss.maskOffsetY - 24,
      this.boss.voidArmor && !ignoreArmor ? `${actual} ARMOR` : `${actual}`,
      ignoreArmor ? '#ffd479' : '#d9a7ff',
      ignoreArmor ? 1.25 : 1.0
    );

    if (this.boss.phase === 1 && this.boss.hp <= this.boss.maxHp * 0.5) {
      this.boss.phase = 2;
      this.boss.voidArmor = true;
      this.sfx.playBambooCrack();
      this.triggerShake(11, 0.38);
      this.pushComms('PHASE 2 // FREEZE BOULDER [E] & BREAK VOID ARMOR [Q]!');
    }

    if (this.boss.hp <= 0 && !this.boss.defeated) {
      this.boss.defeated = true;
      this.hitstopTimer = 0.05;
      this.sfx.playMaskShatter();
      this.triggerShake(15, 0.65);
      const maskX = this.boss.x + this.boss.maskOffsetX;
      const maskY = this.boss.y + this.boss.maskOffsetY;
      this.spawnBurst(maskX, maskY, '#fff8db', 44, 380);
      this.spawnBurst(this.boss.x, this.boss.y - 95, '#62f2ff', 28, 280);
      this.spawnShards(this.boss.x, this.boss.y - 80, 14);
      this.shockwaves = [];
      this.projectiles = [];
      this.bossDefeatHoldTimer = 1.0;
      this.pushComms('STALKER SHATTERED // SKY BREACH TEARING OPEN!');
    }
  }

  private damagePlayer(dmg: number): void {
    if (this.player.invulnTimer > 0 || this.player.dashTimer > 0) return;
    if (this.boss.defeated && !this.endlessWaveActive) return;

    this.player.hp = Math.max(0, this.player.hp - dmg);
    this.player.invulnTimer = 0.72;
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
      this.render(rawDt, interpAlpha);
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

    this.diegeticRift.update(dt);

    // Emit celebratory crimson/cyan sparks spilling out from active Climax Rift onto the cliff!
    if (this.climaxTriggered && this.particles.length < 160 && Math.random() < 0.45) {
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

    // Periodic Black Hole Gravity Surge in Zone 2 & Boss Phase 2
    if ((this.player.x > 1880 && this.player.x < 3320) || (this.boss.active && !this.boss.defeated && this.boss.phase === 2)) {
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

    const enemyDt = this.bulletTimeTimer > 0 ? dt * 0.28 : dt;

    this.domeCooldown = Math.max(0, this.domeCooldown - dt);
    this.chirpCooldown = Math.max(0, this.chirpCooldown - dt);
    this.player.dashCooldown = Math.max(0, this.player.dashCooldown - dt);
    this.player.tagCooldown = Math.max(0, this.player.tagCooldown - dt);
    this.player.invulnTimer = Math.max(0, this.player.invulnTimer - dt);
    this.player.fireCooldown = Math.max(0, this.player.fireCooldown - dt);
    this.player.slashArcTimer = Math.max(0, this.player.slashArcTimer - dt);
    this.player.karySwoopTimer = Math.max(0, this.player.karySwoopTimer - dt);
    this.player.coyoteTimer = Math.max(0, this.player.coyoteTimer - dt);
    this.player.jumpBufferTimer = Math.max(0, this.player.jumpBufferTimer - dt);
    if (this.player.meleeComboTimer > 0) {
      this.player.meleeComboTimer -= dt;
      if (this.player.meleeComboTimer <= 0) this.player.meleeComboStep = 0;
    }

    if (this.domeActive) {
      this.domeTimer -= dt;
      if (this.domeTimer <= 0) {
        this.domeActive = false;
        this.detonateAllChronoSpears();
      }
    }

    // Update Moving Platforms before resolving player landing
    for (const mp of this.movingPlatforms) {
      mp.prevX = mp.x;
      mp.prevY = mp.y;
      mp.x = mp.baseX + Math.sin(this.elapsed * mp.speed + mp.phase) * mp.ampX;
      mp.y = mp.baseY + Math.cos(this.elapsed * mp.speed + mp.phase) * mp.ampY;
    }

    // Save previous player coords for smooth render interpolation
    this.player.prevX = this.player.x;
    this.player.prevY = this.player.y;

    // Godot-style Acceleration + Friction + 2.3x Snappy Turn-Around
    const moveAxis =
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) +
      this.mobileMoveX;
    const clampedMove = Math.max(-1, Math.min(1, moveAxis));
    const maxSpeed =
      (this.player.hero === 'vex' ? 475 : 445) + this.upgrades.gravityBootsLevel * 40;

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
      // Vex Cyber-Blink Strike slices enemies passed through!
      if (this.player.hero === 'vex') {
        for (let i = this.mimics.length - 1; i >= 0; i--) {
          const m = this.mimics[i];
          if (Math.abs(m.x - this.player.x) < 42 && Math.abs(m.y - this.player.y) < 90 && m.hitFlash <= 0) {
            this.damageMimic(i, 36, false);
          }
        }
      }
    } else {
      const targetVx = clampedMove * maxSpeed + (this.gravitySurgeTimer > 0 ? -42 : 0);
      const turning = clampedMove !== 0 && Math.sign(clampedMove) !== Math.sign(this.player.vx) && Math.abs(this.player.vx) > 25;
      const accel = this.player.grounded
        ? (clampedMove !== 0 ? (turning ? 7200 : 3400) : 3100)
        : (clampedMove !== 0 ? (turning ? 3800 : 2300) : 920);
      const delta = targetVx - this.player.vx;
      const maxStep = accel * dt;
      this.player.vx += Math.abs(delta) <= maxStep ? delta : Math.sign(delta) * maxStep;
      if (clampedMove !== 0) this.player.facing = clampedMove > 0 ? 1 : -1;
    }

    for (let i = this.player.afterimages.length - 1; i >= 0; i--) {
      this.player.afterimages[i].alpha -= dt * 5.2;
      if (this.player.afterimages[i].alpha <= 0) this.player.afterimages.splice(i, 1);
    }

    const mouseWorldX = this.mouseLogicalX + this.camX;
    const mouseWorldY = this.mouseLogicalY + this.camY;
    this.player.aimAngle = Math.atan2(mouseWorldY - (this.player.y - 76), mouseWorldX - this.player.x);
    if (this.fireHeld) {
      this.player.facing = mouseWorldX >= this.player.x ? 1 : -1;
    }

    // Jump & Double Jump with Coyote Time & Buffer
    if (this.player.jumpBufferTimer > 0) {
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

    // Apex Hang-Time: lighter gravity right near jump apex for smooth platforming control
    const baseGrav = this.gravitySurgeTimer > 0 ? 1380 : 1940;
    const grav = !this.player.grounded && Math.abs(this.player.vy) < 95 ? baseGrav * 0.58 : baseGrav;
    this.player.vy += grav * dt;

    this.player.x = Math.max(35, Math.min(this.world.worldWidth - 45, this.player.x + this.player.vx * dt));
    this.player.y += this.player.vy * dt;

    if (this.player.grounded && Math.abs(this.player.vx) > 25) {
      this.player.walkPhase += dt * (Math.abs(this.player.vx) * 0.036);
    }

    // Platform Collision + 14px Ledge Corner-Snap + Moving Platform Velocity Carry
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
      this.player.grounded = true;
      this.player.coyoteTimer = 0.13;
      this.player.jumpsLeft = this.player.maxJumps;
    } else {
      this.player.grounded = false;
    }

    // Void Updraft Geysers
    for (const g of this.world.level.voidGeysers) {
      if (Math.abs(this.player.x - g.x) < 30 && Math.abs(this.player.y - g.y) < 30 && this.player.vy >= -200) {
        this.player.vy = g.boostVy;
        this.player.grounded = false;
        this.player.jumpsLeft = this.player.maxJumps - 1;
        this.sfx.playJump(true);
        this.spawnBurst(g.x, g.y - 12, '#5cecff', 14, 230);
      }
    }

    // Earth Anchor Checkpoints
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

    // Pit Recovery via Checkpoint
    if (this.player.y > this.world.logicalHeight + 65) {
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

    const targetKaryX =
      this.player.x + (this.player.karySwoopTimer > 0 ? this.player.facing * 54 : -this.player.facing * 44);
    const targetKaryY = this.player.y - 114 + Math.sin(this.elapsed * 3.5) * 9;
    this.player.karyX += (targetKaryX - this.player.karyX) * Math.min(1, dt * 16);
    this.player.karyY += (targetKaryY - this.player.karyY) * Math.min(1, dt * 16);
    this.player.karyTrail.unshift({ x: this.player.karyX, y: this.player.karyY });
    if (this.player.karyTrail.length > 8) this.player.karyTrail.pop();

    // Smooth Lookahead Camera
    const targetCamX = Math.max(
      0,
      Math.min(this.world.worldWidth - this.world.logicalWidth, this.player.x - 420 + this.player.facing * 85)
    );
    const targetCamY = Math.max(-48, Math.min(0, (this.player.y - this.world.groundY) * 0.16));
    this.camX += (targetCamX - this.camX) * Math.min(1, dt * 14);
    this.camY += (targetCamY - this.camY) * Math.min(1, dt * 10);

    if (this.fireHeld) this.tryPrimaryAttack();

    // Zone 0 Dorm Threshold Transition -> Enter Andromeda Cliffs!
    if (!this.crossedDormThreshold && this.player.x >= this.world.level.diegeticRifts.dorm.portalTriggerX) {
      this.crossedDormThreshold = true;
      this.respawnX = 545;
      this.respawnY = this.world.groundY;
      this.sfx.playRadiantChirp();
      this.spawnBurst(this.player.x, this.player.y - 54, '#ffd479', 26, 260);
      this.addFloatText(this.player.x, this.player.y - 125, 'ENTERED ANDROMEDA // ASTRAEA-9!', '#ffd479', 1.3);
      this.pushComms('KARY // KEEP MOVING RIGHT! WATCH OUT FOR VOID MIMICS!');
      this.callbacks.onDormThresholdCrossed?.();
    }

    if (!this.shownChasmComms && this.player.x > 1860) {
      this.shownChasmComms = true;
      this.pushComms('METEOR CHASM // FREEZE METEORS [E] TO VAULT OR [TAB] VEX!');
    }

    if (!this.boss.active && !this.boss.defeated && this.player.x >= this.world.level.bossTriggerX) {
      this.boss.active = true;
      this.elBossWrap.classList.remove('hidden');
      if (!this.bossIntroShown) {
        this.bossIntroShown = true;
        this.callbacks.onBossZoneEntered();
      }
      this.pushComms('THE HOLLOW STALKER // [Q] PARRY ORBS • [E] STASIS');
    }

    // Climax Rift Portal Walk-In Trigger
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

    // Boss Defeat -> Tear Open LIVE In-World Climax Video Breach (player stays 100% playable!)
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

    // Endless Wave Spawner
    if (this.endlessWaveActive && this.mimics.length === 0) {
      this.waveCooldown -= dt;
      if (this.waveCooldown <= 0) {
        this.waveCooldown = 2.0;
        this.spawnEndlessWave();
      }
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
      m.lungeTelegraph = Math.max(0, m.lungeTelegraph - dt);
      m.lungeStrike = Math.max(0, m.lungeStrike - dt);

      const maskY = m.y - 82 - m.neckExtension * 124;
      m.frozen = this.isInsideDome(m.x, m.y - 50) || this.isInsideDome(m.x, maskY);
      if (m.frozen) continue;

      const dx = this.player.x - m.x;
      const absDx = Math.abs(dx);
      m.facing = dx >= 0 ? 1 : -1;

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
      } else if (m.state === 'STUNNED') {
        m.stateTimer -= dt;
        if (m.stateTimer <= 0) m.state = 'LUNGE';
      }
    }
  }

  private updateBoss(dt: number): void {
    if (!this.boss.active || this.boss.defeated) return;
    this.boss.hitFlash = Math.max(0, this.boss.hitFlash - dt);
    this.boss.staggerTimer = Math.max(0, this.boss.staggerTimer - dt);

    const maskX = this.boss.x + this.boss.maskOffsetX;
    const maskY = this.boss.y + this.boss.maskOffsetY;
    this.boss.frozen = this.isInsideDome(maskX, maskY) || this.isInsideDome(this.boss.x, this.boss.y - 95);
    if (this.boss.frozen) return;

    this.boss.swayPhase += dt * (this.boss.phase === 2 ? 2.8 : 1.9);

    if (this.boss.pattern === 'slam') {
      this.boss.patternTimer -= dt;
      if (this.boss.patternTimer > 0.9) {
        this.boss.maskOffsetY += (-78 - this.boss.maskOffsetY) * Math.min(1, dt * 12);
        this.boss.maskOffsetX += (-165 - this.boss.maskOffsetX) * Math.min(1, dt * 12);
      } else if (this.boss.patternTimer <= 0) {
        this.boss.pattern = 'idle';
      }
      return;
    }

    if (this.boss.pattern === 'laser') {
      this.boss.patternTimer -= dt;
      if (this.boss.patternTimer <= 0.75 && this.boss.patternTimer > 0) {
        this.boss.laserSweepAngle -= dt * 0.65;
        const mx = this.boss.x + this.boss.maskOffsetX;
        const my = this.boss.y + this.boss.maskOffsetY;
        const dx = this.player.x - mx;
        const dy = this.player.y - 54 - my;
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
      const baseH = this.boss.phase === 2 ? -365 : -335;
      const targetX = -58 + Math.sin(this.boss.swayPhase) * 78;
      const targetY = baseH + Math.cos(this.boss.swayPhase * 1.3) * 32;
      this.boss.maskOffsetX += (targetX - this.boss.maskOffsetX) * Math.min(1, dt * 6);
      this.boss.maskOffsetY += (targetY - this.boss.maskOffsetY) * Math.min(1, dt * 6);
    }

    if (this.boss.staggerTimer > 0) return;

    this.boss.attackTimer -= dt;
    if (this.boss.attackTimer <= 0 && this.boss.pattern === 'idle') {
      const roll = Math.random();
      if (roll < 0.36) {
        this.boss.pattern = 'slam';
        this.boss.patternTimer = 1.45;
        this.sfx.playShockwaveSlam();
        this.triggerShake(8, 0.25);
        this.shockwaves.push({
          x: this.boss.x - 50,
          y: this.world.groundY,
          vx: -460,
          width: 34,
          height: 36,
          life: 2.5
        });
      } else if (roll < 0.7) {
        const baseAng = Math.atan2(this.player.y - 56 - maskY, this.player.x - maskX);
        for (const off of [-0.28, -0.09, 0.09, 0.28]) {
          this.projectiles.push({
            x: maskX,
            y: maskY,
            vx: Math.cos(baseAng + off) * 440,
            vy: Math.sin(baseAng + off) * 440,
            fromPlayer: false,
            damage: 12,
            radius: 12,
            life: 2.8
          });
        }
      } else {
        this.boss.pattern = 'laser';
        this.boss.patternTimer = 1.5;
        this.boss.laserSweepAngle = Math.PI - 0.12;
      }
      this.boss.attackTimer = this.boss.phase === 2 ? 1.75 : 2.15;
    }

    if (this.boss.phase === 2) {
      this.boss.boulderTimer -= dt;
      if (this.boss.boulderTimer <= 0) {
        this.boss.boulderTimer = 2.5;
        this.meteors.push({
          x: 3620 + Math.random() * 440,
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

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      if (!this.isInsideDome(sw.x, sw.y)) sw.x += sw.vx * dt;
      sw.life -= dt;
      if (Math.abs(sw.x - this.player.x) < 28 && this.player.y > sw.y - sw.height) {
        this.damagePlayer(15);
        this.shockwaves.splice(i, 1);
        continue;
      }
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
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
          const hitMask = m.neckExtension > 0.25 && Math.hypot(pr.x - m.x, pr.y - maskY) < 36;
          const hitBody = Math.hypot(pr.x - m.x, pr.y - (m.y - 48)) < 34;
          if (hitMask || hitBody) {
            this.spawnBurst(pr.x, pr.y, pr.parried ? '#4af2a1' : '#ffd55c', 8, 170);
            this.damageMimic(mi, pr.damage, Boolean(pr.parried));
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
          const hitMask = Math.hypot(pr.x - maskX, pr.y - maskY) < 54;
          const hitBody = Math.hypot(pr.x - this.boss.x, pr.y - (this.boss.y - 105)) < 72;
          if (hitMask || hitBody) {
            this.spawnBurst(pr.x, pr.y, hitMask ? '#ffe484' : '#b66cff', 9, 180);
            this.damageBoss(hitMask ? pr.damage * 1.35 : pr.damage * 0.75, Boolean(pr.parried));
            this.projectiles.splice(i, 1);
            continue;
          }
        }
      } else {
        if (Math.hypot(pr.x - this.player.x, pr.y - (this.player.y - 56)) < 26) {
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
    const lw = this.world.logicalWidth;
    const lh = this.world.logicalHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const vw = Math.max(320, window.innerWidth || 1280);
    const vh = Math.max(240, window.innerHeight || 720);
    const cw = Math.floor(vw * dpr);
    const ch = Math.floor(vh * dpr);
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#060412';
    ctx.fillRect(0, 0, cw, ch);

    const scale = Math.max(cw / lw, ch / lh);
    const offsetX = (cw - lw * scale) / 2;
    const offsetY = (ch - lh * scale) / 2;
    this.renderDpr = dpr;
    this.renderScale = scale;
    this.renderOffsetX = offsetX;
    this.renderOffsetY = offsetY;
    ctx.translate(offsetX, offsetY - this.camY * scale);
    ctx.scale(scale, scale);

    if (this.shakeTimer > 0) {
      ctx.translate(
        (Math.random() - 0.5) * this.shakeStrength * 2,
        (Math.random() - 0.5) * this.shakeStrength * 2
      );
    }

    // 1. Background Cosmos & Astraea-9 Sky
    this.world.drawBackground(ctx, this.camX, this.elapsed, this.boss.defeated, this.gravitySurgeTimer > 0);

    // 2. Seamless In-World Diegetic Video Rifts composited INSIDE the environment BEFORE foreground fighters!
    this.diegeticRift.drawDormRift(ctx, this.camX, this.world.groundY, this.elapsed);
    this.diegeticRift.drawClimaxRift(ctx, this.camX, this.world.groundY, this.elapsed);

    // 3. Foreground Cliffs, Moving Platforms, Geysers, Checkpoints & Destructible Crystals
    this.world.drawForeground(
      ctx,
      this.camX,
      this.elapsed,
      dt,
      this.boss.defeated,
      this.movingPlatforms,
      this.checkpoints,
      this.crystals
    );

    if (this.domeActive) this.drawTimeFreezeDome2D(ctx);

    for (const m of this.meteors) this.drawMeteor2D(ctx, m);
    for (const m of this.mimics) drawVoidMimic2D(ctx, m, this.camX, this.elapsed);
    drawHollowStalkerBoss2D(ctx, this.boss, this.camX, this.elapsed);

    for (const sw of this.shockwaves) {
      const sx = sw.x - this.camX;
      ctx.fillStyle = 'rgba(182, 92, 255, 0.85)';
      ctx.beginPath();
      ctx.moveTo(sx, sw.y);
      ctx.lineTo(sx - 18, sw.y - sw.height);
      ctx.lineTo(sx + 16, sw.y);
      ctx.closePath();
      ctx.fill();
    }

    // Render Player with LittleJS smooth frame interpolation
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
    this.player.x = savedX;
    this.player.y = savedY;

    // Wide Vex Blade & Tag-Shockwave Slash Arcs
    for (const sf of this.slashFX) {
      const a = Math.max(0, sf.life / sf.maxLife);
      ctx.save();
      ctx.translate(sf.x - this.camX, sf.y);
      ctx.rotate(sf.angle);
      ctx.globalAlpha = a;
      ctx.strokeStyle = sf.color;
      ctx.lineWidth = sf.radius > 200 ? 12 : 7;
      ctx.beginPath();
      if (sf.radius > 130) {
        ctx.arc(0, 0, sf.radius * (1.15 - a * 0.3), 0, Math.PI * 2);
      } else {
        ctx.arc(0, 0, sf.radius, -1.05, 1.05);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (this.supernovaBeamTimer > 0) this.drawSupernovaBeam2D(ctx);

    // Projectiles rendered via RenderCache2D glow stamps (zero software shadowBlur)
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
      ctx.beginPath();
      ctx.arc(pt.x - this.camX, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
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
      ctx.strokeRect(5, 5, lw - 10, lh - 10);
    }

    const mx = this.mouseLogicalX;
    const my = this.mouseLogicalY;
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

    const fpsLabel = `${this.getFps()} FPS`;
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

    const st = this.domeActive ? `STASIS ${this.domeTimer.toFixed(1)}s` : '';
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
      const bTag = this.boss.voidArmor
        ? 'VOID ARMOR // USE [Q] PARRY NEAR MASK'
        : this.boss.staggerTimer > 0
          ? 'MASK BROKEN // PRESS [F] SUPERNOVA!'
          : `PHASE ${this.boss.phase}`;
      if (bTag !== this.lastHud.bossTag) {
        this.lastHud.bossTag = bTag;
        this.elBossTag.textContent = bTag;
      }
    }

    this.lastHud.dashCd = this.setCooldown(this.elSlotDash, this.elCdDash, this.player.dashCooldown, this.lastHud.dashCd);
    this.lastHud.freezeCd = this.setCooldown(this.elSlotFreeze, this.elCdFreeze, this.domeCooldown, this.lastHud.freezeCd);
    this.lastHud.chirpCd = this.setCooldown(this.elSlotChirp, this.elCdChirp, this.chirpCooldown, this.lastHud.chirpCd);

    const novaReady = this.supernovaCharge >= 100 || this.boss.supernovaReady;
    const novaText = novaReady ? 'READY' : `${Math.floor(this.supernovaCharge)}%`;
    if (novaText !== this.lastHud.novaPct) {
      this.lastHud.novaPct = novaText;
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
