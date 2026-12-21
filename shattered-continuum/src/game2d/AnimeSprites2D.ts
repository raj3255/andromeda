import { RenderCache2D } from '../engine/RenderCache2D';
import { Boss2D, Mimic2D, PlayerState2D } from './Entities2D';

/**
 * Rich Articulated Dark-Anime Cel-Painted Character & Villain Renderer:
 * - Hero #1 KAEL: Astral Chrono-Knight (layered coat tails, pauldron, Cosmic Heart rings, Astral Greatsaber)
 * - Hero #2 VEX: Cyber-Valkyrie (exo-armor plates, cyan hip jet-thrusters, spinal reactor nodes, Twin Reverse Katanas)
 * - Full-Body Glass Spherical Omni-Reflect Bubble Shield (`drawCosmicBubbleShield2D`) enclosing Kael & Kary
 * - KARY: Green-and-cream Continuum Spirit bird (`drawKary2D`)
 * - 3 Villain Archetypes & 4-Armed 3-Phase Hollow Stalker Boss
 */
export function drawKael2D(
  ctx: CanvasRenderingContext2D,
  p: PlayerState2D,
  camX: number,
  elapsed: number,
  firing: boolean
): void {
  drawDashAfterimages(ctx, p, camX);
  drawVerletCloth(ctx, p, camX, '#21426d', '#e8c468');

  const sx = p.x - camX;
  const sy = p.y;

  ctx.save();
  ctx.translate(sx, sy);

  if (p.invulnTimer > 0 && Math.floor(elapsed * 22) % 2 === 0 && p.dashTimer <= 0 && !p.shieldActive) {
    ctx.globalAlpha = 0.52;
  }

  if (p.phantomEdgeTimer > 0) {
    RenderCache2D.drawGlow(ctx, 'gold', 0, -56, 46, 0.45);
  }

  const lean = p.plungeActive ? 0 : p.grounded ? p.vx * 0.0003 : p.vy * 0.00018 * p.facing;
  ctx.rotate(lean);

  const runSwing = p.grounded && Math.abs(p.vx) > 25 ? Math.sin(p.walkPhase) : 0;
  const airKnee = p.grounded ? 0 : 0.48;

  ctx.save();
  ctx.scale(p.facing, 1);

  // Articulated 2-bone legs with knee greaves
  drawArticulatedLeg(ctx, -4, -46, -runSwing * 0.58 - airKnee * 0.4, runSwing > 0 ? 0.52 : 0.25 + airKnee, false, '#202636', '#5c3c24');
  drawArticulatedLeg(ctx, 4, -46, runSwing * 0.58 + airKnee * 0.3, runSwing < 0 ? 0.52 : 0.25 + airKnee, true, '#262d40', '#694429');

  // Dark Astral Trenchcoat Body & Torso
  ctx.fillStyle = '#111423';
  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-12, -88);
  ctx.lineTo(13, -88);
  ctx.lineTo(10, -45);
  ctx.lineTo(-10, -45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden constellation seam + armored pauldron
  ctx.fillStyle = '#33619c';
  ctx.beginPath();
  ctx.moveTo(-14, -90);
  ctx.lineTo(-2, -86);
  ctx.lineTo(-4, -44);
  ctx.lineTo(-15, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#d9b25f';
  ctx.beginPath();
  ctx.moveTo(-16, -92);
  ctx.lineTo(-2, -88);
  ctx.lineTo(-6, -80);
  ctx.lineTo(-17, -84);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Swirling Multi-Ring Cosmic Heart over chest
  RenderCache2D.drawGlow(ctx, 'gold', 3, -68, 19, 0.88);
  ctx.save();
  ctx.translate(3, -68);
  ctx.rotate(elapsed * 3.1);
  ctx.fillStyle = '#fff9df';
  ctx.beginPath();
  ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd479';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 7.5, 0, Math.PI * 1.45);
  ctx.stroke();
  ctx.strokeStyle = '#b66cff';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, 0, 10.5, Math.PI, Math.PI * 2.2);
  ctx.stroke();
  ctx.restore();

  // Utility sash & gold buckle
  ctx.fillStyle = '#4e311d';
  ctx.fillRect(-10, -49, 21, 5);
  ctx.fillStyle = '#ffd479';
  ctx.fillRect(1, -49, 5, 5);

  // Sculpted 8-Head Anime Head, Glasses & Curly Dark Hair
  ctx.save();
  ctx.translate(2, -100);
  ctx.fillStyle = '#dca27a';
  ctx.fillRect(-3.5, 6, 7, 10);

  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -11);
  ctx.lineTo(8, -11);
  ctx.lineTo(10, 0);
  ctx.lineTo(5, 9);
  ctx.lineTo(-4, 9);
  ctx.lineTo(-9, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#18100d';
  ctx.fillRect(4, -2.5, 4, 2.5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(6, -2.5, 1.5, 1.2);

  // Rim-lit round glasses + subtle cyan glint
  ctx.strokeStyle = '#e8f3ff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(5.5, -1.5, 4.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1.2, -1.5);
  ctx.lineTo(-5, -2.5);
  ctx.stroke();

  ctx.fillStyle = '#1c1311';
  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-11, 5);
  ctx.lineTo(-14, -5);
  ctx.lineTo(-9, -12);
  ctx.lineTo(-3, -18);
  ctx.lineTo(4, -15);
  ctx.lineTo(11, -14);
  ctx.lineTo(13, -6);
  ctx.lineTo(6, -8);
  ctx.lineTo(2, -4);
  ctx.lineTo(-3, -6);
  ctx.lineTo(-6, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore(); // undo facing flip before world-aimed Astral Greatsaber arm

  // Astral Starlight Greatsaber + Aiming Casting Arm
  ctx.save();
  ctx.translate(0, -76);
  const swingOff = p.plungeActive
    ? 0
    : p.slashArcTimer > 0
      ? (p.meleeComboStep === 1 ? -1.15 : 1.05) * p.facing
      : -0.32 * p.facing;
  const saberAng = p.plungeActive ? Math.PI * 0.5 : p.aimAngle + swingOff;
  ctx.rotate(saberAng);

  // Gauntlet sleeve & forearm
  ctx.fillStyle = '#33619c';
  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 2;
  ctx.fillRect(-2, -4, 16, 8);
  ctx.strokeRect(-2, -4, 16, 8);
  ctx.fillStyle = '#dca27a';
  ctx.fillRect(14, -3, 12, 6);
  ctx.strokeRect(14, -3, 12, 6);

  // Hilt & Crossguard
  ctx.fillStyle = '#ffd479';
  ctx.fillRect(23, -10, 4, 20);
  ctx.strokeRect(23, -10, 4, 20);

  // Luminous Astral Greatsaber Blade
  const bladeLen = p.slashArcTimer > 0 || p.plungeActive ? 74 : 56;
  RenderCache2D.drawGlow(ctx, p.phantomEdgeTimer > 0 ? 'gold' : 'cyan', 28 + bladeLen * 0.5, 0, 22, 0.65);
  ctx.fillStyle = p.phantomEdgeTimer > 0 ? '#fff5c4' : '#c8f8ff';
  ctx.strokeStyle = '#4ec4ff';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(27, -4.5);
  ctx.lineTo(27 + bladeLen - 12, -3.5);
  ctx.lineTo(27 + bladeLen, 0);
  ctx.lineTo(27 + bladeLen - 12, 3.5);
  ctx.lineTo(27, 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (firing) {
    RenderCache2D.drawGlow(ctx, 'gold', 30, 0, 18, 0.85);
  }
  ctx.restore();

  ctx.restore();
}

export function drawVex2D(
  ctx: CanvasRenderingContext2D,
  p: PlayerState2D,
  camX: number,
  elapsed: number
): void {
  drawDashAfterimages(ctx, p, camX);
  drawVerletCloth(ctx, p, camX, '#a8183b', '#38f2ff');

  const sx = p.x - camX;
  const sy = p.y;

  ctx.save();
  ctx.translate(sx, sy);

  if (p.invulnTimer > 0 && Math.floor(elapsed * 22) % 2 === 0 && p.dashTimer <= 0) {
    ctx.globalAlpha = 0.52;
  }

  if (p.phantomEdgeTimer > 0) {
    RenderCache2D.drawGlow(ctx, 'cyan', 0, -56, 44, 0.45);
  }

  const lean = p.plungeActive ? 0 : p.grounded ? p.vx * 0.00036 : p.vy * 0.0002 * p.facing;
  ctx.rotate(lean);

  const runSwing = p.grounded && Math.abs(p.vx) > 25 ? Math.sin(p.walkPhase) : 0;
  const airKnee = p.grounded ? 0 : 0.52;

  ctx.save();
  ctx.scale(p.facing, 1);

  // Hip Jet-Thruster Plume when jumping, plunging, or dashing!
  if (!p.grounded || p.dashTimer > 0) {
    RenderCache2D.drawGlow(ctx, 'cyan', -14, -50, 18, 0.85);
    ctx.fillStyle = '#a8fbff';
    ctx.beginPath();
    ctx.moveTo(-10, -52);
    ctx.lineTo(-28 - Math.random() * 10, -45);
    ctx.lineTo(-10, -44);
    ctx.closePath();
    ctx.fill();
  }

  drawArticulatedLeg(ctx, -4, -46, -runSwing * 0.62 - airKnee * 0.45, runSwing > 0 ? 0.55 : 0.25 + airKnee, false, '#171324', '#8e1234');
  drawArticulatedLeg(ctx, 4, -46, runSwing * 0.62 + airKnee * 0.35, runSwing < 0 ? 0.55 : 0.25 + airKnee, false, '#1c172b', '#a8183b');

  // Plated Cyber-Valkyrie Exo-Torso + Sculpted Pauldron
  ctx.fillStyle = '#1b0914';
  ctx.strokeStyle = '#ff3b6b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-11, -86);
  ctx.lineTo(12, -86);
  ctx.lineTo(8, -46);
  ctx.lineTo(-9, -46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hip thruster pod & crimson armor shoulder pad
  ctx.fillStyle = '#290d1e';
  ctx.fillRect(-13, -55, 8, 9);
  ctx.fillStyle = '#8a1432';
  ctx.beginPath();
  ctx.moveTo(-14, -89);
  ctx.lineTo(0, -86);
  ctx.lineTo(-4, -77);
  ctx.lineTo(-15, -81);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Spinal Cyan Reactor Nodes
  RenderCache2D.drawGlow(ctx, 'cyan', 2, -68, 16, 0.72);
  ctx.fillStyle = '#7bf5ff';
  ctx.fillRect(-1, -78, 5, 6);
  ctx.fillRect(-1, -69, 5, 6);
  ctx.fillRect(-1, -60, 4, 5);

  // Off-hand Reverse-Grip Cyber Katana
  ctx.save();
  ctx.translate(-8, -74);
  ctx.rotate(p.plungeActive ? Math.PI * 0.5 : -0.75 - runSwing * 0.35);
  RenderCache2D.drawGlow(ctx, 'cyan', -28, 3, 16, 0.55);
  ctx.strokeStyle = '#b4fbff';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(4, -1);
  ctx.lineTo(-44, 6);
  ctx.stroke();
  ctx.restore();

  // Cyber-Valkyrie Head, Swept Hair & Cyan Visor Slit
  ctx.save();
  ctx.translate(2, -99);
  ctx.fillStyle = '#dfb195';
  ctx.fillRect(-3, 6, 6, 9);

  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-7, -10);
  ctx.lineTo(8, -10);
  ctx.lineTo(9, 1);
  ctx.lineTo(4, 8);
  ctx.lineTo(-4, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  RenderCache2D.drawGlow(ctx, 'cyan', 5, -2, 11, 0.72);
  ctx.fillStyle = '#38f2ff';
  ctx.fillRect(2, -3.5, 9, 3);

  ctx.fillStyle = '#120912';
  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-12, 6);
  ctx.lineTo(-14, -6);
  ctx.lineTo(-6, -15);
  ctx.lineTo(6, -14);
  ctx.lineTo(12, -6);
  ctx.lineTo(4, -7);
  ctx.lineTo(-4, -3);
  ctx.lineTo(-8, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  // Primary Aimed Plasma Katana Arm
  ctx.save();
  ctx.translate(0, -76);
  const katanaAngle = p.plungeActive
    ? Math.PI * 0.5
    : p.aimAngle + (p.slashArcTimer > 0 ? 0.95 * (p.meleeComboStep === 1 ? -1 : 1) * p.facing : 0);
  ctx.rotate(katanaAngle);
  ctx.fillStyle = '#8a1432';
  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 1.8;
  ctx.fillRect(0, -3.5, 22, 7);
  ctx.strokeRect(0, -3.5, 22, 7);

  RenderCache2D.drawGlow(ctx, p.phantomEdgeTimer > 0 ? 'gold' : 'cyan', 46, 0, 19, 0.78);
  ctx.strokeStyle = p.phantomEdgeTimer > 0 ? '#fff5c4' : '#d2fdff';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(70, -4);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawCosmicBubbleShield2D(
  ctx: CanvasRenderingContext2D,
  p: PlayerState2D,
  camX: number,
  elapsed: number
): void {
  if (!p.shieldActive) return;
  const sx = p.x - camX;
  const sy = p.y - 56;
  const pulse = Math.sin(elapsed * 7) * 1.8;
  const r = (p.shieldReflectFlash > 0 ? 101 : 96) + pulse;
  const shieldCanvas = RenderCache2D.getBubbleShieldCanvas(p.hero === 'vex');
  const scale = r / 96;
  const drawSize = shieldCanvas.width * scale;

  ctx.drawImage(shieldCanvas, sx - drawSize * 0.5, sy - drawSize * 0.5, drawSize, drawSize);

  // Subtle curved electric rim arcs hugging the inner glass sphere wall
  const tick = Math.floor(elapsed * 14);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const a0 = p.aimAngle + i * ((Math.PI * 2) / 3) + Math.sin(tick * 1.3 + i * 2) * 0.35;
    ctx.strokeStyle = p.hero === 'vex' ? 'rgba(255, 118, 172, 0.72)' : i % 2 === 0 ? 'rgba(140, 246, 255, 0.78)' : 'rgba(195, 122, 255, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(sx, sy, r - 4, a0, a0 + 0.55);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }

  // Bright pearlescent-cyan reflection ripple ring on deflect/reflect impact!
  if (p.shieldReflectFlash > 0) {
    const prog = Math.max(0, 0.3 - p.shieldReflectFlash);
    ctx.globalAlpha = Math.min(1, p.shieldReflectFlash * 3.4);
    ctx.strokeStyle = p.hero === 'vex' ? '#ff9ac0' : '#b8fbff';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(sx, sy, r + prog * 45, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDashAfterimages(ctx: CanvasRenderingContext2D, p: PlayerState2D, camX: number): void {
  for (const img of p.afterimages) {
    ctx.save();
    ctx.translate(img.x - camX, img.y);
    ctx.scale(img.facing, 1);
    ctx.globalAlpha = img.alpha * 0.45;
    ctx.fillStyle = img.hero === 'vex' ? '#ff3b6b' : '#5cecff';
    ctx.beginPath();
    ctx.moveTo(-10, -104);
    ctx.lineTo(14, -74);
    ctx.lineTo(10, -4);
    ctx.lineTo(-14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawVerletCloth(
  ctx: CanvasRenderingContext2D,
  p: PlayerState2D,
  camX: number,
  fill: string,
  trimColor: string
): void {
  if (p.coatPoints.length < 2) return;
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  const first = p.coatPoints[0];
  ctx.moveTo(first.x - camX, first.y - 6);
  for (let i = 1; i < p.coatPoints.length; i++) {
    ctx.lineTo(p.coatPoints[i].x - camX, p.coatPoints[i].y - (6 - i));
  }
  for (let i = p.coatPoints.length - 1; i >= 0; i--) {
    ctx.lineTo(p.coatPoints[i].x - camX - p.facing * 7, p.coatPoints[i].y + 11);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Accent trim stripe
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  p.coatPoints.forEach((pt, idx) =>
    idx === 0 ? ctx.moveTo(pt.x - camX, pt.y + 5) : ctx.lineTo(pt.x - camX, pt.y + 5)
  );
  ctx.stroke();
  ctx.restore();
}

function drawArticulatedLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  thighAngle: number,
  kneeBend: number,
  hasHolster: boolean,
  legFill: string,
  bootFill: string
): void {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(thighAngle);

  ctx.fillStyle = legFill;
  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4.5, 0);
  ctx.lineTo(4.5, 0);
  ctx.lineTo(3.5, 22);
  ctx.lineTo(-3.5, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (hasHolster) {
    ctx.fillStyle = '#5c3b23';
    ctx.fillRect(-3, 7, 7, 8);
  }

  ctx.translate(0, 21);
  ctx.rotate(kneeBend);
  ctx.fillStyle = legFill;
  ctx.beginPath();
  ctx.moveTo(-3.5, 0);
  ctx.lineTo(3.5, 0);
  ctx.lineTo(3, 18);
  ctx.lineTo(-3, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sculpted armor knee pad + boot
  ctx.fillStyle = '#33425c';
  ctx.fillRect(-4, -2, 8, 5);

  ctx.fillStyle = bootFill;
  ctx.beginPath();
  ctx.moveTo(-3.5, 16);
  ctx.lineTo(7, 18);
  ctx.lineTo(8, 25);
  ctx.lineTo(-4, 25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawKary2D(
  ctx: CanvasRenderingContext2D,
  p: PlayerState2D,
  camX: number,
  elapsed: number
): void {
  if (p.karyTrail.length >= 2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 226, 130, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    p.karyTrail.forEach((pt, i) =>
      i === 0 ? ctx.moveTo(pt.x - camX, pt.y) : ctx.lineTo(pt.x - camX, pt.y)
    );
    ctx.stroke();
    ctx.restore();
  }

  const sx = p.karyX - camX;
  const sy = p.karyY;
  const flap = Math.sin(elapsed * (p.karySwoopTimer > 0 ? 25 : 12)) * 0.65;

  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(p.facing, 1);

  RenderCache2D.drawGlow(ctx, 'gold', 0, 0, 26, 0.52);

  ctx.fillStyle = '#5ea67b';
  ctx.strokeStyle = '#122419';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-8, 2);
  ctx.lineTo(-26, -6);
  ctx.lineTo(-20, 4);
  ctx.lineTo(-25, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8f0d6';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 9.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5ea67b';
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.quadraticCurveTo(0, -14, 13, -4);
  ctx.lineTo(3, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(2, -10);
  ctx.lineTo(-5, -18);
  ctx.lineTo(6, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#151822';
  ctx.beginPath();
  ctx.arc(7, -3, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(7.8, -3.8, 1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffa638';
  ctx.beginPath();
  ctx.moveTo(12, -3);
  ctx.lineTo(21, -0.5);
  ctx.lineTo(12, 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(-2, -1);
  ctx.rotate(flap);
  ctx.fillStyle = '#73be91';
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(-18, -10);
  ctx.lineTo(-14, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

interface Pt2D {
  x: number;
  y: number;
}

const bossCloakCache = new Map<boolean, HTMLCanvasElement>();

function getBossCloakCanvas(frozen: boolean): HTMLCanvasElement {
  const cached = bossCloakCache.get(frozen);
  if (cached) return cached;

  const w = 360;
  const h = 260;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.translate(180, 240);

  const cloakMain = frozen ? '#3a3020' : '#2e2b3a';
  const cloakHighlight = frozen ? '#58482e' : '#423e52';
  const cloakDeep = frozen ? '#221b11' : '#181622';
  const cloakInk = frozen ? '#ffcf5c' : '#07050c';

  // Jagged spiky open hood collar (back rim)
  ctx.fillStyle = '#08050f';
  ctx.strokeStyle = frozen ? '#ffcf5c' : '#242130';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-44, -162);
  ctx.lineTo(-56, -198);
  ctx.lineTo(-28, -186);
  ctx.lineTo(-14, -216);
  ctx.lineTo(4, -192);
  ctx.lineTo(24, -214);
  ctx.lineTo(46, -186);
  ctx.lineTo(56, -198);
  ctx.lineTo(44, -162);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Outer draped tattered ash-slate robe
  ctx.fillStyle = cloakMain;
  ctx.strokeStyle = cloakInk;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-48, -168);
  ctx.lineTo(48, -168);
  ctx.quadraticCurveTo(92, -108, 134, -22);
  ctx.lineTo(154, -2);
  ctx.lineTo(118, -14);
  ctx.lineTo(136, 8);
  ctx.lineTo(86, -4);
  ctx.lineTo(96, 10);
  ctx.lineTo(56, 0);
  ctx.lineTo(30, -68);
  ctx.lineTo(0, -158);
  ctx.lineTo(-30, -68);
  ctx.lineTo(-56, 0);
  ctx.lineTo(-96, 10);
  ctx.lineTo(-86, -4);
  ctx.lineTo(-136, 8);
  ctx.lineTo(-118, -14);
  ctx.lineTo(-154, -2);
  ctx.lineTo(-134, -22);
  ctx.quadraticCurveTo(-92, -108, -48, -168);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Diagonal drapery fold planes & deep pleats
  for (const s of [-1, 1]) {
    ctx.fillStyle = cloakHighlight;
    ctx.beginPath();
    ctx.moveTo(s * 12, -162);
    ctx.lineTo(s * 54, -158);
    ctx.lineTo(s * 102, -36);
    ctx.lineTo(s * 78, -10);
    ctx.lineTo(s * 34, -110);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = cloakDeep;
    ctx.beginPath();
    ctx.moveTo(s * 24, -154);
    ctx.lineTo(s * 70, -48);
    ctx.lineTo(s * 58, -4);
    ctx.lineTo(s * 30, -68);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = cloakInk;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(s * 16, -156);
    ctx.quadraticCurveTo(s * 50, -102, s * 80, -22);
    ctx.moveTo(s * 36, -154);
    ctx.quadraticCurveTo(s * 80, -104, s * 120, -14);
    ctx.stroke();
  }

  // Central inverted-V pitch-black abyss chasm
  ctx.fillStyle = '#030107';
  ctx.beginPath();
  ctx.moveTo(0, -162);
  ctx.lineTo(34, -62);
  ctx.lineTo(64, 5);
  ctx.lineTo(24, -4);
  ctx.lineTo(6, 7);
  ctx.lineTo(-14, -4);
  ctx.lineTo(-34, 6);
  ctx.lineTo(-64, 2);
  ctx.lineTo(-32, -64);
  ctx.closePath();
  ctx.fill();

  // Gathered pleated throat knot & front open hood collar folds
  ctx.fillStyle = frozen ? '#473a24' : '#383446';
  ctx.strokeStyle = cloakInk;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-50, -166);
  ctx.quadraticCurveTo(-24, -186, 0, -162);
  ctx.quadraticCurveTo(24, -186, 50, -166);
  ctx.lineTo(34, -146);
  ctx.lineTo(0, -158);
  ctx.lineTo(-34, -146);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Radiating throat cloth tension creases
  ctx.strokeStyle = cloakInk;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-14, -158);
  ctx.lineTo(-28, -146);
  ctx.moveTo(14, -158);
  ctx.lineTo(28, -146);
  ctx.stroke();

  ctx.fillStyle = cloakHighlight;
  ctx.beginPath();
  ctx.arc(0, -162, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  bossCloakCache.set(frozen, c);
  return c;
}

function sampleCubicBezier(p0: Pt2D, p1: Pt2D, p2: Pt2D, p3: Pt2D, t: number): Pt2D {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
  };
}

function fillTaperedPolygon2D(
  ctx: CanvasRenderingContext2D,
  pts: Pt2D[],
  nx: number[],
  ny: number[],
  widths: number[],
  scale: number
): void {
  const n = pts.length;
  const lx: number[] = new Array(n);
  const ly: number[] = new Array(n);
  const rx: number[] = new Array(n);
  const ry: number[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const w = widths[i] * scale;
    lx[i] = pts[i].x + nx[i] * w;
    ly[i] = pts[i].y + ny[i] * w;
    rx[i] = pts[i].x - nx[i] * w;
    ry[i] = pts[i].y - ny[i] * w;
  }
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < n - 1; i++) {
    const mx = (lx[i] + lx[i + 1]) * 0.5;
    const my = (ly[i] + ly[i + 1]) * 0.5;
    ctx.quadraticCurveTo(lx[i], ly[i], mx, my);
  }
  ctx.lineTo(pts[n - 1].x, pts[n - 1].y);
  for (let i = n - 2; i >= 1; i--) {
    const mx = (rx[i] + rx[i - 1]) * 0.5;
    const my = (ry[i] + ry[i - 1]) * 0.5;
    ctx.quadraticCurveTo(rx[i], ry[i], mx, my);
  }
  ctx.closePath();
  ctx.fill();
}

function drawTaperedShadowTendril2D(
  ctx: CanvasRenderingContext2D,
  pts: Pt2D[],
  maxHalfWidth: number,
  pulseAlpha = 1
): void {
  const n = pts.length;
  if (n < 2) return;

  const m = n - 1;
  const nx: number[] = new Array(n);
  const ny: number[] = new Array(n);
  const widths: number[] = new Array(n);

  for (let i = 0; i < n; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(m, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.max(1e-4, Math.hypot(dx, dy));
    nx[i] = -dy / len;
    ny[i] = dx / len;
    const frac = i / m;
    widths[i] = i === 0 || i === m ? 0 : maxHalfWidth * Math.sin(Math.pow(frac, 0.78) * Math.PI);
  }

  // Soft dark-violet smoke haze so pitch-black shadow pops against both ash-slate cloak & dark sky
  ctx.fillStyle = `rgba(124, 56, 228, ${(0.4 * pulseAlpha).toFixed(2)})`;
  fillTaperedPolygon2D(ctx, pts, nx, ny, widths, 1.36);

  // Pitch-black calligraphic ink core tapering cleanly to needle points
  ctx.fillStyle = `rgba(3, 1, 8, ${(0.97 * pulseAlpha).toFixed(2)})`;
  fillTaperedPolygon2D(ctx, pts, nx, ny, widths, 1.0);
}

function drawOrbitingShadowLayer2D(
  ctx: CanvasRenderingContext2D,
  centerY: number,
  spanH: number,
  radiusX: number,
  count: number,
  elapsed: number,
  pass: 'back' | 'front',
  intensity = 1
): void {
  const halfSpan = spanH * 0.5;
  const steps = 6;

  // 1. S-curved tapered black shadow tendrils spiralling around the villain
  for (let s = 0; s < count; s++) {
    const speed = (2.1 + (s % 3) * 0.45) * (s % 2 === 0 ? 1 : -0.9);
    const baseAngle = elapsed * speed + s * ((Math.PI * 2) / count);
    const travelCycle = (elapsed * (0.36 + s * 0.06) + s * 0.27) % 1;
    const baseY = centerY + halfSpan * (0.9 - travelCycle * 1.02);
    const rx = radiusX * (0.8 + 0.22 * Math.sin(s * 1.9 + elapsed * 1.1));
    const maxHalfW = (4.8 + (s % 2) * 1.8) * Math.min(1.25, intensity);

    let run: Pt2D[] = [];
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const theta = baseAngle + (f - 0.5) * 1.72;
      const z = Math.sin(theta);
      const px = Math.cos(theta) * rx + Math.sin(f * Math.PI * 2 + elapsed * 2.4 + s) * 8;
      const py = baseY - f * (spanH * 0.44) + Math.sin(theta * 2.0 + elapsed * 2.8) * 10;

      const belongs = pass === 'back' ? z < 0.08 : z >= -0.08;
      if (belongs) {
        run.push({ x: px, y: py });
      } else if (run.length >= 2) {
        drawTaperedShadowTendril2D(ctx, run, maxHalfW, pass === 'front' ? 0.96 : 0.78);
        run = [];
      } else {
        run = [];
      }
    }
    if (run.length >= 2) {
      drawTaperedShadowTendril2D(ctx, run, maxHalfW, pass === 'front' ? 0.96 : 0.78);
    }
  }

  // 2. Rising basal shadow-flame tongues licking up in front of lower robe hems
  if (pass === 'front' && count >= 4) {
    const bases = [-115, -48, 52, 118];
    for (let b = 0; b < bases.length; b++) {
      const bx = bases[b];
      const wave = Math.sin(elapsed * 3.4 + b * 1.7) * 14;
      const riseH = (66 + (b % 2) * 28) * Math.min(1.25, intensity);
      drawTaperedShadowTendril2D(
        ctx,
        [
          { x: bx, y: 2 },
          { x: bx + wave * 0.45, y: -riseH * 0.42 },
          { x: bx - wave * 0.65, y: -riseH * 0.8 },
          { x: bx + wave * 0.8, y: -riseH * 1.12 }
        ],
        5.2 * intensity,
        0.92
      );
    }
  }

  // 3. Inline-rotated ink-black shadow wisps drifting upward around the figure (ZERO save/restore)
  const flakeCount = Math.round(count * 1.4);
  ctx.fillStyle = '#040109';
  ctx.strokeStyle = 'rgba(116, 48, 212, 0.36)';
  ctx.lineWidth = 1.0;
  for (let i = 0; i < flakeCount; i++) {
    const theta = elapsed * (2.4 + (i % 4) * 0.32) * (i % 2 === 0 ? 1 : -1) + i * 1.47;
    const z = Math.sin(theta);
    if ((pass === 'back' && z >= 0) || (pass === 'front' && z < 0)) continue;

    const rise = (elapsed * 0.38 + i * 0.16) % 1;
    const fx = Math.cos(theta) * (radiusX * (0.76 + (1 - rise) * 0.4));
    const fy = centerY + halfSpan - rise * spanH * 1.12;
    const wispLen = (11 + (i % 3) * 5) * intensity;
    const wispW = 3.2 + (i % 2) * 1.4;
    const tilt = theta * 0.35 + Math.sin(elapsed * 4 + i) * 0.3;
    const c = Math.cos(tilt);
    const s = Math.sin(tilt);

    const tx = fx + wispLen * s;
    const ty = fy - wispLen * c;
    const rx1 = fx + wispW * c + (wispLen * 0.25) * s;
    const ry1 = fy + wispW * s - (wispLen * 0.25) * c;
    const bx = fx - (wispLen * 0.45) * s;
    const by = fy + (wispLen * 0.45) * c;
    const lx1 = fx - wispW * c + (wispLen * 0.25) * s;
    const ly1 = fy - wispW * s - (wispLen * 0.25) * c;

    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(rx1, ry1, bx, by);
    ctx.quadraticCurveTo(lx1, ly1, tx, ty);
    ctx.fill();
    ctx.stroke();
  }
}

function drawClawedDemonArm2D(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  wx: number,
  wy: number,
  handAngle: number,
  armScale: number,
  frozen: boolean,
  curlSign = 1
): void {
  ctx.save();
  ctx.lineJoin = 'round';

  // Segment 1 normal (shoulder -> elbow) & Segment 2 normal (elbow -> wrist)
  const d1x = ex - sx;
  const d1y = ey - sy;
  const l1 = Math.max(1e-4, Math.hypot(d1x, d1y));
  const n1x = -d1y / l1;
  const n1y = d1x / l1;

  const d2x = wx - ex;
  const d2y = wy - ey;
  const l2 = Math.max(1e-4, Math.hypot(d2x, d2y));
  const n2x = -d2y / l2;
  const n2y = d2x / l2;

  const mx = (ex + wx) * 0.5 + n2x * 2 * armScale;
  const my = (ey + wy) * 0.5 + n2y * 2 * armScale;

  const wSh = 10.2 * armScale;
  const wEl = 7.4 * armScale;
  const wBel = 9.5 * armScale;
  const wWr = 5.4 * armScale;

  // Sharp 2-segment anatomical forearm polygon
  ctx.fillStyle = frozen ? '#2c2317' : '#07030d';
  ctx.strokeStyle = frozen ? '#ffcf5c' : '#2b124c';
  ctx.lineWidth = 1.8 * armScale;
  ctx.beginPath();
  ctx.moveTo(sx + n1x * wSh, sy + n1y * wSh);
  ctx.lineTo(ex + n1x * wEl, ey + n1y * wEl);
  ctx.lineTo(mx + n2x * wBel, my + n2y * wBel);
  ctx.lineTo(wx + n2x * wWr, wy + n2y * wWr);
  ctx.lineTo(wx - n2x * wWr, wy - n2y * wWr);
  ctx.lineTo(mx - n2x * wBel, my - n2y * wBel);
  ctx.lineTo(ex - n1x * wEl, ey - n1y * wEl);
  ctx.lineTo(sx - n1x * wSh, sy - n1y * wSh);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sharp violet sinew/muscle-fiber streaks along forearm
  ctx.strokeStyle = frozen ? '#f0ca68' : 'rgba(124, 58, 237, 0.78)';
  ctx.lineWidth = 1.6 * armScale;
  ctx.beginPath();
  ctx.moveTo(sx * 0.5 + ex * 0.5, sy * 0.5 + ey * 0.5);
  ctx.lineTo(ex + n2x * 1.5 * armScale, ey + n2y * 1.5 * armScale);
  ctx.lineTo(mx + n2x * 3.0 * armScale, my + n2y * 3.0 * armScale);
  ctx.lineTo(wx, wy);
  ctx.moveTo(ex - n2x * 2.5 * armScale, ey - n2y * 2.5 * armScale);
  ctx.lineTo(mx - n2x * 3.0 * armScale, my - n2y * 3.0 * armScale);
  ctx.stroke();

  // Angular Demon Palm + 5 Large 2-Jointed Hooked Talons
  ctx.translate(wx, wy);
  ctx.rotate(handAngle);

  ctx.fillStyle = frozen ? '#2c2317' : '#06020b';
  ctx.strokeStyle = frozen ? '#ffcf5c' : '#3d196b';
  ctx.lineWidth = 1.5 * armScale;
  ctx.beginPath();
  ctx.moveTo(-2 * armScale, -6 * armScale);
  ctx.lineTo(10 * armScale, -10.5 * armScale);
  ctx.lineTo(15 * armScale, -3 * armScale);
  ctx.lineTo(15 * armScale, 4 * armScale);
  ctx.lineTo(10 * armScale, 10.5 * armScale);
  ctx.lineTo(-2 * armScale, 6 * armScale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const fingerOffsets = [-0.66, -0.32, 0.02, 0.36, 0.7];
  const fingerLens = [24, 32, 36, 31, 24];
  ctx.fillStyle = frozen ? '#2c2317' : '#05020a';
  ctx.strokeStyle = frozen ? '#ffd479' : '#6d28d9';
  ctx.lineWidth = 1.15 * armScale;
  for (let i = 0; i < fingerOffsets.length; i++) {
    const a = fingerOffsets[i];
    const len = fingerLens[i] * armScale;
    const baseX = 11 * armScale;
    const baseY = (i - 2) * 3.4 * armScale;
    const kx = baseX + Math.cos(a) * len * 0.56;
    const ky = baseY + Math.sin(a) * len * 0.56;
    const tipHook = a + curlSign * 0.42;
    const tx = kx + Math.cos(tipHook) * len * 0.54;
    const ty = ky + Math.sin(tipHook) * len * 0.54;
    const pnx = -Math.sin(a);
    const pny = Math.cos(a);

    ctx.beginPath();
    ctx.moveTo(baseX + pnx * 2.8 * armScale, baseY + pny * 2.8 * armScale);
    ctx.lineTo(kx + pnx * 1.9 * armScale, ky + pny * 1.9 * armScale);
    ctx.lineTo(tx, ty);
    ctx.lineTo(kx - pnx * 1.7 * armScale, ky - pny * 1.7 * armScale);
    ctx.lineTo(baseX - pnx * 2.8 * armScale, baseY - pny * 2.8 * armScale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawBambooSpineArch2D(
  ctx: CanvasRenderingContext2D,
  spinePts: Pt2D[],
  baseR: number,
  tipR: number,
  frozen: boolean,
  elapsed: number,
  coilSpeed: number,
  shadowIntensity: number
): void {
  const segCount = spinePts.length - 1;
  if (segCount < 1) return;

  const normals: Pt2D[] = [];
  const radii: number[] = [];
  for (let i = 0; i <= segCount; i++) {
    const prev = spinePts[Math.max(0, i - 1)];
    const next = spinePts[Math.min(segCount, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.max(1e-4, Math.hypot(dx, dy));
    normals.push({ x: -dy / len, y: dx / len });
    const t = i / segCount;
    radii.push(baseR * (1 - t) + tipR * t);
  }

  // Helper to paint either back-half or front-half of the 2 coiling neck shadow ribbons
  const paintCoilPass = (pass: 'back' | 'front') => {
    for (let rIdx = 0; rIdx < 2; rIdx++) {
      let run: Pt2D[] = [];
      for (let i = 0; i <= segCount; i++) {
        const t = i / segCount;
        const travel = t * 8.6 - elapsed * coilSpeed + rIdx * Math.PI;
        const depth = Math.cos(travel);
        const lateral = Math.sin(travel) * (radii[i] + 9 + 4 * shadowIntensity);
        const liftX = Math.sin(t * Math.PI) * (rIdx === 0 ? 5 : -5);
        const px = spinePts[i].x + normals[i].x * lateral + liftX;
        const py = spinePts[i].y + normals[i].y * lateral;

        const belongs = pass === 'back' ? depth < 0.05 : depth >= -0.05;
        if (belongs) {
          run.push({ x: px, y: py });
        } else if (run.length >= 2) {
          drawTaperedShadowTendril2D(ctx, run, 6.4 * shadowIntensity, pass === 'front' ? 0.96 : 0.78);
          run = [];
        } else {
          run = [];
        }
      }
      if (run.length >= 2) {
        drawTaperedShadowTendril2D(ctx, run, 6.4 * shadowIntensity, pass === 'front' ? 0.96 : 0.78);
      }
    }

    // Tangent-hugging S-curved smoke tendrils flowing smoothly along the bamboo arch
    if (pass === 'back') {
      const startSeg = 2;
      const step = Math.max(2, Math.floor((segCount - 3) / 4));
      for (let w = startSeg; w < segCount - 1; w += step) {
        const prev = spinePts[Math.max(0, w - 1)];
        const next = spinePts[Math.min(segCount, w + 1)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const tLen = Math.max(1e-4, Math.hypot(dx, dy));
        const tx = dx / tLen;
        const ty = dy / tLen;
        const bx = spinePts[w].x;
        const by = spinePts[w].y;
        const nx = normals[w].x;
        const ny = normals[w].y;
        const side = w % 2 === 0 ? 1 : -1;

        const wispPts: Pt2D[] = [];
        for (let k = 0; k <= 5; k++) {
          const f = k / 5;
          const along = f * 64 * shadowIntensity;
          const lat = (radii[w] * 0.55 + f * 16 + Math.sin(f * Math.PI * 2 + elapsed * 4.2 + w) * 7) * side;
          wispPts.push({
            x: bx + tx * along + nx * lat,
            y: by + ty * along + ny * lat - f * 10
          });
        }
        drawTaperedShadowTendril2D(ctx, wispPts, 4.8 * shadowIntensity, 0.94);
      }
    }
  };

  // 1. Back-pass coiling neck shadows (behind bamboo stalks)
  paintCoilPass('back');

  // 2. 3D Cel-Shaded Olive-Bone Bamboo Segments + Double-Ring Joints
  for (let i = 0; i < segCount; i++) {
    const a = spinePts[i];
    const b = spinePts[i + 1];
    const na = normals[i];
    const nb = normals[i + 1];
    const ra = radii[i];
    const rb = radii[i + 1];

    // Base cel cylinder
    ctx.fillStyle = frozen ? '#e5bf5c' : '#8b8455';
    ctx.strokeStyle = '#0b0906';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(a.x + na.x * ra, a.y + na.y * ra);
    ctx.lineTo(b.x + nb.x * rb, b.y + nb.y * rb);
    ctx.lineTo(b.x - nb.x * rb, b.y - nb.y * rb);
    ctx.lineTo(a.x - na.x * ra, a.y - na.y * ra);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper sunlit highlight band
    ctx.fillStyle = frozen ? '#ffe999' : '#bfb782';
    ctx.beginPath();
    ctx.moveTo(a.x + na.x * (ra * 0.72), a.y + na.y * (ra * 0.72));
    ctx.lineTo(b.x + nb.x * (rb * 0.72), b.y + nb.y * (rb * 0.72));
    ctx.lineTo(b.x + nb.x * (rb * 0.08), b.y + nb.y * (rb * 0.08));
    ctx.lineTo(a.x + na.x * (ra * 0.08), a.y + na.y * (ra * 0.08));
    ctx.closePath();
    ctx.fill();

    // Lower shadow band
    ctx.fillStyle = frozen ? '#9c782c' : '#4a4428';
    ctx.beginPath();
    ctx.moveTo(a.x - na.x * (ra * 0.25), a.y - na.y * (ra * 0.25));
    ctx.lineTo(b.x - nb.x * (rb * 0.25), b.y - nb.y * (rb * 0.25));
    ctx.lineTo(b.x - nb.x * rb, b.y - nb.y * rb);
    ctx.lineTo(a.x - na.x * ra, a.y - na.y * ra);
    ctx.closePath();
    ctx.fill();

    // Subtle longitudinal bamboo grain crease
    ctx.strokeStyle = 'rgba(20, 17, 9, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(a.x - na.x * (ra * 0.15), a.y - na.y * (ra * 0.15));
    ctx.lineTo(b.x - nb.x * (rb * 0.15), b.y - nb.y * (rb * 0.15));
    ctx.stroke();

    // Raised double-ring bamboo nodal joint at segment boundary
    if (i > 0) {
      const ridgeR = ra * 1.14;
      ctx.strokeStyle = '#0c0906';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x - na.x * ridgeR, a.y - na.y * ridgeR);
      ctx.lineTo(a.x + na.x * ridgeR, a.y + na.y * ridgeR);
      ctx.stroke();

      ctx.strokeStyle = frozen ? '#ffe188' : '#a8a06a';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(a.x - na.x * (ridgeR * 0.88), a.y - na.y * (ridgeR * 0.88));
      ctx.lineTo(a.x + na.x * (ridgeR * 0.88), a.y + na.y * (ridgeR * 0.88));
      ctx.stroke();
    }
  }

  // 3. Front-pass coiling neck shadows (wrapping cleanly across the front of bamboo)
  paintCoilPass('front');
}

export function drawNohMask2D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  facing: 1 | -1,
  hitFlash: boolean,
  voidArmor: boolean,
  elapsed: number,
  hornPhase: 1 | 2 | 3 = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(facing * 0.11);

  // Abyssal Shadow / Violet Ward Aura BEHIND Mask (keeps porcelain face clean & sharp)
  if (voidArmor || hornPhase >= 2) {
    RenderCache2D.drawGlow(ctx, 'shadow', -facing * 4, 0, voidArmor ? 52 : 42, 0.85);
    RenderCache2D.drawGlow(ctx, hornPhase === 3 ? 'crimson' : 'violet', -facing * 4, 0, voidArmor ? 44 : 34, voidArmor ? 0.65 : 0.42);
  }
  if (voidArmor) {
    ctx.strokeStyle = 'rgba(178, 92, 255, 0.82)';
    ctx.lineWidth = 2.2;
    for (let w = 0; w < 3; w++) {
      const a0 = elapsed * 2.4 + (w * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(0, 0, 31, a0, a0 + 1.05);
      ctx.stroke();
    }
  }

  // 3 short upward-curling crown wisps + 5 separated S-curved tapered black hair locks
  const phaseBoost = hornPhase === 3 ? 1.2 : hornPhase === 2 ? 1.1 : 1.0;
  const crownX = [-4, 3, 9];
  const crownY = [-21, -22, -19];
  for (let c = 0; c < crownX.length; c++) {
    const wave = Math.sin(elapsed * 4.6 + c * 1.3) * 4.5;
    const bx = crownX[c] * facing;
    const by = crownY[c];
    drawTaperedShadowTendril2D(
      ctx,
      [
        { x: bx, y: by },
        { x: bx - facing * 5 + wave * 0.3, y: by - 10 * phaseBoost },
        { x: bx - facing * 12 - wave * 0.4, y: by - (18 + (c % 2) * 6) * phaseBoost }
      ],
      2.6,
      0.95
    );
  }

  const lockYs = [-14, -6, 2, 9, 15];
  for (let i = 0; i < lockYs.length; i++) {
    const ry = lockYs[i];
    const len = (24 + (i === 1 || i === 2 ? 14 : 6)) * phaseBoost;
    const wave = Math.sin(elapsed * 4.2 + i * 1.15) * 5.2;
    const lift = (2 - i) * 3.8;
    const rx = -facing * 7;
    drawTaperedShadowTendril2D(
      ctx,
      [
        { x: rx, y: ry },
        { x: rx - facing * (len * 0.36), y: ry - lift * 0.45 + wave * 0.5 },
        { x: rx - facing * (len * 0.74), y: ry - lift * 0.85 - wave * 0.4 },
        { x: rx - facing * (len + 4), y: ry - lift + wave * 0.7 }
      ],
      3.8,
      0.96
    );
  }

  // Crisp 3D Cel-Shaded Porcelain Noh Oval + Geometric Cheek Crescent Shadow (ZERO ctx.clip!)
  ctx.fillStyle = hitFlash ? '#ffe494' : '#edeae3';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16.5, 22.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = hitFlash ? '#ffcf6e' : hornPhase === 3 ? '#b5a8be' : '#b8b4bd';
  ctx.beginPath();
  if (facing < 0) {
    ctx.ellipse(0, 0, 16.2, 22.5, 0, -Math.PI * 0.45, Math.PI * 0.48);
    ctx.quadraticCurveTo(6.5, 2, -1, -22.2);
  } else {
    ctx.ellipse(0, 0, 16.2, 22.5, 0, Math.PI * 0.52, Math.PI * 1.45);
    ctx.quadraticCurveTo(-6.5, 2, 1, 22.2);
  }
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#09050e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16.5, 22.8, 0, 0, Math.PI * 2);
  ctx.stroke();

  const shiftX = facing * 3.0;

  // Crisp Vertical Crimson Tear-Streaks above & below eyes
  ctx.strokeStyle = '#b31226';
  ctx.lineWidth = 1.65;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5.8 + shiftX, -11.5);
  ctx.lineTo(-5.8 + shiftX, 8.2);
  ctx.moveTo(5.8 + shiftX, -11.5);
  ctx.lineTo(5.8 + shiftX, 8.2);
  ctx.stroke();

  // Thin Arched Dark Brows
  ctx.strokeStyle = '#18101c';
  ctx.lineWidth = 1.85;
  ctx.beginPath();
  ctx.moveTo(-10.5 + shiftX, -9.0);
  ctx.quadraticCurveTo(-5.8 + shiftX, -13.6, -1.8 + shiftX, -8.8);
  ctx.moveTo(1.8 + shiftX, -8.8);
  ctx.quadraticCurveTo(5.8 + shiftX, -13.6, 10.5 + shiftX, -9.0);
  ctx.stroke();

  // Sunken Dark Almond Eye Sockets + Glowing Red Irises
  ctx.fillStyle = '#120307';
  ctx.beginPath();
  ctx.ellipse(-5.8 + shiftX, -3.2, 4.1, 2.2, 0.14, 0, Math.PI * 2);
  ctx.ellipse(5.8 + shiftX, -3.2, 4.1, 2.2, -0.14, 0, Math.PI * 2);
  ctx.fill();

  RenderCache2D.drawGlow(ctx, 'crimson', -5.8 + shiftX, -3.2, 7.5, 0.88);
  RenderCache2D.drawGlow(ctx, 'crimson', 5.8 + shiftX, -3.2, 7.5, 0.88);
  ctx.fillStyle = '#ff223d';
  ctx.beginPath();
  ctx.arc(-5.8 + shiftX, -3.2, 1.8, 0, Math.PI * 2);
  ctx.arc(5.8 + shiftX, -3.2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffc2ca';
  ctx.beginPath();
  ctx.arc(-5.8 + shiftX, -3.2, 0.75, 0, Math.PI * 2);
  ctx.arc(5.8 + shiftX, -3.2, 0.75, 0, Math.PI * 2);
  ctx.fill();

  // Subtle sculpted nose ridge shadow
  ctx.fillStyle = 'rgba(130, 124, 138, 0.52)';
  ctx.beginPath();
  ctx.moveTo(shiftX, -1.8);
  ctx.lineTo(shiftX - facing * 2.0, 4.0);
  ctx.lineTo(shiftX + facing * 1.2, 4.5);
  ctx.closePath();
  ctx.fill();

  // Eerie Open Dark Upturned Smile
  ctx.fillStyle = '#12040a';
  ctx.strokeStyle = '#09040c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-7.2 + shiftX, 8.6);
  ctx.quadraticCurveTo(shiftX, 13.0, 7.2 + shiftX, 8.6);
  ctx.quadraticCurveTo(shiftX, 16.5, -7.2 + shiftX, 8.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawVoidMimic2D(
  ctx: CanvasRenderingContext2D,
  m: Mimic2D,
  camX: number,
  elapsed: number
): void {
  const sx = m.x - camX;
  const sy = m.y;

  if (m.archetype === 'wraith') {
    drawVoidWraith2D(ctx, m, sx, sy, elapsed);
    return;
  }
  if (m.archetype === 'weaver') {
    drawAbyssWeaver2D(ctx, m, sx, sy, elapsed);
    return;
  }

  // Archetype 1: Tattered-Cloak Void Stalker with Clawed Hand & Travelling Bamboo-Neck Shadow
  const scale = m.isElite ? 1.18 : 1.0;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(scale, scale);

  // Back-pass orbiting black shadows & boiling ground mist pool
  RenderCache2D.drawGlow(ctx, 'shadow', 0, -45, 58, 0.85);
  drawOrbitingShadowLayer2D(ctx, -46, 92, 42, 2, elapsed + m.swayPhase, 'back', m.isElite ? 1.05 : 0.88);

  ctx.fillStyle = m.frozen ? 'rgba(255, 207, 92, 0.36)' : '#05020a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 36, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.scale(m.facing, 1);

  // Tattered Charcoal Reaper Robe + Pitch-Black Split Center
  ctx.fillStyle = m.frozen ? '#2a2218' : '#262430';
  ctx.strokeStyle = m.frozen ? '#ffcf5c' : '#0a0712';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-16, -24);
  ctx.lineTo(-14, -78);
  ctx.lineTo(-20, -90);
  ctx.lineTo(14, -90);
  ctx.lineTo(18, -74);
  ctx.lineTo(24, -22);
  ctx.lineTo(30, 0);
  ctx.lineTo(16, -12);
  ctx.lineTo(8, 0);
  ctx.lineTo(0, -14);
  ctx.lineTo(-10, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Central abyss void opening + violet crack
  ctx.fillStyle = '#040208';
  ctx.beginPath();
  ctx.moveTo(0, -74);
  ctx.lineTo(-10, -2);
  ctx.lineTo(10, -2);
  ctx.closePath();
  ctx.fill();

  // Sinewy Clawed Arm reaching forward
  const clawWave = Math.sin(elapsed * 3.5 + m.swayPhase) * 6;
  drawClawedDemonArm2D(ctx, 10, -64, 24, -52 + clawWave, 34, -36 + clawWave, 0.45, 0.56, m.frozen);

  if (m.state === 'STALK') {
    RenderCache2D.drawGlow(ctx, 'shadow', 8, -86, 22, 0.8);
    ctx.fillStyle = '#06030d';
    ctx.strokeStyle = '#3e1a70';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(8, -86, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff2244';
    ctx.beginPath();
    ctx.arc(14, -84, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Front-pass orbiting black shadows across cloak
  drawOrbitingShadowLayer2D(ctx, -46, 92, 42, 2, elapsed + m.swayPhase, 'front', m.isElite ? 1.05 : 0.88);

  if (m.neckExtension > 0.02) {
    const segs = 10;
    const totalH = m.neckExtension * 124;
    const swayAmp = m.state === 'STUNNED' ? 22 : 12;
    const lungeOffset = m.lungeStrike > 0 ? m.facing * 92 : 0;
    const lungeDrop = m.lungeStrike > 0 ? 48 : 0;

    const endX = m.facing * 20 + lungeOffset + Math.sin(elapsed * 3.8 + m.swayPhase + 2.5) * swayAmp;
    const endY = -82 - totalH + lungeDrop;
    const p0: Pt2D = { x: m.facing * 3, y: -82 };
    const p1: Pt2D = { x: m.facing * -22, y: -82 - totalH * 0.45 };
    const p2: Pt2D = { x: m.facing * -8 + lungeOffset * 0.5, y: endY - 38 * m.neckExtension };
    const p3: Pt2D = { x: endX, y: endY };

    const pts: Pt2D[] = [];
    for (let i = 0; i <= segs; i++) {
      pts.push(sampleCubicBezier(p0, p1, p2, p3, i / segs));
    }

    drawBambooSpineArch2D(ctx, pts, 7.2, 5.2, m.frozen, elapsed + m.swayPhase, 3.6, 0.72);

    const tip = pts[pts.length - 1];
    if (m.lungeTelegraph > 0) {
      ctx.strokeStyle = '#ff2244';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tip.x - 28, tip.y - 12);
      ctx.lineTo(tip.x + 28, tip.y - 12);
      ctx.moveTo(tip.x, tip.y - 38);
      ctx.lineTo(tip.x, tip.y + 14);
      ctx.stroke();
    }

    drawNohMask2D(ctx, tip.x, tip.y - 10, 0.94, m.facing, m.hitFlash > 0, false, elapsed, m.isElite ? 2 : 1);
    drawEmbeddedSpears(ctx, tip.x, tip.y - 10, m);
  }

  const barY = m.neckExtension > 0.2 ? -124 - m.neckExtension * 124 : -114;
  drawMiniHpBar(ctx, 0, barY, m.hp / m.maxHp);

  if (m.crackPopTimer > 0) {
    ctx.fillStyle = '#ffcf5c';
    ctx.strokeStyle = '#140510';
    ctx.lineWidth = 4;
    ctx.font = '900 17px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.strokeText('CRACK!', 0, -116);
    ctx.fillText('CRACK!', 0, -116);
  }

  ctx.restore();
}

function drawVoidWraith2D(
  ctx: CanvasRenderingContext2D,
  m: Mimic2D,
  sx: number,
  sy: number,
  elapsed: number
): void {
  ctx.save();
  ctx.translate(sx, sy);

  RenderCache2D.drawGlow(ctx, 'shadow', 0, -48, 56, 0.8);
  drawOrbitingShadowLayer2D(ctx, -48, 92, 40, 2, elapsed + m.swayPhase, 'back', 0.88);

  ctx.save();
  ctx.scale(m.facing, 1);

  ctx.fillStyle = 'rgba(255, 42, 84, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const crouch = m.dashSlashTimer > 0 ? 12 : 0;

  // Armored Legs + Greaves
  ctx.strokeStyle = m.frozen ? '#ffcf5c' : '#96284a';
  ctx.fillStyle = m.frozen ? '#2a2218' : '#120816';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(-5, -44 + crouch);
  ctx.lineTo(6, -44 + crouch);
  ctx.lineTo(12, 0);
  ctx.stroke();

  // Plated Void Duelist Torso + Tattered Charcoal Shoulder Mantle
  ctx.fillStyle = m.frozen ? '#2a2218' : '#1d1826';
  ctx.beginPath();
  ctx.moveTo(-12, -44 + crouch);
  ctx.lineTo(-16, -86 + crouch);
  ctx.lineTo(14, -88 + crouch);
  ctx.lineTo(16, -48 + crouch);
  ctx.lineTo(6, -44 + crouch);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5e142a';
  ctx.beginPath();
  ctx.moveTo(-18, -88 + crouch);
  ctx.lineTo(0, -82 + crouch);
  ctx.lineTo(-4, -72 + crouch);
  ctx.lineTo(-20, -76 + crouch);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Noh Mask + Streaming Shadow Mane
  drawNohMask2D(ctx, 4, -98 + crouch, 0.85, 1, m.hitFlash > 0, false, elapsed, 2);

  // Curved Crimson Void Odachi
  ctx.save();
  ctx.translate(10, -68 + crouch);
  const bladeRot = m.guardTimer > 0 ? -1.4 : m.dashSlashTimer > 0 ? 0.15 : -0.55;
  ctx.rotate(bladeRot);
  RenderCache2D.drawGlow(ctx, 'crimson', 38, 0, 22, 0.72);
  ctx.strokeStyle = '#ff4f79';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(-8, 2);
  ctx.quadraticCurveTo(32, -8, 72, 2);
  ctx.stroke();
  ctx.restore();

  if (m.guardTimer > 0) {
    RenderCache2D.drawGlow(ctx, 'crimson', 24, -64 + crouch, 34, 0.65);
    ctx.strokeStyle = '#ff6b8f';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(16, -64 + crouch, 38, -1.0, 1.0);
    ctx.stroke();
  }

  ctx.restore();

  // Front-pass orbiting black shadows
  drawOrbitingShadowLayer2D(ctx, -48, 92, 40, 2, elapsed + m.swayPhase, 'front', 0.88);
  ctx.restore();

  if (m.guardTimer > 0) {
    ctx.fillStyle = '#ff8da8';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BLADE GUARD // USE SWORD', sx, sy - 134);
  }
  drawEmbeddedSpears(ctx, sx, sy - 86, m);
  drawMiniHpBar(ctx, sx, sy - 122, m.hp / m.maxHp);
}

function drawAbyssWeaver2D(
  ctx: CanvasRenderingContext2D,
  m: Mimic2D,
  sx: number,
  sy: number,
  elapsed: number
): void {
  const hover = Math.sin(elapsed * 3.4 + m.swayPhase) * 8;
  ctx.save();
  ctx.translate(sx, sy + hover);

  RenderCache2D.drawGlow(ctx, 'shadow', 0, -64, 64, 0.85);
  drawOrbitingShadowLayer2D(ctx, -64, 102, 44, 2, elapsed + m.swayPhase, 'back', 0.95);

  // Tattered Sorcerous Charcoal Cloak + Abyssal Tentacle Hem
  ctx.fillStyle = m.frozen ? '#2a2218' : '#24212e';
  ctx.strokeStyle = m.frozen ? '#ffcf5c' : '#9654eb';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.lineTo(22, -72);
  ctx.lineTo(18, -22);
  ctx.lineTo(8, -36);
  ctx.lineTo(0, -16);
  ctx.lineTo(-10, -34);
  ctx.lineTo(-22, -22);
  ctx.lineTo(-22, -74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner black slit
  ctx.fillStyle = '#040208';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.lineTo(-8, -24);
  ctx.lineTo(8, -24);
  ctx.closePath();
  ctx.fill();

  // 4 floating sorcerous clawed hands
  for (const s of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      const oy = -82 + k * 24 + Math.sin(elapsed * 4 + k + s) * 6;
      const ox = s * (24 + k * 9);
      RenderCache2D.drawGlow(ctx, 'violet', ox, oy, 12, 0.65);
      ctx.fillStyle = '#07040e';
      ctx.strokeStyle = '#a864ff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ox, oy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  drawNohMask2D(ctx, 0, -118, 0.9, m.facing, m.hitFlash > 0, m.aegisHp > 0, elapsed, 2);

  // Rotating 3-Rune Aegis Shell while m.aegisHp > 0
  if (m.aegisHp > 0) {
    ctx.strokeStyle = '#d9a7ff';
    ctx.lineWidth = 2.5;
    for (let r = 0; r < 3; r++) {
      const a = elapsed * 2.5 + (r * Math.PI * 2) / 3;
      const rx = Math.cos(a) * 40;
      const ry = -78 + Math.sin(a) * 18;
      ctx.fillStyle = '#250e42';
      ctx.fillRect(rx - 6, ry - 9, 12, 18);
      ctx.strokeRect(rx - 6, ry - 9, 12, 18);
    }
  }

  drawOrbitingShadowLayer2D(ctx, -64, 102, 44, 2, elapsed + m.swayPhase, 'front', 0.95);
  drawEmbeddedSpears(ctx, 0, -118, m);
  drawMiniHpBar(ctx, 0, -152, m.hp / m.maxHp);
  ctx.restore();
}

function drawEmbeddedSpears(ctx: CanvasRenderingContext2D, mx: number, my: number, m: Mimic2D): void {
  if (m.stasisDamage > 0 && m.spearAngles.length > 0) {
    ctx.strokeStyle = '#ffe484';
    ctx.lineWidth = 3;
    for (const ang of m.spearAngles) {
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(-18, 0);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawMiniHpBar(ctx: CanvasRenderingContext2D, cx: number, cy: number, pct: number): void {
  ctx.fillStyle = 'rgba(12, 8, 22, 0.85)';
  ctx.fillRect(cx - 24, cy, 48, 6);
  ctx.fillStyle = '#ff3e66';
  ctx.fillRect(cx - 23, cy + 1, 46 * Math.max(0, Math.min(1, pct)), 4);
}

export function drawHollowStalkerBoss2D(
  ctx: CanvasRenderingContext2D,
  boss: Boss2D,
  camX: number,
  elapsed: number
): void {
  if (!boss.active || boss.defeated) return;
  const sx = boss.x - camX;
  const sy = boss.y;
  const maskX = boss.maskOffsetX;
  const maskY = boss.maskOffsetY;
  const intensity = boss.phase === 3 ? 1.45 : boss.phase === 2 ? 1.22 : 1.0;

  ctx.save();
  ctx.translate(sx, sy);

  // 1. Back Abyssal Glow & Back-Pass Travelling Black Shadows
  RenderCache2D.drawGlow(ctx, 'shadow', 0, -110, 210, 0.92);
  RenderCache2D.drawGlow(ctx, boss.phase === 3 ? 'crimson' : 'violet', 0, -110, 175, boss.phase === 3 ? 0.62 : 0.45);
  drawOrbitingShadowLayer2D(ctx, -108, 225, 148, 5, elapsed, 'back', intensity);

  // Boiling Ink-Black Ground Shadow Pool + Snaking Shadow Roots
  ctx.fillStyle = '#040208';
  ctx.beginPath();
  ctx.ellipse(0, 2, 138, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let r = 0; r < 6; r++) {
    const dir = r < 3 ? -1 : 1;
    const idx = r % 3;
    const reach = 105 + idx * 32 + Math.sin(elapsed * 2.6 + r * 1.4) * 14;
    const w = 10 - idx * 2;
    ctx.fillStyle = '#05020a';
    ctx.strokeStyle = 'rgba(104, 34, 198, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(dir * 25, -4);
    ctx.quadraticCurveTo(
      dir * (reach * 0.55),
      -10 - idx * 4 + Math.cos(elapsed * 3.1 + r) * 6,
      dir * reach,
      3 + (idx - 1) * 4
    );
    ctx.lineTo(dir * (reach * 0.68), w);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 2. Wide Cobra / Question-Mark Bamboo Spine + Coiling Travelling Black Neck Shadows
  const segs = 13;
  const sway = Math.sin(elapsed * 2.2) * 10;
  const p0: Pt2D = { x: 2, y: -174 };
  const p1: Pt2D = { x: 84 + sway * 0.4, y: -295 };
  const p2: Pt2D = { x: maskX * 0.32 - 8 + sway, y: Math.max(-465, Math.min(-345, maskY - 115)) };
  const p3: Pt2D = { x: maskX + 12, y: maskY - 6 };

  const spinePts: Pt2D[] = [];
  for (let i = 0; i <= segs; i++) {
    spinePts.push(sampleCubicBezier(p0, p1, p2, p3, i / segs));
  }
  drawBambooSpineArch2D(
    ctx,
    spinePts,
    13.5,
    9.2,
    boss.frozen,
    elapsed,
    boss.phase >= 2 ? 4.4 : 3.2,
    intensity
  );

  // 3. Pre-Baked Multi-Layered Tattered Ash-Slate Reaper Cloak (single GPU blit!)
  const cloakMain = boss.frozen ? '#3a3020' : '#2e2b3a';
  const cloakInk = boss.frozen ? '#ffcf5c' : '#07050c';
  ctx.drawImage(getBossCloakCanvas(boss.frozen), -180, -240);

  // Animated snaking deep-violet void veins inside central chest abyss
  ctx.strokeStyle = boss.phase === 3 ? 'rgba(255, 62, 118, 0.72)' : 'rgba(146, 68, 255, 0.7)';
  ctx.lineWidth = 2.2;
  for (let v = -1; v <= 1; v++) {
    const wave = Math.sin(elapsed * 4.2 + v * 1.7) * 8;
    ctx.beginPath();
    ctx.moveTo(v * 6, -142);
    ctx.quadraticCurveTo(v * 20 + wave, -88, v * 28 - wave * 0.5, -18);
    ctx.stroke();
  }

  // 4. 4 Jagged Hanging Bell-Sleeves & 4 Anatomical 2-Segment Demon Arms with Hooked Claws
  const scytheSwing =
    boss.pattern === 'scythe'
      ? (boss.patternTimer > 0.35 ? 28 : -54)
      : Math.sin(elapsed * 2.4) * 6;
  const slamWindup =
    boss.pattern === 'slam'
      ? boss.patternTimer > 0.72
        ? -44
        : 32
      : 0;
  const clashPush = boss.pattern === 'clash' ? -44 : 0;

  for (const side of [-1, 1] as const) {
    // Upper sleeve cuff + 3 jagged hanging tattered cloth drapes
    ctx.fillStyle = cloakMain;
    ctx.strokeStyle = cloakInk;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(side * 42, -160);
    ctx.lineTo(side * 80, -138);
    ctx.lineTo(side * 94, -112);
    ctx.lineTo(side * 76, -120);
    ctx.lineTo(side * 72, -104);
    ctx.lineTo(side * 60, -120);
    ctx.lineTo(side * 52, -106);
    ctx.lineTo(side * 48, -132);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lower sleeve cuff + tattered hanging points
    ctx.beginPath();
    ctx.moveTo(side * 46, -122);
    ctx.lineTo(side * 86, -104);
    ctx.lineTo(side * 102, -80);
    ctx.lineTo(side * 82, -88);
    ctx.lineTo(side * 78, -68);
    ctx.lineTo(side * 64, -84);
    ctx.lineTo(side * 56, -70);
    ctx.lineTo(side * 50, -96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const upWave = Math.sin(elapsed * 2.6 + side) * 6;
    const lowWave = Math.cos(elapsed * 2.9 + side) * 5;
    const reachShift = side === -1 ? clashPush + scytheSwing : scytheSwing * 0.35;

    // Upper Raised Demon Claw Arm
    drawClawedDemonArm2D(
      ctx,
      side * 58,
      -134,
      side * (side === -1 ? 106 : 114) + reachShift * 0.5,
      -148 + slamWindup * 0.6 + upWave,
      side * (side === -1 ? 118 : 138) + reachShift,
      (side === -1 ? -192 : -224) + slamWindup + upWave,
      side === -1 ? -Math.PI * 0.48 : -Math.PI * 0.4,
      1.14,
      boss.frozen,
      -side
    );

    // Lower Outstretched Demon Claw Arm
    drawClawedDemonArm2D(
      ctx,
      side * 60,
      -96,
      side * (side === -1 ? 108 : 116) + reachShift * 0.5,
      -74 + slamWindup * 0.7 + lowWave,
      side * (side === -1 ? 150 : 162) + reachShift,
      (side === -1 ? -76 : -94) + slamWindup + lowWave,
      side === -1 ? Math.PI * 0.94 : 0.08,
      1.1,
      boss.frozen,
      side
    );
  }

  // 5. Front-Pass Tapered Travelling Black Shadows Across Cloak & Arms
  drawOrbitingShadowLayer2D(ctx, -108, 225, 148, 5, elapsed, 'front', intensity);

  // 7. Crackling Purple-White Anime Lightning Arcs Across the Cloak
  const boltCount = boss.phase === 3 ? 5 : boss.phase === 2 ? 4 : 3;
  const flickerFrame = Math.floor(elapsed * 14);
  for (let b = 0; b < boltCount; b++) {
    const dir = b % 2 === 0 ? -1 : 1;
    const seed = flickerFrame * 7 + b * 19;
    const j1 = ((Math.sin(seed * 1.7) + 1) * 0.5 - 0.5) * 22;
    const j2 = ((Math.cos(seed * 2.3) + 1) * 0.5 - 0.5) * 28;
    const x0 = dir * (22 + (b % 3) * 16);
    const y0 = -166 + (b % 2) * 18;
    const x1 = dir * (62 + (b % 3) * 14) + j1;
    const y1 = -124 + (b % 2) * 16;
    const x2 = dir * (88 + (b % 2) * 22) + j2;
    const y2 = -72 + (b % 3) * 12;
    const x3 = dir * (116 + (b % 3) * 16) + j1 * 0.7;
    const y3 = -24 + (b % 2) * 16;

    ctx.strokeStyle = boss.phase === 3 ? 'rgba(255, 84, 148, 0.78)' : 'rgba(176, 86, 255, 0.8)';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + dir * 20, y1 - 22 + j2 * 0.4);
    ctx.stroke();

    ctx.strokeStyle = '#f6ecff';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.stroke();
  }

  // Horizontal Pendulum Claw Sweep Telegraph & Cleave
  if (boss.pattern === 'scythe' && boss.patternTimer > 0) {
    ctx.fillStyle = boss.patternTimer < 0.35 ? 'rgba(255, 42, 85, 0.34)' : 'rgba(255, 42, 85, 0.12)';
    ctx.fillRect(-520, -110, 520, 74);
    ctx.strokeStyle = '#ff3e66';
    ctx.lineWidth = 3;
    ctx.strokeRect(-520, -110, 520, 74);
  }

  // Sweeping Abyssal Laser
  if (boss.pattern === 'laser') {
    if (boss.patternTimer > 0.75) {
      ctx.strokeStyle = 'rgba(255, 42, 95, 0.75)';
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(maskX, maskY);
      ctx.lineTo(maskX + Math.cos(boss.laserSweepAngle) * 1100, maskY + Math.sin(boss.laserSweepAngle) * 1100);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (boss.patternTimer > 0) {
      ctx.save();
      ctx.translate(maskX, maskY);
      ctx.rotate(boss.laserSweepAngle);
      ctx.fillStyle = 'rgba(255, 34, 85, 0.45)';
      ctx.fillRect(0, -24, 1100, 48);
      ctx.fillStyle = '#ff3b66';
      ctx.fillRect(0, -10, 1100, 20);
      ctx.fillStyle = '#fff0f5';
      ctx.fillRect(0, -4, 1100, 8);
      ctx.restore();
    }
  }

  drawNohMask2D(ctx, maskX, maskY, 1.72, -1, boss.hitFlash > 0, boss.voidArmor, elapsed, boss.phase);

  // Embedded Chrono-Spears
  if (boss.stasisDamage > 0 && boss.spearAngles.length > 0) {
    ctx.strokeStyle = '#ffe484';
    ctx.lineWidth = 4;
    for (const ang of boss.spearAngles) {
      ctx.save();
      ctx.translate(maskX, maskY);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-78, 0);
      ctx.lineTo(-44, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (boss.clashWindowTimer > 0) {
    RenderCache2D.drawGlow(ctx, 'gold', maskX, maskY, 72, 0.9);
    ctx.fillStyle = '#fff3b8';
    ctx.strokeStyle = '#140510';
    ctx.lineWidth = 5;
    ctx.font = '900 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.strokeText('⚔ BLADE CLASH! [LMB / Q]', maskX, maskY - 72);
    ctx.fillText('⚔ BLADE CLASH! [LMB / Q]', maskX, maskY - 72);
  } else if (boss.staggerTimer > 0) {
    ctx.fillStyle = '#ffe484';
    ctx.strokeStyle = '#140510';
    ctx.lineWidth = 5;
    ctx.font = '900 19px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.strokeText('MASK EXPOSED // [F] OVERDRIVE OR SWORD!', maskX, maskY - 70);
    ctx.fillText('MASK EXPOSED // [F] OVERDRIVE OR SWORD!', maskX, maskY - 70);
  }

  ctx.restore();
}
