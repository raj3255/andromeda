import { RenderCache2D } from '../engine/RenderCache2D';
import { loadAstraeaLevel, LoadedAstraeaLevel, PlatformDef2D } from '../levels/LevelLoader';
import { CheckpointState2D, CrystalState2D, MovingPlatformState2D } from './Entities2D';

/**
 * LDtk-Backed Craggy Volcanic Obsidian Astraea-9 Terrain & Relativistic Andromeda Sky:
 * - Zero `ctx.shadowBlur` and zero per-frame sky gradient allocations (driven by RenderCache2D).
 * - Renders Dorm 4B Threshold floorboards transitioning directly into Astraea-9 crystal cliffs.
 * - Renders Moving Crystal Platforms, Void Updraft Geysers, Anchor Checkpoints, and Breakable Crystals.
 */
export class World2D {
  public readonly level: LoadedAstraeaLevel = loadAstraeaLevel();
  public readonly logicalWidth = this.level.logicalWidth;
  public readonly logicalHeight = this.level.logicalHeight;
  public readonly worldWidth = this.level.worldWidth;
  public readonly groundY = this.level.groundY;
  public readonly platforms: PlatformDef2D[] = this.level.platforms;

  private stars: { x: number; y: number; r: number; twinkle: number; color: string }[] = [];
  private mistClouds: { x: number; y: number; rx: number; speed: number }[] = [];
  private cinders: { x: number; y: number; vx: number; vy: number; r: number; color: string }[] = [];
  private floatingBoulders: { x: number; y: number; r: number; rot: number; phase: number }[] = [];
  private cliffButtes: { x: number; w: number; h: number }[] = [];

  constructor() {
    const palette = ['#ffffff', '#9ce6ff', '#ffdca8', '#d5a8ff'];
    for (let i = 0; i < 20; i++) {
      this.stars.push({
        x: Math.random() * 1900,
        y: Math.random() * 440,
        r: 1.5 + Math.random() * 1.2,
        twinkle: Math.random() * Math.PI * 2,
        color: palette[i % palette.length]
      });
    }

    for (let i = 0; i < 12; i++) {
      this.mistClouds.push({
        x: (i / 12) * this.worldWidth,
        y: 578 + (i % 3) * 4,
        rx: 68 + (i % 4) * 18,
        speed: 14 + (i % 3) * 7
      });
    }

    for (let i = 0; i < 24; i++) {
      this.cinders.push({
        x: Math.random() * this.logicalWidth,
        y: Math.random() * this.logicalHeight,
        vx: -18 - Math.random() * 25,
        vy: -22 - Math.random() * 34,
        r: 2,
        color: i % 3 === 0 ? '#5cecff' : i % 3 === 1 ? '#ff9d3b' : '#b66cff'
      });
    }

    for (let i = 0; i < 18; i++) {
      this.floatingBoulders.push({
        x: 340 + i * 168 + (i % 3) * 24,
        y: 195 + (i % 5) * 46,
        r: 14 + (i % 4) * 6,
        rot: (i * 0.7) % (Math.PI * 2),
        phase: i * 1.15
      });
    }

    for (let i = 0; i < 9; i++) {
      this.cliffButtes.push({
        x: 160 + i * 285,
        w: 130 + (i % 3) * 44,
        h: 128 + (i % 4) * 32
      });
    }
  }

  public getZoneName(x: number): string {
    for (const z of this.level.zones) {
      if (x >= z.minX && x < z.maxX) return z.name;
    }
    return this.level.zones[this.level.zones.length - 1]?.name ?? 'ZONE 3 // SHATTERED SPIRE';
  }

