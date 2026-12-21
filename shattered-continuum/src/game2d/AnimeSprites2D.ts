import { RenderCache2D } from '../engine/RenderCache2D';
import { Boss2D, Mimic2D, PlayerState2D } from './Entities2D';

/**
 * Rich Articulated Dark-Anime Cel-Painted Character & Villain Renderer:
 * - Hero #1 KAEL: Astral Chrono-Knight (layered coat tails, pauldron, Cosmic Heart rings, Astral Greatsaber, Aether Hex Shield)
 * - Hero #2 VEX: Cyber-Valkyrie (exo-armor plates, cyan hip jet-thrusters, spinal reactor nodes, Twin Reverse Katanas, Hex Shield)
 * - 3 Villain Archetypes: Bamboo-Neck Stalker, Odachi Void Wraith, Orbital-Aegis Weaver
 * - 4-Armed 3-Phase Hollow Stalker Boss: Singularity Chest Core, Dual Scythe & Slam Arms, Transforming Demon/Abyss Crown Mask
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

  if (p.invulnTimer > 0 && Math.floor(elapsed * 22) % 2 === 0 && p.dashTimer <= 0) {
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

  // Active 360-degree Hexagonal Aether Shield Barrier [Hold Q]
  if (p.shieldActive) {
    drawAetherHexShield(ctx, 0, -56, p.shieldParryTimer > 0, false, elapsed);
  }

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

  if (p.shieldActive) {
    drawAetherHexShield(ctx, 0, -56, p.shieldParryTimer > 0, true, elapsed);
  }

  ctx.restore();
}

function drawAetherHexShield(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  parryFlash: boolean,
  isVex: boolean,
  elapsed: number
): void {
  const r = parryFlash ? 64 : 55;
  RenderCache2D.drawGlow(ctx, parryFlash ? 'gold' : isVex ? 'crimson' : 'cyan', cx, cy, r * 1.15, parryFlash ? 0.72 : 0.36);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(elapsed * 0.8);
  ctx.strokeStyle = parryFlash ? '#fff6bd' : isVex ? '#ff698e' : '#5cecff';
  ctx.fillStyle = parryFlash
    ? 'rgba(255, 232, 130, 0.22)'
    : isVex
      ? 'rgba(255, 79, 121, 0.14)'
      : 'rgba(92, 236, 255, 0.14)';
  ctx.lineWidth = parryFlash ? 3.8 : 2.4;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const hx = Math.cos(a) * r;
    const hy = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(hx, hy);
    else ctx.lineTo(hx, hy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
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

  // Flowing shadow hair tendrils
  ctx.fillStyle = '#090512';
  for (let i = -3; i <= 3; i++) {
    const wave = Math.sin(elapsed * 5.2 + i) * 5.5;
    ctx.beginPath();
    ctx.moveTo(i * 4, -15);
    ctx.quadraticCurveTo(i * 9 - facing * 15, -12 + wave, i * 11 - facing * 28, -1 + wave);
    ctx.lineTo(i * 6, -4);
    ctx.closePath();
    ctx.fill();
  }

  // Transforming Boss / Elite Demon Horns
  if (hornPhase >= 2) {
    ctx.fillStyle = '#18071e';
    ctx.strokeStyle = hornPhase === 3 ? '#ff3b6b' : '#b66cff';
    ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 10, -18);
      ctx.quadraticCurveTo(s * 24, -36, s * 18, -46);
      ctx.quadraticCurveTo(s * 12, -30, s * 5, -20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  if (hornPhase === 3) {
    // Abyssal Crown halo behind mask
    RenderCache2D.drawGlow(ctx, 'crimson', 0, -8, 42, 0.55);
    ctx.strokeStyle = '#ff3e66';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -4, 30, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();
  }

  if (voidArmor) {
    RenderCache2D.drawGlow(ctx, 'violet', 0, 0, 44, 0.72);
    ctx.strokeStyle = 'rgba(182, 92, 255, 0.92)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Cracked porcelain mask
  ctx.fillStyle = hitFlash ? '#ffe18c' : hornPhase === 3 ? '#ddd0e8' : '#ebe5da';
  ctx.strokeStyle = '#090410';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const shiftX = facing * 3;
  ctx.strokeStyle = '#ad1228';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-6 + shiftX, -11);
  ctx.lineTo(-6 + shiftX, 7);
  ctx.moveTo(6 + shiftX, -11);
  ctx.lineTo(6 + shiftX, 7);
  ctx.stroke();

  ctx.strokeStyle = '#181018';
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-11 + shiftX, -8);
  ctx.quadraticCurveTo(-6 + shiftX, -13, -2 + shiftX, -8);
  ctx.moveTo(2 + shiftX, -8);
  ctx.quadraticCurveTo(6 + shiftX, -13, 11 + shiftX, -8);
  ctx.stroke();

  ctx.fillStyle = '#140308';
  ctx.beginPath();
  ctx.ellipse(-6 + shiftX, -3, 4.3, 2.2, 0.16, 0, Math.PI * 2);
  ctx.ellipse(6 + shiftX, -3, 4.3, 2.2, -0.16, 0, Math.PI * 2);
  ctx.fill();

  RenderCache2D.drawGlow(ctx, 'crimson', -6 + shiftX, -3, 8, 0.9);
  RenderCache2D.drawGlow(ctx, 'crimson', 6 + shiftX, -3, 8, 0.9);
  ctx.fillStyle = '#ff2244';
  ctx.beginPath();
  ctx.arc(-6 + shiftX, -3, 1.8, 0, Math.PI * 2);
  ctx.arc(6 + shiftX, -3, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1c050c';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-7 + shiftX, 8);
  ctx.quadraticCurveTo(shiftX, 15, 7 + shiftX, 8);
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

  // Archetype 1: Bamboo-Neck Void Stalker (upgraded multi-flap shadow coat & bone claws)
  const scale = m.isElite ? 1.18 : 1.0;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(scale, scale);

  ctx.fillStyle = m.frozen ? 'rgba(255, 207, 92, 0.36)' : 'rgba(90, 50, 145, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.scale(m.facing, 1);
  ctx.fillStyle = m.frozen ? '#2a2218' : '#090612';
  ctx.strokeStyle = m.frozen ? '#ffcf5c' : '#53258c';
  ctx.lineWidth = 2.2;

  // Tattered layered cloak hems
  ctx.beginPath();
  ctx.moveTo(-14, -2);
  ctx.lineTo(-12, -80);
  ctx.lineTo(12, -84);
  ctx.lineTo(18, -32);
  ctx.lineTo(10, -4);
  ctx.lineTo(2, -16);
  ctx.lineTo(-6, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Jagged bone shoulder spur & long clawed forearm
  ctx.beginPath();
  ctx.moveTo(9, -76);
  ctx.lineTo(24, -44);
  ctx.lineTo(18, -14);
  ctx.lineTo(29, -3);
  ctx.stroke();

  if (m.state === 'STALK') {
    ctx.beginPath();
    ctx.arc(14, -86, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff2244';
    ctx.beginPath();
    ctx.arc(19, -84, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (m.neckExtension > 0.02) {
    const segs = 10;
    const totalH = m.neckExtension * 124;
    const swayAmp = m.state === 'STUNNED' ? 24 : 12;
    const lungeOffset = m.lungeStrike > 0 ? m.facing * 92 : 0;
    const lungeDrop = m.lungeStrike > 0 ? 48 : 0;
    let prevX = m.facing * 5;
    let prevY = -80;

    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      const nx =
        m.facing * (5 + t * 14) +
        lungeOffset * t * t +
        Math.sin(elapsed * 3.8 + m.swayPhase + t * 2.5) * swayAmp * t;
      const ny = -80 - t * totalH + lungeDrop * t * t;

      ctx.strokeStyle = '#0d0904';
      ctx.lineWidth = 10.5;
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      ctx.strokeStyle = m.frozen ? '#f2cb6b' : '#a89660';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      ctx.fillStyle = '#42371e';
      ctx.beginPath();
      ctx.arc(nx, ny, 5.2, 0, Math.PI * 2);
      ctx.fill();

      prevX = nx;
      prevY = ny;
    }

    if (m.lungeTelegraph > 0) {
      ctx.strokeStyle = '#ff2244';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(prevX - 28, prevY - 14);
      ctx.lineTo(prevX + 28, prevY - 14);
      ctx.moveTo(prevX, prevY - 40);
      ctx.lineTo(prevX, prevY + 12);
      ctx.stroke();
    }

    drawNohMask2D(ctx, prevX, prevY - 14, 0.96, m.facing, m.hitFlash > 0, false, elapsed, m.isElite ? 2 : 1);
    drawEmbeddedSpears(ctx, prevX, prevY - 14, m);
  }

  const barY = m.neckExtension > 0.2 ? -118 - m.neckExtension * 124 : -110;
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

  // Plated Void Duelist Torso + Crimson Pauldron + Flowing Waist Sash
  ctx.beginPath();
  ctx.moveTo(-12, -44 + crouch);
  ctx.lineTo(-14, -84 + crouch);
  ctx.lineTo(13, -86 + crouch);
  ctx.lineTo(16, -48 + crouch);
  ctx.lineTo(6, -44 + crouch);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5e142a';
  ctx.beginPath();
  ctx.moveTo(-16, -86 + crouch);
  ctx.lineTo(0, -82 + crouch);
  ctx.lineTo(-4, -72 + crouch);
  ctx.lineTo(-18, -76 + crouch);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horned Helmet + Twin Crimson Visor Glow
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

  // Glowing Front Blade Guard Barrier when blocking frontal ranged bolts
  if (m.guardTimer > 0) {
    RenderCache2D.drawGlow(ctx, 'crimson', 24, -64 + crouch, 34, 0.65);
    ctx.strokeStyle = '#ff6b8f';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(16, -64 + crouch, 38, -1.0, 1.0);
    ctx.stroke();
  }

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

  // Floating purple void tentacles instead of legs
  ctx.fillStyle = m.frozen ? '#2a2218' : '#160926';
  ctx.strokeStyle = m.frozen ? '#ffcf5c' : '#a864ff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.lineTo(18, -72);
  ctx.lineTo(12, -24);
  ctx.lineTo(2, -38);
  ctx.lineTo(-4, -18);
  ctx.lineTo(-15, -34);
  ctx.lineTo(-18, -74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 4 floating sorcerous hands
  for (const s of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      const oy = -84 + k * 24 + Math.sin(elapsed * 4 + k + s) * 6;
      const ox = s * (24 + k * 8);
      RenderCache2D.drawGlow(ctx, 'violet', ox, oy, 10, 0.7);
      ctx.fillStyle = '#c58eff';
      ctx.beginPath();
      ctx.arc(ox, oy, 4, 0, Math.PI * 2);
      ctx.fill();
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

  ctx.save();
  ctx.translate(sx, sy);

  RenderCache2D.drawGlow(ctx, boss.phase === 3 ? 'crimson' : 'violet', 0, -108, 175, 0.72);

  // Phase 3 Winged Abyssal Flame Silhouette
  if (boss.phase === 3) {
    ctx.fillStyle = 'rgba(255, 42, 85, 0.24)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 25, -165);
      ctx.lineTo(side * 155, -245 + Math.sin(elapsed * 5) * 14);
      ctx.lineTo(side * 125, -135);
      ctx.lineTo(side * 45, -110);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Cathedral Armored Ribcage + Exposed Singularity Chest Core
  ctx.fillStyle = boss.frozen ? '#292118' : '#0b0616';
  ctx.strokeStyle = boss.frozen ? '#ffcf5c' : boss.phase === 3 ? '#ff3e66' : '#8546e0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-62, 0);
  ctx.quadraticCurveTo(-72, -115, -38, -190);
  ctx.lineTo(38, -190);
  ctx.quadraticCurveTo(72, -115, 62, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Exposed Swirling Singularity Chest Core
  RenderCache2D.drawGlow(ctx, boss.phase >= 2 ? 'crimson' : 'gold', 0, -115, 34, 0.85);
  ctx.fillStyle = '#040208';
  ctx.beginPath();
  ctx.arc(0, -115, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = boss.phase === 3 ? '#ff5277' : '#ffd479';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // 4 Articulated Titan Arms: Upper Scythe-Blades + Lower Slam-Gauntlets!
  for (const side of [-1, 1]) {
    const scytheAnim = boss.pattern === 'scythe' ? Math.sin(elapsed * 16) * 28 : Math.sin(elapsed * 2.5 + side) * 10;
    // Upper Scythe Arm
    ctx.strokeStyle = '#a864ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(side * 34, -172);
    ctx.lineTo(side * 88, -198 + scytheAnim);
    ctx.lineTo(side * 124, -125 + scytheAnim);
    ctx.stroke();
    // Glowing Void Scythe Blade
    ctx.fillStyle = boss.phase >= 2 ? '#ff3e66' : '#d9a7ff';
    ctx.beginPath();
    ctx.moveTo(side * 124, -125 + scytheAnim);
    ctx.lineTo(side * 155, -88 + scytheAnim);
    ctx.lineTo(side * 112, -82 + scytheAnim);
    ctx.closePath();
    ctx.fill();

    // Lower Slam Gauntlet Arm
    const slamOff = boss.pattern === 'slam' ? 28 : Math.cos(elapsed * 2.9 + side) * 10;
    ctx.fillStyle = '#150c26';
    ctx.strokeStyle = '#7038c9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(side * 30, -135);
    ctx.lineTo(side * 72, -85 + slamOff);
    ctx.lineTo(side * 66, -24 + slamOff);
    ctx.lineTo(side * 44, -32 + slamOff);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 14-Vertebra Scarred Bamboo Spine
  const maskX = boss.maskOffsetX;
  const maskY = boss.maskOffsetY;
  const segs = 14;
  let prevX = 0;
  let prevY = -188;

  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    const curve = Math.sin(t * Math.PI) * -52 + Math.sin(elapsed * 2.3 + t * 2) * 14;
    const nx = maskX * t + curve * (1 - t * 0.45);
    const ny = prevY + (maskY - -188) / segs;

    ctx.strokeStyle = '#0d0905';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(nx, ny);
    ctx.stroke();

    ctx.strokeStyle = boss.frozen ? '#f2cb6b' : '#968552';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(nx, ny);
    ctx.stroke();

    ctx.fillStyle = '#40351d';
    ctx.beginPath();
    ctx.arc(nx, ny, 9.5, 0, Math.PI * 2);
    ctx.fill();

    prevX = nx;
    prevY = ny;
  }

  // Horizontal Pendulum Scythe Sweep Telegraph & Cleave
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

  drawNohMask2D(ctx, maskX, maskY, 2.35, -1, boss.hitFlash > 0, boss.voidArmor, elapsed, boss.phase);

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
