import React, { useEffect, useRef } from 'react';
import { KidsThemeId } from '../types/whiteboard';
import { InteractiveThemeId } from '../data/interactiveThemes';
import { getSmartBoardDpr } from '../utils/canvasPerf';

export type AmbientEffectMode = 'auto' | 'rain' | 'snow' | 'desert' | 'autumn' | 'space' | 'ocean';
export type AmbientDensity = 'light' | 'medium' | 'heavy';

export interface AmbientParticlePrefs {
  enabled: boolean;
  mode: AmbientEffectMode;
  density: AmbientDensity;
}

export const AMBIENT_PARTICLE_PREFS_KEY = 'rhs_ambient_fx_prefs_v1';

export const DEFAULT_AMBIENT_PARTICLE_PREFS: AmbientParticlePrefs = {
  enabled: true,
  mode: 'auto',
  density: 'medium',
};

export function loadAmbientParticlePrefs(): AmbientParticlePrefs {
  try {
    const raw = window.localStorage.getItem(AMBIENT_PARTICLE_PREFS_KEY);
    if (!raw) return { ...DEFAULT_AMBIENT_PARTICLE_PREFS };
    const p = JSON.parse(raw) as Partial<AmbientParticlePrefs>;
    const validModes: AmbientEffectMode[] = ['auto', 'rain', 'snow', 'desert', 'autumn', 'space', 'ocean'];
    const validDensity: AmbientDensity[] = ['light', 'medium', 'heavy'];
    return {
      enabled: p.enabled !== false,
      mode: validModes.includes(p.mode as AmbientEffectMode) ? (p.mode as AmbientEffectMode) : 'auto',
      density: validDensity.includes(p.density as AmbientDensity) ? (p.density as AmbientDensity) : 'medium',
    };
  } catch {
    return { ...DEFAULT_AMBIENT_PARTICLE_PREFS };
  }
}