  public drawBackground(
    ctx: CanvasRenderingContext2D,
    camX: number,
    elapsed: number,
    bossDefeated: boolean,
    gravitySurge: boolean,
    viewW = this.logicalWidth,
    viewH = this.logicalHeight
  ): void {
    const w = viewW;
    const h = viewH;

    // 1. Pre-baked offscreen Astraea-9 dark-anime sky (fills dynamic viewW x viewH cleanly!)
    RenderCache2D.drawAstraeaSkyBackdrop(ctx, camX, this.worldWidth, w, h);

    // Subtle atmospheric storm lightning flicker
    const flash = Math.pow(Math.max(0, Math.sin(elapsed * 1.7) * Math.sin(elapsed * 5.3)), 12);
    if (flash > 0.05) {
      ctx.fillStyle = `rgba(182, 108, 255, ${flash * 0.14})`;
      ctx.fillRect(0, 0, w, h);
    }

    for (const s of this.stars) {
      const sx = ((s.x - camX * 0.04) % w + w) % w;
      const alpha = 0.4 + 0.52 * Math.sin(elapsed * 2.1 + s.twinkle);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.fillRect(sx, s.y, s.r, s.r);
    }
    ctx.globalAlpha = 1;

    // 2. Upper-Left Cosmic Singularity Vortex & Upper-Right Shattering Comic Moon
    const bhScale = bossDefeated ? 0.72 : 1.0;
    this.drawBlackHole(ctx, w * 0.14 - camX * 0.04, 88, 56 * bhScale, elapsed);
    this.drawCollidingMoons(ctx, w * 0.78 - camX * 0.06, 205, elapsed, bossDefeated);

    // 3. Dorm 4B Back Wall Framing in Zone 0 (x = 0..475)
    const dormWallRight = 475 - camX;
    if (dormWallRight > 0) {
      ctx.fillStyle = '#090d1a';
      ctx.fillRect(0, 0, Math.min(w, dormWallRight), this.groundY);
      ctx.strokeStyle = 'rgba(142, 232, 255, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dormWallRight, 0);
      ctx.lineTo(dormWallRight - 14, 180);
      ctx.lineTo(dormWallRight + 8, 370);
      ctx.lineTo(dormWallRight, this.groundY);
      ctx.stroke();

      // Silhouette of Ren's desk & glowing feather beacon on far left
      const deskX = 18 - camX;
      if (deskX > -120) {
        ctx.fillStyle = '#111829';
        ctx.fillRect(deskX, this.groundY - 52, 78, 52);
        RenderCache2D.drawGlow(ctx, 'emerald', deskX + 42, this.groundY - 60, 24, 0.6);
      }
    }

    // 4. Gravity Surge upward distortion streaks
    if (gravitySurge) {
      ctx.save();
      ctx.strokeStyle = 'rgba(217, 167, 255, 0.22)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 16; i++) {
        const sx = (i * 93 + elapsed * 45) % w;
        const sy = h - ((elapsed * 240 + i * 71) % h);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 18, sy - 58);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Layer 1: Far Stepped Comic Canyon Mesas (parallax 0.16)
    ctx.fillStyle = '#282131';
    ctx.strokeStyle = '#0a0810';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let sx = -40; sx <= w + 70; sx += 52) {
      const sample = sx + camX * 0.16;
      const step = Math.floor(sample / 145);
      const ridge = 442 + ((step * 53) % 52) - 24 + (Math.sin(sample * 0.014) > 0.25 ? -22 : 10);
      ctx.lineTo(sx, ridge);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sunlit top mesa highlights
    ctx.strokeStyle = '#3c3246';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let sx = -40; sx <= w + 70; sx += 52) {
      const sample = sx + camX * 0.16;
      const step = Math.floor(sample / 145);
      const ridge = 444 + ((step * 53) % 52) - 24 + (Math.sin(sample * 0.014) > 0.25 ? -22 : 10);
      if (sx === -40) ctx.moveTo(sx, ridge);
      else ctx.lineTo(sx, ridge);
    }
    ctx.stroke();

