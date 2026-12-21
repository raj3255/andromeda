export type GlowKind = 'gold' | 'cyan' | 'crimson' | 'violet' | 'emerald' | 'white' | 'shadow';

const GLOW_COLORS: Record<GlowKind, [string, string, string]> = {
  gold: ['rgba(255, 226, 130, 0.92)', 'rgba(255, 200, 75, 0.42)', 'rgba(255, 180, 48, 0)'],
  cyan: ['rgba(92, 236, 255, 0.92)', 'rgba(64, 210, 255, 0.42)', 'rgba(56, 195, 255, 0)'],
  crimson: ['rgba(255, 58, 102, 0.92)', 'rgba(255, 42, 85, 0.42)', 'rgba(255, 34, 75, 0)'],
  violet: ['rgba(186, 108, 255, 0.9)', 'rgba(155, 78, 240, 0.4)', 'rgba(130, 56, 235, 0)'],
  emerald: ['rgba(74, 242, 161, 0.9)', 'rgba(50, 215, 138, 0.4)', 'rgba(40, 190, 120, 0)'],
  white: ['rgba(255, 252, 240, 0.95)', 'rgba(255, 244, 215, 0.45)', 'rgba(255, 240, 200, 0)'],
  shadow: ['rgba(4, 2, 10, 0.96)', 'rgba(34, 10, 62, 0.52)', 'rgba(8, 3, 18, 0)']
};

/**
 * LittleJS / Phaser-inspired Offscreen Render & Texture Cache:
 * - Eliminates slow software `ctx.shadowBlur` calls with GPU-blitted 64x64 radial glow stamps.
 * - Pre-renders the 640x640 hexagonal Time-Freeze Stasis Dome once so pressing [E] causes 0ms hitch.
 * - Blends generated dark-anime key art (`tour-astraea.jpg`, `tour-dorm.jpg`) into color-graded
 *   offscreen world backdrops so gameplay visuals match the generated art & videos seamlessly.
 */
class RenderCacheManager {
  private glows = new Map<GlowKind, HTMLCanvasElement>();
  private hexDomeCanvas: HTMLCanvasElement | null = null;
  private proceduralSkyBuffer: HTMLCanvasElement | null = null;
  private gradedAstraeaSkyBuffer: HTMLCanvasElement | null = null;
  private dormImg: HTMLImageElement | null = null;
  private dormLoaded = false;
  private initialized = false;

