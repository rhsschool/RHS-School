import React, { useEffect, useRef } from 'react';
import { CursorEffectMode } from '../types/whiteboard';
import { getSmartBoardDpr } from '../utils/canvasPerf';

interface CursorEffectsLayerProps {
  mode: CursorEffectMode;
  turboMode: boolean;
  themeAccentColor?: string;
  scale?: number;
  customColor?: string;
}

interface TrailPoint {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  hue: number;
  vx?: number;
  vy?: number;
  size?: number;
  rot?: number;
  vrot?: number;
  shape?: 'tri' | 'sq' | 'hex' | 'star' | 'paw';
  isClick?: boolean;
}

const MAX_TRAIL_ITEMS = 180;

const CANVAS_MODES = new Set<CursorEffectMode>([
  'miniCursors',
  'ribbon',
  'neon',
  'stars',
  'ripples',
  'trailingDot',
  'glowRings',
  'butterflies',
  'bubbles',
  'fireflies',
  'magicDust',
  'geoBurst',
  'cat',
  'octopus',
]);

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  rot: number
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2 + rot;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  rot: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, -s * 1.4);
  ctx.quadraticCurveTo(s * 0.25, -s * 0.25, s * 1.4, 0);
  ctx.quadraticCurveTo(s * 0.25, s * 0.25, 0, s * 1.4);
  ctx.quadraticCurveTo(-s * 0.25, s * 0.25, -s * 1.4, 0);
  ctx.quadraticCurveTo(-s * 0.25, -s * 0.25, 0, -s * 1.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMiniPointerArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  fill: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size * 0.35, size * 1.25);
  ctx.lineTo(size * 0.62, size * 0.92);
  ctx.lineTo(size * 1.05, size * 1.32);
  ctx.lineTo(size * 1.22, size * 1.15);
  ctx.lineTo(size * 0.8, size * 0.74);
  ctx.lineTo(size * 1.2, size * 0.56);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.restore();
}