    // 5B. Layer 2: Mid-Ground Chiseled Comic Cliff Buttes (parallax 0.34)
    for (const butte of this.cliffButtes) {
      const bx = ((butte.x - camX * 0.34) % 2565 + 2565) % 2565 - 160;
      if (bx + butte.w < -40 || bx > w + 40) continue;
      const topY = this.groundY - butte.h;
      ctx.fillStyle = '#3a3140';
      ctx.strokeStyle = '#09070d';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(bx, this.groundY + 10);
      ctx.lineTo(bx + 18, topY + 24);
      ctx.lineTo(bx + 32, topY);
      ctx.lineTo(bx + butte.w - 28, topY + 6);
      ctx.lineTo(bx + butte.w - 8, topY + 34);
      ctx.lineTo(bx + butte.w, this.groundY + 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Right-side shadow face + top sunlit plateau rim
      ctx.fillStyle = '#1f1924';
      ctx.beginPath();
      ctx.moveTo(bx + butte.w * 0.58, topY + 4);
      ctx.lineTo(bx + butte.w - 28, topY + 6);
      ctx.lineTo(bx + butte.w - 8, topY + 34);
      ctx.lineTo(bx + butte.w, this.groundY + 10);
      ctx.lineTo(bx + butte.w * 0.62, this.groundY + 10);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#574a55';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(bx + 32, topY + 2);
      ctx.lineTo(bx + butte.w - 28, topY + 8);
      ctx.stroke();

      ctx.strokeStyle = '#09070d';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(bx + 36, topY + 22);
      ctx.lineTo(bx + 44, topY + 66);
      ctx.moveTo(bx + 54, topY + 30);
      ctx.lineTo(bx + 62, topY + 72);
      ctx.stroke();
    }

    // 5C. Floating 3D-Faceted Comic Boulders (parallax 0.55)
    for (const b of this.floatingBoulders) {
      const bx = ((b.x - camX * 0.55) % 3024 + 3024) % 3024 - 120;
      if (bx < -40 || bx > w + 40) continue;
      const by = b.y + Math.sin(elapsed * 1.45 + b.phase) * 9;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(b.rot + Math.sin(elapsed * 0.6 + b.phase) * 0.08);
      const r = b.r;
      ctx.fillStyle = '#5d5058';
      ctx.strokeStyle = '#08060c';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.25);
      ctx.lineTo(-r * 0.35, -r * 0.92);
      ctx.lineTo(r * 0.72, -r * 0.65);
      ctx.lineTo(r, r * 0.28);
      ctx.lineTo(r * 0.22, r * 0.86);
      ctx.lineTo(-r * 0.78, r * 0.58);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#2c252f';
      ctx.beginPath();
      ctx.moveTo(-r * 0.1, -r * 0.1);
      ctx.lineTo(r, r * 0.28);
      ctx.lineTo(r * 0.22, r * 0.86);
      ctx.lineTo(-r * 0.78, r * 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-r * 0.3, -r * 0.4);
      ctx.lineTo(r * 0.15, -r * 0.08);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Chiseled Comic Stone Monolith Pillars
    for (const pil of this.level.ruinPillars) {
      const px = pil.x - camX * 0.72;
      if (px < -100 || px > w + 100) continue;
      ctx.save();
      ctx.translate(px, pil.y);
      ctx.rotate(pil.tilt);
      ctx.fillStyle = '#352d3b';
      ctx.strokeStyle = '#08060c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(-15, -pil.h);
      ctx.lineTo(4, -pil.h - 22);
      ctx.lineTo(18, -pil.h + 10);
      ctx.lineTo(24, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1d1823';
      ctx.beginPath();
      ctx.moveTo(4, -pil.h - 22);
      ctx.lineTo(18, -pil.h + 10);
      ctx.lineTo(24, 0);
      ctx.lineTo(2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(92, 236, 255, 0.58)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(0, -pil.h + 24);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Distant Astraea Stellar Core Light Pillar
    const coreScreenX = this.level.stellarCoreX - camX;
    if (coreScreenX > -200 && coreScreenX < w + 200) {
      const alpha = bossDefeated ? 0.5 : 0.34;
      RenderCache2D.drawGlow(ctx, bossDefeated ? 'cyan' : 'gold', coreScreenX, 320, 120, alpha);
      ctx.fillStyle = bossDefeated ? 'rgba(110, 235, 255, 0.24)' : 'rgba(255, 215, 105, 0.22)';
      ctx.fillRect(coreScreenX - 24, 0, 48, this.groundY);
    }
  }

  private drawBlackHole(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    elapsed: number
  ): void {
    ctx.save();
    ctx.translate(cx, cy);

    RenderCache2D.drawGlow(ctx, 'violet', 0, 0, r * 2.55, 0.72);
    RenderCache2D.drawGlow(ctx, 'gold', 0, 0, r * 1.65, 0.88);

    ctx.strokeStyle = 'rgba(255, 224, 145, 0.72)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, -4, r * 1.14, Math.PI, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.rotate(-0.22);
    for (let ring = 0; ring < 3; ring++) {
      ctx.strokeStyle =
        ring === 0
          ? 'rgba(255, 232, 150, 0.92)'
          : ring === 1
            ? 'rgba(255, 165, 68, 0.65)'
            : 'rgba(170, 90, 255, 0.48)';
      ctx.lineWidth = 10 - ring * 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * (2.4 + ring * 0.36), r * (0.58 + ring * 0.08), 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#020107';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 224, 130, 0.92)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.rotate(-0.22);
    for (let ring = 0; ring < 3; ring++) {
      ctx.strokeStyle =
        ring === 0
          ? 'rgba(255, 240, 175, 0.95)'
          : ring === 1
            ? 'rgba(255, 160, 62, 0.72)'
            : 'rgba(165, 85, 255, 0.5)';
      ctx.lineWidth = 11 - ring * 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * (2.4 + ring * 0.36), r * (0.58 + ring * 0.08), 0, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#332b45';
    for (let i = 0; i < 8; i++) {
      const a = elapsed * (0.38 + i * 0.05) + i * 0.7;
      const rx = Math.cos(a) * r * (2.15 + (i % 3) * 0.4);
      const ry = Math.sin(a) * r * 0.65 - rx * 0.2;
      ctx.beginPath();
      ctx.arc(rx, ry, 3.5 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawCollidingMoons(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    elapsed: number,
    calmed: boolean
  ): void {
    const moonCanvas = RenderCache2D.getComicMoonCanvas();
    ctx.save();
    ctx.translate(cx + (calmed ? 28 : 0), cy + (calmed ? -12 : 0));
    ctx.drawImage(moonCanvas, -190, -190, 380, 380);
    if (!calmed) {
      const pulse = 0.52 + Math.sin(elapsed * 4.2) * 0.16;
      RenderCache2D.drawGlow(ctx, 'gold', 78, 8, 68, pulse);
    }
    ctx.restore();
  }

  public drawForeground(
    ctx: CanvasRenderingContext2D,
    camX: number,
    elapsed: number,
    dt: number,
    bossDefeated: boolean,
    movingPlatforms: MovingPlatformState2D[],
    checkpoints: CheckpointState2D[],
    crystals: CrystalState2D[],
    viewW = this.logicalWidth,
    viewH = this.logicalHeight
  ): void {
    // 1. Static Dorm Floor + Illustrated Comic Stone Cliff Slabs & Faceted Ledges
    const groundFillH = Math.max(160, viewH - this.groundY + 60);
    const stoneTile = RenderCache2D.getComicStoneTileCanvas();
    for (const p of this.platforms) {
      const sx = p.x - camX;
      if (sx + p.w < -80 || sx > viewW + 80) continue;

      ctx.save();
      ctx.translate(sx, p.y);

      if (p.kind === 'dorm') {
        ctx.fillStyle = '#13182b';
        ctx.strokeStyle = '#05040c';
        ctx.lineWidth = 2.5;
        ctx.fillRect(0, 0, p.w, groundFillH);
        ctx.strokeRect(0, 0, p.w, groundFillH);

        ctx.strokeStyle = '#8ee8ff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(4, 2);
        ctx.lineTo(p.w - 4, 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(142, 232, 255, 0.24)';
        ctx.lineWidth = 1.4;
        for (let px = 45; px < p.w - 30; px += 72) {
          ctx.beginPath();
          ctx.moveTo(px, 8);
          ctx.lineTo(px, Math.min(groundFillH, 240));
          ctx.stroke();
        }
      } else if (p.kind !== 'ledge') {
        // Fill deeper cliff base & blit 512x240 pre-inked comic stone slab tile across span
        ctx.fillStyle = '#141018';
        ctx.fillRect(0, 0, p.w, groundFillH);
        const tileH = Math.min(stoneTile.height, groundFillH);
        for (let tx = 0; tx < p.w; tx += stoneTile.width) {
          if (sx + tx > viewW + 40 || sx + tx + stoneTile.width < -40) continue;
          const sliceW = Math.min(stoneTile.width, p.w - tx);
          ctx.drawImage(stoneTile, 0, 0, sliceW, tileH, tx, 0, sliceW, tileH);
        }
        // Bold comic ink cliff drop-off outlines on left & right walls
        ctx.strokeStyle = '#08060c';
        ctx.lineWidth = 3;
        ctx.strokeRect(0, 0, p.w, groundFillH);
      } else {
        // Sculpted 3D-faceted comic rock floating ledge
        ctx.fillStyle = '#3c333e';
        ctx.strokeStyle = '#08060c';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        p.jaggedProfile.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.closePath();
        ctx.fill();

        // Lower dark cliff shadow belly
        ctx.fillStyle = '#1e1822';
        ctx.beginPath();
        ctx.moveTo(p.w * 0.14, 16);
        ctx.lineTo(p.w * 0.86, 16);
        ctx.lineTo(p.w * 0.68, 42);
        ctx.lineTo(p.w * 0.3, 44);
        ctx.closePath();
        ctx.fill();

        // Sunlit top stone slab highlight
        ctx.fillStyle = '#6b5b64';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(p.w, 0);
        ctx.lineTo(p.w - 6, 10);
        ctx.lineTo(6, 10);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        p.jaggedProfile.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.closePath();
        ctx.stroke();

        // Inked slab crack ticks
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(p.w * 0.35, 1);
        ctx.lineTo(p.w * 0.32, 16);
        ctx.moveTo(p.w * 0.68, 1);
        ctx.lineTo(p.w * 0.72, 14);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Moving Crystal Hover Platforms
    for (const mp of movingPlatforms) {
      const sx = mp.x - camX;
      if (sx + mp.w < -60 || sx > viewW + 60) continue;
      RenderCache2D.drawGlow(ctx, 'cyan', sx + mp.w * 0.5, mp.y + mp.h + 6, 44, 0.35);
      ctx.save();
      ctx.fillStyle = '#1b223d';
      ctx.strokeStyle = '#5cecff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sx, mp.y);
      ctx.lineTo(sx + mp.w, mp.y);
      ctx.lineTo(sx + mp.w - 14, mp.y + mp.h);
      ctx.lineTo(sx + 14, mp.y + mp.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 3. Void Updraft Geysers
    for (const g of this.level.voidGeysers) {
      const sx = g.x - camX;
      if (sx < -60 || sx > viewW + 60) continue;
      const pulse = 0.75 + Math.sin(elapsed * 6 + g.x) * 0.25;
      RenderCache2D.drawGlow(ctx, 'cyan', sx, g.y - 26, 36 * pulse, 0.45);
      ctx.save();
      ctx.strokeStyle = 'rgba(92, 236, 255, 0.65)';
      ctx.lineWidth = 2.2;
      for (let k = -1; k <= 1; k++) {
        const yOff = ((elapsed * 95 + k * 24) % 58);
        ctx.beginPath();
        ctx.moveTo(sx + k * 12, g.y - 6 - yOff);
        ctx.lineTo(sx + k * 12, g.y - 22 - yOff);
        ctx.stroke();
      }
      ctx.fillStyle = '#142338';
      ctx.fillRect(sx - 22, g.y - 5, 44, 7);
      ctx.restore();
    }

    // 4. Earth Anchor Checkpoints
    for (const cp of checkpoints) {
      const sx = cp.x - camX;
      if (sx < -80 || sx > viewW + 80) continue;
      RenderCache2D.drawGlow(ctx, cp.activated ? 'emerald' : 'cyan', sx, cp.y - 46, 32, cp.activated ? 0.7 : 0.3);
      ctx.save();
      ctx.strokeStyle = cp.activated ? '#4af2a1' : '#527394';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx, cp.y);
      ctx.lineTo(sx, cp.y - 54);
      ctx.stroke();

      ctx.fillStyle = cp.activated ? '#ffd479' : '#4d6b8a';
      ctx.beginPath();
      ctx.moveTo(sx, cp.y - 66);
      ctx.lineTo(sx + 10, cp.y - 54);
      ctx.lineTo(sx, cp.y - 42);
      ctx.lineTo(sx - 10, cp.y - 54);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 5. Destructible Cyan Crystal Clusters
    for (const c of crystals) {
      const sx = c.x - camX;
      if (sx < -80 || sx > viewW + 80) continue;
      this.drawCrystalCluster(ctx, sx, c.y, c.scale, c.hitFlash > 0);
    }

    // 6. Astraea Stellar Core Pedestal
    const pedX = this.level.stellarCoreX - camX;
    if (pedX > -120 && pedX < viewW + 120) {
      ctx.fillStyle = '#1b1d33';
      ctx.strokeStyle = '#07050f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pedX - 48, this.groundY);
      ctx.lineTo(pedX - 30, this.groundY - 46);
      ctx.lineTo(pedX + 30, this.groundY - 46);
      ctx.lineTo(pedX + 48, this.groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (!bossDefeated) {
        const cy = this.groundY - 102 + Math.sin(elapsed * 2.5) * 8;
        RenderCache2D.drawGlow(ctx, 'gold', pedX, cy, 42, 0.9);
        ctx.save();
        ctx.translate(pedX, cy);
        ctx.fillStyle = '#ffdf78';
        ctx.beginPath();
        ctx.moveTo(0, -30);
        ctx.lineTo(18, 0);
        ctx.lineTo(0, 30);
        ctx.lineTo(-18, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // 7. Billowing Earthy Comic Dust Plumes along rocky ground
    for (const m of this.mistClouds) {
      const mx = ((m.x + elapsed * m.speed) % this.worldWidth) - camX;
      if (mx < -160 || mx > viewW + 160) continue;
      const wx = mx + camX;
      if (wx < 480 || (wx > 1880 && wx < 3320)) continue;

      ctx.fillStyle = 'rgba(42, 36, 46, 0.22)';
      ctx.beginPath();
      ctx.ellipse(mx, m.y + 4, m.rx * 0.92, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(196, 184, 168, 0.22)';
      ctx.beginPath();
      ctx.ellipse(mx - m.rx * 0.34, m.y, m.rx * 0.42, 11, 0, 0, Math.PI * 2);
      ctx.ellipse(mx, m.y - 4, m.rx * 0.52, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(mx + m.rx * 0.36, m.y + 1, m.rx * 0.38, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8. Drifting Foreground Cinders (fast rect draw)
    for (const c of this.cinders) {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      if (c.x < -10) c.x = viewW + 10;
      if (c.y < -10) c.y = viewH + 10;
      if (c.x > viewW + 12) c.x = -8;
      if (c.y > viewH + 12) c.y = -8;
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = c.color;
      ctx.fillRect(c.x, c.y, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
  }

  private drawCrystalCluster(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    hitFlash: boolean
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    RenderCache2D.drawGlow(ctx, hitFlash ? 'white' : 'cyan', 0, -24, 52, 0.55);

    const shards: [number, number, number][] = [
      [-15, -34, -0.28],
      [0, -56, 0.04],
      [15, -38, 0.3]
    ];
    for (const [dx, h, rot] of shards) {
      ctx.save();
      ctx.translate(dx, 0);
      ctx.rotate(rot);
      ctx.fillStyle = hitFlash ? '#ffffff' : '#4ee8ff';
      ctx.strokeStyle = '#071b29';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(10, h * 0.35);
      ctx.lineTo(7, 0);
      ctx.lineTo(-7, 0);
      ctx.lineTo(-10, h * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
}
