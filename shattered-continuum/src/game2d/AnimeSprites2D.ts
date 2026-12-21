import { RenderCache2D } from '../engine/RenderCache2D';
import { Boss2D, Mimic2D, PlayerState2D } from './Entities2D';

/**
 * Mature 8-Head Dark-Anime Cel-Painted Character & Monster Renderer:
 * - Articulated 2-bone Hero #1 KAEL (~108px) with billowing coat tails & Cosmic Heart
 * - Articulated Hero #2 VEX (~106px) with crimson cyber armor, Verlet scarf & twin cyan blades
 * - Sleek Spirit-Falcon Kary with trailing emerald-gold stardust ribbons
 * - Eldritch Horror Void Mimics & Cathedral-scale Hollow Stalker Boss (0ms shadowBlur via RenderCache2D)
 */
export function drawKael2D(
  ctx: CanvasRenderingContext2D,
  p: PlayerState2D,
  camX: number,
  elapsed: number,
  firing: boolean
): void {
  drawDashAfterimages(ctx, p, camX);
  drawVerletCloth(ctx, p, camX, '#234470', '#07050f');

  const sx = p.x - camX;
  const sy = p.y;

  ctx.save();
  ctx.translate(sx, sy);

  if (p.invulnTimer > 0 && Math.floor(elapsed * 22) % 2 === 0 && p.dashTimer <= 0) {
    ctx.globalAlpha = 0.5;
  }

  const lean = p.grounded ? p.vx * 0.00028 : p.vy * 0.00018 * p.facing;
  ctx.rotate(lean);

  const runSwing = p.grounded && Math.abs(p.vx) > 25 ? Math.sin(p.walkPhase) : 0;
  const airKnee = p.grounded ? 0 : 0.45;

  ctx.save();
  ctx.scale(p.facing, 1);

  drawArticulatedLeg(ctx, -3, -46, -runSwing * 0.55 - airKnee * 0.4, runSwing > 0 ? 0.5 : 0.25 + airKnee, false, '#252a38', '#5e3c23');
  drawArticulatedLeg(ctx, 4, -46, runSwing * 0.55 + airKnee * 0.3, runSwing < 0 ? 0.5 : 0.25 + airKnee, true, '#252a38', '#5e3c23');

  // Tapered athletic torso (dark turtleneck)
  ctx.fillStyle = '#121320';
  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-11, -86);
  ctx.lineTo(12, -86);
  ctx.lineTo(9, -46);
  ctx.lineTo(-9, -46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing Swirling Cosmic Heart over chest via cached glow stamp
  RenderCache2D.drawGlow(ctx, 'gold', 2, -68, 17, 0.85);
  ctx.save();
  ctx.translate(2, -68);
  ctx.rotate(elapsed * 2.8);
  ctx.fillStyle = '#fff5cf';
  ctx.beginPath();
  ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffe994';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 1.45);
  ctx.stroke();
  ctx.restore();

  // Stylized Open Denim Jacket + Upturned Collar
  ctx.fillStyle = '#36659e';
  ctx.beginPath();
  ctx.moveTo(-13, -88);
  ctx.lineTo(-3, -85);
  ctx.lineTo(-5, -45);
  ctx.lineTo(-14, -45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4e311d';
  ctx.fillRect(-10, -49, 21, 5);
  ctx.fillStyle = '#e6b856';
  ctx.fillRect(1, -49, 5, 5);

  // Mature 8-Head Anime Head, Jawline, Glasses & Curly Locks
  ctx.save();
  ctx.translate(2, -99);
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

  ctx.strokeStyle = '#e2ecff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(5.5, -1.5, 4.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1.3, -1.5);
  ctx.lineTo(-5, -2.5);
  ctx.stroke();

  ctx.fillStyle = '#1f1512';
  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-11, 5);
  ctx.lineTo(-14, -4);
  ctx.lineTo(-9, -11);
  ctx.lineTo(-4, -17);
  ctx.lineTo(3, -15);
  ctx.lineTo(10, -14);
  ctx.lineTo(13, -6);
  ctx.lineTo(6, -8);
  ctx.lineTo(2, -4);
  ctx.lineTo(-3, -6);
  ctx.lineTo(-6, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  // 2-Bone Aiming Arm & Cosmic Plasma Muzzle
  ctx.save();
  ctx.translate(0, -76);
  ctx.rotate(p.aimAngle);
  ctx.fillStyle = '#36659e';
  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, -4);
  ctx.lineTo(15, -3.5);
  ctx.lineTo(15, 3.5);
  ctx.lineTo(-2, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#dca27a';
  ctx.beginPath();
  ctx.moveTo(14, -3);
  ctx.lineTo(27, -2.5);
  ctx.lineTo(27, 2.5);
  ctx.lineTo(14, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (firing) {
    RenderCache2D.drawGlow(ctx, 'gold', 30, 0, 18, 0.95);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(30, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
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
  drawVerletCloth(ctx, p, camX, '#a8183b', '#17040b');

  const sx = p.x - camX;
  const sy = p.y;

  ctx.save();
  ctx.translate(sx, sy);

  if (p.invulnTimer > 0 && Math.floor(elapsed * 22) % 2 === 0 && p.dashTimer <= 0) {
    ctx.globalAlpha = 0.5;
  }

  const lean = p.grounded ? p.vx * 0.00034 : p.vy * 0.0002 * p.facing;
  ctx.rotate(lean);

  const runSwing = p.grounded && Math.abs(p.vx) > 25 ? Math.sin(p.walkPhase) : 0;
  const airKnee = p.grounded ? 0 : 0.52;

  ctx.save();
  ctx.scale(p.facing, 1);

  drawArticulatedLeg(ctx, -4, -46, -runSwing * 0.62 - airKnee * 0.45, runSwing > 0 ? 0.55 : 0.25 + airKnee, false, '#1b1626', '#8a1432');
  drawArticulatedLeg(ctx, 4, -46, runSwing * 0.62 + airKnee * 0.35, runSwing < 0 ? 0.55 : 0.25 + airKnee, false, '#1b1626', '#8a1432');

  // Sleek Dark-Crimson Cyber Armor Torso
  ctx.fillStyle = '#1b0914';
  ctx.strokeStyle = '#ff3b6b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -85);
  ctx.lineTo(11, -85);
  ctx.lineTo(8, -46);
  ctx.lineTo(-8, -46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing cyan chest core line
  RenderCache2D.drawGlow(ctx, 'cyan', 2, -68, 14, 0.72);
  ctx.fillStyle = '#7bf5ff';
  ctx.fillRect(-1, -76, 5, 16);

  // Off-hand trailing cyan energy blade
  ctx.save();
  ctx.translate(-8, -74);
  ctx.rotate(-0.65 - runSwing * 0.35);
  RenderCache2D.drawGlow(ctx, 'cyan', -26, 4, 16, 0.55);
  ctx.strokeStyle = '#b4fbff';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-38, 6);
  ctx.stroke();
  ctx.restore();

  // Sharp cyber-warrior head + angular bob hair + glowing cyan visor
  ctx.save();
  ctx.translate(2, -98);
  ctx.fillStyle = '#dfb195';
  ctx.fillRect(-3, 6, 6, 9);

  ctx.fillStyle = '#dfb195';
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

  // Cyan cyber visor
  RenderCache2D.drawGlow(ctx, 'cyan', 5, -2, 10, 0.7);
  ctx.fillStyle = '#38f2ff';
  ctx.fillRect(2, -3.5, 8.5, 3);

  // Jet-black / crimson-tipped swept cyber hair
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

  // Primary aimed Twin-Blade Casting Arm
  ctx.save();
  ctx.translate(0, -76);
  const idleOff = p.slashArcTimer > 0 ? 0.9 * (p.meleeComboStep === 1 ? -1 : 1) * p.facing : 0;
  ctx.rotate(p.aimAngle + idleOff);
  ctx.fillStyle = '#8a1432';
  ctx.strokeStyle = '#07050f';
  ctx.lineWidth = 1.8;
  ctx.fillRect(0, -3.5, 22, 7);
  ctx.strokeRect(0, -3.5, 22, 7);

  RenderCache2D.drawGlow(ctx, 'cyan', 42, 0, 18, 0.78);
  ctx.strokeStyle = '#c8fcff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(64, -3);
  ctx.stroke();
  ctx.restore();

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
  stroke: string
): void {
  if (p.coatPoints.length < 2) return;
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  const first = p.coatPoints[0];
  ctx.moveTo(first.x - camX, first.y - 6);
  for (let i = 1; i < p.coatPoints.length; i++) {
    ctx.lineTo(p.coatPoints[i].x - camX, p.coatPoints[i].y - (6 - i));
  }
  for (let i = p.coatPoints.length - 1; i >= 0; i--) {
    ctx.lineTo(p.coatPoints[i].x - camX - p.facing * 7, p.coatPoints[i].y + 10);
  }
  ctx.closePath();
  ctx.fill();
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
  elapsed: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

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

  if (voidArmor) {
    RenderCache2D.drawGlow(ctx, 'violet', 0, 0, 42, 0.72);
    ctx.strokeStyle = 'rgba(182, 92, 255, 0.92)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 33, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = hitFlash ? '#ffe18c' : '#ebe5da';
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
  ctx.strokeStyle = m.frozen ? '#ffcf5c' : '#3a1f5c';
  ctx.lineWidth = 2.1;

  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(-4, -44);
  ctx.lineTo(5, -44);
  ctx.lineTo(9, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-8, -42);
  ctx.lineTo(-10, -76);
  ctx.lineTo(10, -82);
  ctx.lineTo(14, -56);
  ctx.lineTo(6, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(9, -74);
  ctx.lineTo(22, -40);
  ctx.lineTo(16, -14);
  ctx.lineTo(25, -4);
  ctx.stroke();

  if (m.state === 'STALK') {
    ctx.beginPath();
    ctx.arc(14, -84, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff2244';
    ctx.beginPath();
    ctx.arc(19, -82, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (m.neckExtension > 0.02) {
    const segs = 9;
    const totalH = m.neckExtension * 124;
    const swayAmp = m.state === 'STUNNED' ? 24 : 12;
    const lungeOffset = m.lungeStrike > 0 ? m.facing * 92 : 0;
    const lungeDrop = m.lungeStrike > 0 ? 48 : 0;
    let prevX = m.facing * 5;
    let prevY = -80;

    ctx.strokeStyle = '#53258c';
    ctx.lineWidth = 2.2;
    for (let s = -2; s <= 2; s++) {
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(prevX + s * 8, prevY - 15);
      ctx.stroke();
    }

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

      ctx.strokeStyle = m.frozen ? '#f2cb6b' : '#9c8a56';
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

    drawNohMask2D(ctx, prevX, prevY - 14, 0.94, m.facing, m.hitFlash > 0, false, elapsed);

    if (m.stasisDamage > 0 && m.spearAngles.length > 0) {
      ctx.strokeStyle = '#ffe484';
      ctx.lineWidth = 3;
      for (const ang of m.spearAngles) {
        ctx.save();
        ctx.translate(prevX, prevY - 14);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(-42, 0);
        ctx.lineTo(-18, 0);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  const barY = m.neckExtension > 0.2 ? -118 - m.neckExtension * 124 : -110;
  ctx.fillStyle = 'rgba(12, 8, 22, 0.85)';
  ctx.fillRect(-24, barY, 48, 6);
  ctx.fillStyle = '#ff3e66';
  ctx.fillRect(-23, barY + 1, 46 * Math.max(0, m.hp / m.maxHp), 4);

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

  RenderCache2D.drawGlow(ctx, 'violet', 0, -100, 155, 0.72);

  ctx.fillStyle = boss.frozen ? '#292118' : '#090512';
  ctx.strokeStyle = boss.frozen ? '#ffcf5c' : '#8546e0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.quadraticCurveTo(-68, -110, -34, -185);
  ctx.lineTo(34, -185);
  ctx.quadraticCurveTo(68, -110, 58, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  for (const side of [-1, 1]) {
    for (let arm = 0; arm < 2; arm++) {
      const wave = Math.sin(elapsed * 2.7 + side + arm * 1.4) * 16;
      const reach = 74 + arm * 24;
      ctx.beginPath();
      ctx.moveTo(side * 32, -155 + arm * 28);
      ctx.quadraticCurveTo(side * (reach + 20), -110 + wave, side * reach, -26 + wave * 0.5);
      ctx.lineTo(side * (reach - 14), -34 + wave * 0.5);
      ctx.quadraticCurveTo(side * reach, -95 + wave, side * 22, -130 + arm * 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  const maskX = boss.maskOffsetX;
  const maskY = boss.maskOffsetY;
  const segs = 12;
  let prevX = 0;
  let prevY = -182;

  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    const curve = Math.sin(t * Math.PI) * -48 + Math.sin(elapsed * 2.3 + t * 2) * 14;
    const nx = maskX * t + curve * (1 - t * 0.45);
    const ny = prevY + (maskY - -182) / segs;

    ctx.strokeStyle = '#0d0905';
    ctx.lineWidth = 23;
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(nx, ny);
    ctx.stroke();

    ctx.strokeStyle = boss.frozen ? '#f2cb6b' : '#968552';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(nx, ny);
    ctx.stroke();

    ctx.fillStyle = '#40351d';
    ctx.beginPath();
    ctx.arc(nx, ny, 10, 0, Math.PI * 2);
    ctx.fill();

    prevX = nx;
    prevY = ny;
  }

  if (boss.pattern === 'laser') {
    if (boss.patternTimer > 0.75) {
      ctx.strokeStyle = 'rgba(255, 42, 95, 0.75)';
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(maskX, maskY);
      ctx.lineTo(
        maskX + Math.cos(boss.laserSweepAngle) * 1100,
        maskY + Math.sin(boss.laserSweepAngle) * 1100
      );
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

  drawNohMask2D(ctx, maskX, maskY, 2.3, -1, boss.hitFlash > 0, boss.voidArmor, elapsed);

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

  if (boss.staggerTimer > 0) {
    ctx.fillStyle = '#ffe484';
    ctx.strokeStyle = '#140510';
    ctx.lineWidth = 5;
    ctx.font = '900 19px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.strokeText('MASK EXPOSED // [F] SUPERNOVA STRIKE!', maskX, maskY - 68);
    ctx.fillText('MASK EXPOSED // [F] SUPERNOVA STRIKE!', maskX, maskY - 68);
  }

  ctx.restore();
}
