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
 * Pre-Baked Comic-Book Render & Texture Cache:
 * - GPU-blitted 64x64 radial glow stamps (0ms software blur).
 * - Pre-baked 640x640 hexagonal Time-Freeze Stasis Dome & 224x224 Glass Spherical Bubble Shields.
 * - Pre-baked Comic Cosmos Sky (nebula + dimensional sky glass cracks + warm dusty horizon),
 *   420x420 Shattering Cratered Moon, and 512x240 Chiseled Comic Stone Cliff Tile.
 */
class RenderCacheManager {
  private glows = new Map<GlowKind, HTMLCanvasElement>();
  private hexDomeCanvas: HTMLCanvasElement | null = null;
  private bubbleKaelCanvas: HTMLCanvasElement | null = null;
  private bubbleVexCanvas: HTMLCanvasElement | null = null;
  private comicMoonCanvas: HTMLCanvasElement | null = null;
  private comicStoneTileCanvas: HTMLCanvasElement | null = null;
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
    this.buildComicMoonBuffer();
    this.buildComicStoneTileBuffer();
    this.bubbleKaelCanvas = this.buildBubbleShieldBuffer(false);
    this.bubbleVexCanvas = this.buildBubbleShieldBuffer(true);
    this.buildHexDomeBuffer();
    this.preloadEnvironmentalArt();
  }

  private paintComicSkyLayer(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    // Rich dusty comic cosmos gradient -> warm twilight horizon haze
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#0a0c1a');
    skyGrad.addColorStop(0.35, '#17172e');
    skyGrad.addColorStop(0.68, '#2b233f');
    skyGrad.addColorStop(0.88, '#463850');
    skyGrad.addColorStop(1, '#5b4a59');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Painted nebula washes (amber-rose horizon band + violet zenith clouds)
    const nebViolet = ctx.createRadialGradient(w * 0.36, h * 0.3, 40, w * 0.38, h * 0.32, 620);
    nebViolet.addColorStop(0, 'rgba(132, 82, 205, 0.24)');
    nebViolet.addColorStop(0.55, 'rgba(72, 118, 185, 0.12)');
    nebViolet.addColorStop(1, 'rgba(16, 12, 34, 0)');
    ctx.fillStyle = nebViolet;
    ctx.fillRect(0, 0, w, h);

    const nebAmber = ctx.createRadialGradient(w * 0.72, h * 0.56, 30, w * 0.72, h * 0.58, 520);
    nebAmber.addColorStop(0, 'rgba(225, 138, 92, 0.2)');
    nebAmber.addColorStop(0.5, 'rgba(155, 86, 124, 0.12)');
    nebAmber.addColorStop(1, 'rgba(35, 24, 42, 0)');
    ctx.fillStyle = nebAmber;
    ctx.fillRect(0, 0, w, h);

    this.paintStaticStars(ctx, w, h);
    this.paintSkyFractures(ctx);
  }

  private paintSkyFractures(ctx: CanvasRenderingContext2D): void {
    // Spiderweb dimensional glass cracks across upper-left sky (matching comic panel sky fractures)
    const branches: [number, number][][] = [
      [[92, 0], [138, 62], [204, 108], [295, 148], [385, 174]],
      [[138, 62], [96, 124], [64, 198]],
      [[204, 108], [238, 42], [282, 0]],
      [[204, 108], [184, 186], [228, 252]],
      [[295, 148], [344, 94], [412, 72]],
      [[295, 148], [278, 212], [322, 266]],
      [[485, 0], [528, 58], [596, 98]],
      [[528, 58], [472, 118]]
    ];

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(145, 205, 255, 0.28)';
    ctx.lineWidth = 3.6;
    for (const poly of branches) {
      ctx.beginPath();
      poly.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(225, 245, 255, 0.72)';
    ctx.lineWidth = 1.3;
    for (const poly of branches) {
      ctx.beginPath();
      poly.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();
    }
    ctx.restore();
  }

  private buildProceduralSkyBuffer(): void {
    const w = 1680;
    const h = 720;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    this.paintComicSkyLayer(ctx, w, h);
    this.proceduralSkyBuffer = c;
  }

  private paintStaticStars(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const palette = ['#ffffff', '#cceeff', '#ffe4b5', '#e4c8ff'];
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 150; i++) {
      const sx = rand() * w;
      const sy = rand() * (h * 0.76);
      const sz = rand() < 0.22 ? 2.2 : 1.3;
      ctx.globalAlpha = 0.4 + rand() * 0.55;
      ctx.fillStyle = palette[i % palette.length];
      ctx.fillRect(sx, sy, sz, sz);
      if (i % 19 === 0) {
        ctx.fillRect(sx - 3, sy, 7, 1.1);
        ctx.fillRect(sx, sy - 3, 1.1, 7);
      }
    }
    ctx.globalAlpha = 1;
  }

  private buildComicMoonBuffer(): void {
    const size = 420;
    const cx = 200;
    const cy = 210;
    const r = 144;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;

    // Soft warm ambient halo behind shattering moon
    const halo = ctx.createRadialGradient(cx + 42, cy, r * 0.4, cx + 42, cy, r * 1.45);
    halo.addColorStop(0, 'rgba(255, 146, 48, 0.34)');
    halo.addColorStop(0.55, 'rgba(130, 82, 118, 0.16)');
    halo.addColorStop(1, 'rgba(20, 12, 30, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    // Illustrated stone-tan moon sphere
    const moonGrad = ctx.createRadialGradient(cx - 50, cy - 55, 16, cx, cy, r);
    moonGrad.addColorStop(0, '#cbb7a2');
    moonGrad.addColorStop(0.55, '#8f7d72');
    moonGrad.addColorStop(0.88, '#52444d');
    moonGrad.addColorStop(1, '#362c3a');
    ctx.fillStyle = moonGrad;
    ctx.strokeStyle = '#0d0a13';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Comic impact craters with dark shadow crescents & sunlit rims + hatch ticks
    const craters: [number, number, number, number][] = [
      [-64, -52, 24, 18],
      [-22, -92, 15, 11],
      [-88, 12, 20, 26],
      [-34, 48, 28, 22],
      [-68, 86, 14, 12],
      [6, -32, 18, 16],
      [14, 24, 22, 18],
      [-10, 96, 16, 12],
      [48, -74, 15, 13]
    ];
    for (const [dx, dy, rx, ry] of craters) {
      const x = cx + dx;
      const y = cy + dy;
      ctx.fillStyle = 'rgba(72, 60, 62, 0.58)';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, -0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#241c28';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, -0.25, Math.PI * 0.85, Math.PI * 1.9);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(226, 212, 194, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, -0.25, -Math.PI * 0.1, Math.PI * 0.78);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(18, 14, 24, 0.55)';
      ctx.lineWidth = 1.1;
      for (let h = -1; h <= 1; h++) {
        ctx.beginPath();
        ctx.moveTo(x - rx * 0.45 + h * 5, y - ry * 0.3);
        ctx.lineTo(x - rx * 0.2 + h * 5, y + ry * 0.1);
        ctx.stroke();
      }
    }

    // Glowing molten magma fissure network fracturing the right limb
    const magmaGlow = ctx.createRadialGradient(cx + 88, cy + 4, 8, cx + 88, cy + 4, 84);
    magmaGlow.addColorStop(0, 'rgba(255, 224, 138, 0.68)');
    magmaGlow.addColorStop(0.45, 'rgba(255, 122, 24, 0.42)');
    magmaGlow.addColorStop(1, 'rgba(255, 80, 12, 0)');
    ctx.fillStyle = magmaGlow;
    ctx.beginPath();
    ctx.arc(cx + 88, cy + 4, 84, 0, Math.PI * 2);
    ctx.fill();

    const fissures: [number, number][][] = [
      [[cx + 36, cy - 68], [cx + 68, cy - 34], [cx + 88, cy + 4], [cx + 108, cy + 44], [cx + 128, cy + 88]],
      [[cx + 68, cy - 34], [cx + 104, cy - 48], [cx + 136, cy - 28]],
      [[cx + 88, cy + 4], [cx + 124, cy - 4], [cx + 146, cy + 12]],
      [[cx + 88, cy + 4], [cx + 58, cy + 36], [cx + 78, cy + 78]],
      [[cx + 108, cy + 44], [cx + 142, cy + 46]]
    ];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#140b12';
    ctx.lineWidth = 10;
    for (const f of fissures) {
      ctx.beginPath();
      f.forEach(([fx, fy], i) => (i === 0 ? ctx.moveTo(fx, fy) : ctx.lineTo(fx, fy)));
      ctx.stroke();
    }
    ctx.strokeStyle = '#ff7b1c';
    ctx.lineWidth = 6.2;
    for (const f of fissures) {
      ctx.beginPath();
      f.forEach(([fx, fy], i) => (i === 0 ? ctx.moveTo(fx, fy) : ctx.lineTo(fx, fy)));
      ctx.stroke();
    }
    ctx.strokeStyle = '#fff4c2';
    ctx.lineWidth = 2.4;
    for (const f of fissures) {
      ctx.beginPath();
      f.forEach(([fx, fy], i) => (i === 0 ? ctx.moveTo(fx, fy) : ctx.lineTo(fx, fy)));
      ctx.stroke();
    }

    // 12 comic-inked moon-crust chunks breaking off right edge
    const shards: [number, number, number, number][] = [
      [cx + 146, cy - 72, 14, 0.4],
      [cx + 162, cy - 48, 18, -0.3],
      [cx + 150, cy - 18, 12, 0.8],
      [cx + 174, cy - 6, 16, 0.2],
      [cx + 158, cy + 20, 20, -0.5],
      [cx + 184, cy + 38, 13, 0.6],
      [cx + 154, cy + 58, 15, 0.1],
      [cx + 136, cy + 92, 14, -0.4],
      [cx + 168, cy + 78, 11, 0.9],
      [cx + 122, cy - 102, 12, -0.2],
      [cx + 182, cy - 28, 10, 0.5],
      [cx + 142, cy + 114, 10, 0.3]
    ];
    for (const [sx, sy, sr, rot] of shards) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.fillStyle = '#7c6b63';
      ctx.strokeStyle = '#0d0a13';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-sr, -sr * 0.4);
      ctx.lineTo(-sr * 0.2, -sr);
      ctx.lineTo(sr * 0.85, -sr * 0.55);
      ctx.lineTo(sr, sr * 0.35);
      ctx.lineTo(sr * 0.15, sr * 0.9);
      ctx.lineTo(-sr * 0.75, sr * 0.55);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#342b36';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(sr, sr * 0.35);
      ctx.lineTo(sr * 0.15, sr * 0.9);
      ctx.lineTo(-sr * 0.75, sr * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    this.comicMoonCanvas = c;
  }

  private buildComicStoneTileBuffer(): void {
    const w = 512;
    const h = 240;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;

    // Stratified comic rocky cliff wall
    const cliffGrad = ctx.createLinearGradient(0, 24, 0, h);
    cliffGrad.addColorStop(0, '#3a303c');
    cliffGrad.addColorStop(0.38, '#26202b');
    cliffGrad.addColorStop(1, '#141018');
    ctx.fillStyle = cliffGrad;
    ctx.fillRect(0, 24, w, h - 24);

    // Subtle rock strata facet bands
    ctx.fillStyle = 'rgba(72, 60, 74, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.lineTo(140, 46);
    ctx.lineTo(290, 64);
    ctx.lineTo(420, 48);
    ctx.lineTo(w, 56);
    ctx.lineTo(w, 92);
    ctx.lineTo(350, 108);
    ctx.lineTo(185, 88);
    ctx.lineTo(0, 96);
    ctx.closePath();
    ctx.fill();

    // Top chiseled comic stone slab shelf
    ctx.fillStyle = '#695a63';
    ctx.fillRect(0, 0, w, 26);
    ctx.fillStyle = '#85737c';
    ctx.fillRect(0, 0, w, 7);
    ctx.fillStyle = '#473c46';
    ctx.fillRect(0, 20, w, 7);

    // Comic ink border seams & fractured slab dividers
    ctx.strokeStyle = '#08060c';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 1.5);
    ctx.lineTo(w, 1.5);
    ctx.moveTo(0, 26);
    ctx.lineTo(w, 26);
    for (const sx of [68, 152, 236, 338, 428]) {
      ctx.moveTo(sx, 2);
      ctx.lineTo(sx - 6, 14);
      ctx.lineTo(sx + 4, 26);
    }
    ctx.stroke();

    // Bold diagonal strata cracks & cross-hatch shading in cliff body
    ctx.strokeStyle = '#08060c';
    ctx.lineWidth = 2.2;
    const cracks: [number, number][][] = [
      [[42, 26], [30, 62], [48, 102], [26, 154]],
      [[174, 26], [192, 68], [168, 124], [186, 190]],
      [[312, 26], [298, 74], [322, 118], [302, 178]],
      [[446, 26], [462, 66], [438, 116], [456, 168]],
      [[88, 78], [134, 88], [162, 76]],
      [[244, 112], [298, 104], [344, 118]]
    ];
    for (const cr of cracks) {
      ctx.beginPath();
      cr.forEach(([cx, cy], i) => (i === 0 ? ctx.moveTo(cx, cy) : ctx.lineTo(cx, cy)));
      ctx.stroke();
    }

    // Comic ink cross-hatch shading under cliff overhang
    ctx.lineWidth = 1.4;
    for (let x = 14; x < w; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 27);
      ctx.lineTo(x - 6, 42 + (x % 3) * 4);
      ctx.stroke();
    }

    // Subtle cyan crystal slivers embedded in deep rock crevices
    for (const [cx, cy] of [[112, 58], [266, 72], [404, 54]]) {
      ctx.fillStyle = '#5ee8ff';
      ctx.strokeStyle = '#08060c';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx + 5, cy + 2);
      ctx.lineTo(cx - 4, cy + 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    this.comicStoneTileCanvas = c;
  }

  private buildBubbleShieldBuffer(isVex: boolean): HTMLCanvasElement {
    const size = 224;
    const cx = 112;
    const cy = 112;
    const r = 96;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;

    // Soft outer violet/crimson-cyan aura
    const outerGlow = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r + 14);
    outerGlow.addColorStop(0, isVex ? 'rgba(255, 86, 148, 0.28)' : 'rgba(130, 178, 255, 0.3)');
    outerGlow.addColorStop(1, 'rgba(110, 80, 220, 0)');
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
    ctx.fill();

    // Translucent 3D refractive glass sphere body
    const sphereGrad = ctx.createRadialGradient(cx - 26, cy - 28, 12, cx, cy, r);
    sphereGrad.addColorStop(0, isVex ? 'rgba(255, 165, 200, 0.03)' : 'rgba(160, 220, 255, 0.03)');
    sphereGrad.addColorStop(0.72, isVex ? 'rgba(255, 130, 185, 0.06)' : 'rgba(140, 205, 255, 0.06)');
    sphereGrad.addColorStop(0.88, isVex ? 'rgba(255, 125, 185, 0.2)' : 'rgba(130, 195, 255, 0.2)');
    sphereGrad.addColorStop(0.97, isVex ? 'rgba(255, 215, 232, 0.54)' : 'rgba(205, 238, 255, 0.54)');
    sphereGrad.addColorStop(1, 'rgba(165, 115, 255, 0)');
    ctx.fillStyle = sphereGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Crisp pearlescent outer glass shell rim
    ctx.strokeStyle = isVex ? 'rgba(255, 190, 220, 0.86)' : 'rgba(220, 244, 255, 0.88)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Upper-left glossy specular highlight crescent
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 8, Math.PI * 1.08, Math.PI * 1.44);
    ctx.stroke();

    // Lower-right subtle secondary glass rim reflection
    ctx.strokeStyle = isVex ? 'rgba(255, 185, 215, 0.36)' : 'rgba(175, 230, 255, 0.38)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 7, Math.PI * 0.12, Math.PI * 0.36);
    ctx.stroke();

    return c;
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

      this.paintComicSkyLayer(ctx, w, h);

      // Blend subtle top cosmic nebula texture strip (top 18%) without burying comic horizon & sky cracks
      const srcH = Math.floor(astraeaImg.naturalHeight * 0.18);
      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.drawImage(astraeaImg, 0, 0, astraeaImg.naturalWidth, srcH, 0, 0, w, 195);
      ctx.restore();

      const grade = ctx.createLinearGradient(0, 120, 0, h);
      grade.addColorStop(0, 'rgba(18, 16, 38, 0.12)');
      grade.addColorStop(0.55, 'rgba(43, 35, 63, 0.55)');
      grade.addColorStop(1, 'rgba(91, 74, 89, 0.72)');
      ctx.fillStyle = grade;
      ctx.fillRect(0, 120, w, h - 120);

      this.paintStaticStars(ctx, w, h);
      this.paintSkyFractures(ctx);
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

  public getBubbleShieldCanvas(isVex: boolean): HTMLCanvasElement {
    this.init();
    return (isVex ? this.bubbleVexCanvas : this.bubbleKaelCanvas)!;
  }

  public getComicMoonCanvas(): HTMLCanvasElement {
    this.init();
    return this.comicMoonCanvas!;
  }

  public getComicStoneTileCanvas(): HTMLCanvasElement {
    this.init();
    return this.comicStoneTileCanvas!;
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