export const CursorEffectsLayer: React.FC<CursorEffectsLayerProps> = ({
  mode,
  turboMode,
  themeAccentColor,
  scale = 1,
  customColor = 'auto',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const trailRef = useRef<TrailPoint[]>([]);
  const mouseRef = useRef({ x: -250, y: -250, vx: 0, vy: 0, active: false });
  const compRef = useRef({ x: 200, y: 200, flip: false });
  const followerRef = useRef({ x: -250, y: -250 });
  const miniChainRef = useRef<Array<{ x: number; y: number; angle: number }>>([
    { x: -250, y: -250, angle: 0 },
    { x: -250, y: -250, angle: 0 },
    { x: -250, y: -250, angle: 0 },
    { x: -250, y: -250, angle: 0 },
  ]);
  const clickBoostRef = useRef(0);

  // Direct DOM refs so 60/120fps tracking causes ZERO React re-renders
  const laserRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const wandRef = useRef<HTMLDivElement>(null);
  const catWrapRef = useRef<HTMLDivElement>(null);
  const catTailRef = useRef<SVGPathElement>(null);
  const catEarLRef = useRef<SVGPathElement>(null);
  const catEarRRef = useRef<SVGPathElement>(null);
  const catPupilLRef = useRef<SVGCircleElement>(null);
  const catPupilRRef = useRef<SVGCircleElement>(null);
  const catMouthRef = useRef<SVGPathElement>(null);
  const catHeartRef = useRef<SVGTextElement>(null);

  const octoWrapRef = useRef<HTMLDivElement>(null);
  const octoTentacle1Ref = useRef<SVGPathElement>(null);
  const octoTentacle2Ref = useRef<SVGPathElement>(null);
  const octoTentacle3Ref = useRef<SVGPathElement>(null);
  const octoTentacle4Ref = useRef<SVGPathElement>(null);
  const octoPupilLRef = useRef<SVGCircleElement>(null);
  const octoPupilRRef = useRef<SVGCircleElement>(null);
  const octoMouthRef = useRef<SVGPathElement>(null);
  const octoStarRef = useRef<SVGTextElement>(null);
  const octoAntennaGlowRef = useRef<SVGCircleElement>(null);

  const resolvedSingleColor =
    customColor && customColor !== 'auto'
      ? customColor
      : themeAccentColor || undefined;

  const clampedScale = Math.max(0.6, Math.min(1.75, scale));

  useEffect(() => {
    if (mode === 'normal' || turboMode) return;

    const pushTrail = (pt: TrailPoint) => {
      trailRef.current.push(pt);
      if (trailRef.current.length > MAX_TRAIL_ITEMS) {
        trailRef.current.splice(0, trailRef.current.length - MAX_TRAIL_ITEMS);
      }
    };

    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - mouseRef.current.x;
      const dy = e.clientY - mouseRef.current.y;
      mouseRef.current = { x: e.clientX, y: e.clientY, vx: dx, vy: dy, active: true };

      if (mode === 'laserDot' && laserRef.current) {
        const half = 16 * clampedScale;
        laserRef.current.style.transform = `translate3d(${e.clientX - half}px, ${e.clientY - half}px, 0) scale(${clampedScale})`;
        laserRef.current.style.opacity = '1';
        return;
      }
      if (mode === 'haloSpotlight' && haloRef.current) {
        const half = 56 * clampedScale;
        haloRef.current.style.transform = `translate3d(${e.clientX - half}px, ${e.clientY - half}px, 0) scale(${clampedScale})`;
        haloRef.current.style.opacity = '1';
        return;
      }
      if (mode === 'pointerWand' && wandRef.current) {
        wandRef.current.style.transform = `translate3d(${e.clientX - 4}px, ${e.clientY - 4}px, 0) scale(${clampedScale})`;
        wandRef.current.style.opacity = '1';
        return;
      }

      const hue = (performance.now() * 0.16) % 360;

      if (mode === 'ribbon' || mode === 'neon') {
        pushTrail({ x: e.clientX, y: e.clientY, age: 0, maxAge: mode === 'ribbon' ? 28 : 24, hue });
      } else if (mode === 'stars') {
        if (Math.random() < 0.72) {
          pushTrail({
            x: e.clientX + (Math.random() - 0.5) * 16,
            y: e.clientY + (Math.random() - 0.5) * 14,
            age: 0,
            maxAge: 38,
            hue: (hue + Math.random() * 60) % 360,
            vx: (Math.random() - 0.5) * 1.5,
            vy: 0.7 + Math.random() * 1.6,
            size: (8 + Math.random() * 7) * clampedScale,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.12,
          });
        }
      } else if (mode === 'ripples') {
        const last = trailRef.current[trailRef.current.length - 1];
        if (!last || Math.hypot(last.x - e.clientX, last.y - e.clientY) > 26) {
          pushTrail({ x: e.clientX, y: e.clientY, age: 0, maxAge: 38, hue, size: 6 * clampedScale });
        }
      } else if (mode === 'glowRings') {
        const last = trailRef.current[trailRef.current.length - 1];
        if (!last || Math.hypot(last.x - e.clientX, last.y - e.clientY) > 22) {
          pushTrail({ x: e.clientX, y: e.clientY, age: 0, maxAge: 34, hue, size: 8 * clampedScale });
        }
      } else if (mode === 'butterflies') {
        if (Math.random() < 0.38) {
          pushTrail({
            x: e.clientX + (Math.random() - 0.5) * 18,
            y: e.clientY + (Math.random() - 0.5) * 18,
            age: 0,
            maxAge: 54,
            hue: (hue + Math.random() * 100) % 360,
            vx: (Math.random() - 0.5) * 2.1,
            vy: -0.7 - Math.random() * 1.2,
            size: (12 + Math.random() * 8) * clampedScale,
            rot: Math.random() * Math.PI * 2,
          });
        }
      } else if (mode === 'fireflies') {
        if (Math.random() < 0.45) {
          pushTrail({
            x: e.clientX + (Math.random() - 0.5) * 20,
            y: e.clientY + (Math.random() - 0.5) * 20,
            age: 0,
            maxAge: 56,
            hue: 65 + Math.random() * 90,
            vx: (Math.random() - 0.5) * 1.4,
            vy: (Math.random() - 0.5) * 1.4 - 0.3,
            size: (4.5 + Math.random() * 4.5) * clampedScale,
            rot: Math.random() * Math.PI * 2,
          });
        }
      } else if (mode === 'bubbles') {
        if (Math.random() < 0.55) {
          pushTrail({
            x: e.clientX + (Math.random() - 0.5) * 18,
            y: e.clientY + (Math.random() - 0.5) * 14,
            age: 0,
            maxAge: 48,
            hue: (hue + Math.random() * 80) % 360,
            vx: (Math.random() - 0.5) * 1.1,
            vy: -0.9 - Math.random() * 1.5,
            size: (6 + Math.random() * 10) * clampedScale,
          });
        }
      } else if (mode === 'magicDust') {
        for (let i = 0; i < 2; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 0.5 + Math.random() * 1.6;
          pushTrail({
            x: e.clientX + (Math.random() - 0.5) * 12,
            y: e.clientY + (Math.random() - 0.5) * 12,
            age: 0,
            maxAge: 32,
            hue: (45 + Math.random() * 260) % 360,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd + 0.35,
            size: (4 + Math.random() * 6.5) * clampedScale,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.14,
          });
        }
      } else if (mode === 'geoBurst') {
        const last = trailRef.current[trailRef.current.length - 1];
        if (!last || Math.hypot(last.x - e.clientX, last.y - e.clientY) > 16) {
          const shapes: Array<'tri' | 'sq' | 'hex' | 'star'> = ['tri', 'sq', 'hex', 'star'];
          pushTrail({
            x: e.clientX,
            y: e.clientY,
            age: 0,
            maxAge: 38,
            hue,
            vx: (Math.random() - 0.5) * 2.4,
            vy: (Math.random() - 0.5) * 2.4,
            size: (7 + Math.random() * 7) * clampedScale,
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 0.18,
            shape: shapes[Math.floor(Math.random() * shapes.length)],
          });
        }
      } else if (mode === 'cat') {
        const last = trailRef.current[trailRef.current.length - 1];
        if (!last || Math.hypot(last.x - e.clientX, last.y - e.clientY) > 44) {
          pushTrail({
            x: e.clientX,
            y: e.clientY,
            age: 0,
            maxAge: 40,
            hue: 26,
            size: 5 * clampedScale,
            rot: Math.atan2(dy, dx) + Math.PI / 2,
            shape: 'paw',
          });
        }
      } else if (mode === 'octopus') {
        if (Math.random() < 0.25) {
          pushTrail({
            x: e.clientX + (Math.random() - 0.5) * 24,
            y: e.clientY + (Math.random() - 0.5) * 24,
            age: 0,
            maxAge: 42,
            hue: 265 + Math.random() * 60,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -0.4 - Math.random() * 0.6,
            size: (4 + Math.random() * 4) * clampedScale,
            rot: Math.random() * Math.PI,
            vrot: 0.08,
          });
        }
      }
    };

    const onDown = (e: PointerEvent) => {
      clickBoostRef.current = 24;
      const hue = (performance.now() * 0.25) % 360;
      if (mode === 'trailingDot' || mode === 'glowRings' || mode === 'ripples' || mode === 'neon') {
        pushTrail({
          x: e.clientX,
          y: e.clientY,
          age: 0,
          maxAge: 36,
          hue,
          size: 10 * clampedScale,
          isClick: true,
        });
      } else if (mode === 'miniCursors') {
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          pushTrail({
            x: e.clientX,
            y: e.clientY,
            age: 0,
            maxAge: 30,
            hue: (hue + i * 50) % 360,
            vx: Math.cos(ang) * 3.1,
            vy: Math.sin(ang) * 3.1,
            rot: ang - Math.PI / 2,
            size: 11 * clampedScale,
            isClick: true,
          });
        }
      } else if (mode === 'magicDust' || mode === 'stars' || mode === 'butterflies' || mode === 'octopus' || mode === 'fireflies') {
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          pushTrail({
            x: e.clientX,
            y: e.clientY,
            age: 0,
            maxAge: 38,
            hue: (hue + i * 35) % 360,
            vx: Math.cos(ang) * 2.8,
            vy: Math.sin(ang) * 2.8,
            size: 9 * clampedScale,
            rot: ang,
            vrot: 0.12,
            isClick: true,
          });
        }
      } else if (mode === 'geoBurst') {
        const shapes: Array<'tri' | 'sq' | 'hex' | 'star'> = ['tri', 'sq', 'hex', 'star'];
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          pushTrail({
            x: e.clientX,
            y: e.clientY,
            age: 0,
            maxAge: 42,
            hue: (hue + i * 48) % 360,
            vx: Math.cos(ang) * 3.1,
            vy: Math.sin(ang) * 3.1,
            size: 10 * clampedScale,
            rot: ang,
            vrot: 0.15,
            shape: shapes[i % shapes.length],
            isClick: true,
          });
        }
      } else if (mode === 'bubbles') {
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          pushTrail({
            x: e.clientX + Math.cos(ang) * 10,
            y: e.clientY + Math.sin(ang) * 10,
            age: 0,
            maxAge: 44,
            hue: (hue + i * 60) % 360,
            vx: Math.cos(ang) * 1.9,
            vy: -1.4 - Math.random(),
            size: (9 + Math.random() * 6) * clampedScale,
            isClick: true,
          });
        }
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [mode, turboMode, clampedScale]);

  useEffect(() => {
    trailRef.current = [];
    if (
      mode === 'normal' ||
      mode === 'laserDot' ||
      mode === 'haloSpotlight' ||
      mode === 'pointerWand' ||
      turboMode
    ) {
      return;
    }
    let raf = 0;
    let tickStep = 0;

    const tick = () => {
      tickStep += 1;
      if (clickBoostRef.current > 0) {
        clickBoostRef.current -= 1;
      }

      // 1) Update Cat / Space Octopus companions smoothly via direct DOM & SVG attribute mutation
      if (mode === 'cat' || mode === 'octopus') {
        const mx = mouseRef.current.x;
        const my = mouseRef.current.y;
        if (mx > -100 && my > -100) {
          const targetX = mx + 26 * clampedScale;
          const targetY = my + 24 * clampedScale;
          const dx = targetX - compRef.current.x;
          const dy = targetY - compRef.current.y;
          compRef.current.x += dx * 0.16;
          compRef.current.y += dy * 0.16;
          if (Math.abs(dx) > 3) compRef.current.flip = dx < 0;

          const edx = mx - (compRef.current.x + 28 * clampedScale);
          const edy = my - (compRef.current.y + 28 * clampedScale);
          const eLen = Math.max(1, Math.hypot(edx, edy));
          const eyeX = Math.max(-2.3, Math.min(2.3, (edx / eLen) * 2.3));
          const eyeY = Math.max(-2.3, Math.min(2.3, (edy / eLen) * 2.3));
          const phase = tickStep * 0.15;
          const speed = Math.min(18, Math.hypot(dx, dy));
          const excited = clickBoostRef.current > 0;
          const jumpY = excited ? -Math.sin((clickBoostRef.current / 24) * Math.PI) * 11 : Math.sin(phase * 0.7) * 2;

          if (mode === 'cat' && catWrapRef.current) {
            catWrapRef.current.style.opacity = '1';
            catWrapRef.current.style.transform = `translate3d(${compRef.current.x}px, ${compRef.current.y + jumpY}px, 0) scale(${clampedScale}) scaleX(${compRef.current.flip ? -1 : 1})`;

            const tailWag = Math.sin(phase * 1.35) * 7.5;
            const earTwitch = Math.sin(phase * 2.1) * 1.5;
            catTailRef.current?.setAttribute(
              'd',
              `M48 44 Q ${58 + tailWag * 0.5} ${34 - Math.abs(tailWag) * 0.3} ${54 + tailWag} 22`
            );
            catEarLRef.current?.setAttribute('d', `M16 24 L${12 + earTwitch} 7 L26 18 Z`);
            catEarRRef.current?.setAttribute('d', `M48 24 L${52 - earTwitch} 7 L38 18 Z`);
            const pupilShiftX = compRef.current.flip ? -eyeX : eyeX;
            catPupilLRef.current?.setAttribute('cx', String(25 + pupilShiftX));
            catPupilLRef.current?.setAttribute('cy', String(31 + eyeY));
            catPupilRRef.current?.setAttribute('cx', String(39 + pupilShiftX));
            catPupilRRef.current?.setAttribute('cy', String(31 + eyeY));
            catMouthRef.current?.setAttribute(
              'd',
              excited ? 'M26 42 Q32 49 38 42' : 'M26 42 Q32 45 38 42'
            );
            if (catHeartRef.current) {
              catHeartRef.current.style.opacity = excited ? '1' : '0';
            }
          } else if (mode === 'octopus' && octoWrapRef.current) {
            octoWrapRef.current.style.opacity = '1';
            octoWrapRef.current.style.transform = `translate3d(${compRef.current.x}px, ${compRef.current.y + jumpY}px, 0) scale(${clampedScale})`;
            const waveA = Math.sin(phase) * (2.6 + speed * 0.35);
            const waveB = Math.cos(phase * 1.15) * (2.6 + speed * 0.35);
            octoTentacle1Ref.current?.setAttribute('d', `M18 39 Q ${10 + waveA} 49 ${16 - waveB} 58`);
            octoTentacle2Ref.current?.setAttribute('d', `M25 41 Q ${21 + waveB} 52 ${26 + waveA} 60`);
            octoTentacle3Ref.current?.setAttribute('d', `M39 41 Q ${43 - waveB} 52 ${38 - waveA} 60`);
            octoTentacle4Ref.current?.setAttribute('d', `M46 39 Q ${54 - waveA} 49 ${48 + waveB} 58`);
            octoPupilLRef.current?.setAttribute('cx', String(26 + eyeX));
            octoPupilLRef.current?.setAttribute('cy', String(27 + eyeY));
            octoPupilRRef.current?.setAttribute('cx', String(38 + eyeX));
            octoPupilRRef.current?.setAttribute('cy', String(27 + eyeY));
            octoMouthRef.current?.setAttribute(
              'd',
              excited ? 'M26 34 Q32 40 38 34' : 'M27 34 Q32 37 37 34'
            );
            if (octoStarRef.current) {
              octoStarRef.current.style.opacity = excited ? '1' : '0';
            }
            if (octoAntennaGlowRef.current) {
              octoAntennaGlowRef.current.setAttribute('r', String(3 + Math.sin(phase * 2) * 0.8));
            }
          }
        }
      }

      // 2) Render high-DPI Canvas particles & trails
      const canvas = canvasRef.current;
      if (canvas) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const dpr = getSmartBoardDpr(w, h, turboMode);
        const tw = Math.round(w * dpr);
        const th = Math.round(h * dpr);
        if (canvas.width !== tw || canvas.height !== th) {
          canvas.width = tw;
          canvas.height = th;
          canvas.dataset.cleared = '';
        }
        const isStaticCursorMode =
          mode === 'miniCursors' || mode === 'trailingDot' || mode === 'cat' || mode === 'octopus';
        if (!isStaticCursorMode && trailRef.current.length === 0) {
          if (!canvas.dataset.cleared) {
            const c = canvas.getContext('2d');
            if (c) {
              c.setTransform(1, 0, 0, 1, 0, 0);
              c.clearRect(0, 0, canvas.width, canvas.height);
            }
            canvas.dataset.cleared = '1';
          }
          raf = requestAnimationFrame(tick);
          return;
        }
        canvas.dataset.cleared = '';
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);
          const next: TrailPoint[] = [];

          if (mode === 'miniCursors') {
            const mx = mouseRef.current.x;
            const my = mouseRef.current.y;
            if (mx > -80 && my > -80) {
              const chain = miniChainRef.current;
              const palette = ['#6366F1', '#0EA5E9', '#10B981', '#F59E0B'];
              for (let i = 0; i < chain.length; i++) {
                const target = i === 0 ? { x: mx, y: my } : chain[i - 1];
                if (chain[i].x < -100) {
                  chain[i].x = target.x;
                  chain[i].y = target.y;
                }
                const lag = 0.28 - i * 0.035;
                const dx = target.x - chain[i].x;
                const dy = target.y - chain[i].y;
                chain[i].x += dx * lag;
                chain[i].y += dy * lag;
                if (Math.hypot(dx, dy) > 0.6) {
                  chain[i].angle = Math.atan2(dy, dx) - Math.PI * 0.65;
                }
                const fill = resolvedSingleColor || palette[i % palette.length];
                const size = (13 - i * 1.7) * clampedScale;
                const offsetDist = (i + 1) * 4;
                drawMiniPointerArrow(
                  ctx,
                  chain[i].x + offsetDist,
                  chain[i].y + offsetDist,
                  size,
                  chain[i].angle * 0.15,
                  fill,
                  0.92 - i * 0.16
                );
              }
            }
            for (const p of trailRef.current) {
              p.age += 1;
              p.x += p.vx || 0;
              p.y += p.vy || 0;
              if (p.age < p.maxAge) {
                next.push(p);
                const alpha = 1 - p.age / p.maxAge;
                drawMiniPointerArrow(
                  ctx,
                  p.x,
                  p.y,
                  p.size || 10,
                  p.rot || 0,
                  resolvedSingleColor || `hsl(${p.hue}, 90%, 58%)`,
                  alpha
                );
              }
            }
          } else if (mode === 'trailingDot') {
            const mx = mouseRef.current.x;
            const my = mouseRef.current.y;
            if (followerRef.current.x < -100 && mx > 0) {
              followerRef.current = { x: mx, y: my };
            }
            followerRef.current.x += (mx - followerRef.current.x) * 0.18;
            followerRef.current.y += (my - followerRef.current.y) * 0.18;
            const fx = followerRef.current.x;
            const fy = followerRef.current.y;

            if (mx > -50 && my > -50) {
              const accent = resolvedSingleColor || '#0EA5E9';
              ctx.save();
              ctx.strokeStyle = accent;
              ctx.globalAlpha = 0.28;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(mx, my);
              ctx.lineTo(fx, fy);
              ctx.stroke();

              const auraR = 23 * clampedScale;
              const aura = ctx.createRadialGradient(fx, fy, 2, fx, fy, auraR);
              aura.addColorStop(0, accent);
              aura.addColorStop(1, 'rgba(14, 165, 233, 0)');
              ctx.globalAlpha = 0.6;
              ctx.fillStyle = aura;
              ctx.beginPath();
              ctx.arc(fx, fy, auraR, 0, Math.PI * 2);
              ctx.fill();

              ctx.globalAlpha = 0.96;
              ctx.fillStyle = accent;
              ctx.beginPath();
              ctx.arc(fx, fy, (clickBoostRef.current > 0 ? 9.5 : 7.2) * clampedScale, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.restore();
            }
            for (const p of trailRef.current) {
              p.age += 1;
              if (p.age < p.maxAge) {
                next.push(p);
                ctx.save();
                ctx.globalAlpha = (1 - p.age / p.maxAge) * 0.85;
                ctx.strokeStyle = resolvedSingleColor || '#0EA5E9';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(p.x, p.y, (8 + p.age * 1.9) * clampedScale, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              }
            }
          } else if (mode === 'ribbon' || mode === 'neon') {
            const pts = trailRef.current;
            for (let i = 0; i < pts.length; i++) {
              pts[i].age += 1;
              if (pts[i].age < pts[i].maxAge) next.push(pts[i]);
            }

            // Live neon halo tracking pointer directly
            if (mode === 'neon' && mouseRef.current.x > -50 && mouseRef.current.y > -50) {
              const neonColor = resolvedSingleColor || '#22D3EE';
              const pulse = 1 + Math.sin(tickStep * 0.18) * 0.14;
              ctx.save();
              ctx.strokeStyle = neonColor;
              ctx.shadowColor = neonColor;
              ctx.shadowBlur = 18 * clampedScale;
              ctx.lineWidth = 2.6 * clampedScale;
              ctx.globalAlpha = 0.9;
              ctx.beginPath();
              ctx.arc(mouseRef.current.x, mouseRef.current.y, 16 * clampedScale * pulse, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            if (next.length > 1) {
              for (let i = 1; i < next.length; i++) {
                const p0 = next[i - 1];
                const p1 = next[i];
                const alpha = 1 - p1.age / p1.maxAge;
                if (p1.isClick) {
                  ctx.save();
                  ctx.globalAlpha = alpha * 0.85;
                  ctx.strokeStyle = resolvedSingleColor || '#22D3EE';
                  ctx.shadowColor = resolvedSingleColor || '#22D3EE';
                  ctx.shadowBlur = 14;
                  ctx.lineWidth = 3;
                  ctx.beginPath();
                  ctx.arc(p1.x, p1.y, (8 + p1.age * 2) * clampedScale, 0, Math.PI * 2);
                  ctx.stroke();
                  ctx.restore();
                  continue;
                }
                const midX = (p0.x + p1.x) * 0.5;
                const midY = (p0.y + p1.y) * 0.5;
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                if (mode === 'neon') {
                  const nColor = resolvedSingleColor || `hsl(${p1.hue}, 95%, 60%)`;
                  ctx.strokeStyle = nColor;
                  ctx.shadowColor = nColor;
                  ctx.shadowBlur = 18 * clampedScale;
                  ctx.lineWidth = Math.max(2.5, 11 * clampedScale * alpha);
                  ctx.beginPath();
                  ctx.moveTo(p0.x, p0.y);
                  ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
                  ctx.lineTo(p1.x, p1.y);
                  ctx.stroke();

                  // White-hot plasma core
                  ctx.shadowBlur = 0;
                  ctx.strokeStyle = '#FFFFFF';
                  ctx.globalAlpha = alpha * 0.72;
                  ctx.lineWidth = Math.max(1, 3.2 * clampedScale * alpha);
                  ctx.stroke();
                } else {
                  const rColor = resolvedSingleColor || `hsl(${p1.hue}, 92%, 58%)`;
                  ctx.strokeStyle = rColor;
                  ctx.lineWidth = Math.max(2, 13 * clampedScale * alpha);
                  ctx.beginPath();
                  ctx.moveTo(p0.x, p0.y);
                  ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
                  ctx.lineTo(p1.x, p1.y);
                  ctx.stroke();

                  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
                  ctx.lineWidth = Math.max(1, 3.5 * clampedScale * alpha);
                  ctx.stroke();
                }
                ctx.restore();
              }
            }
          } else if (mode === 'stars') {
            for (const p of trailRef.current) {
              p.age += 1;
              p.x += p.vx || 0;
              p.y += p.vy || 0;
              p.vy = (p.vy || 0) + 0.04;
              p.rot = (p.rot || 0) + (p.vrot || 0);
              if (p.age < p.maxAge) {
                next.push(p);
                const alpha = 1 - p.age / p.maxAge;
                const rad = (p.size || 10) * (0.65 + alpha * 0.45);
                const col = resolvedSingleColor || `hsl(${p.hue}, 96%, 60%)`;
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.fillStyle = col;
                ctx.shadowColor = col;
                ctx.shadowBlur = 8;
                drawFivePointStar(ctx, p.x, p.y, rad, rad * 0.45, p.rot || 0);
                ctx.fill();
                ctx.fillStyle = '#FFFFFF';
                ctx.globalAlpha = alpha * 0.65;
                drawFivePointStar(ctx, p.x, p.y, rad * 0.42, rad * 0.2, p.rot || 0);
                ctx.fill();
                ctx.restore();
              }
            }
          } else if (mode === 'ripples' || mode === 'glowRings') {
            if (mode === 'glowRings' && mouseRef.current.x > -50 && mouseRef.current.y > -50) {
              const liveCol = resolvedSingleColor || `hsl(${(tickStep * 2) % 360}, 92%, 62%)`;
              const pulse = 1 + Math.sin(tickStep * 0.16) * 0.12;
              ctx.save();
              ctx.globalAlpha = 0.65;
              ctx.strokeStyle = liveCol;
              ctx.shadowColor = liveCol;
              ctx.shadowBlur = 12;
              ctx.lineWidth = 2 * clampedScale;
              ctx.beginPath();
              ctx.arc(mouseRef.current.x, mouseRef.current.y, 15 * clampedScale * pulse, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
            for (const p of trailRef.current) {
              p.age += 1;
              if (p.age < p.maxAge) {
                next.push(p);
                const progress = p.age / p.maxAge;
                ctx.save();
                ctx.globalAlpha = (1 - progress) * (mode === 'glowRings' ? 0.85 : 0.72);
                const col = resolvedSingleColor || (mode === 'glowRings' ? `hsl(${p.hue}, 92%, 60%)` : '#0284C7');
                if (mode === 'glowRings') {
                  ctx.strokeStyle = col;
                  ctx.shadowColor = col;
                  ctx.shadowBlur = 12;
                  ctx.lineWidth = (p.isClick ? 3.5 : 2.5) * clampedScale;
                  ctx.beginPath();
                  ctx.arc(p.x, p.y, (7 + p.age * (p.isClick ? 2.1 : 1.35)) * clampedScale, 0, Math.PI * 2);
                  ctx.stroke();
                  ctx.beginPath();
                  ctx.globalAlpha *= 0.5;
                  ctx.arc(p.x, p.y, (4 + p.age * 0.75) * clampedScale, 0, Math.PI * 2);
                  ctx.stroke();
                } else {
                  ctx.strokeStyle = col;
                  ctx.lineWidth = 2 * clampedScale;
                  ctx.beginPath();
                  ctx.arc(p.x, p.y, (6 + p.age * 1.45) * clampedScale, 0, Math.PI * 2);
                  ctx.stroke();
                }
                ctx.restore();
              }
            }
          } else if (mode === 'butterflies') {
            for (const p of trailRef.current) {
              p.age += 1;
              p.x += (p.vx || 0) + Math.sin(p.age * 0.25) * 0.7;
              p.y += p.vy || -0.8;
              if (p.age < p.maxAge) {
                next.push(p);
                const alpha = 1 - p.age / p.maxAge;
                const flap = 0.55 + Math.abs(Math.sin(p.age * 0.45)) * 0.55;
                const r = (p.size || 14) * 0.5;
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.translate(p.x, p.y);
                ctx.rotate(Math.sin(p.age * 0.15) * 0.25);
                ctx.scale(flap, 1);
                ctx.fillStyle = resolvedSingleColor || `hsl(${p.hue}, 88%, 62%)`;
                ctx.beginPath();
                ctx.ellipse(-r * 0.6, -r * 0.2, r * 0.8, r * 0.55, -0.4, 0, Math.PI * 2);
                ctx.ellipse(-r * 0.45, r * 0.45, r * 0.55, r * 0.4, 0.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.ellipse(r * 0.6, -r * 0.2, r * 0.8, r * 0.55, 0.4, 0, Math.PI * 2);
                ctx.ellipse(r * 0.45, r * 0.45, r * 0.55, r * 0.4, -0.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#FEF08A';
                ctx.beginPath();
                ctx.ellipse(0, 0, 1.8, r * 0.7, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              }
            }
          } else if (mode === 'fireflies') {
            for (const p of trailRef.current) {
              p.age += 1;
              p.x += (p.vx || 0) + Math.cos(p.age * 0.14 + (p.rot || 0)) * 0.75;
              p.y += (p.vy || 0) + Math.sin(p.age * 0.16) * 0.6;
              if (p.age < p.maxAge) {
                next.push(p);
                const alpha = 1 - p.age / p.maxAge;
                const blink = 0.55 + 0.45 * Math.sin(p.age * 0.35 + (p.rot || 0));
                const r = (p.size || 6) * blink;
                const col = resolvedSingleColor || `hsl(${p.hue}, 96%, 64%)`;
                ctx.save();
                ctx.globalAlpha = alpha * blink;
                const glow = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 3.1);
                glow.addColorStop(0, '#FFFFFF');
                glow.addColorStop(0.35, col);
                glow.addColorStop(1, 'rgba(132, 204, 22, 0)');
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(p.x, p.y, r * 3.1, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              }
            }
          } else if (mode === 'bubbles') {
            for (const p of trailRef.current) {
              p.age += 1;
              p.x += (p.vx || 0) + Math.sin(p.age * 0.18) * 0.45;
              p.y += p.vy || -1;
              if (p.age < p.maxAge) {
                next.push(p);
                const alpha = 1 - p.age / p.maxAge;
                const rad = (p.size || 10) * (0.75 + (p.age / p.maxAge) * 0.45);
                ctx.save();
                ctx.globalAlpha = alpha * 0.85;
                const bg = ctx.createRadialGradient(
                  p.x - rad * 0.3,
                  p.y - rad * 0.3,
                  rad * 0.1,
                  p.x,
                  p.y,
                  rad
                );
                bg.addColorStop(0, 'rgba(255,255,255,0.65)');
                bg.addColorStop(0.55, `hsla(${p.hue}, 90%, 72%, 0.18)`);
                bg.addColorStop(1, `hsla(${(p.hue + 60) % 360}, 95%, 68%, 0.55)`);
                ctx.fillStyle = bg;
                ctx.beginPath();
                ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = resolvedSingleColor || `hsla(${p.hue}, 90%, 78%, 0.9)`;
                ctx.lineWidth = 1.4;
                ctx.stroke();
                ctx.fillStyle = 'rgba(255,255,255,0.82)';
                ctx.beginPath();
                ctx.arc(p.x - rad * 0.35, p.y - rad * 0.35, Math.max(1.5, rad * 0.18), 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              }
            }
          } else if (mode === 'magicDust') {
            for (const p of trailRef.current) {
              p.age += 1;
              p.x += p.vx || 0;
              p.y += p.vy || 0;
              p.rot = (p.rot || 0) + (p.vrot || 0);
              if (p.age < p.maxAge) {
                next.push(p);
                const alpha = 1 - p.age / p.maxAge;
                const s = (p.size || 6) * alpha;
                const col = resolvedSingleColor || `hsl(${p.hue}, 96%, 68%)`;
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.fillStyle = col;
                ctx.shadowColor = col;
                ctx.shadowBlur = 8;
                drawFourPointSparkle(ctx, p.x, p.y, s, p.rot || 0);
                ctx.restore();
              }
            }
          } else if (mode === 'geoBurst') {
            for (const p of trailRef.current) {
              p.age += 1;
              p.x += p.vx || 0;
              p.y += p.vy || 0;
              p.rot = (p.rot || 0) + (p.vrot || 0);
              if (p.age < p.maxAge) {
                next.push(p);
                const alpha = 1 - p.age / p.maxAge;
                const r = p.size || 9;
                ctx.save();
                ctx.globalAlpha = alpha * 0.9;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot || 0);
                ctx.strokeStyle = resolvedSingleColor || `hsl(${p.hue}, 88%, 55%)`;
                ctx.fillStyle = resolvedSingleColor ? `${resolvedSingleColor}40` : `hsla(${p.hue}, 88%, 62%, 0.28)`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                if (p.shape === 'tri') {
                  for (let i = 0; i < 3; i++) {
                    const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
                    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
                    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
                  }
                  ctx.closePath();
                } else if (p.shape === 'hex') {
                  for (let i = 0; i < 6; i++) {
                    const a = (i * Math.PI * 2) / 6;
                    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
                    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
                  }
                  ctx.closePath();
                } else if (p.shape === 'star') {
                  for (let i = 0; i < 10; i++) {
                    const a = (i * Math.PI) / 5 - Math.PI / 2;
                    const rad = i % 2 === 0 ? r : r * 0.45;
                    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
                    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
                  }
                  ctx.closePath();
                } else {
                  ctx.rect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
                }
                ctx.fill();
                ctx.stroke();
                ctx.restore();
              }
            }
          } else if (mode === 'cat') {
            for (const p of trailRef.current) {
              p.age += 1;
              if (p.age < p.maxAge) {
                next.push(p);
                const alpha = (1 - p.age / p.maxAge) * 0.55;
                if (p.shape === 'paw') {
                  const s = p.size || 5;
                  ctx.save();
                  ctx.globalAlpha = alpha;
                  ctx.translate(p.x, p.y);
                  ctx.rotate(p.rot || 0);
                  ctx.fillStyle = resolvedSingleColor || '#EA580C';
                  ctx.beginPath();
                  ctx.ellipse(0, s * 0.35, s * 0.75, s * 0.58, 0, 0, Math.PI * 2);
                  ctx.fill();
                  [-0.65, -0.22, 0.22, 0.65].forEach((ox, idx) => {
                    const oy = idx === 1 || idx === 2 ? -s * 0.62 : -s * 0.36;
                    ctx.beginPath();
                    ctx.arc(ox * s * 1.15, oy, s * 0.26, 0, Math.PI * 2);
                    ctx.fill();
                  });
                  ctx.restore();
                } else {
                  p.x += p.vx || 0;
                  p.y += p.vy || 0;
                  ctx.save();
                  ctx.globalAlpha = 1 - p.age / p.maxAge;
                  ctx.fillStyle = '#F43F5E';
                  drawFourPointSparkle(ctx, p.x, p.y, (p.size || 6) * 0.65, p.rot || 0);
                  ctx.restore();
                }
              }
            }
          } else if (mode === 'octopus') {
            for (const p of trailRef.current) {
              p.age += 1;
              p.x += p.vx || 0;
              p.y += p.vy || 0;
              p.rot = (p.rot || 0) + (p.vrot || 0);
              if (p.age < p.maxAge) {
                next.push(p);
                const alpha = 1 - p.age / p.maxAge;
                ctx.save();
                ctx.globalAlpha = alpha * 0.88;
                ctx.fillStyle = resolvedSingleColor || (p.isClick ? '#FACC15' : '#C084FC');
                drawFourPointSparkle(ctx, p.x, p.y, (p.size || 5) * alpha, p.rot || 0);
                ctx.restore();
              }
            }
          }

          trailRef.current = next;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, turboMode, resolvedSingleColor, clampedScale]);

  if (mode === 'normal' || turboMode) return null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: 60, contain: 'layout style paint' }}>
      {CANVAS_MODES.has(mode) && <canvas ref={canvasRef} className="w-full h-full" style={{ willChange: 'transform' }} />}

      {mode === 'laserDot' && (
        <div
          ref={laserRef}
          style={{ opacity: 0, transform: 'translate3d(-200px, -200px, 0)' }}
          className="absolute top-0 left-0 w-8 h-8 flex items-center justify-center will-change-transform"
        >
          <span
            className="absolute inset-0 rounded-full animate-ping"
            style={{ backgroundColor: resolvedSingleColor ? `${resolvedSingleColor}66` : 'rgba(244,63,94,0.4)' }}
          />
          <span
            className="w-4 h-4 rounded-full border-2 border-white"
            style={{
              backgroundColor: resolvedSingleColor || '#E11D48',
              boxShadow: `0 0 18px 6px ${resolvedSingleColor || 'rgba(244,63,94,0.85)'}`,
            }}
          />
        </div>
      )}

      {mode === 'haloSpotlight' && (
        <div
          ref={haloRef}
          style={{
            opacity: 0,
            transform: 'translate3d(-200px, -200px, 0)',
            background: resolvedSingleColor
              ? `radial-gradient(circle, ${resolvedSingleColor}55 0%, ${resolvedSingleColor}22 55%, transparent 75%)`
              : 'radial-gradient(circle, rgba(250,204,21,0.34) 0%, rgba(250,204,21,0.14) 55%, rgba(250,204,21,0) 75%)',
            boxShadow: `0 0 0 2px ${resolvedSingleColor || 'rgba(250,204,21,0.6)'}`,
          }}
          className="absolute top-0 left-0 w-28 h-28 rounded-full will-change-transform"
        />
      )}

      {mode === 'pointerWand' && (
        <div
          ref={wandRef}
          style={{ opacity: 0, transform: 'translate3d(-200px, -200px, 0)' }}
          className="absolute top-0 left-0 w-14 h-14 drop-shadow-xl will-change-transform"
        >
          <svg viewBox="0 0 64 64" className="w-full h-full">
            <line x1="8" y1="8" x2="54" y2="54" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
            <line x1="8" y1="8" x2="54" y2="54" stroke={resolvedSingleColor || '#F59E0B'} strokeWidth="2.5" strokeLinecap="round" />
            <polygon
              points="10,2 12.5,7.5 18.5,8 14,12 15.5,18 10,14.8 4.5,18 6,12 1.5,8 7.5,7.5"
              fill="#FACC15"
              stroke="#D97706"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      )}

      {mode === 'cat' && (
        <div
          ref={catWrapRef}
          style={{ opacity: 0, transform: 'translate3d(-200px, -200px, 0)' }}
          className="absolute top-0 left-0 w-14 h-14 will-change-transform"
        >
          <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-lg">
            <path
              ref={catTailRef}
              d="M48 44 Q 58 34 54 22"
              fill="none"
              stroke="#EA580C"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path ref={catEarLRef} d="M16 24 L12 7 L26 18 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
            <path ref={catEarRRef} d="M48 24 L52 7 L38 18 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
            <circle cx="32" cy="34" r="18" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
            <circle cx="20" cy="37" r="3" fill="#FB7185" opacity="0.55" />
            <circle cx="44" cy="37" r="3" fill="#FB7185" opacity="0.55" />
            <circle cx="25" cy="31" r="4.1" fill="#FFFFFF" stroke="#9A3412" strokeWidth="1" />
            <circle cx="39" cy="31" r="4.1" fill="#FFFFFF" stroke="#9A3412" strokeWidth="1" />
            <circle ref={catPupilLRef} cx="25" cy="31" r="2.1" fill="#0F172A" />
            <circle ref={catPupilRRef} cx="39" cy="31" r="2.1" fill="#0F172A" />
            <polygon points="32,35 29,39 35,39" fill="#F43F5E" />
            <path
              ref={catMouthRef}
              d="M26 42 Q32 45 38 42"
              fill="none"
              stroke="#9A3412"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <text ref={catHeartRef} x="27" y="10" fontSize="11" fill="#F43F5E" style={{ opacity: 0 }}>
              ♥
            </text>
          </svg>
        </div>
      )}

      {mode === 'octopus' && (
        <div
          ref={octoWrapRef}
          style={{ opacity: 0, transform: 'translate3d(-200px, -200px, 0)' }}
          className="absolute top-0 left-0 w-16 h-16 will-change-transform"
        >
          <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-lg">
            {/* Cosmic space helmet aura */}
            <circle cx="32" cy="28" r="22" fill="rgba(56,189,248,0.16)" stroke="#38BDF8" strokeWidth="1.6" strokeDasharray="4 2" />
            {/* Space antenna */}
            <line x1="32" y1="7" x2="32" y2="2" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
            <circle ref={octoAntennaGlowRef} cx="32" cy="2.5" r="3" fill="#22D3EE" />
            {/* Velocity-reactive wavy tentacles */}
            <path ref={octoTentacle1Ref} d="M18 39 Q 12 49 16 58" fill="none" stroke="#9333EA" strokeWidth="4.6" strokeLinecap="round" />
            <path ref={octoTentacle2Ref} d="M25 41 Q 21 52 26 60" fill="none" stroke="#A855F7" strokeWidth="4.6" strokeLinecap="round" />
            <path ref={octoTentacle3Ref} d="M39 41 Q 43 52 38 60" fill="none" stroke="#A855F7" strokeWidth="4.6" strokeLinecap="round" />
            <path ref={octoTentacle4Ref} d="M46 39 Q 52 49 48 58" fill="none" stroke="#9333EA" strokeWidth="4.6" strokeLinecap="round" />
            <circle cx="32" cy="27" r="16.5" fill={resolvedSingleColor || '#A855F7'} stroke="#581C87" strokeWidth="2" />
            <ellipse cx="25" cy="17" rx="5" ry="2.5" fill="#FFFFFF" opacity="0.38" />
            <circle cx="26" cy="27" r="4" fill="#FFFFFF" />
            <circle cx="38" cy="27" r="4" fill="#FFFFFF" />
            <circle ref={octoPupilLRef} cx="26" cy="27" r="2" fill="#0F172A" />
            <circle ref={octoPupilRRef} cx="38" cy="27" r="2" fill="#0F172A" />
            <path
              ref={octoMouthRef}
              d="M27 34 Q32 37 37 34"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <text ref={octoStarRef} x="49" y="13" fontSize="11" fill="#FACC15" style={{ opacity: 0 }}>
              ✦
            </text>
          </svg>
        </div>
      )}
    </div>
  );
};