export function saveAmbientParticlePrefs(prefs: AmbientParticlePrefs): void {
  try {
    window.localStorage.setItem(AMBIENT_PARTICLE_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore quota restrictions
  }
}

export function resolveAmbientEffect(
  mode: AmbientEffectMode,
  interactiveThemeId: InteractiveThemeId,
  kidsTheme: KidsThemeId
): Exclude<AmbientEffectMode, 'auto'> | null {
  if (mode !== 'auto') return mode;

  // Map active 3D Movie Cartoon Backgrounds first
  if (kidsTheme === 'movieIcePalace') return 'snow';
  if (kidsTheme === 'movieEnchantedForest') return 'autumn';
  if (kidsTheme === 'movieCartoonSpace' || kidsTheme === 'movieParisNight' || kidsTheme === 'bg3dOrbitalSpace') {
    return 'space';
  }
  if (kidsTheme === 'movieTropicalOcean' || kidsTheme === 'ocean' || kidsTheme === 'coralReef' || kidsTheme === 'bg3dOceanHorizon') {
    return 'ocean';
  }

  // Map Interactive Themes
  switch (interactiveThemeId) {
    case 'rainy-window':
    case 'thunder-storm':
      return 'rain';
    case 'snowy-winter':
    case 'aurora-borealis':
      return 'snow';
    case 'golden-oasis':
      return 'desert';
    case 'autumn-breeze':
    case 'enchanted-woods':
    case 'spring-blossom':
      return 'autumn';
    case 'space-observatory-3d':
      return 'space';
    case 'ocean-waves':
    case 'oceanic-depth-3d':
    case 'bubble-meadow':
      return 'ocean';
    default:
      return null;
  }
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rot: number;
  vrot: number;
  phase: number;
  color: string;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  maxLife: number;
}

interface AmbientParticleEngineProps {
  activeEffect: Exclude<AmbientEffectMode, 'auto'> | null;
  density: AmbientDensity;
  enabled: boolean;
  darkMode: boolean;
  paused?: boolean;
  opacity?: number;
}

function getParticleCount(effect: Exclude<AmbientEffectMode, 'auto'>, density: AmbientDensity): number {
  const mult = density === 'light' ? 0.55 : density === 'heavy' ? 1.45 : 1;
  const base =
    effect === 'rain'
      ? 68
      : effect === 'snow'
      ? 52
      : effect === 'desert'
      ? 64
      : effect === 'autumn'
      ? 24
      : effect === 'space'
      ? 58
      : 34; // ocean
  return Math.max(12, Math.min(130, Math.round(base * mult)));
}

/**
 * Lightweight, pointer-responsive 60fps Canvas Particle Engine positioned BEHIND board ink (`zIndex: 3`).
 * Zero interference with drawing/touch, pauses automatically on hidden tab or reduced-motion preference.
 */
export const AmbientParticleEngine: React.FC<AmbientParticleEngineProps> = ({
  activeEffect,
  density,
  enabled,
  darkMode,
  paused = false,
  opacity = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean; lastAt: number }>({
    x: -999,
    y: -999,
    active: false,
    lastAt: 0,
  });

  const rectRef = useRef<{ left: number; top: number }>({ left: 0, top: 0 });

  useEffect(() => {
    let resizeTimer: number | null = null;
    const syncRect = () => {
      const r = canvasRef.current?.getBoundingClientRect();
      if (r) {
        rectRef.current.left = r.left;
        rectRef.current.top = r.top;
      }
    };
    const scheduleRectSync = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        syncRect();
      }, 80);
    };
    syncRect();
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX - rectRef.current.left;
      pointerRef.current.y = e.clientY - rectRef.current.top;
      pointerRef.current.active = true;
      pointerRef.current.lastAt = performance.now();
    };
    const onDown = (e: PointerEvent) => {
      syncRect();
      onMove(e);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('resize', scheduleRectSync, { passive: true });
    window.addEventListener('scroll', scheduleRectSync, { passive: true, capture: true });
    return () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('resize', scheduleRectSync);
      window.removeEventListener('scroll', scheduleRectSync, true);
    };
  }, []);

  useEffect(() => {
    if (!enabled || !activeEffect || paused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let resizeTimer: number | null = null;
    let width = canvas.parentElement?.clientWidth || window.innerWidth;
    let height = canvas.parentElement?.clientHeight || window.innerHeight;
    const resize = () => {
      const parent = canvas.parentElement;
      width = parent?.clientWidth || window.innerWidth;
      height = parent?.clientHeight || window.innerHeight;
      const dpr = getSmartBoardDpr(width, height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const r = canvas.getBoundingClientRect();
      rectRef.current.left = r.left;
      rectRef.current.top = r.top;
    };
    const debouncedResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        resize();
      }, 90);
    };
    resize();
    window.addEventListener('resize', debouncedResize, { passive: true });

    const targetCount = getParticleCount(activeEffect, density);
    const leafColors = ['#F97316', '#EA580C', '#F59E0B', '#DC2626', '#CA8A04'];
    const desertColors = ['#FDE68A', '#FCD34D', '#F59E0B', '#FED7AA'];

    const spawnParticle = (randomY = false): Particle => {
      if (activeEffect === 'rain') {
        return {
          x: Math.random() * (width + 200) - 100,
          y: randomY ? Math.random() * height : -30 - Math.random() * 140,
          vx: -85 - Math.random() * 45,
          vy: 470 + Math.random() * 240,
          size: 14 + Math.random() * 16,
          alpha: 0.24 + Math.random() * 0.28,
          rot: 0,
          vrot: 0,
          phase: 0,
          color: darkMode ? '#93C5FD' : '#0284C7',
        };
      }
      if (activeEffect === 'snow') {
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -16 - Math.random() * 60,
          vx: (Math.random() - 0.5) * 20,
          vy: 28 + Math.random() * 42,
          size: 2.2 + Math.random() * 4.5,
          alpha: 0.42 + Math.random() * 0.48,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.8,
          phase: Math.random() * Math.PI * 2,
          color: darkMode ? '#E0F2FE' : '#38BDF8',
        };
      }
      if (activeEffect === 'desert') {
        return {
          x: randomY ? Math.random() * width : -20 - Math.random() * 100,
          y: Math.random() * height,
          vx: 85 + Math.random() * 95,
          vy: (Math.random() - 0.5) * 14,
          size: 1.4 + Math.random() * 3.0,
          alpha: 0.18 + Math.random() * 0.34,
          rot: 0,
          vrot: 0,
          phase: Math.random() * Math.PI * 2,
          color: desertColors[Math.floor(Math.random() * desertColors.length)],
        };
      }
      if (activeEffect === 'autumn') {
        return {
          x: Math.random() * width,
          y: randomY ? Math.random() * height : -24 - Math.random() * 80,
          vx: (Math.random() - 0.5) * 24,
          vy: 36 + Math.random() * 36,
          size: 7 + Math.random() * 7,
          alpha: 0.58 + Math.random() * 0.32,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 1.9,
          phase: Math.random() * Math.PI * 2,
          color: leafColors[Math.floor(Math.random() * leafColors.length)],
        };
      }
      if (activeEffect === 'space') {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: 0,
          vy: 0,
          size: 0.9 + Math.random() * 2.2,
          alpha: 0.25 + Math.random() * 0.72,
          rot: 0,
          vrot: 0,
          phase: Math.random() * Math.PI * 2,
          color: Math.random() > 0.78 ? '#BAE6FD' : '#FEF9C3',
        };
      }
      // ocean
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 20 + Math.random() * 80,
        vx: (Math.random() - 0.5) * 14,
        vy: -26 - Math.random() * 44,
        size: 3.5 + Math.random() * 11,
        alpha: 0.22 + Math.random() * 0.34,
        rot: 0,
        vrot: 0,
        phase: Math.random() * Math.PI * 2,
        color: darkMode ? '#67E8F9' : '#06B6D4',
      };
    };

    const particles: Particle[] = Array.from({ length: targetCount }, () => spawnParticle(true));
    const ripples: Ripple[] = [];
    const meteors: Meteor[] = [];
    let lastTime = performance.now();
    let elapsed = 0;
    let parX = 0;
    let parY = 0;

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      const ptr = pointerRef.current;
      const ptrActive = ptr.active && now - ptr.lastAt < 650;
      const targetParX = ptr.active && width > 0 ? Math.max(-1, Math.min(1, (ptr.x / width - 0.5) * 2)) : 0;
      const targetParY = ptr.active && height > 0 ? Math.max(-1, Math.min(1, (ptr.y / height - 0.5) * 2)) : 0;
      parX += (targetParX - parX) * 0.055;
      parY += (targetParY - parY) * 0.055;

      // Ambient scene washes (subtle, never obscures board writing)
      if (activeEffect === 'ocean') {
        const g = ctx.createLinearGradient(0, 0, 0, height * 0.34);
        g.addColorStop(0, darkMode ? 'rgba(34,211,238,0.08)' : 'rgba(255,255,255,0.16)');
        g.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height * 0.34);
      } else if (activeEffect === 'desert') {
        const waveY = height * (0.76 + Math.sin(elapsed * 0.45) * 0.015);
        const g = ctx.createLinearGradient(0, waveY - 80, 0, height);
        g.addColorStop(0, 'rgba(251,191,36,0)');
        g.addColorStop(1, darkMode ? 'rgba(180,83,9,0.14)' : 'rgba(251,191,36,0.11)');
        ctx.fillStyle = g;
        ctx.fillRect(0, waveY - 80, width, height - waveY + 80);
      } else if (activeEffect === 'snow') {
        // Soft bottom snow accumulation glow
        const sg = ctx.createLinearGradient(0, height - 34, 0, height);
        sg.addColorStop(0, 'rgba(224,242,254,0)');
        sg.addColorStop(1, darkMode ? 'rgba(186,230,253,0.14)' : 'rgba(224,242,254,0.45)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, height - 34, width, 34);
      }

      // Draw & update particles with subtle 3D depth-weighted parallax
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const depth = Math.max(0.35, Math.min(1.5, p.size / (activeEffect === 'space' ? 2 : activeEffect === 'rain' ? 14 : 6)));
        const offX = parX * 14 * depth;
        const offY = parY * 10 * depth;

        // Gentle pointer/touch wind displacement around cursor or finger
        if (ptrActive && activeEffect !== 'space') {
          const dx = p.x + offX - ptr.x;
          const dy = p.y + offY - ptr.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 12000 && distSq > 4) {
            const force = (1 - distSq / 12000) * 140 * dt;
            const inv = 1 / Math.sqrt(distSq);
            p.x += dx * inv * force;
            if (activeEffect !== 'rain') p.y += dy * inv * force * 0.45;
          }
        }

        const dx = p.x + offX;
        const dy = p.y + offY;

        if (activeEffect === 'rain') {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(dx, dy);
          ctx.lineTo(dx - p.vx * 0.032, dy - p.size);
          ctx.stroke();

          if (p.y > height - 10) {
            if (ripples.length < 14 && Math.random() < 0.25) {
              ripples.push({ x: dx, y: height - 8 - Math.random() * 16, r: 2, maxR: 16 + Math.random() * 14, alpha: 0.42 });
            }
            particles[i] = spawnParticle(false);
          }
        } else if (activeEffect === 'snow') {
          p.phase += dt * 1.4;
          p.x += (p.vx + Math.sin(p.phase) * 22) * dt;
          p.y += p.vy * dt;
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(dx, dy, p.size, 0, Math.PI * 2);
          ctx.fill();
          if (p.y > height + 12 || p.x < -20 || p.x > width + 20) {
            particles[i] = spawnParticle(false);
          }
        } else if (activeEffect === 'desert') {
          p.phase += dt * 1.8;
          p.x += p.vx * dt;
          p.y += (p.vy + Math.sin(p.phase) * 18) * dt;
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.ellipse(dx, dy, p.size * 1.8, p.size * 0.7, 0.08, 0, Math.PI * 2);
          ctx.fill();
          if (p.x > width + 24) {
            particles[i] = spawnParticle(false);
          }
        } else if (activeEffect === 'autumn') {
          p.phase += dt * 1.5;
          p.rot += p.vrot * dt;
          p.x += (p.vx + Math.sin(p.phase) * 32) * dt;
          p.y += p.vy * dt;
          ctx.save();
          ctx.translate(dx, dy);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(124,45,18,0.45)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-p.size * 0.7, 0);
          ctx.lineTo(p.size * 0.85, 0);
          ctx.stroke();
          ctx.restore();
          if (p.y > height + 24) {
            particles[i] = spawnParticle(false);
          }
        } else if (activeEffect === 'space') {
          p.phase += dt * (1.2 + (p.size % 1.5));
          const twinkle = 0.45 + 0.55 * Math.sin(p.phase);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.beginPath();
          ctx.arc(dx, dy, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (activeEffect === 'ocean') {
          p.phase += dt * 1.6;
          p.x += (p.vx + Math.sin(p.phase) * 14) * dt;
          p.y += p.vy * dt;
          ctx.globalAlpha = p.alpha;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.3;
          ctx.fillStyle = 'rgba(255,255,255,0.14)';
          ctx.beginPath();
          ctx.arc(dx, dy, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          ctx.beginPath();
          ctx.arc(dx - p.size * 0.32, dy - p.size * 0.32, p.size * 0.22, 0, Math.PI * 2);
          ctx.fill();
          if (p.y < -20) {
            particles[i] = spawnParticle(false);
          }
        }
      }

      // Rain ripples at bottom edge
      if (activeEffect === 'rain') {
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += dt * 36;
          rp.alpha -= dt * 0.72;
          if (rp.alpha <= 0 || rp.r >= rp.maxR) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = rp.alpha;
          ctx.strokeStyle = darkMode ? '#BAE6FD' : '#0284C7';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Occasional delicate shooting meteors in space mode
      if (activeEffect === 'space') {
        if (meteors.length < 2 && Math.random() < dt * 0.42) {
          meteors.push({
            x: Math.random() * width * 0.85,
            y: Math.random() * height * 0.4,
            vx: 360 + Math.random() * 140,
            vy: 140 + Math.random() * 90,
            len: 65 + Math.random() * 55,
            life: 0,
            maxLife: 0.7 + Math.random() * 0.45,
          });
        }
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.life += dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.life >= m.maxLife) {
            meteors.splice(i, 1);
            continue;
          }
          const a = Math.sin((m.life / m.maxLife) * Math.PI) * 0.75;
          const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.len, m.y - m.len * (m.vy / m.vx));
          grad.addColorStop(0, `rgba(255,251,235,${a})`);
          grad.addColorStop(1, 'rgba(56,189,248,0)');
          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - m.len, m.y - m.len * (m.vy / m.vx));
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', debouncedResize);
    };
  }, [activeEffect, density, enabled, darkMode, paused]);

  if (!enabled || !activeEffect) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
      style={{ zIndex: 3, opacity: Math.max(0.15, Math.min(1, opacity)), contain: 'layout style paint' }}
    />
  );
};
