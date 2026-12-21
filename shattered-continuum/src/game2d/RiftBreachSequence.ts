import { drawKael2D, drawKary2D, drawNohMask2D } from './AnimeSprites2D';
import { PlayerState2D } from './Entities2D';
import { World2D } from './World2D';

/**
 * In-World Dimensional Rift Breach Ending Sequence:
 * Opens a massive jagged reality screen right in front of Kael & Kary on the Shattered Spire,
 * displaying 3 other worlds actively breaking apart and other heroes fighting their Incursions!
 */
export class RiftBreachSequence {
  private elapsed = 0;
  private world = new World2D();
  private readonly camX = 2940;
  private sparks: { x: number; y: number; vx: number; vy: number; color: string; life: number }[] = [];

  private previewPlayer: PlayerState2D = {
    hero: 'kael',
    x: 2940 + 305,
    y: 585,
    prevX: 2940 + 305,
    prevY: 585,
    vx: 0,
    vy: 0,
    facing: 1,
    aimAngle: -0.18,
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
    jumpsLeft: 2,
    maxJumps: 2,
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
      { x: 3240, y: 525 },
      { x: 3222, y: 530 },
      { x: 3204, y: 536 },
      { x: 3186, y: 542 }
    ],
    karyX: 3300,
    karyY: 472,
    karyTrail: [],
    karySwoopTimer: 0
  };

  public reset(): void {
    this.elapsed = 0;
    this.sparks = [];
  }

  public update(dt: number): void {
    this.elapsed += dt;

    // Gentle heroic wind billowing Kael's coat tails & Kary's hover
    this.previewPlayer.karyY = 468 + Math.sin(this.elapsed * 3.2) * 9;
    this.previewPlayer.karyX = this.previewPlayer.x + 56 + Math.cos(this.elapsed * 2.1) * 6;
    for (let i = 0; i < this.previewPlayer.coatPoints.length; i++) {
      const pt = this.previewPlayer.coatPoints[i];
      pt.x = this.previewPlayer.x - 6 - i * 16 - Math.sin(this.elapsed * 4 + i) * 3;
      pt.y = 524 + i * 7 + Math.cos(this.elapsed * 5 + i) * 4;
    }

    if (this.sparks.length < 48) {
      this.sparks.push({
        x: this.previewPlayer.x + 150 + Math.random() * 60,
        y: 130 + Math.random() * 390,
        vx: -145 - Math.random() * 140,
        vy: (Math.random() - 0.5) * 90,
        color: Math.random() < 0.55 ? '#ff3b66' : '#5cecff',
        life: 1.0 + Math.random() * 0.7
      });
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
  }

  public render(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement): void {
    const lw = this.world.logicalWidth;
    const lh = this.world.logicalHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.floor(window.innerWidth * dpr);
    const ch = Math.floor(window.innerHeight * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#05030e';
    ctx.fillRect(0, 0, cw, ch);

    const scale = Math.max(cw / lw, ch / lh);
    const offsetX = (cw - lw * scale) / 2;
    const offsetY = (ch - lh * scale) / 2;
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // Compute exact visible logical bounds so Kael, Kary & ALL 3 breaking worlds fit cleanly on any aspect ratio
    const visLeft = Math.max(0, -offsetX / scale);
    const visWidth = Math.min(lw, cw / scale);
    this.previewPlayer.x = this.camX + visLeft + visWidth * 0.13;

    // 1. Calmed Astraea-9 Spire Background behind Kael & Kary
    this.world.drawBackground(ctx, this.camX, this.elapsed, true, false);
    this.world.drawForeground(ctx, this.camX, this.elapsed, 0.016, true, [], [], []);

    // 2. Massive Jagged Dimensional Rift Screen Opening Right In Front of Kael!
    const openProgress = Math.min(1, this.elapsed / 1.1);
    const rx = visLeft + visWidth * 0.27;
    const ry = 68;
    const rw = visWidth * 0.70;
    const rh = 455;
    const curW = rw * openProgress;
    const curH = rh * openProgress;
    const cx = rx + rw * 0.5;
    const cy = ry + rh * 0.5;
    const left = cx - curW * 0.5;
    const top = cy - curH * 0.5;

    const riftPoly: [number, number][] = [
      [left + 20, top + 12],
      [cx - curW * 0.16, top],
      [cx + curW * 0.22, top + 10],
      [left + curW - 12, top + 24],
      [left + curW, cy - 16],
      [left + curW - 14, top + curH - 14],
      [cx + curW * 0.18, top + curH],
      [cx - curW * 0.2, top + curH - 9],
      [left + 14, top + curH - 22],
      [left, cy + 10]
    ];

    if (openProgress > 0.08) {
      ctx.save();
      ctx.beginPath();
      riftPoly.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath();
      ctx.clip();

      const splitX = left + curW * 0.56;
      const splitY = top + curH * 0.5;

      // Primary Left Window: UNIVERSE-02 NEO-VESPERA (Hero #2: Vex)
      this.drawNeoVesperaWindow(ctx, left, top, splitX - left, curH);

      // Top-Right Window: UNIVERSE-03 ECLIPSE VALE (Hero #3: Lyra)
      this.drawEclipseValeWindow(ctx, splitX, top, left + curW - splitX, splitY - top);

      // Bottom-Right Window: UNIVERSE-04 CRYO-COMET (Hero #4: Orion)
      this.drawCryoCometWindow(ctx, splitX, splitY, left + curW - splitX, top + curH - splitY);

      // Jagged glass divider cracks between the 3 breaking worlds
      ctx.strokeStyle = '#5cecff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(splitX, top);
      ctx.lineTo(splitX - 8, splitY);
      ctx.lineTo(splitX + 6, top + curH);
      ctx.moveTo(splitX - 8, splitY);
      ctx.lineTo(left + curW, splitY - 6);
      ctx.stroke();

      ctx.restore();

      ctx.save();
      ctx.strokeStyle = '#ff3e66';
      ctx.shadowColor = '#ff3e66';
      ctx.shadowBlur = 22;
      ctx.lineWidth = 5;
      ctx.beginPath();
      riftPoly.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = '#9cf5ff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Kael & Kary standing in Foreground Left watching the Rift Breach
    drawKael2D(ctx, this.previewPlayer, this.camX, this.elapsed, false);
    drawKary2D(ctx, this.previewPlayer, this.camX, this.elapsed);

    // 4. Stray Crimson-Cyan Sparks flying out across Kael's boots
    for (const s of this.sparks) {
      ctx.globalAlpha = Math.min(1, s.life);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x - this.camX, s.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  private drawNeoVesperaWindow(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    const t = this.elapsed;
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#16040d');
    sky.addColorStop(0.55, '#420a21');
    sky.addColorStop(1, '#09030b');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Bleeding dying crimson sun + malfunctioning Dyson Core rings
    const sunX = x + w * 0.68;
    const sunY = y + h * 0.34;
    const sunG = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 92);
    sunG.addColorStop(0, '#ffa45c');
    sunG.addColorStop(0.35, '#ff234b');
    sunG.addColorStop(1, 'rgba(60, 5, 20, 0)');
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 92, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(56, 242, 255, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(sunX, sunY, 56, 18, -0.3 + Math.sin(t) * 0.05, 0, Math.PI * 2);
    ctx.stroke();

    // Tilting & breaking neon cyberpunk towers sliding toward sun
    const towers = [
      [x + w * 0.08, y + h * 0.42, 38, 250, -0.14],
      [x + w * 0.23, y + h * 0.50, 34, 220, 0.12],
      [x + w * 0.78, y + h * 0.36, 42, 270, -0.18]
    ];
    for (const [bx, by, bw, bh, rot] of towers) {
      ctx.save();
      ctx.translate(bx, by + Math.sin(t * 2.5) * 4);
      ctx.rotate(rot);
      ctx.fillStyle = '#0d0617';
      ctx.strokeStyle = '#ff3b6b';
      ctx.lineWidth = 1.6;
      ctx.fillRect(0, 0, bw, bh);
      ctx.strokeRect(0, 0, bw, bh);
      ctx.fillStyle = 'rgba(92, 236, 255, 0.55)';
      for (let wy = 14; wy < bh - 20; wy += 16) ctx.fillRect(7, wy, bw - 14, 3);
      ctx.restore();
    }

    drawNohMask2D(ctx, x + w * 0.78, y + h * 0.66 + Math.sin(t * 4) * 8, 0.92, -1, Math.sin(t * 9) > 0.7, false, t);
    drawNohMask2D(ctx, x + w * 0.24, y + h * 0.72 + Math.cos(t * 4) * 8, 0.85, 1, false, false, t);

    // HERO #2 VEX articulated dark-anime silhouette slashing twin cyan blades
    const vx = x + w * 0.5 + Math.sin(t * 3.1) * 34;
    const vy = y + h * 0.58 + Math.cos(t * 4.5) * 20;
    ctx.save();
    ctx.translate(vx, vy);
    ctx.rotate(Math.sin(t * 5) * 0.22);

    ctx.strokeStyle = '#62f6ff';
    ctx.shadowColor = '#38f2ff';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(14, -4, 56, -1.0 + Math.sin(t * 8) * 0.4, 1.2);
    ctx.stroke();
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-14, 8, 46, Math.PI - 0.9, Math.PI + 1.1);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Articulated cyber-armor silhouette + scarf + twin blades
    ctx.fillStyle = '#1d0713';
    ctx.strokeStyle = '#ff3b6b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, -22);
    ctx.lineTo(9, -22);
    ctx.lineTo(6, 4);
    ctx.lineTo(13, 24);
    ctx.lineTo(4, 24);
    ctx.lineTo(-1, 8);
    ctx.lineTo(-8, 24);
    ctx.lineTo(-15, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5cecff';
    ctx.fillRect(1, -29, 9, 4);

    ctx.strokeStyle = '#c8fcff';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(8, -6);
    ctx.lineTo(48, -32);
    ctx.moveTo(-8, 4);
    ctx.lineTo(-44, 26);
    ctx.stroke();
    ctx.restore();

    this.drawWorldLabel(ctx, x + 16, y + 26, w - 26, 'NEO-VESPERA [BREAKING]', 'HERO #2: VEX ENGAGED', '#ff4f79');
    ctx.restore();
  }

  private drawEclipseValeWindow(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    const t = this.elapsed;
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#0c051e');
    sky.addColorStop(1, '#261047');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Fractured twin moons breaking apart
    ctx.fillStyle = '#ffd479';
    ctx.beginPath();
    ctx.arc(x + w * 0.72, y + h * 0.36, 20, 0.4, Math.PI * 1.4);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + w * 0.76, y + h * 0.38, 18, Math.PI * 1.4, Math.PI * 2.3);
    ctx.fill();

    // HERO #3 LYRA articulated spear-wielder hurling lightning spear
    const hx = x + w * 0.3 + Math.sin(t * 2.5) * 14;
    const hy = y + h * 0.65 + Math.cos(t * 3.8) * 10;
    ctx.strokeStyle = '#ffd479';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx, hy - 8);
    ctx.lineTo(x + w * 0.8, y + h * 0.58);
    ctx.stroke();

    ctx.fillStyle = '#f2e4ff';
    ctx.strokeStyle = '#b66cff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(hx - 6, hy - 14);
    ctx.lineTo(hx + 6, hy - 14);
    ctx.lineTo(hx + 10, hy + 16);
    ctx.lineTo(hx - 10, hy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawNohMask2D(ctx, x + w * 0.8, y + h * 0.58, 0.72, -1, Math.sin(t * 10) > 0.6, false, t);

    this.drawWorldLabel(ctx, x + 12, y + 24, w - 22, 'ECLIPSE VALE', 'HERO #3: LYRA', '#d9a7ff');
    ctx.restore();
  }

  private drawCryoCometWindow(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number
  ): void {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    const t = this.elapsed;
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#041222');
    sky.addColorStop(1, '#0d2945');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Splitting ice glaciers & emerald seismic ring
    ctx.strokeStyle = '#4af2a1';
    ctx.lineWidth = 3;
    const waveR = ((t * 95) % 80) + 12;
    ctx.beginPath();
    ctx.arc(x + w * 0.38, y + h * 0.68, waveR, 0, Math.PI * 2);
    ctx.stroke();

    // HERO #4 ORION dark-anime brawler silhouette
    const ox = x + w * 0.38;
    const oy = y + h * 0.64;
    ctx.fillStyle = '#5cecff';
    ctx.strokeStyle = '#071b29';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(ox - 8, oy - 16);
    ctx.lineTo(ox + 9, oy - 16);
    ctx.lineTo(ox + 7, oy + 14);
    ctx.lineTo(ox - 7, oy + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawNohMask2D(ctx, x + w * 0.78, y + h * 0.6, 0.7, -1, false, false, t);

    this.drawWorldLabel(ctx, x + 12, y + 24, w - 22, 'CRYO-COMET', 'HERO #4: ORION', '#5cecff');
    ctx.restore();
  }

  private drawWorldLabel(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    maxW: number,
    title: string,
    sub: string,
    color: string
  ): void {
    const boxW = Math.min(220, Math.max(125, maxW));
    ctx.fillStyle = 'rgba(6, 4, 14, 0.82)';
    ctx.fillRect(x - 6, y - 14, boxW, 34);
    ctx.fillStyle = color;
    ctx.font = '700 10.5px "JetBrains Mono", monospace';
    ctx.fillText(title, x, y);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillText(sub, x, y + 13);
  }
}
