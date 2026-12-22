import { RenderCache2D } from '../engine/RenderCache2D';
import { DiegeticRiftDef2D } from '../levels/LevelLoader';

export type RiftKind = 'dorm' | 'climax';

const CACHE_W = 512;
const CACHE_H = 288;

/**
 * Zero-Stall Diegetic In-World Video & Image Rift Compositor:
 * - Decodes only ONE active video stream at a time (auto-pausing dormVideo once player leaves Zone 0;
 *   only warming climaxVideo when player approaches Zone 3).
 * - Projects video frames into a pre-masked 512x288 offscreen canvas at 24 fps, retaining the last clean
 *   frame across MP4 loop boundaries and blitting onto #game-canvas with zero runtime clipping stalls.
 */
export class DiegeticRift2D {
  private dormVideo: HTMLVideoElement;
  private climaxVideo: HTMLVideoElement;
  private dormDef: DiegeticRiftDef2D;
  private climaxDef: DiegeticRiftDef2D;

  private maskCanvas: HTMLCanvasElement;
  private dormFrameCache: HTMLCanvasElement;
  private climaxFrameCache: HTMLCanvasElement;
  private dormAccum = 0;
  private climaxAccum = 0;
  private dormHasFrame = false;
  private climaxHasFrame = false;
  private climaxWarmed = false;

  public climaxOpen = false;
  public climaxOpenProgress = 0;
  private paused = false;

  private readonly fractureNorm: [number, number][] = [
    [0.04, 0.04],
    [0.48, 0.0],
    [0.96, 0.04],
    [1.0, 0.3],
    [0.98, 0.68],
    [0.95, 0.96],
    [0.5, 1.0],
    [0.05, 0.96],
    [0.0, 0.7],
    [0.02, 0.28]
  ];

  constructor(dormDef: DiegeticRiftDef2D, climaxDef: DiegeticRiftDef2D) {
    this.dormDef = dormDef;
    this.climaxDef = climaxDef;
    this.dormVideo = this.createOffscreenVideo(dormDef.videoSrc, 'metadata');
    this.climaxVideo = this.createOffscreenVideo(climaxDef.videoSrc, 'metadata');

    this.maskCanvas = this.buildMaskCanvas();
    this.dormFrameCache = document.createElement('canvas');
    this.dormFrameCache.width = CACHE_W;
    this.dormFrameCache.height = CACHE_H;
    this.climaxFrameCache = document.createElement('canvas');
    this.climaxFrameCache.width = CACHE_W;
    this.climaxFrameCache.height = CACHE_H;
  }

  private createOffscreenVideo(src: string, preload: 'auto' | 'metadata'): HTMLVideoElement {
    const v = document.createElement('video');
    v.src = src;
    v.loop = true;
    v.muted = true;
    v.playsInline = true;
    v.preload = preload;
    v.setAttribute('playsinline', '');
    return v;
  }

  private buildMaskCanvas(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = CACHE_W;
    c.height = CACHE_H;
    const mctx = c.getContext('2d')!;
    mctx.fillStyle = '#ffffff';
    mctx.beginPath();
    this.fractureNorm.forEach(([nx, ny], idx) =>
      idx === 0 ? mctx.moveTo(nx * CACHE_W, ny * CACHE_H) : mctx.lineTo(nx * CACHE_W, ny * CACHE_H)
    );
    mctx.closePath();
    mctx.fill();
    return c;
  }

  public startDormPlayback(): void {
    if (this.dormVideo.preload !== 'auto') this.dormVideo.preload = 'auto';
    this.dormVideo.muted = true;
    void this.dormVideo.play().catch(() => {});
  }

  public warmClimax(): void {
    if (this.climaxWarmed) return;
    this.climaxWarmed = true;
    this.climaxVideo.preload = 'auto';
  }

  public async openClimaxRift(wantSound: boolean): Promise<void> {
    this.warmClimax();
    this.dormVideo.pause();
    if (!this.climaxOpen) {
      this.climaxOpen = true;
      this.climaxOpenProgress = 0.08;
      this.climaxVideo.currentTime = 0;
    }
    this.climaxVideo.muted = !wantSound;
    try {
      await this.climaxVideo.play();
    } catch {
      this.climaxVideo.muted = true;
      await this.climaxVideo.play().catch(() => {});
    }
  }

  public closeClimaxRift(): void {
    this.climaxOpen = false;
    this.climaxOpenProgress = 0;
    this.climaxHasFrame = false;
    this.climaxVideo.pause();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    if (p) {
      this.dormVideo.pause();
      this.climaxVideo.pause();
    } else if (this.climaxOpen && this.climaxVideo.paused) {
      void this.climaxVideo.play().catch(() => {});
    }
  }