  public init(): void {
    if (this.initialized) return;
    this.initialized = true;

    (Object.keys(GLOW_COLORS) as GlowKind[]).forEach((kind) => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const gctx = c.getContext('2d')!;
      const [inner, mid, outer] = GLOW_COLORS[kind];
      const grad = gctx.createRadialGradient(32, 32, 2, 32, 32, 31);
      grad.addColorStop(0, inner);
      grad.addColorStop(0.45, mid);
      grad.addColorStop(1, outer);
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 64, 64);
      this.glows.set(kind, c);
    });

    this.buildProceduralSkyBuffer();
    this.buildHexDomeBuffer();
    this.preloadEnvironmentalArt();
  }

  private buildProceduralSkyBuffer(): void {
    const w = 1680;
    const h = 720;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#05030f');
    skyGrad.addColorStop(0.44, '#130a2c');
    skyGrad.addColorStop(0.8, '#24113f');
    skyGrad.addColorStop(1, '#090516');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    const neb = ctx.createRadialGradient(w * 0.44, h * 0.34, 40, w * 0.48, h * 0.38, 680);
    neb.addColorStop(0, 'rgba(145, 70, 235, 0.24)');
    neb.addColorStop(0.5, 'rgba(56, 138, 220, 0.11)');
    neb.addColorStop(1, 'rgba(10, 5, 25, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, w, h);

    this.paintStaticStars(ctx, w, h);
    this.proceduralSkyBuffer = c;
  }

  private paintStaticStars(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const palette = ['#ffffff', '#9ce6ff', '#ffdca8', '#d5a8ff'];
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 140; i++) {
      const sx = rand() * w;
      const sy = rand() * (h * 0.78);
      const sz = rand() < 0.22 ? 2.2 : 1.3;
      ctx.globalAlpha = 0.35 + rand() * 0.5;
      ctx.fillStyle = palette[i % palette.length];
      ctx.fillRect(sx, sy, sz, sz);
    }
    ctx.globalAlpha = 1;
  }

  private buildHexDomeBuffer(): void {
    const size = 640;
    const r = 304;
    const cx = size / 2;
    const cy = size / 2;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;

    const grad = ctx.createRadialGradient(cx, cy, r * 0.18, cx, cy, r);
    grad.addColorStop(0, 'rgba(255, 224, 120, 0.04)');
    grad.addColorStop(0.76, 'rgba(255, 200, 75, 0.15)');
    grad.addColorStop(1, 'rgba(255, 228, 130, 0.44)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 228, 132, 0.32)';
    ctx.lineWidth = 1.6;
    const hexR = 32;
    const dx = hexR * 1.5;
    const dy = hexR * Math.sqrt(3);
    for (let gx = cx - r - hexR; gx <= cx + r + hexR; gx += dx) {
      for (let gy = cy - r - hexR; gy <= cy + r + hexR; gy += dy) {
        const pyCenter = gy + (Math.round(gx / dx) % 2 === 0 ? 0 : dy * 0.5);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const px = gx + Math.cos(a) * hexR;
          const py = pyCenter + Math.sin(a) * hexR;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 210, 82, 0.34)';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffe484';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    this.hexDomeCanvas = c;
  }

  private preloadEnvironmentalArt(): void {
    const astraeaImg = new Image();
    astraeaImg.src = './tour/tour-astraea.jpg';
    astraeaImg.onload = () => {
      if (astraeaImg.naturalWidth <= 0) return;
      const w = 1680;
      const h = 720;
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d')!;

      if (this.proceduralSkyBuffer) {
        ctx.drawImage(this.proceduralSkyBuffer, 0, 0);
      }

      // Sample ONLY the pure upper cosmic nebula strip (top 18%) so zero foreground silhouettes bleed in
      const srcH = Math.floor(astraeaImg.naturalHeight * 0.18);
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.drawImage(astraeaImg, 0, 0, astraeaImg.naturalWidth, srcH, 0, 0, w, 210);
      ctx.restore();

      const grade = ctx.createLinearGradient(0, 140, 0, h);
      grade.addColorStop(0, 'rgba(10, 5, 26, 0.18)');
      grade.addColorStop(0.28, 'rgba(19, 10, 44, 0.88)');
      grade.addColorStop(0.65, 'rgba(26, 12, 48, 0.96)');
      grade.addColorStop(1, 'rgba(9, 5, 22, 1)');
      ctx.fillStyle = grade;
      ctx.fillRect(0, 140, w, h - 140);

      this.paintStaticStars(ctx, w, h);
      this.gradedAstraeaSkyBuffer = c;
    };

    const dorm = new Image();
    dorm.src = './tour/tour-dorm.jpg';
    dorm.onload = () => {
      if (dorm.naturalWidth > 0) {
        this.dormImg = dorm;
        this.dormLoaded = true;
      }
    };
  }

  public drawGlow(
    ctx: CanvasRenderingContext2D,
    kind: GlowKind,
    x: number,
    y: number,
    radius: number,
    alpha = 1
  ): void {
    this.init();
    const stamp = this.glows.get(kind);
    if (!stamp || radius <= 0 || alpha <= 0.01) return;
    const prevAlpha = ctx.globalAlpha;
    ctx.globalAlpha = prevAlpha * alpha;
    ctx.drawImage(stamp, x - radius, y - radius, radius * 2, radius * 2);
    ctx.globalAlpha = prevAlpha;
  }

  public getHexDomeCanvas(): HTMLCanvasElement {
    this.init();
    return this.hexDomeCanvas!;
  }

  public drawAstraeaSkyBackdrop(
    ctx: CanvasRenderingContext2D,
    camX: number,
    worldWidth: number,
    viewW: number,
    viewH: number
  ): void {
    this.init();
    const buf = this.gradedAstraeaSkyBuffer ?? this.proceduralSkyBuffer;
    if (!buf) return;
    const t = Math.max(0, Math.min(1, camX / Math.max(1, worldWidth - viewW)));
    const drawW = Math.max(viewW, buf.width);
    const sx = -t * (drawW - viewW);
    ctx.drawImage(buf, sx, 0, drawW, Math.max(viewH, buf.height));
  }

  public getDormImage(): HTMLImageElement | null {
    this.init();
    return this.dormLoaded ? this.dormImg : null;
  }
}

export const RenderCache2D = new RenderCacheManager();
