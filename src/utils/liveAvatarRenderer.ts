import type { CameraAvatarId, CustomAvatarSettings } from '../data/cameraBackgrounds';

export interface AvatarExpressionData {
  hasLiveFace: boolean;
  /** Normalized 0..1 face center in the displayed (already mirror-matched) frame */
  cx: number;
  cy: number;
  /** Relative head scale (1.0 ≈ normal seated webcam distance) */
  faceScale: number;
  /** Head orientation in radians (already matched to mirror orientation) */
  yaw: number; // negative = looking left, positive = looking right
  pitch: number; // negative = looking up, positive = looking down
  roll: number; // positive = tilted clockwise
  /** Continuous blendshape drivers (0..1) */
  eyeBlinkLeft: number; // screen-left eye
  eyeBlinkRight: number; // screen-right eye
  browRaiseLeft: number;
  browRaiseRight: number;
  browFurrow: number;
  jawOpen: number;
  mouthSmile: number;
  mouthPucker: number;
  cheekPuff: number;
  /** Secondary spring-damped motion for ears/hair/bow/antenna */
  sway: number;
  earLag: number;
  /** Elapsed time in seconds for gentle idle breathing & sparkles */
  time: number;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function safe(v: number, fallback = 0): number {
  return Number.isFinite(v) ? v : fallback;
}

interface CharacterTheme {
  bgTop: string;
  bgBottom: string;
  glow: string;
}

export const AVATAR_THEMES: Record<CameraAvatarId, CharacterTheme> = {
  bear: {
    bgTop: '#FEF3C7',
    bgBottom: '#FDE68A',
    glow: 'rgba(251, 191, 36, 0.35)',
  },
  princess: {
    bgTop: '#FCE7F3',
    bgBottom: '#DDD6FE',
    glow: 'rgba(244, 114, 182, 0.34)',
  },
  cat: {
    bgTop: '#FFEDD5',
    bgBottom: '#FEF9C3',
    glow: 'rgba(251, 146, 60, 0.3)',
  },
  bunny: {
    bgTop: '#E0F2FE',
    bgBottom: '#FCE7F3',
    glow: 'rgba(125, 211, 252, 0.36)',
  },
  robot: {
    bgTop: '#0F172A',
    bgBottom: '#1E3A5F',
    glow: 'rgba(56, 189, 248, 0.28)',
  },
  fox: {
    bgTop: '#FFEDD5',
    bgBottom: '#FED7AA',
    glow: 'rgba(249, 115, 22, 0.28)',
  },
  penguin: {
    bgTop: '#E0F2FE',
    bgBottom: '#BAE6FD',
    glow: 'rgba(56, 189, 248, 0.34)',
  },
  elephant: {
    bgTop: '#F1F5F9',
    bgBottom: '#DBEAFE',
    glow: 'rgba(148, 163, 184, 0.3)',
  },
  teacher: {
    bgTop: '#ECFDF5',
    bgBottom: '#CCFBF1',
    glow: 'rgba(20, 184, 166, 0.28)',
  },
  superhero: {
    bgTop: '#DBEAFE',
    bgBottom: '#FEE2E2',
    glow: 'rgba(59, 130, 246, 0.28)',
  },
};

export function drawAvatarBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  avatarId: CameraAvatarId,
  t: number,
  lowOverhead = false
): void {
  const theme = AVATAR_THEMES[avatarId] || AVATAR_THEMES.bear;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, theme.bgTop);
  grad.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (lowOverhead) return;

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, w * 0.05, w * 0.5, h * 0.44, Math.max(w, h) * 0.62);
  glow.addColorStop(0, theme.glow);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Gentle ambient drifting bokeh / stars
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const px = ((i * 0.173 + 0.08 + Math.sin(t * 0.4 + i * 1.9) * 0.025) % 1) * w;
    const py = ((i * 0.211 + 0.09 + Math.cos(t * 0.5 + i * 1.3) * 0.03) % 0.85) * h;
    const r = (Math.min(w, h) * (0.014 + (i % 3) * 0.008));
    ctx.globalAlpha = avatarId === 'robot' ? 0.22 + (i % 3) * 0.08 : 0.28;
    ctx.fillStyle =
      avatarId === 'robot'
        ? i % 2 === 0
          ? '#38BDF8'
          : '#A78BFA'
        : avatarId === 'princess'
        ? i % 2 === 0
          ? '#FDE047'
          : '#FFFFFF'
        : '#FFFFFF';
    if (avatarId === 'princess' && i % 2 === 0) {
      drawSparkle(ctx, px, py, r * 1.25);
    } else {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
  ctx.closePath();
  ctx.fill();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  blink: number,
  smile: number,
  lookX: number,
  lookY: number,
  irisColorTop: string,
  irisColorBottom: string,
  outlineColor: string,
  lashes: boolean,
  isLeft: boolean
): void {
  const b = clamp(safe(blink, 0), 0, 1);
  const s = clamp(safe(smile, 0), 0, 1);

  ctx.save();
  ctx.translate(x, y);

  // Cute happy-arc eye when winking/blinking hard or grinning while blinking
  if (b > 0.72) {
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = Math.max(2.5, rx * 0.24);
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (s > 0.35) {
      ctx.arc(0, ry * 0.22, rx * 0.84, Math.PI * 1.12, Math.PI * 1.88);
    } else {
      ctx.arc(0, -ry * 0.14, rx * 0.84, Math.PI * 0.15, Math.PI * 0.85);
    }
    ctx.stroke();

    if (lashes) {
      const dir = isLeft ? -1 : 1;
      ctx.lineWidth = Math.max(2, rx * 0.15);
      ctx.beginPath();
      ctx.moveTo(dir * rx * 0.78, ry * 0.02);
      ctx.lineTo(dir * rx * 1.05, -ry * 0.22);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  const openFactor = clamp(1 - b * 0.92, 0.08, 1);
  const effRy = ry * openFactor;

  // Soft white sclera clipped ellipse
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, effRy, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.clip();

  // Iris with glossy vertical gradient
  const gx = clamp(lookX, -1, 1) * rx * 0.2;
  const gy = clamp(lookY, -1, 1) * ry * 0.14;
  const irR = Math.min(rx, ry) * 0.78;
  const irisGrad = ctx.createLinearGradient(gx, gy - irR, gx, gy + irR);
  irisGrad.addColorStop(0, irisColorTop);
  irisGrad.addColorStop(1, irisColorBottom);
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(gx, gy, irR, 0, Math.PI * 2);
  ctx.fill();

  // Deep pupil
  ctx.fillStyle = '#18181B';
  ctx.beginPath();
  ctx.arc(gx, gy + irR * 0.02, irR * 0.56, 0, Math.PI * 2);
  ctx.fill();

  // Lower jewel bounce glow
  ctx.globalAlpha = 0.42;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(gx, gy + irR * 0.58, irR * 0.42, irR * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Crisp upper catchlights
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(gx - irR * 0.28, gy - irR * 0.3, irR * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(gx + irR * 0.32, gy + irR * 0.16, irR * 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Subtle top eyelid shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
  ctx.beginPath();
  ctx.ellipse(0, -effRy * 0.75, rx * 1.1, effRy * 0.65, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Upper eyelid stroke + optional lashes
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = Math.max(2, rx * 0.19);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, effRy, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();

  if (lashes) {
    const dir = isLeft ? -1 : 1;
    ctx.lineWidth = Math.max(1.8, rx * 0.15);
    ctx.beginPath();
    ctx.moveTo(dir * rx * 0.85, -effRy * 0.32);
    ctx.lineTo(dir * rx * 1.18, -effRy * 0.74);
    ctx.moveTo(dir * rx * 0.94, -effRy * 0.04);
    ctx.lineTo(dir * rx * 1.24, -effRy * 0.22);
    ctx.stroke();
  }

  ctx.restore();
}

function drawBrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  raise: number,
  furrow: number,
  color: string,
  thickness: number,
  isLeft: boolean
): void {
  const dir = isLeft ? -1 : 1;
  const dy = -clamp(safe(raise, 0), 0, 1) * w * 0.34 + clamp(safe(furrow, 0), 0, 1) * w * 0.18;
  const angle = (dir * clamp(safe(furrow, 0), 0, 1) * -0.22) + (dir * clamp(safe(raise, 0), 0, 1) * 0.08);
  ctx.save();
  ctx.translate(x, y + dy);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, w * 0.06);
  ctx.quadraticCurveTo(0, -w * 0.18, w * 0.5, w * 0.06);
  ctx.stroke();
  ctx.restore();
}

function drawMouth(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  baseW: number,
  jawOpen: number,
  smile: number,
  pucker: number,
  outlineColor: string,
  lipTint?: string
): void {
  const j = clamp(safe(jawOpen, 0), 0, 1);
  const s = clamp(safe(smile, 0), 0, 1);
  const p = clamp(safe(pucker, 0), 0, 1);

  ctx.save();
  ctx.translate(x, y);

  // Smooth width adapts to smile vs "O" pucker
  const mw = baseW * clamp(0.86 + s * 0.38 - p * 0.42, 0.48, 1.32);

  if (j < 0.08) {
    // Expressive closed mouth (sweet smile curve or neutral/pucker)
    const curve = lerp(baseW * 0.06, baseW * 0.44, s) * (1 - p * 0.65);
    ctx.strokeStyle = lipTint || outlineColor;
    ctx.lineWidth = Math.max(2.4, baseW * (lipTint ? 0.14 : 0.11));
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (p > 0.55) {
      ctx.arc(0, 0, baseW * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = '#F472B6';
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.moveTo(-mw * 0.5, -curve * 0.2);
      ctx.quadraticCurveTo(0, curve, mw * 0.5, -curve * 0.2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Open expressive talking mouth with interior, upper teeth, and cute pink tongue
  const mh = baseW * (0.2 + j * 0.72);
  const cornerY = -lerp(0.02, 0.16, s) * baseW;

  ctx.beginPath();
  ctx.moveTo(-mw * 0.5, cornerY);
  ctx.quadraticCurveTo(0, lerp(mh * 0.05, -mh * 0.12, p), mw * 0.5, cornerY);
  ctx.quadraticCurveTo(mw * 0.48, mh * 0.96, 0, mh * 1.02);
  ctx.quadraticCurveTo(-mw * 0.48, mh * 0.96, -mw * 0.5, cornerY);
  ctx.closePath();

  ctx.fillStyle = '#581C2F';
  ctx.fill();

  ctx.save();
  ctx.clip();

  // Animated pink tongue
  const tongueLift = Math.sin(performance.now() * 0.012) * 0.04;
  ctx.fillStyle = '#FB7185';
  ctx.beginPath();
  ctx.ellipse(0, mh * (0.9 + tongueLift), mw * 0.36, mh * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FDA4AF';
  ctx.beginPath();
  ctx.ellipse(-mw * 0.08, mh * (0.76 + tongueLift), mw * 0.15, mh * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clean upper tooth strip
  if (j > 0.16 && p < 0.65) {
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, -mw * 0.34, cornerY - 2, mw * 0.68, mh * 0.32, mh * 0.08);
    ctx.fill();
  }

  ctx.restore();

  ctx.strokeStyle = lipTint || outlineColor;
  ctx.lineWidth = Math.max(2.2, baseW * 0.095);
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.restore();
}

function drawBlush(
  ctx: CanvasRenderingContext2D,
  lx: number,
  rx: number,
  y: number,
  rw: number,
  rh: number,
  alpha: number,
  color = '251, 113, 133'
): void {
  const a = clamp(safe(alpha, 0.35), 0.15, 0.72);
  for (const bx of [lx, rx]) {
    const g = ctx.createRadialGradient(bx, y, 0, bx, y, rw);
    g.addColorStop(0, `rgba(${color}, ${a.toFixed(3)})`);
    g.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(bx, y, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draws the articulated Live Cartoon Avatar / Puppet inside (0, 0, w, h).
 * Pure Canvas 2D vector art — zero external downloads!
 */
export function drawLiveAvatar(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  avatarId: CameraAvatarId,
  expr: AvatarExpressionData
): void {
  const base = Math.min(w, h);
  const t = safe(expr.time, 0);
  const yaw = clamp(safe(expr.yaw, 0), -0.75, 0.75);
  const pitch = clamp(safe(expr.pitch, 0), -0.55, 0.55);
  const roll = clamp(safe(expr.roll, 0), -0.65, 0.65);
  const sway = clamp(safe(expr.sway, 0), -0.45, 0.45);
  const earLag = clamp(safe(expr.earLag, 0), -0.35, 0.35);
  const jawOpen = clamp(safe(expr.jawOpen, 0), 0, 1);
  const smile = clamp(safe(expr.mouthSmile, 0), 0, 1);
  const pucker = clamp(safe(expr.mouthPucker, 0), 0, 1);
  const cheekPuff = clamp(safe(expr.cheekPuff, 0), 0, 1);
  const blinkL = clamp(safe(expr.eyeBlinkLeft, 0), 0, 1);
  const blinkR = clamp(safe(expr.eyeBlinkRight, 0), 0, 1);
  const browL = clamp(safe(expr.browRaiseLeft, 0), 0, 1);
  const browR = clamp(safe(expr.browRaiseRight, 0), 0, 1);
  const browF = clamp(safe(expr.browFurrow, 0), 0, 1);
  const scale = clamp(safe(expr.faceScale, 1), 0.76, 1.32);

  // Subtle breathing + speaking bounce
  const breath = Math.sin(t * 2.1) * base * 0.008;
  const talkBob = jawOpen * base * 0.012;

  // Center anchored strictly inside the camera frame with smooth follow
  const headX = clamp(safe(expr.cx, 0.5), 0.24, 0.76) * w;
  const headY = clamp(safe(expr.cy, 0.47), 0.26, 0.68) * h + breath - talkBob * 0.45;
  const R = base * 0.285 * scale;

  // 2.5D parallax shifts for nose/eyes/mouth vs ears/back hair
  const facePx = yaw * R * 0.36;
  const facePy = pitch * R * 0.28;
  const backPx = -yaw * R * 0.19;
  const backPy = -pitch * R * 0.12;

  ctx.save();

  // ---- 1. Articulated Shoulders / Torso / Neck (grounded at bottom of frame) ----
  const bodyCenterX = lerp(w * 0.5, headX, 0.48) - yaw * R * 0.08;
  const shoulderY = headY + R * 1.16 + breath * 0.4;
  drawCharacterShoulders(ctx, avatarId, bodyCenterX, shoulderY, w, h, R, roll * 0.22, t);

  // ---- 2. Head Group (rotates around neck pivot!) ----
  ctx.translate(headX, headY + R * 0.42);
  ctx.rotate(roll);
  ctx.translate(0, -R * 0.42);

  if (avatarId === 'bear') {
    drawBearHead(ctx, R, facePx, facePy, backPx, backPy, sway, earLag, blinkL, blinkR, browL, browR, browF, jawOpen, smile, pucker, cheekPuff, yaw, pitch);
  } else if (avatarId === 'princess') {
    drawPrincessHead(ctx, R, facePx, facePy, backPx, backPy, sway, earLag, blinkL, blinkR, browL, browR, browF, jawOpen, smile, pucker, cheekPuff, yaw, pitch, t);
  } else if (avatarId === 'cat') {
    drawCatHead(ctx, R, facePx, facePy, backPx, backPy, sway, earLag, blinkL, blinkR, browL, browR, browF, jawOpen, smile, pucker, cheekPuff, yaw, pitch, t);
  } else if (avatarId === 'bunny') {
    drawBunnyHead(ctx, R, facePx, facePy, backPx, backPy, sway, earLag, blinkL, blinkR, browL, browR, browF, jawOpen, smile, pucker, cheekPuff, yaw, pitch);
  } else if (avatarId === 'fox') {
    drawFoxHead(ctx, R, facePx, facePy, backPx, backPy, sway, earLag, blinkL, blinkR, browL, browR, browF, jawOpen, smile, pucker, cheekPuff, yaw, pitch);
  } else if (avatarId === 'penguin') {
    drawPenguinHead(ctx, R, facePx, facePy, backPx, backPy, sway, earLag, blinkL, blinkR, browL, browR, browF, jawOpen, smile, pucker, cheekPuff, yaw, pitch);
  } else if (avatarId === 'elephant') {
    drawElephantHead(ctx, R, facePx, facePy, backPx, backPy, sway, earLag, blinkL, blinkR, browL, browR, browF, jawOpen, smile, pucker, cheekPuff, yaw, pitch);
  } else if (avatarId === 'teacher') {
    drawTeacherHead(ctx, R, facePx, facePy, backPx, backPy, sway, earLag, blinkL, blinkR, browL, browR, browF, jawOpen, smile, pucker, cheekPuff, yaw, pitch);
  } else if (avatarId === 'superhero') {
    drawSuperheroHead(ctx, R, facePx, facePy, backPx, backPy, sway, earLag, blinkL, blinkR, browL, browR, browF, jawOpen, smile, pucker, cheekPuff, yaw, pitch, t);
  } else {
    drawRobotHead(ctx, R, facePx, facePy, backPx, backPy, sway, earLag, blinkL, blinkR, browL, browR, browF, jawOpen, smile, pucker, yaw, pitch, t);
  }

  ctx.restore();
}

function drawCharacterShoulders(
  ctx: CanvasRenderingContext2D,
  avatarId: CameraAvatarId,
  cx: number,
  sy: number,
  _w: number,
  h: number,
  R: number,
  tilt: number,
  t: number
): void {
  ctx.save();
  ctx.translate(cx, sy);
  ctx.rotate(tilt);

  const neckW = R * 0.56;
  const bodyW = R * 2.15;
  const bodyH = Math.max(h * 0.55, R * 1.9);

  if (avatarId === 'bear') {
    // Neck & cozy knit sweater
    ctx.fillStyle = '#B87342';
    drawRoundedRect(ctx, -neckW * 0.5, -R * 0.35, neckW, R * 0.58, neckW * 0.35);
    ctx.fill();

    const sweater = ctx.createLinearGradient(0, -R * 0.08, 0, bodyH * 0.6);
    sweater.addColorStop(0, '#10B981');
    sweater.addColorStop(1, '#047857');
    ctx.fillStyle = sweater;
    ctx.beginPath();
    ctx.ellipse(0, bodyH * 0.34, bodyW * 0.54, bodyH * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#065F46';
    ctx.lineWidth = Math.max(2, R * 0.045);
    ctx.stroke();

    // Cute scarf wrap
    ctx.fillStyle = '#F59E0B';
    drawRoundedRect(ctx, -neckW * 0.85, -R * 0.12, neckW * 1.7, R * 0.28, R * 0.14);
    ctx.fill();
    drawRoundedRect(ctx, neckW * 0.14, R * 0.05, R * 0.3, R * 0.68, R * 0.1);
    ctx.fill();
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = Math.max(1.5, R * 0.028);
    ctx.stroke();
  } else if (avatarId === 'princess') {
    // Slender neck + royal rose dress & pearl necklace
    ctx.fillStyle = '#F9CFB3';
    drawRoundedRect(ctx, -neckW * 0.42, -R * 0.4, neckW * 0.84, R * 0.62, neckW * 0.3);
    ctx.fill();

    const dress = ctx.createLinearGradient(0, -R * 0.05, 0, bodyH * 0.65);
    dress.addColorStop(0, '#F472B6');
    dress.addColorStop(1, '#9333EA');
    ctx.fillStyle = dress;
    ctx.beginPath();
    ctx.ellipse(0, bodyH * 0.36, bodyW * 0.56, bodyH * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();

    // Puffy royal shoulder sleeves
    ctx.fillStyle = '#FBCFE8';
    ctx.beginPath();
    ctx.ellipse(-R * 0.92, R * 0.1, R * 0.38, R * 0.32, -0.3, 0, Math.PI * 2);
    ctx.ellipse(R * 0.92, R * 0.1, R * 0.38, R * 0.32, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Pearl necklace
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.24;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(Math.sin(a) * R * 0.65, -R * 0.02 + Math.cos(a) * R * 0.16, R * 0.068, 0, Math.PI * 2);
      ctx.fill();
    }
    // Heart gem
    ctx.fillStyle = '#FDE047';
    drawSparkle(ctx, 0, R * 0.24, R * 0.14);
  } else if (avatarId === 'cat') {
    ctx.fillStyle = '#FED7AA';
    drawRoundedRect(ctx, -neckW * 0.46, -R * 0.36, neckW * 0.92, R * 0.58, neckW * 0.32);
    ctx.fill();

    const fur = ctx.createLinearGradient(0, -R * 0.05, 0, bodyH * 0.6);
    fur.addColorStop(0, '#FDBA74');
    fur.addColorStop(1, '#EA580C');
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.ellipse(0, bodyH * 0.35, bodyW * 0.52, bodyH * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cream chest fluff
    ctx.fillStyle = '#FFF7ED';
    ctx.beginPath();
    ctx.ellipse(0, R * 0.44, R * 0.46, R * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute red collar + golden jingle bell
    ctx.fillStyle = '#E11D48';
    drawRoundedRect(ctx, -neckW * 0.88, -R * 0.12, neckW * 1.76, R * 0.2, R * 0.1);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, R * 0.14, R * 0.145, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = Math.max(1.5, R * 0.025);
    ctx.stroke();
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.arc(0, R * 0.16, R * 0.04, 0, Math.PI * 2);
    ctx.fill();
  } else if (avatarId === 'bunny') {
    ctx.fillStyle = '#F8FAFC';
    drawRoundedRect(ctx, -neckW * 0.48, -R * 0.36, neckW * 0.96, R * 0.56, neckW * 0.3);
    ctx.fill();

    const vest = ctx.createLinearGradient(0, -R * 0.05, 0, bodyH * 0.6);
    vest.addColorStop(0, '#38BDF8');
    vest.addColorStop(1, '#0284C7');
    ctx.fillStyle = vest;
    ctx.beginPath();
    ctx.ellipse(0, bodyH * 0.34, bodyW * 0.52, bodyH * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fluffy white shirt front & pastel pink bowtie
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-R * 0.36, -R * 0.08);
    ctx.lineTo(R * 0.36, -R * 0.08);
    ctx.lineTo(0, R * 0.72);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.ellipse(-R * 0.24, R * 0.04, R * 0.22, R * 0.14, -0.22, 0, Math.PI * 2);
    ctx.ellipse(R * 0.24, R * 0.04, R * 0.22, R * 0.14, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#EC4899';
    ctx.beginPath();
    ctx.arc(0, R * 0.04, R * 0.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (avatarId === 'fox') {
    ctx.fillStyle = '#EA580C';
    drawRoundedRect(ctx, -neckW * 0.45, -R * 0.36, neckW * 0.9, R * 0.56, R * 0.25);
    ctx.fill();
    ctx.fillStyle = '#0F766E';
    ctx.beginPath();
    ctx.ellipse(0, bodyH * 0.35, bodyW * 0.53, bodyH * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cozy cream scarf
    ctx.fillStyle = '#FEF3C7';
    drawRoundedRect(ctx, -neckW * 0.88, -R * 0.12, neckW * 1.76, R * 0.24, R * 0.12);
    ctx.fill();
    drawRoundedRect(ctx, -neckW * 0.62, R * 0.04, R * 0.28, R * 0.6, R * 0.1);
    ctx.fill();
  } else if (avatarId === 'penguin') {
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.ellipse(0, bodyH * 0.32, bodyW * 0.54, bodyH * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(0, bodyH * 0.38, bodyW * 0.36, bodyH * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cute red bowtie
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.ellipse(-R * 0.24, R * 0.04, R * 0.22, R * 0.13, -0.2, 0, Math.PI * 2);
    ctx.ellipse(R * 0.24, R * 0.04, R * 0.22, R * 0.13, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(0, R * 0.04, R * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (avatarId === 'elephant') {
    ctx.fillStyle = '#94A3B8';
    drawRoundedRect(ctx, -neckW * 0.62, -R * 0.32, neckW * 1.24, R * 0.58, R * 0.28);
    ctx.fill();
    const overall = ctx.createLinearGradient(0, -R * 0.05, 0, bodyH * 0.6);
    overall.addColorStop(0, '#FBBF24');
    overall.addColorStop(1, '#D97706');
    ctx.fillStyle = overall;
    ctx.beginPath();
    ctx.ellipse(0, bodyH * 0.36, bodyW * 0.56, bodyH * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-R * 0.36, R * 0.36, R * 0.09, 0, Math.PI * 2);
    ctx.arc(R * 0.36, R * 0.36, R * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (avatarId === 'teacher') {
    // Elegant emerald hijab drape + blazer
    ctx.fillStyle = '#0D9488';
    ctx.beginPath();
    ctx.ellipse(0, bodyH * 0.36, bodyW * 0.56, bodyH * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#CCFBF1';
    ctx.beginPath();
    ctx.moveTo(-R * 0.44, -R * 0.08);
    ctx.lineTo(R * 0.44, -R * 0.08);
    ctx.lineTo(0, R * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, R * 0.22, R * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (avatarId === 'superhero') {
    // Flowing red cape behind shoulders
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-R * 0.72, -R * 0.05);
    ctx.lineTo(R * 0.72, -R * 0.05);
    ctx.lineTo(R * 1.38, bodyH * 0.85);
    ctx.lineTo(-R * 1.38, bodyH * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.ellipse(0, bodyH * 0.35, bodyW * 0.54, bodyH * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    drawSparkle(ctx, 0, R * 0.34, R * 0.32);
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(0, R * 0.34, R * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Edu Robot brushed-metallic chassis with glowing chest monitor
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, -neckW * 0.38, -R * 0.34, neckW * 0.76, R * 0.56, R * 0.12);
    ctx.fill();

    const bodyGrad = ctx.createLinearGradient(-R, 0, R, R);
    bodyGrad.addColorStop(0, '#F1F5F9');
    bodyGrad.addColorStop(0.5, '#CBD5E1');
    bodyGrad.addColorStop(1, '#94A3B8');
    ctx.fillStyle = bodyGrad;
    drawRoundedRect(ctx, -R * 1.15, -R * 0.06, R * 2.3, bodyH * 0.9, R * 0.55);
    ctx.fill();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = Math.max(2, R * 0.04);
    ctx.stroke();

    // Glowing smart chest screen
    ctx.fillStyle = '#0F172A';
    drawRoundedRect(ctx, -R * 0.54, R * 0.16, R * 1.08, R * 0.54, R * 0.14);
    ctx.fill();
    const pulse = 0.65 + Math.sin(t * 3.5) * 0.35;
    ctx.fillStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
    for (let i = -2; i <= 2; i++) {
      const barH = R * (0.1 + Math.abs(Math.sin(t * 4.2 + i * 0.9)) * 0.24);
      drawRoundedRect(ctx, i * R * 0.17 - R * 0.045, R * 0.43 - barH * 0.5, R * 0.09, barH, R * 0.04);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawBearHead(
  ctx: CanvasRenderingContext2D,
  R: number,
  fx: number,
  fy: number,
  bx: number,
  by: number,
  sway: number,
  earLag: number,
  blinkL: number,
  blinkR: number,
  browL: number,
  browR: number,
  browF: number,
  jawOpen: number,
  smile: number,
  pucker: number,
  cheekPuff: number,
  yaw: number,
  pitch: number
): void {
  // Bouncy fuzzy bear ears (behind head with parallax)
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * R * 0.78 + bx, -R * 0.68 + by + earLag * R * 0.14);
    ctx.rotate(dir * (0.18 + sway * 0.25 + earLag * 0.2));
    ctx.fillStyle = '#A86234';
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6B3B1E';
    ctx.lineWidth = Math.max(2, R * 0.036);
    ctx.stroke();
    ctx.fillStyle = '#F5C49E';
    ctx.beginPath();
    ctx.arc(0, R * 0.03, R * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Head fur with 3D radial shading
  const headGrad = ctx.createRadialGradient(-R * 0.24 + fx * 0.4, -R * 0.3, R * 0.15, 0, 0, R * 1.18);
  headGrad.addColorStop(0, '#E3A46B');
  headGrad.addColorStop(0.65, '#C07841');
  headGrad.addColorStop(1, '#8C4E24');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, R * (1.06 + cheekPuff * 0.06), R * 0.96, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6B3B1E';
  ctx.lineWidth = Math.max(2, R * 0.038);
  ctx.stroke();

  // Cream forehead tuft
  ctx.fillStyle = '#EAB886';
  ctx.beginPath();
  ctx.moveTo(-R * 0.18 + fx * 0.3, -R * 0.88);
  ctx.quadraticCurveTo(fx * 0.4, -R * 1.18, R * 0.22 + fx * 0.3, -R * 0.86);
  ctx.quadraticCurveTo(0, -R * 0.72, -R * 0.18 + fx * 0.3, -R * 0.88);
  ctx.fill();

  // Soft cream snout muzzle
  ctx.fillStyle = '#FBE3C6';
  ctx.beginPath();
  ctx.ellipse(fx * 1.1, R * 0.3 + fy * 0.9, R * 0.46, R * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cheek blush
  drawBlush(ctx, -R * 0.56 + fx, R * 0.56 + fx, R * 0.2 + fy, R * 0.24, R * 0.14, 0.34 + smile * 0.28 + cheekPuff * 0.16);

  // Eyes & eyebrows
  drawEye(ctx, -R * 0.38 + fx, -R * 0.06 + fy, R * 0.19, R * 0.21, blinkL, smile, yaw, pitch, '#5A341C', '#2B1508', '#3F220F', true, true);
  drawEye(ctx, R * 0.38 + fx, -R * 0.06 + fy, R * 0.19, R * 0.21, blinkR, smile, yaw, pitch, '#5A341C', '#2B1508', '#3F220F', true, false);
  drawBrow(ctx, -R * 0.39 + fx, -R * 0.38 + fy, R * 0.34, browL, browF, '#5C3116', Math.max(2.6, R * 0.07), true);
  drawBrow(ctx, R * 0.39 + fx, -R * 0.38 + fy, R * 0.34, browR, browF, '#5C3116', Math.max(2.6, R * 0.07), false);

  // Cute shiny bear nose
  ctx.fillStyle = '#3B1E10';
  ctx.beginPath();
  ctx.ellipse(fx * 1.18, R * 0.15 + fy * 1.05, R * 0.16, R * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.ellipse(fx * 1.18 - R * 0.05, R * 0.11 + fy * 1.05, R * 0.055, R * 0.03, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Animated talking mouth
  drawMouth(ctx, fx * 1.08, R * 0.4 + fy * 0.92, R * 0.44, jawOpen, smile, pucker, '#4A2511');
}

function drawPrincessHead(
  ctx: CanvasRenderingContext2D,
  R: number,
  fx: number,
  fy: number,
  bx: number,
  by: number,
  sway: number,
  earLag: number,
  blinkL: number,
  blinkR: number,
  browL: number,
  browR: number,
  browF: number,
  jawOpen: number,
  smile: number,
  pucker: number,
  cheekPuff: number,
  yaw: number,
  pitch: number,
  t: number
): void {
  // Back flowing auburn-chestnut hair with parallax sway
  const hairGrad = ctx.createLinearGradient(-R, -R, R, R * 1.4);
  hairGrad.addColorStop(0, '#9A3412');
  hairGrad.addColorStop(0.5, '#7C2D12');
  hairGrad.addColorStop(1, '#451A03');
  ctx.fillStyle = hairGrad;
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(sway * 0.16);
  ctx.beginPath();
  ctx.ellipse(-R * 0.72, R * 0.34, R * 0.56, R * 1.15, 0.12, 0, Math.PI * 2);
  ctx.ellipse(R * 0.72, R * 0.34, R * 0.56, R * 1.15, -0.12, 0, Math.PI * 2);
  ctx.ellipse(0, -R * 0.18, R * 1.12, R * 0.98, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Face oval with soft porcelain-peach shading
  const skin = ctx.createRadialGradient(-R * 0.22 + fx * 0.35, -R * 0.28, R * 0.12, 0, R * 0.08, R * 1.12);
  skin.addColorStop(0, '#FFE8D8');
  skin.addColorStop(0.7, '#F9CEB0');
  skin.addColorStop(1, '#E9AC8A');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(0, R * 0.04, R * (0.88 + cheekPuff * 0.05), R * 0.94, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#D49272';
  ctx.lineWidth = Math.max(1.8, R * 0.025);
  ctx.stroke();

  // Rosy cheek blush
  drawBlush(ctx, -R * 0.48 + fx, R * 0.48 + fx, R * 0.26 + fy, R * 0.22, R * 0.12, 0.36 + smile * 0.3);

  // Big glossy princess eyes
  drawEye(ctx, -R * 0.34 + fx, R * 0.0 + fy, R * 0.2, R * 0.23, blinkL, smile, yaw, pitch, '#38BDF8', '#1E3A8A', '#3B1E10', true, true);
  drawEye(ctx, R * 0.34 + fx, R * 0.0 + fy, R * 0.2, R * 0.23, blinkR, smile, yaw, pitch, '#38BDF8', '#1E3A8A', '#3B1E10', true, false);
  drawBrow(ctx, -R * 0.35 + fx, -R * 0.34 + fy, R * 0.32, browL, browF, '#7C2D12', Math.max(2.2, R * 0.05), true);
  drawBrow(ctx, R * 0.35 + fx, -R * 0.34 + fy, R * 0.32, browR, browF, '#7C2D12', Math.max(2.2, R * 0.05), false);

  // Tiny soft button nose
  ctx.strokeStyle = '#D48A6A';
  ctx.lineWidth = Math.max(1.8, R * 0.032);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(fx * 1.15, R * 0.22 + fy, R * 0.055, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();

  // Expressive glossy lips / talking mouth
  drawMouth(ctx, fx * 1.05, R * 0.48 + fy * 0.9, R * 0.44, jawOpen, smile, pucker, '#9F1239', '#E11D48');

  // Swept front glossy bangs
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.moveTo(-R * 0.96, -R * 0.12);
  ctx.quadraticCurveTo(-R * 0.65, -R * 1.08, 0, -R * 1.0);
  ctx.quadraticCurveTo(R * 0.68, -R * 1.08, R * 0.96, -R * 0.1);
  ctx.quadraticCurveTo(R * 0.52 + fx * 0.25, -R * 0.58, R * 0.1 + fx * 0.3, -R * 0.42);
  ctx.quadraticCurveTo(-R * 0.4 + fx * 0.2, -R * 0.62, -R * 0.96, -R * 0.12);
  ctx.closePath();
  ctx.fill();

  // Glossy hair highlight arc
  ctx.strokeStyle = 'rgba(255, 228, 196, 0.35)';
  ctx.lineWidth = Math.max(2, R * 0.065);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -R * 0.24, R * 0.68, Math.PI * 1.2, Math.PI * 1.62);
  ctx.stroke();

  // Sparkling golden tiara (spring-animated!)
  ctx.save();
  ctx.translate(fx * 0.35, -R * 0.82 + earLag * R * 0.08);
  ctx.rotate(sway * 0.08);
  const gold = ctx.createLinearGradient(-R * 0.5, 0, R * 0.5, -R * 0.55);
  gold.addColorStop(0, '#F59E0B');
  gold.addColorStop(0.5, '#FEF08A');
  gold.addColorStop(1, '#D97706');
  ctx.fillStyle = gold;
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = Math.max(1.6, R * 0.025);
  ctx.beginPath();
  ctx.moveTo(-R * 0.54, R * 0.05);
  ctx.lineTo(-R * 0.46, -R * 0.3);
  ctx.lineTo(-R * 0.2, -R * 0.09);
  ctx.lineTo(0, -R * 0.52);
  ctx.lineTo(R * 0.2, -R * 0.09);
  ctx.lineTo(R * 0.46, -R * 0.3);
  ctx.lineTo(R * 0.54, R * 0.05);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center ruby & twinkling sparkle
  ctx.fillStyle = '#F43F5E';
  ctx.beginPath();
  ctx.arc(0, -R * 0.16, R * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.globalAlpha = 0.65 + Math.sin(t * 5) * 0.35;
  drawSparkle(ctx, 0, -R * 0.52, R * 0.15);
  ctx.restore();
}

function drawCatHead(
  ctx: CanvasRenderingContext2D,
  R: number,
  fx: number,
  fy: number,
  bx: number,
  by: number,
  sway: number,
  earLag: number,
  blinkL: number,
  blinkR: number,
  browL: number,
  browR: number,
  browF: number,
  jawOpen: number,
  smile: number,
  pucker: number,
  cheekPuff: number,
  yaw: number,
  pitch: number,
  t: number
): void {
  // Twitchy triangular cat ears
  for (const dir of [-1, 1]) {
    const twitch = Math.sin(t * 1.4 + dir * 2) > 0.96 ? 0.16 : 0;
    ctx.save();
    ctx.translate(dir * R * 0.6 + bx, -R * 0.6 + by);
    ctx.rotate(dir * (0.28 + earLag * 0.26 + twitch) + sway * 0.18);
    ctx.fillStyle = '#F97316';
    ctx.strokeStyle = '#9A3412';
    ctx.lineWidth = Math.max(2, R * 0.036);
    ctx.beginPath();
    ctx.moveTo(-R * 0.32, R * 0.16);
    ctx.quadraticCurveTo(0, -R * 0.72, R * 0.32, R * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.moveTo(-R * 0.17, R * 0.1);
    ctx.quadraticCurveTo(0, -R * 0.42, R * 0.17, R * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Head fur
  const fur = ctx.createRadialGradient(-R * 0.2 + fx * 0.35, -R * 0.32, R * 0.12, 0, 0, R * 1.15);
  fur.addColorStop(0, '#FED7AA');
  fur.addColorStop(0.58, '#FB923C');
  fur.addColorStop(1, '#C2410C');
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, 0, R * (1.08 + cheekPuff * 0.06), R * 0.93, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9A3412';
  ctx.lineWidth = Math.max(2, R * 0.036);
  ctx.stroke();

  // Cream lower muzzle cheeks & forehead tabby stripes
  ctx.fillStyle = '#FFF7ED';
  ctx.beginPath();
  ctx.ellipse(fx * 0.9, R * 0.36 + fy * 0.7, R * 0.66, R * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#C2410C';
  for (const sx of [-0.22, 0, 0.22]) {
    drawRoundedRect(ctx, sx * R + fx * 0.3 - R * 0.04, -R * 0.86, R * 0.08, sx === 0 ? R * 0.26 : R * 0.18, R * 0.04);
    ctx.fill();
  }

  // Cheek blush
  drawBlush(ctx, -R * 0.56 + fx, R * 0.56 + fx, R * 0.24 + fy, R * 0.22, R * 0.12, 0.34 + smile * 0.26);

  // Cute cat eyes (amber-emerald!)
  drawEye(ctx, -R * 0.38 + fx, -R * 0.06 + fy, R * 0.2, R * 0.21, blinkL, smile, yaw, pitch, '#34D399', '#047857', '#431407', true, true);
  drawEye(ctx, R * 0.38 + fx, -R * 0.06 + fy, R * 0.2, R * 0.21, blinkR, smile, yaw, pitch, '#34D399', '#047857', '#431407', true, false);
  drawBrow(ctx, -R * 0.38 + fx, -R * 0.38 + fy, R * 0.3, browL, browF, '#7C2D12', Math.max(2.2, R * 0.055), true);
  drawBrow(ctx, R * 0.38 + fx, -R * 0.38 + fy, R * 0.3, browR, browF, '#7C2D12', Math.max(2.2, R * 0.055), false);

  // Pink heart-triangle nose
  ctx.fillStyle = '#FB7185';
  ctx.beginPath();
  ctx.moveTo(fx * 1.18 - R * 0.11, R * 0.13 + fy);
  ctx.lineTo(fx * 1.18 + R * 0.11, R * 0.13 + fy);
  ctx.lineTo(fx * 1.18, R * 0.26 + fy);
  ctx.closePath();
  ctx.fill();

  // Whiskers reacting subtly with smile
  ctx.strokeStyle = '#7C2D12';
  ctx.lineWidth = Math.max(1.6, R * 0.026);
  ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    for (const wy of [-0.05, 0.06, 0.17]) {
      ctx.beginPath();
      ctx.moveTo(fx + dir * R * 0.56, R * (0.24 + wy) + fy);
      ctx.lineTo(fx + dir * R * 1.12, R * (0.22 + wy * 1.9 - smile * 0.06) + fy);
      ctx.stroke();
    }
  }

  // Expressive cat mouth
  if (jawOpen < 0.08 && pucker < 0.5) {
    ctx.strokeStyle = '#431407';
    ctx.lineWidth = Math.max(2.3, R * 0.048);
    ctx.beginPath();
    ctx.moveTo(fx * 1.08, R * 0.26 + fy);
    ctx.lineTo(fx * 1.08, R * 0.36 + fy);
    ctx.moveTo(fx * 1.08 - R * 0.26 - smile * R * 0.08, R * (0.37 - smile * 0.06) + fy);
    ctx.quadraticCurveTo(fx * 1.08 - R * 0.12, R * (0.5 + smile * 0.08) + fy, fx * 1.08, R * 0.36 + fy);
    ctx.quadraticCurveTo(fx * 1.08 + R * 0.12, R * (0.5 + smile * 0.08) + fy, fx * 1.08 + R * 0.26 + smile * R * 0.08, R * (0.37 - smile * 0.06) + fy);
    ctx.stroke();
  } else {
    drawMouth(ctx, fx * 1.08, R * 0.38 + fy, R * 0.42, jawOpen, smile, pucker, '#431407');
  }
}

function drawBunnyHead(
  ctx: CanvasRenderingContext2D,
  R: number,
  fx: number,
  fy: number,
  bx: number,
  by: number,
  sway: number,
  earLag: number,
  blinkL: number,
  blinkR: number,
  browL: number,
  browR: number,
  browF: number,
  jawOpen: number,
  smile: number,
  pucker: number,
  cheekPuff: number,
  yaw: number,
  pitch: number
): void {
  // Tall spring-physics floppy bunny ears!
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * R * 0.42 + bx, -R * 0.72 + by);
    ctx.rotate(dir * (0.14 + earLag * 0.34) + sway * 0.32);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = Math.max(2, R * 0.036);
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.68, R * 0.28, R * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FBCFE8';
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.66, R * 0.14, R * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Soft snowy head
  const bunnyGrad = ctx.createRadialGradient(-R * 0.2 + fx * 0.3, -R * 0.3, R * 0.1, 0, 0, R * 1.15);
  bunnyGrad.addColorStop(0, '#FFFFFF');
  bunnyGrad.addColorStop(0.72, '#F1F5F9');
  bunnyGrad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = bunnyGrad;
  ctx.beginPath();
  ctx.ellipse(0, R * 0.02, R * (1.0 + cheekPuff * 0.07), R * 0.94, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = Math.max(2, R * 0.032);
  ctx.stroke();

  // Rosy bunny cheeks
  drawBlush(ctx, -R * 0.52 + fx, R * 0.52 + fx, R * 0.26 + fy, R * 0.24, R * 0.13, 0.38 + smile * 0.28);

  // Bright expressive eyes
  drawEye(ctx, -R * 0.36 + fx, -R * 0.02 + fy, R * 0.19, R * 0.22, blinkL, smile, yaw, pitch, '#C084FC', '#581C87', '#334155', true, true);
  drawEye(ctx, R * 0.36 + fx, -R * 0.02 + fy, R * 0.19, R * 0.22, blinkR, smile, yaw, pitch, '#C084FC', '#581C87', '#334155', true, false);
  drawBrow(ctx, -R * 0.36 + fx, -R * 0.34 + fy, R * 0.3, browL, browF, '#64748B', Math.max(2.2, R * 0.052), true);
  drawBrow(ctx, R * 0.36 + fx, -R * 0.34 + fy, R * 0.3, browR, browF, '#64748B', Math.max(2.2, R * 0.052), false);

  // Cute pink nose
  ctx.fillStyle = '#F472B6';
  ctx.beginPath();
  ctx.ellipse(fx * 1.18, R * 0.19 + fy, R * 0.12, R * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive mouth (with bunny buck tooth when talking!)
  drawMouth(ctx, fx * 1.08, R * 0.38 + fy, R * 0.42, jawOpen, smile, pucker, '#475569');
}

function drawRobotHead(
  ctx: CanvasRenderingContext2D,
  R: number,
  fx: number,
  fy: number,
  bx: number,
  by: number,
  sway: number,
  earLag: number,
  blinkL: number,
  blinkR: number,
  browL: number,
  browR: number,
  browF: number,
  jawOpen: number,
  smile: number,
  pucker: number,
  yaw: number,
  pitch: number,
  t: number
): void {
  // Bobbing glowing antenna
  ctx.save();
  ctx.translate(bx * 0.8, -R * 0.88 + by);
  ctx.rotate(sway * 0.38 + earLag * 0.18);
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = Math.max(3, R * 0.075);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -R * 0.48);
  ctx.stroke();

  const glow = 0.65 + Math.sin(t * 4.5) * 0.35;
  ctx.fillStyle = `rgba(56, 189, 248, ${(glow * 0.45).toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(0, -R * 0.56, R * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(0, -R * 0.56, R * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Side headphone ear pods
  for (const dir of [-1, 1]) {
    ctx.fillStyle = '#0284C7';
    drawRoundedRect(ctx, dir * R * 1.0 - R * 0.14 + bx * 0.5, -R * 0.26, R * 0.28, R * 0.58, R * 0.12);
    ctx.fill();
    ctx.fillStyle = '#7DD3FC';
    ctx.beginPath();
    ctx.arc(dir * R * 1.02 + bx * 0.5, R * 0.03, R * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glossy white/metallic helmet
  const shell = ctx.createLinearGradient(-R, -R, R, R);
  shell.addColorStop(0, '#FFFFFF');
  shell.addColorStop(0.6, '#E2E8F0');
  shell.addColorStop(1, '#94A3B8');
  ctx.fillStyle = shell;
  drawRoundedRect(ctx, -R * 0.98, -R * 0.88, R * 1.96, R * 1.72, R * 0.56);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = Math.max(2, R * 0.036);
  ctx.stroke();

  // Dark OLED visor screen
  ctx.fillStyle = '#0B1120';
  drawRoundedRect(ctx, -R * 0.82 + fx * 0.22, -R * 0.62 + fy * 0.22, R * 1.64, R * 1.18, R * 0.38);
  ctx.fill();
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = Math.max(2, R * 0.03);
  ctx.stroke();

  // Soft screen glass sheen
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.ellipse(-R * 0.32 + fx * 0.2, -R * 0.4 + fy * 0.2, R * 0.42, R * 0.14, -0.22, 0, Math.PI * 2);
  ctx.fill();

  // Glowing cyan LED eyes synced to blink!
  const drawLedEye = (ex: number, ey: number, bl: number, br: number) => {
    const b = clamp(bl, 0, 1);
    const open = clamp(1 - b * 0.9, 0.12, 1);
    ctx.save();
    ctx.translate(ex + yaw * R * 0.12, ey + pitch * R * 0.08 - br * R * 0.09);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    drawRoundedRect(ctx, -R * 0.23, -R * 0.23 * open, R * 0.46, R * 0.46 * open, R * 0.16);
    ctx.fill();
    ctx.fillStyle = '#38BDF8';
    drawRoundedRect(ctx, -R * 0.17, -R * 0.17 * open, R * 0.34, R * 0.34 * open, R * 0.12);
    ctx.fill();
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.arc(-R * 0.05, -R * 0.06 * open, R * 0.055 * open, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawLedEye(-R * 0.36 + fx * 0.65, -R * 0.08 + fy * 0.65, blinkL, browL - browF * 0.7);
  drawLedEye(R * 0.36 + fx * 0.65, -R * 0.08 + fy * 0.65, blinkR, browR - browF * 0.7);

  // Cute glowing cheek dots
  drawBlush(ctx, -R * 0.56 + fx * 0.6, R * 0.56 + fx * 0.6, R * 0.18 + fy * 0.5, R * 0.15, R * 0.08, 0.34 + smile * 0.25, '244, 114, 182');

  // Talking LED equalizer / smile mouth!
  ctx.save();
  ctx.translate(fx * 0.65, R * 0.3 + fy * 0.65);
  if (jawOpen < 0.09 && pucker < 0.5) {
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = Math.max(3, R * 0.07);
    ctx.lineCap = 'round';
    ctx.beginPath();
    const curve = lerp(R * 0.04, R * 0.22, smile);
    ctx.moveTo(-R * 0.26, -curve * 0.2);
    ctx.quadraticCurveTo(0, curve, R * 0.26, -curve * 0.2);
    ctx.stroke();
  } else {
    const bars = 5;
    const span = R * (0.62 - pucker * 0.22);
    ctx.fillStyle = '#34D399';
    for (let i = 0; i < bars; i++) {
      const f = i / (bars - 1);
      const centerWeight = 1 - Math.abs(f - 0.5) * 1.1;
      const bh = R * (0.08 + jawOpen * 0.32 * centerWeight * (0.75 + Math.sin(t * 16 + i * 1.6) * 0.25));
      const bxBar = -span * 0.5 + f * span - R * 0.04;
      drawRoundedRect(ctx, bxBar, -bh * 0.5, R * 0.08, bh, R * 0.04);
      ctx.fill();
    }
  }
  ctx.restore();
}

/* ---------------- 5 New Kids & Foundation Characters ---------------- */
function drawFoxHead(
  ctx: CanvasRenderingContext2D,
  R: number, fx: number, fy: number, bx: number, by: number, sway: number, earLag: number,
  blinkL: number, blinkR: number, browL: number, browR: number, browF: number,
  jawOpen: number, smile: number, pucker: number, cheekPuff: number, yaw: number, pitch: number
): void {
  // Tall pointed fox ears
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * R * 0.62 + bx, -R * 0.56 + by);
    ctx.rotate(dir * (0.3 + earLag * 0.25) + sway * 0.2);
    ctx.fillStyle = '#EA580C';
    ctx.strokeStyle = '#9A3412';
    ctx.lineWidth = Math.max(2, R * 0.036);
    ctx.beginPath();
    ctx.moveTo(-R * 0.34, R * 0.18);
    ctx.quadraticCurveTo(0, -R * 0.88, R * 0.34, R * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF7ED';
    ctx.beginPath();
    ctx.moveTo(-R * 0.18, R * 0.1);
    ctx.quadraticCurveTo(0, -R * 0.5, R * 0.18, R * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Head silhouette (warm ginger fox)
  const g = ctx.createRadialGradient(-R * 0.2 + fx * 0.3, -R * 0.3, R * 0.1, 0, 0, R * 1.15);
  g.addColorStop(0, '#FB923C');
  g.addColorStop(0.65, '#EA580C');
  g.addColorStop(1, '#9A3412');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, R * (1.1 + cheekPuff * 0.06), R * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cream cheek wings
  ctx.fillStyle = '#FFF7ED';
  ctx.beginPath();
  ctx.moveTo(-R * 1.06, R * 0.08);
  ctx.quadraticCurveTo(-R * 0.45 + fx * 0.6, R * 0.1 + fy * 0.4, fx * 0.9, R * 0.54 + fy * 0.7);
  ctx.quadraticCurveTo(0, R * 0.95, -R * 0.55, R * 0.65);
  ctx.quadraticCurveTo(-R * 1.0, R * 0.45, -R * 1.06, R * 0.08);
  ctx.moveTo(R * 1.06, R * 0.08);
  ctx.quadraticCurveTo(R * 0.45 + fx * 0.6, R * 0.1 + fy * 0.4, fx * 0.9, R * 0.54 + fy * 0.7);
  ctx.quadraticCurveTo(0, R * 0.95, R * 0.55, R * 0.65);
  ctx.quadraticCurveTo(R * 1.0, R * 0.45, R * 1.06, R * 0.08);
  ctx.fill();

  drawBlush(ctx, -R * 0.56 + fx, R * 0.56 + fx, R * 0.28 + fy, R * 0.22, R * 0.12, 0.32 + smile * 0.24);
  drawEye(ctx, -R * 0.38 + fx, -R * 0.04 + fy, R * 0.19, R * 0.21, blinkL, smile, yaw, pitch, '#F59E0B', '#78350F', '#431407', true, true);
  drawEye(ctx, R * 0.38 + fx, -R * 0.04 + fy, R * 0.19, R * 0.21, blinkR, smile, yaw, pitch, '#F59E0B', '#78350F', '#431407', true, false);
  drawBrow(ctx, -R * 0.38 + fx, -R * 0.36 + fy, R * 0.3, browL, browF, '#7C2D12', Math.max(2.2, R * 0.055), true);
  drawBrow(ctx, R * 0.38 + fx, -R * 0.36 + fy, R * 0.3, browR, browF, '#7C2D12', Math.max(2.2, R * 0.055), false);

  ctx.fillStyle = '#1E1B18';
  ctx.beginPath();
  ctx.ellipse(fx * 1.2, R * 0.22 + fy, R * 0.14, R * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  drawMouth(ctx, fx * 1.08, R * 0.44 + fy, R * 0.42, jawOpen, smile, pucker, '#431407');
}

function drawPenguinHead(
  ctx: CanvasRenderingContext2D,
  R: number, fx: number, fy: number, _bx: number, _by: number, sway: number, earLag: number,
  blinkL: number, blinkR: number, browL: number, browR: number, browF: number,
  jawOpen: number, smile: number, pucker: number, cheekPuff: number, yaw: number, pitch: number
): void {
  // Cute bobbing tuft
  ctx.save();
  ctx.translate(fx * 0.2, -R * 0.92 + earLag * R * 0.06);
  ctx.rotate(sway * 0.25);
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.ellipse(-R * 0.08, -R * 0.12, R * 0.08, R * 0.18, -0.35, 0, Math.PI * 2);
  ctx.ellipse(R * 0.08, -R * 0.1, R * 0.07, R * 0.15, 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Slate-navy penguin head
  const g = ctx.createRadialGradient(-R * 0.22, -R * 0.3, R * 0.12, 0, 0, R * 1.15);
  g.addColorStop(0, '#334155');
  g.addColorStop(0.7, '#1E293B');
  g.addColorStop(1, '#0F172A');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, R * (1.02 + cheekPuff * 0.05), R * 0.96, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp heart-shaped white face mask
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(-R * 0.3 + fx * 0.65, R * 0.12 + fy * 0.5, R * 0.44, R * 0.56, 0, 0, Math.PI * 2);
  ctx.ellipse(R * 0.3 + fx * 0.65, R * 0.12 + fy * 0.5, R * 0.44, R * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();

  drawBlush(ctx, -R * 0.54 + fx, R * 0.54 + fx, R * 0.24 + fy, R * 0.2, R * 0.11, 0.4 + smile * 0.26);
  drawEye(ctx, -R * 0.34 + fx, -R * 0.04 + fy, R * 0.18, R * 0.2, blinkL, smile, yaw, pitch, '#38BDF8', '#0F172A', '#0F172A', true, true);
  drawEye(ctx, R * 0.34 + fx, -R * 0.04 + fy, R * 0.18, R * 0.2, blinkR, smile, yaw, pitch, '#38BDF8', '#0F172A', '#0F172A', true, false);
  drawBrow(ctx, -R * 0.34 + fx, -R * 0.34 + fy, R * 0.28, browL, browF, '#0F172A', Math.max(2.4, R * 0.058), true);
  drawBrow(ctx, R * 0.34 + fx, -R * 0.34 + fy, R * 0.28, browR, browF, '#0F172A', Math.max(2.4, R * 0.058), false);

  // Expressive talking orange penguin beak!
  const beakOpen = clamp(jawOpen, 0, 1) * R * 0.24;
  ctx.save();
  ctx.translate(fx * 1.15, R * 0.26 + fy);
  const bw = R * (0.34 - pucker * 0.1);
  if (beakOpen > 2) {
    ctx.fillStyle = '#581C2F';
    ctx.beginPath();
    ctx.ellipse(0, beakOpen * 0.45, bw * 0.72, beakOpen * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#F59E0B';
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = Math.max(1.8, R * 0.028);
  ctx.beginPath();
  ctx.moveTo(-bw, 0);
  ctx.quadraticCurveTo(0, -R * 0.22, bw, 0);
  ctx.quadraticCurveTo(0, R * 0.08, -bw, 0);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#EA580C';
  ctx.beginPath();
  ctx.moveTo(-bw * 0.85, beakOpen);
  ctx.quadraticCurveTo(0, beakOpen + R * 0.24 + smile * R * 0.05, bw * 0.85, beakOpen);
  ctx.quadraticCurveTo(0, beakOpen - R * 0.02, -bw * 0.85, beakOpen);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawElephantHead(
  ctx: CanvasRenderingContext2D,
  R: number, fx: number, fy: number, bx: number, by: number, sway: number, earLag: number,
  blinkL: number, blinkR: number, browL: number, browR: number, browF: number,
  jawOpen: number, smile: number, pucker: number, cheekPuff: number, yaw: number, pitch: number
): void {
  // Huge floppy waving ears with spring lag
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * R * 0.78 + bx, -R * 0.02 + by);
    ctx.rotate(dir * (0.1 + earLag * 0.35 + sway * 0.24));
    ctx.fillStyle = '#94A3B8';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = Math.max(2, R * 0.032);
    ctx.beginPath();
    ctx.ellipse(dir * R * 0.42, 0, R * 0.56, R * 0.72, dir * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FBCFE8';
    ctx.beginPath();
    ctx.ellipse(dir * R * 0.36, R * 0.04, R * 0.34, R * 0.48, dir * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const g = ctx.createRadialGradient(-R * 0.2, -R * 0.3, R * 0.12, 0, 0, R * 1.15);
  g.addColorStop(0, '#CBD5E1');
  g.addColorStop(0.68, '#94A3B8');
  g.addColorStop(1, '#64748B');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, R * (1.02 + cheekPuff * 0.05), R * 0.94, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = Math.max(2, R * 0.032);
  ctx.stroke();

  drawBlush(ctx, -R * 0.56 + fx, R * 0.56 + fx, R * 0.24 + fy, R * 0.22, R * 0.12, 0.36 + smile * 0.28);
  drawEye(ctx, -R * 0.36 + fx, -R * 0.08 + fy, R * 0.18, R * 0.2, blinkL, smile, yaw, pitch, '#334155', '#0F172A', '#1E293B', true, true);
  drawEye(ctx, R * 0.36 + fx, -R * 0.08 + fy, R * 0.18, R * 0.2, blinkR, smile, yaw, pitch, '#334155', '#0F172A', '#1E293B', true, false);
  drawBrow(ctx, -R * 0.36 + fx, -R * 0.38 + fy, R * 0.3, browL, browF, '#334155', Math.max(2.4, R * 0.058), true);
  drawBrow(ctx, R * 0.36 + fx, -R * 0.38 + fy, R * 0.3, browR, browF, '#334155', Math.max(2.4, R * 0.058), false);

  // Expressive talking mouth slightly behind swaying trunk
  drawMouth(ctx, fx * 1.0, R * 0.48 + fy, R * 0.38, jawOpen, smile, pucker, '#334155');

  // Bouncy swaying trunk!
  ctx.save();
  ctx.translate(fx * 1.15, R * 0.18 + fy);
  ctx.rotate(sway * 0.35 + yaw * 0.18);
  ctx.fillStyle = '#94A3B8';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = Math.max(2, R * 0.032);
  ctx.beginPath();
  ctx.moveTo(-R * 0.22, -R * 0.04);
  ctx.quadraticCurveTo(-R * 0.18, R * 0.48, -R * 0.12 + sway * R * 0.22, R * 0.62 - jawOpen * R * 0.12);
  ctx.quadraticCurveTo(0, R * 0.72 - jawOpen * R * 0.12, R * 0.14 + sway * R * 0.22, R * 0.6 - jawOpen * R * 0.12);
  ctx.quadraticCurveTo(R * 0.18, R * 0.42, R * 0.22, -R * 0.04);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTeacherHead(
  ctx: CanvasRenderingContext2D,
  R: number, fx: number, fy: number, bx: number, by: number, _sway: number, _earLag: number,
  blinkL: number, blinkR: number, browL: number, browR: number, browF: number,
  jawOpen: number, smile: number, pucker: number, cheekPuff: number, yaw: number, pitch: number
): void {
  // Tailored teal silk hijab outer wrap (back layer with parallax)
  const hijabGrad = ctx.createLinearGradient(-R, -R, R, R);
  hijabGrad.addColorStop(0, '#14B8A6');
  hijabGrad.addColorStop(0.65, '#0D9488');
  hijabGrad.addColorStop(1, '#115E59');
  ctx.fillStyle = hijabGrad;
  ctx.beginPath();
  ctx.ellipse(bx * 0.4, R * 0.06 + by * 0.3, R * 1.12, R * 1.16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm peach face oval
  const skin = ctx.createRadialGradient(-R * 0.18 + fx * 0.3, -R * 0.22, R * 0.12, 0, R * 0.08, R * 1.0);
  skin.addColorStop(0, '#FFE8D6');
  skin.addColorStop(0.72, '#F7CBA9');
  skin.addColorStop(1, '#E3A47E');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(0, R * 0.06, R * (0.8 + cheekPuff * 0.05), R * 0.88, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle cream inner cap band
  ctx.fillStyle = '#CCFBF1';
  ctx.beginPath();
  ctx.ellipse(0, -R * 0.68, R * 0.68, R * 0.22, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  drawBlush(ctx, -R * 0.44 + fx, R * 0.44 + fx, R * 0.28 + fy, R * 0.2, R * 0.11, 0.34 + smile * 0.26);
  drawEye(ctx, -R * 0.31 + fx, R * 0.02 + fy, R * 0.17, R * 0.19, blinkL, smile, yaw, pitch, '#78350F', '#291206', '#3B1E10', true, true);
  drawEye(ctx, R * 0.31 + fx, R * 0.02 + fy, R * 0.17, R * 0.19, blinkR, smile, yaw, pitch, '#78350F', '#291206', '#3B1E10', true, false);
  drawBrow(ctx, -R * 0.31 + fx, -R * 0.3 + fy, R * 0.28, browL, browF, '#5C3116', Math.max(2.2, R * 0.048), true);
  drawBrow(ctx, R * 0.31 + fx, -R * 0.3 + fy, R * 0.28, browR, browF, '#5C3116', Math.max(2.2, R * 0.048), false);

  // Stylish rose-gold teacher glasses!
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = Math.max(2, R * 0.036);
  ctx.beginPath();
  ctx.ellipse(-R * 0.31 + fx, R * 0.02 + fy, R * 0.26, R * 0.24, 0, 0, Math.PI * 2);
  ctx.ellipse(R * 0.31 + fx, R * 0.02 + fy, R * 0.26, R * 0.24, 0, 0, Math.PI * 2);
  ctx.moveTo(-R * 0.05 + fx, R * 0.02 + fy);
  ctx.lineTo(R * 0.05 + fx, R * 0.02 + fy);
  ctx.stroke();

  // Gentle nose & talking mouth
  ctx.strokeStyle = '#D48A6A';
  ctx.lineWidth = Math.max(1.8, R * 0.03);
  ctx.beginPath();
  ctx.arc(fx * 1.1, R * 0.25 + fy, R * 0.05, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();

  drawMouth(ctx, fx * 1.02, R * 0.48 + fy * 0.9, R * 0.4, jawOpen, smile, pucker, '#9F1239', '#E11D48');
}

function drawSuperheroHead(
  ctx: CanvasRenderingContext2D,
  R: number, fx: number, fy: number, bx: number, by: number, sway: number, _earLag: number,
  blinkL: number, blinkR: number, browL: number, browR: number, browF: number,
  jawOpen: number, smile: number, pucker: number, cheekPuff: number, yaw: number, pitch: number, t: number
): void {
  // Hero spiky hair back
  ctx.save();
  ctx.translate(bx * 0.4, by * 0.3);
  ctx.rotate(sway * 0.1);
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.moveTo(-R * 0.96, -R * 0.05);
  ctx.lineTo(-R * 0.88, -R * 0.82);
  ctx.lineTo(-R * 0.35, -R * 1.14);
  ctx.lineTo(0, -R * 0.98);
  ctx.lineTo(R * 0.38, -R * 1.18);
  ctx.lineTo(R * 0.88, -R * 0.78);
  ctx.lineTo(R * 0.96, -R * 0.05);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Confident jaw face
  const skin = ctx.createRadialGradient(-R * 0.2, -R * 0.25, R * 0.12, 0, R * 0.08, R * 1.05);
  skin.addColorStop(0, '#FDE2C4');
  skin.addColorStop(0.7, '#F5C29B');
  skin.addColorStop(1, '#DC9F78');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(0, R * 0.04, R * (0.88 + cheekPuff * 0.04), R * 0.94, 0, 0, Math.PI * 2);
  ctx.fill();

  // Red superhero domino eye mask!
  ctx.fillStyle = '#DC2626';
  ctx.strokeStyle = '#991B1B';
  ctx.lineWidth = Math.max(2, R * 0.032);
  ctx.beginPath();
  ctx.moveTo(-R * 0.92 + fx * 0.3, -R * 0.08 + fy * 0.4);
  ctx.quadraticCurveTo(-R * 0.42 + fx * 0.5, -R * 0.34 + fy * 0.4, fx * 0.6, -R * 0.12 + fy * 0.4);
  ctx.quadraticCurveTo(R * 0.42 + fx * 0.5, -R * 0.34 + fy * 0.4, R * 0.92 + fx * 0.3, -R * 0.08 + fy * 0.4);
  ctx.quadraticCurveTo(R * 0.55 + fx * 0.5, R * 0.24 + fy * 0.4, fx * 0.6, R * 0.08 + fy * 0.4);
  ctx.quadraticCurveTo(-R * 0.55 + fx * 0.5, R * 0.24 + fy * 0.4, -R * 0.92 + fx * 0.3, -R * 0.08 + fy * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawEye(ctx, -R * 0.34 + fx, -R * 0.03 + fy, R * 0.18, R * 0.18, blinkL, smile, yaw, pitch, '#38BDF8', '#1D4ED8', '#FFFFFF', false, true);
  drawEye(ctx, R * 0.34 + fx, -R * 0.03 + fy, R * 0.18, R * 0.18, blinkR, smile, yaw, pitch, '#38BDF8', '#1D4ED8', '#FFFFFF', false, false);
  drawBrow(ctx, -R * 0.34 + fx, -R * 0.34 + fy, R * 0.3, browL, browF, '#0F172A', Math.max(2.6, R * 0.065), true);
  drawBrow(ctx, R * 0.34 + fx, -R * 0.34 + fy, R * 0.3, browR, browF, '#0F172A', Math.max(2.6, R * 0.065), false);

  drawMouth(ctx, fx * 1.04, R * 0.48 + fy, R * 0.44, jawOpen, smile, pucker, '#7C2D12');

  // Gleaming golden forehead star crest
  ctx.fillStyle = '#FACC15';
  ctx.globalAlpha = 0.85 + Math.sin(t * 4) * 0.15;
  drawSparkle(ctx, fx * 0.35, -R * 0.56, R * 0.18);
  ctx.globalAlpha = 1;
}

/**
 * Multi-layer Live Puppet renderer for any uploaded custom photo avatar (PNG/JPG/WebP).
 * Splits motion across head/body pivot, blinking eyelids/eyes, brows, and animated mouth!
 */
export function drawCustomPhotoAvatar(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  img: HTMLImageElement,
  settings: CustomAvatarSettings,
  expr: AvatarExpressionData
): void {
  const base = Math.min(w, h);
  const t = safe(expr.time, 0);
  const yaw = clamp(safe(expr.yaw, 0), -0.68, 0.68);
  const pitch = clamp(safe(expr.pitch, 0), -0.5, 0.5);
  const roll = clamp(safe(expr.roll, 0), -0.6, 0.6);
  const sway = clamp(safe(expr.sway, 0), -0.35, 0.35);
  const jawOpen = clamp(safe(expr.jawOpen, 0) * safe(settings.mouthSensitivity, 1.25), 0, 1);
  const smile = clamp(safe(expr.mouthSmile, 0), 0, 1);
  const pucker = clamp(safe(expr.mouthPucker, 0), 0, 1);
  const blinkL = clamp(safe(expr.eyeBlinkLeft, 0), 0, 1);
  const blinkR = clamp(safe(expr.eyeBlinkRight, 0), 0, 1);
  const browL = clamp(safe(expr.browRaiseLeft, 0), 0, 1);
  const browR = clamp(safe(expr.browRaiseRight, 0), 0, 1);
  const browF = clamp(safe(expr.browFurrow, 0), 0, 1);

  const scale = clamp(safe(expr.faceScale, 1) * safe(settings.faceScale, 1), 0.72, 1.45);
  const breath = Math.sin(t * 2.1) * base * 0.008;
  const talkBob = jawOpen * base * 0.015;
  const headSize = base * 0.76 * scale;
  const headX = clamp(safe(expr.cx, 0.5), 0.25, 0.75) * w;
  const headY =
    clamp(safe(expr.cy, 0.5) + safe(settings.headOffsetY, 0), 0.2, 0.78) * h +
    breath -
    talkBob * 0.45;

  // Soft 2.5D perspective squeeze & parallax
  const squashX = clamp(1 - Math.abs(yaw) * 0.14 + jawOpen * 0.025, 0.84, 1.06);
  const squashY = clamp(1 - Math.abs(pitch) * 0.08 + jawOpen * 0.045, 0.9, 1.1);
  const fx = yaw * headSize * 0.055;
  const fy = pitch * headSize * 0.04;

  ctx.save();
  ctx.translate(headX, headY + headSize * 0.34);
  ctx.rotate(roll + sway * 0.08);
  ctx.scale(squashX, squashY);
  ctx.translate(0, -headSize * 0.34);

  // Soft floating shadow halo for cutout depth
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.24)';
  ctx.shadowBlur = Math.max(8, headSize * 0.04);
  ctx.shadowOffsetY = Math.max(3, headSize * 0.018);
  ctx.drawImage(img, -headSize * 0.5, -headSize * 0.5, headSize, headSize);
  ctx.restore();

  // Animated Overlay Eyes + Blinking Eyelids + Brows
  if (settings.showAnimatedEyes) {
    const ey = (clamp(safe(settings.eyeY, 0.42), 0.26, 0.56) - 0.5) * headSize + fy;
    const esp = clamp(safe(settings.eyeSpacing, 0.21), 0.13, 0.34) * headSize;
    const erx = headSize * 0.072;
    const ery = headSize * 0.078;
    drawEye(ctx, -esp + fx, ey, erx, ery, blinkL, smile, yaw, pitch, '#38BDF8', '#1E3A8A', '#1E293B', true, true);
    drawEye(ctx, esp + fx, ey, erx, ery, blinkR, smile, yaw, pitch, '#38BDF8', '#1E3A8A', '#1E293B', true, false);
    drawBrow(ctx, -esp + fx, ey - headSize * 0.11, headSize * 0.13, browL, browF, '#3B1E10', Math.max(2.2, headSize * 0.018), true);
    drawBrow(ctx, esp + fx, ey - headSize * 0.11, headSize * 0.13, browR, browF, '#3B1E10', Math.max(2.2, headSize * 0.018), false);
  }

  // Animated Overlay Talking Mouth (with interior, upper teeth & pink tongue!)
  if (settings.showAnimatedMouth) {
    const my = (clamp(safe(settings.mouthY, 0.66), 0.48, 0.84) - 0.5) * headSize + fy * 1.1;
    drawMouth(ctx, fx * 1.05, my, headSize * 0.18, jawOpen, smile, pucker, '#7C2D12', '#E11D48');
  }

  ctx.restore();
}