  public update(dt: number, camX: number, viewW: number): void {
    if (this.paused) return;
    // Auto-pause Dorm MP4 when scrolled offscreen so zero background video CPU/GPU waste occurs in combat!
    const dormScreenX = this.dormDef.x - camX;
    const dormVisible = dormScreenX + this.dormDef.w >= -160 && dormScreenX <= viewW + 160;
    if (dormVisible && !this.climaxOpen) {
      if (this.dormVideo.preload !== 'auto') this.dormVideo.preload = 'auto';
      if (this.dormVideo.paused && !this.dormVideo.ended) {
        void this.dormVideo.play().catch(() => {});
      }
      this.dormAccum += dt;
      if (this.dormAccum >= 1 / 24 || !this.dormHasFrame) {
        this.dormAccum = 0;
        this.refreshFrameCache(this.dormVideo, this.dormFrameCache, 'dorm');
      }
    } else if (!this.dormVideo.paused) {
      this.dormVideo.pause();
    }

    if (this.climaxOpen) {
      if (this.climaxOpenProgress < 1) {
        this.climaxOpenProgress = Math.min(1, this.climaxOpenProgress + dt * 1.65);
      }
      this.climaxAccum += dt;
      if (this.climaxAccum >= 1 / 24 || !this.climaxHasFrame) {
        this.climaxAccum = 0;
        this.refreshFrameCache(this.climaxVideo, this.climaxFrameCache, 'climax');
      }
    }
  }

  private refreshFrameCache(
    video: HTMLVideoElement,
    target: HTMLCanvasElement,
    kind: RiftKind
  ): void {
    const fctx = target.getContext('2d')!;
    let drew = false;

    if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0 && !video.seeking) {
      try {
        fctx.globalCompositeOperation = 'source-over';
        fctx.fillStyle = '#04020c';
        fctx.fillRect(0, 0, CACHE_W, CACHE_H);

        const vw = video.videoWidth;
        const vh = video.videoHeight;
        const padX = CACHE_W * 0.03;
        const padY = CACHE_H * 0.03;
        const scale = Math.min((CACHE_W - padX * 2) / vw, (CACHE_H - padY * 2) / vh);
        const dw = vw * scale;
        const dh = vh * scale;
        fctx.drawImage(video, (CACHE_W - dw) * 0.5, (CACHE_H - dh) * 0.5, dw, dh);
        drew = true;
      } catch {
        drew = false;
      }
    }

    if (!drew && kind === 'dorm' && !this.dormHasFrame) {
      const dormImg = RenderCache2D.getDormImage();
      if (dormImg) {
        fctx.globalCompositeOperation = 'source-over';
        const scale = Math.max(CACHE_W / dormImg.naturalWidth, CACHE_H / dormImg.naturalHeight);
        const dw = dormImg.naturalWidth * scale;
        const dh = dormImg.naturalHeight * scale;
        fctx.drawImage(dormImg, (CACHE_W - dw) * 0.5, (CACHE_H - dh) * 0.5, dw, dh);
        drew = true;
      }
    }

