import { drawHollowStalkerBoss2D, drawNohMask2D } from '../game2d/AnimeSprites2D';
import { Boss2D } from '../game2d/Entities2D';

/**
 * Renders live animated 16:9 dark cel-shaded anime key-art scenes
 * in the exact gritty palette for Hollow Stalker & Neo-Vespera (Hero #2: Vex).
 */
export function mountStalkerTourCanvas(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d')!;
  let active = true;
  let rafId = 0;
  const start = performance.now();

  const bossMock: Boss2D = {
    active: true,
    defeated: false,
    x: 445,
    y: 340,
    hp: 400,
    maxHp: 520,
    phase: 2,
    poise: 30,
    maxPoise: 100,
    voidArmor: true,
    clashWindowTimer: 0,
    staggerTimer: 0,
    supernovaReady: false,
    attackTimer: 1,
    boulderTimer: 1,
    hitFlash: 0,
    frozen: false,
    stasisDamage: 0,
    spearAngles: [],
    pattern: 'idle',
    patternTimer: 0,
    laserSweepAngle: Math.PI,
    maskOffsetX: -48,
    maskOffsetY: -225,
    swayPhase: 0
  };

  const render = (now: number) => {
    if (!active) return;
    const t = (now - start) / 1000;
    const cw = (canvas.width = canvas.clientWidth || 640);
    const ch = (canvas.height = canvas.clientHeight || 360);

    ctx.save();
    const scale = Math.max(cw / 640, ch / 360);
    ctx.translate((cw - 640 * scale) / 2, (ch - 360 * scale) / 2);
    ctx.scale(scale, scale);

    const sky = ctx.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, '#070314');
    sky.addColorStop(0.55, '#1d0d3d');
    sky.addColorStop(1, '#10071f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 640, 360);

    // Colliding fractured molten moons & nebula glow behind the Stalker (matching reference framing)
    const moon1 = ctx.createRadialGradient(135, 118, 14, 155, 128, 92);
    moon1.addColorStop(0, '#ffd89a');
    moon1.addColorStop(0.45, '#b67d56');
    moon1.addColorStop(0.85, '#3b2538');
    moon1.addColorStop(1, '#12081e');
    ctx.fillStyle = moon1;
    ctx.beginPath();
    ctx.arc(145, 122, 86, 0, Math.PI * 2);
    ctx.fill();

    const moon2 = ctx.createRadialGradient(295, 92, 18, 305, 102, 130);
    moon2.addColorStop(0, '#f2ca8f');
    moon2.addColorStop(0.38, '#7a5248');
    moon2.addColorStop(0.8, '#281d38');
    moon2.addColorStop(1, 'rgba(14, 7, 26, 0.2)');
    ctx.fillStyle = moon2;
    ctx.beginPath();
    ctx.arc(298, 98, 122, 0, Math.PI * 2);
    ctx.fill();

    // Molten fissure seam between colliding moons
    ctx.strokeStyle = '#ff9848';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(192, 54);
    ctx.lineTo(176, 98);
    ctx.lineTo(205, 138);
    ctx.lineTo(188, 184);
    ctx.stroke();

    // Obsidian spire floor & drifting pale mist
    ctx.fillStyle = '#141524';
    ctx.fillRect(0, 314, 640, 46);
    ctx.strokeStyle = '#5cecff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 316);
    ctx.lineTo(640, 316);
    ctx.stroke();

    // Floating dark rock shards
    ctx.fillStyle = '#2a2736';
    for (let k = 0; k < 7; k++) {
      const rx = ((k * 97 + t * 8) % 610) + 15;
      const ry = 38 + (k % 3) * 42 + Math.sin(t * 2 + k) * 5;
      ctx.fillRect(rx, ry, 10 + (k % 3) * 5, 12);
    }

    // Draw scaled 4-armed Hollow Stalker with arched bamboo spine & travelling black shadows
    bossMock.maskOffsetX = -112 + Math.sin(t * 2.0) * 14;
    bossMock.maskOffsetY = -275 + Math.cos(t * 2.4) * 10;
    bossMock.x = 0;
    bossMock.y = 0;
    ctx.save();
    ctx.translate(382, 336);
    ctx.scale(0.72, 0.72);
    drawHollowStalkerBoss2D(ctx, bossMock, 0, t);
    ctx.restore();

    // Left hero energy arc + pale drifting floor mist
    ctx.strokeStyle = 'rgba(92, 236, 255, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(82, 276, 62, 1.35, 2.55);
    ctx.stroke();

    const mistGrad = ctx.createLinearGradient(0, 300, 0, 360);
    mistGrad.addColorStop(0, 'rgba(180, 175, 198, 0)');
    mistGrad.addColorStop(1, 'rgba(180, 175, 198, 0.24)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, 300, 640, 60);

    ctx.restore();
    rafId = requestAnimationFrame(render);
  };

  rafId = requestAnimationFrame(render);
  return () => {
    active = false;
    cancelAnimationFrame(rafId);
  };
}

export function mountVesperaTourCanvas(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d')!;
  let active = true;
  let rafId = 0;
  const start = performance.now();

  const render = (now: number) => {
    if (!active) return;
    const t = (now - start) / 1000;
    const cw = (canvas.width = canvas.clientWidth || 640);
    const ch = (canvas.height = canvas.clientHeight || 360);

    ctx.save();
    const scale = Math.max(cw / 640, ch / 360);
    ctx.translate((cw - 640 * scale) / 2, (ch - 360 * scale) / 2);
    ctx.scale(scale, scale);

    const sky = ctx.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, '#14050c');
    sky.addColorStop(0.55, '#3b0c1f');
    sky.addColorStop(1, '#09030a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 640, 360);

    // Dying crimson sun + Dyson Core rings
    const sunX = 430;
    const sunY = 128;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, 125);
    sunGlow.addColorStop(0, '#ff8e5c');
    sunGlow.addColorStop(0.35, '#ff2a54');
    sunGlow.addColorStop(0.7, 'rgba(180, 20, 65, 0.35)');
    sunGlow.addColorStop(1, 'rgba(30, 5, 18, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 125, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(56, 242, 255, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(sunX, sunY, 72, 22, -0.3 + Math.sin(t) * 0.04, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 79, 121, 0.75)';
    ctx.beginPath();
    ctx.ellipse(sunX, sunY, 56, 18, 0.45, 0, Math.PI * 2);
    ctx.stroke();

    // Tilting crumbling neon skyscrapers
    const buildings = [
      [30, 145, 58, 220, -0.1],
      [105, 175, 52, 195, 0.08],
      [515, 140, 64, 225, -0.12],
      [575, 190, 48, 175, -0.07]
    ];
    for (const [bx, by, bw, bh, rot] of buildings) {
      ctx.save();
      ctx.translate(bx, by + Math.sin(t * 2) * 3);
      ctx.rotate(rot);
      ctx.fillStyle = '#0e0818';
      ctx.strokeStyle = '#ff3b6b';
      ctx.lineWidth = 1.6;
      ctx.fillRect(0, 0, bw, bh);
      ctx.strokeRect(0, 0, bw, bh);
      ctx.fillStyle = 'rgba(56, 242, 255, 0.55)';
      for (let wy = 16; wy < bh - 20; wy += 18) ctx.fillRect(10, wy, bw - 20, 4);
      ctx.restore();
    }

    // Void Beasts clashing against Vex
    drawNohMask2D(ctx, 485, 224 + Math.sin(t * 3.8) * 8, 1.05, -1, Math.sin(t * 10) > 0.65, false, t);
    drawNohMask2D(ctx, 165, 245 + Math.cos(t * 3.5) * 7, 0.9, 1, false, false, t);

    // Agile Dark-Anime Warrior Vex dynamically dashing & slashing
    const vx = 305 + Math.sin(t * 2.8) * 38;
    const vy = 202 + Math.cos(t * 4.2) * 14;
    ctx.save();
    ctx.translate(vx, vy);
    ctx.rotate(Math.sin(t * 4.5) * 0.2);

    ctx.strokeStyle = '#5cecff';
    ctx.shadowColor = '#38f2ff';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(16, -6, 68, -0.9, 1.15);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-18, 10, 56, Math.PI - 0.8, Math.PI + 1.1);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#1d0914';
    ctx.strokeStyle = '#ff3b6b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-9, -24);
    ctx.lineTo(10, -24);
    ctx.lineTo(7, 24);
    ctx.lineTo(-9, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38f2ff';
    ctx.fillRect(2, -31, 11, 4);

    ctx.strokeStyle = '#b4fbff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(54, -34);
    ctx.moveTo(-10, 4);
    ctx.lineTo(-50, 28);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 62, 102, 0.82)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, 612, 332);

    ctx.restore();
    rafId = requestAnimationFrame(render);
  };

  rafId = requestAnimationFrame(render);
  return () => {
    active = false;
    cancelAnimationFrame(rafId);
  };
}