    if (drew) {
      // Mask cleanly once inside cache canvas (never inside main render loop!)
      fctx.globalCompositeOperation = 'destination-in';
      fctx.drawImage(this.maskCanvas, 0, 0);
      fctx.globalCompositeOperation = 'source-over';
      if (kind === 'dorm') this.dormHasFrame = true;
      else this.climaxHasFrame = true;
    }
  }

  public toggleAudio(which: RiftKind): boolean {
    const v = which === 'climax' ? this.climaxVideo : this.dormVideo;
    const other = which === 'climax' ? this.dormVideo : this.climaxVideo;
    other.muted = true;
    v.muted = !v.muted;
    if (v.paused) void v.play().catch(() => {});
    return !v.muted;
  }

  public isMuted(which: RiftKind): boolean {
    const v = which === 'climax' ? this.climaxVideo : this.dormVideo;
    return v.muted;
  }

  public replay(which: RiftKind): void {
    const v = which === 'climax' ? this.climaxVideo : this.dormVideo;
    v.currentTime = 0;
    void v.play().catch(() => {});
  }

  public getTelemetryLine(which: RiftKind): string {
    const v = which === 'climax' ? this.climaxVideo : this.dormVideo;
    const t = v.currentTime || 0;
    if (which === 'dorm') {
      if (t < 2.5) return 'DORM 4B // SKY GLASS FRACTURE DETECTED';
      if (t < 5.2) return 'ANOMALY // SHADOW SOUL SEPARATING';
      if (t < 7.5) return 'THREAT // BAMBOO-NECK MASK LOCK';
      return 'KARY // GOLDEN BURST -> WALK RIGHT INTO RIFT!';
    }
    if (t < 3.0) return 'BREACH #02 // NEO-VESPERA — HERO #2: VEX ENGAGED';
    if (t < 6.2) return 'BREACH #03 // ECLIPSE VALE — HERO #3: LYRA';
    if (t < 8.5) return 'BREACH #04 // CRYO-COMET — HERO #4: ORION';
    return 'MULTIVERSE // WALK INTO RIFT OR [ENTER] -> NEO-VESPERA';
  }

  public getVideoElement(which: RiftKind): HTMLVideoElement {
    return which === 'climax' ? this.climaxVideo : this.dormVideo;
  }

  public drawDormRift(
    ctx: CanvasRenderingContext2D,
    camX: number,
    groundY: number,
    elapsed: number,
    viewW: number
  ): void {
    this.drawRiftTear(
      ctx,
      this.dormDef,
      this.dormFrameCache,
      this.dormHasFrame,
      camX,
      groundY,
      elapsed,
      1,
      viewW,
      'dorm'
    );
  }

  public drawClimaxRift(
    ctx: CanvasRenderingContext2D,
    camX: number,
    groundY: number,
    elapsed: number,
    viewW: number
  ): void {
    if (!this.climaxOpen || this.climaxOpenProgress <= 0.02) return;
    this.drawRiftTear(
      ctx,
      this.climaxDef,
      this.climaxFrameCache,
      this.climaxHasFrame,
      camX,
      groundY,
      elapsed,
      this.climaxOpenProgress,
      viewW,
      'climax'
    );
  }

  private drawRiftTear(
    ctx: CanvasRenderingContext2D,
    def: DiegeticRiftDef2D,
    frameCache: HTMLCanvasElement,
    hasFrame: boolean,
    camX: number,
    groundY: number,
    elapsed: number,
    openScale: number,
    viewW: number,
    kind: RiftKind
  ): void {
    const screenX = def.x - camX;
    if (screenX + def.w < -160 || screenX > viewW + 160) return;

    const cx = screenX + def.w * 0.5;
    const cy = def.y + def.h * 0.5;
    const curW = def.w * openScale;
    const curH = def.h * openScale;
    const left = cx - curW * 0.5;
    const top = cy - curH * 0.5;

    const isClimax = kind === 'climax';
    const rimPrimary = isClimax ? '#ff3e66' : '#b66cff';
    const rimSecondary = isClimax ? '#5cecff' : '#8ee8ff';

    RenderCache2D.drawGlow(
      ctx,
      isClimax ? 'crimson' : 'violet',
      cx,
      cy,
      Math.max(curW, curH) * 0.62,
      0.32 + Math.sin(elapsed * 3.2) * 0.05
    );
    RenderCache2D.drawGlow(ctx, isClimax ? 'cyan' : 'gold', cx, groundY - 4, curW * 0.45, 0.24);

    // Single zero-clip offscreen blit!
    if (hasFrame) {
      ctx.drawImage(frameCache, left, top, curW, curH);
    }

    // Glowing fracture border & subtle lightning veins
    ctx.save();
    ctx.beginPath();
    this.fractureNorm.forEach(([nx, ny], idx) =>
      idx === 0 ? ctx.moveTo(left + nx * curW, top + ny * curH) : ctx.lineTo(left + nx * curW, top + ny * curH)
    );
    ctx.closePath();

    ctx.strokeStyle = isClimax ? 'rgba(255, 62, 102, 0.42)' : 'rgba(182, 108, 255, 0.38)';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.strokeStyle = rimPrimary;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = rimSecondary;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    const labelText = isClimax
      ? 'DIMENSIONAL BREACH // NEO-VESPERA • ECLIPSE VALE • CRYO-COMET'
      : 'DORM 4B WALL FRACTURE // MIDNIGHT OMEN';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    const tw = ctx.measureText(labelText).width + 14;
    ctx.fillStyle = 'rgba(6, 4, 15, 0.86)';
    ctx.fillRect(left + 14, top - 11, tw, 18);
    ctx.strokeStyle = rimPrimary;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(left + 14, top - 11, tw, 18);
    ctx.fillStyle = isClimax ? '#ff6e91' : '#ffd479';
    ctx.fillText(labelText, left + 21, top + 2);
    ctx.restore();

    // Physical Walk-In Portal Gateway Pillar
    const portalScreenX = def.portalTriggerX - camX;
    if (portalScreenX > -80 && portalScreenX < viewW + 80) {
      const pulse = 1 + Math.sin(elapsed * 5.2) * 0.14;
      RenderCache2D.drawGlow(ctx, isClimax ? 'crimson' : 'gold', portalScreenX, groundY - 64, 58 * pulse, 0.72);
      RenderCache2D.drawGlow(ctx, 'cyan', portalScreenX, groundY - 64, 34 * pulse, 0.65);

      ctx.save();
      ctx.strokeStyle = isClimax ? '#ff4f79' : '#ffd479';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(portalScreenX, groundY - 64, 18 * pulse, 58, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#8ee8ff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(portalScreenX, groundY - 64, 10, 44 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();

      const prompt = isClimax ? 'WALK IN / [ENTER] -> NEO-VESPERA' : 'WALK RIGHT -> ENTER ASTRAEA-9';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(6, 4, 16, 0.88)';
      const pw = ctx.measureText(prompt).width + 12;
      ctx.fillRect(portalScreenX - pw * 0.5, groundY - 144, pw, 18);
      ctx.fillStyle = '#fff5cf';
      ctx.fillText(prompt, portalScreenX, groundY - 131);
      ctx.restore();
    }
  }

  public dispose(): void {
    this.dormVideo.pause();
    this.climaxVideo.pause();
  }
}
