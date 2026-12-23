import * as THREE from 'three';

function hash2D(x: number, y: number, seed = 1337): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function makeTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  opts?: { repeat?: [number, number]; srgb?: boolean; aniso?: number }
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = opts?.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = opts?.aniso ?? 4;
  if (opts?.repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  return tex;
}

/** Convective hot silicate magma mantle texture (glowing plumes & dark cooling veins) */
export function createMantleTexture(aniso = 4): THREE.CanvasTexture {
  return makeTex(
    512,
    512,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#7C1D0E');
      grad.addColorStop(0.5, '#C2410C');
      grad.addColorStop(1, '#9A3412');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Convection cells
      for (let i = 0; i < 65; i++) {
        const cx = hash2D(i, 1, 21) * w;
        const cy = hash2D(i, 2, 21) * h;
        const r = 24 + hash2D(i, 3, 21) * 78;
        const rg = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
        rg.addColorStop(0, i % 3 === 0 ? 'rgba(254, 240, 138, 0.72)' : 'rgba(251, 146, 60, 0.65)');
        rg.addColorStop(0.48, 'rgba(234, 88, 12, 0.45)');
        rg.addColorStop(1, 'rgba(124, 45, 18, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dark fissures / plumes
      ctx.strokeStyle = 'rgba(69, 10, 10, 0.48)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 24; i++) {
        let x = hash2D(i, 4, 44) * w;
        let y = hash2D(i, 5, 44) * h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let s = 0; s < 6; s++) {
          x += (hash2D(i, s, 88) - 0.5) * 80;
          y += (hash2D(i, s, 99) - 0.5) * 80;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
    { repeat: [1, 1], aniso }
  );
}

/** Churning liquid iron-nickel outer core texture */
export function createOuterCoreTexture(aniso = 4): THREE.CanvasTexture {
  return makeTex(
    512,
    512,
    (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.6);
      grad.addColorStop(0, '#FEF08A');
      grad.addColorStop(0.55, '#F59E0B');
      grad.addColorStop(1, '#D97706');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 42; i++) {
        const y = hash2D(i, 1, 71) * h;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,251,235,0.45)' : 'rgba(180,83,9,0.35)';
        ctx.lineWidth = 4 + hash2D(i, 2, 71) * 8;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= w; x += 32) {
          ctx.lineTo(x, y + Math.sin(x * 0.03 + i) * 14);
        }
        ctx.stroke();
      }
    },
    { aniso }
  );
}

/** Dark porous basaltic volcanic rock texture + bump map */
export function createVolcanicRockTextures(aniso = 4): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const drawBase = (ctx: CanvasRenderingContext2D, w: number, h: number, isBump: boolean) => {
    ctx.fillStyle = isBump ? '#666666' : '#3C3734';
    ctx.fillRect(0, 0, w, h);

    // Striated ash & basalt flows running downward
    for (let i = 0; i < 95; i++) {
      const x = hash2D(i, 1, 303) * w;
      const width = 4 + hash2D(i, 2, 303) * 16;
      const shade = hash2D(i, 3, 303);
      if (isBump) {
        const v = Math.round(60 + shade * 150);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
      } else {
        const r = Math.round(45 + shade * 55);
        const g = Math.round(41 + shade * 48);
        const b = Math.round(38 + shade * 44);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
      }
      ctx.fillRect(x, 0, width, h);
    }

    // Porous volcanic speckles
    for (let i = 0; i < 900; i++) {
      const x = hash2D(i, 10, 512) * w;
      const y = hash2D(i, 11, 512) * h;
      const r = 1 + hash2D(i, 12, 512) * 3.2;
      const bright = hash2D(i, 13, 512) > 0.5;
      ctx.fillStyle = isBump
        ? bright
          ? 'rgba(220,220,220,0.4)'
          : 'rgba(30,30,30,0.5)'
        : bright
        ? 'rgba(130,115,105,0.28)'
        : 'rgba(20,16,15,0.45)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle green moss near base / high ash near top (color only)
    if (!isBump) {
      const topAsh = ctx.createLinearGradient(0, 0, 0, h * 0.25);
      topAsh.addColorStop(0, 'rgba(168, 162, 158, 0.35)');
      topAsh.addColorStop(1, 'rgba(168, 162, 158, 0)');
      ctx.fillStyle = topAsh;
      ctx.fillRect(0, 0, w, h * 0.25);

      const baseMoss = ctx.createLinearGradient(0, h * 0.72, 0, h);
      baseMoss.addColorStop(0, 'rgba(63, 98, 18, 0)');
      baseMoss.addColorStop(1, 'rgba(63, 98, 18, 0.55)');
      ctx.fillStyle = baseMoss;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
    }
  };

  return {
    map: makeTex(512, 512, (ctx, w, h) => drawBase(ctx, w, h, false), { repeat: [2, 1], aniso }),
    bumpMap: makeTex(512, 512, (ctx, w, h) => drawBase(ctx, w, h, true), {
      repeat: [2, 1],
      srgb: false,
      aniso,
    }),
  };
}

/** Layered sedimentary strata texture (sandstone, shale, limestone, conglomerate bands) */
export function createSedimentaryStrataTexture(aniso = 4): THREE.CanvasTexture {
  const bands = [
    { h: 0.11, col: '#B45309', line: '#78350F' }, // brown sandstone
    { h: 0.08, col: '#D6D3D1', line: '#78716C' }, // limestone
    { h: 0.13, col: '#C2814B', line: '#854D0E' }, // ochre silt
    { h: 0.07, col: '#57534E', line: '#292524' }, // dark shale
    { h: 0.12, col: '#E7CBA0', line: '#A16207' }, // pale sandstone
    { h: 0.09, col: '#9A3412', line: '#450A0A' }, // red claystone
    { h: 0.12, col: '#A8A29E', line: '#57534E' }, // fossil limestone
    { h: 0.14, col: '#92400E', line: '#451A03' }, // deep ironstone
    { h: 0.14, col: '#78716C', line: '#44403C' }, // basement rock
  ];
  return makeTex(
    512,
    512,
    (ctx, w, h) => {
      let y = 0;
      bands.forEach((b, idx) => {
        const bh = Math.ceil(b.h * h);
        ctx.fillStyle = b.col;
        ctx.fillRect(0, y, w, bh);

        // Bedding planes & subtle grains
        ctx.strokeStyle = b.line;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 16) {
          const wy = y + Math.sin(x * 0.025 + idx) * 2.5;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();

        for (let i = 0; i < 65; i++) {
          const gx = hash2D(i, idx, 606) * w;
          const gy = y + hash2D(i, idx + 30, 606) * bh;
          ctx.fillStyle = i % 5 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.14)';
          ctx.fillRect(gx, gy, 2 + (i % 3), 2);
        }
        y += bh;
      });
    },
    { repeat: [1, 1], aniso }
  );
}

/** Crystalline granite igneous rock texture */
export function createGraniteTexture(aniso = 4): THREE.CanvasTexture {
  return makeTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#9CA3AF';
      ctx.fillRect(0, 0, w, h);
      const colors = ['#F8FAFC', '#1F2937', '#FBCFE8', '#D1D5DB', '#4B5563', '#FCA5A5'];
      for (let i = 0; i < 1600; i++) {
        const x = hash2D(i, 1, 909) * w;
        const y = hash2D(i, 2, 909) * h;
        const rw = 2 + hash2D(i, 3, 909) * 5;
        const rh = 2 + hash2D(i, 4, 909) * 5;
        ctx.fillStyle = colors[i % colors.length];
        ctx.globalAlpha = 0.72;
        ctx.fillRect(x, y, rw, rh);
      }
      ctx.globalAlpha = 1;
    },
    { aniso }
  );
}

/** Foliated metamorphic marble / gneiss texture */
export function createMarbleTexture(aniso = 4): THREE.CanvasTexture {
  return makeTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 24; i++) {
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(71, 85, 105, 0.55)' : 'rgba(100, 116, 139, 0.35)';
        ctx.lineWidth = 1.5 + (i % 4) * 1.4;
        ctx.beginPath();
        const baseY = (i / 24) * h;
        for (let x = 0; x <= w; x += 10) {
          const y = baseY + Math.sin(x * 0.045 + i * 0.8) * 14 + Math.cos(x * 0.09 - i) * 5;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // Subtle gold/violet mineral veins
      for (let i = 0; i < 8; i++) {
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(139, 92, 246, 0.28)' : 'rgba(217, 119, 6, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        const startY = hash2D(i, 7, 777) * h;
        for (let x = 0; x <= w; x += 12) {
          const y = startY + Math.sin(x * 0.06 + i * 2) * 18;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
    { aniso }
  );
}

/** Crisp Earth cutaway wedge face texture showing Crust → Mantle → Outer Core → Inner Core */
export function createEarthCutawayFaceTexture(aniso = 4): THREE.CanvasTexture {
  return makeTex(
    512,
    512,
    (ctx, w, h) => {
      // Corner origin at bottom-left for radial layers
      const rg = ctx.createRadialGradient(0, h, 0, 0, h, w);
      rg.addColorStop(0.0, '#FFFBEB');  // Inner core center
      rg.addColorStop(0.22, '#FEF08A'); // Solid Inner Core
      rg.addColorStop(0.24, '#F59E0B'); // Outer Core edge
      rg.addColorStop(0.5, '#EA580C');  // Outer Core
      rg.addColorStop(0.52, '#DC2626'); // Lower Mantle
      rg.addColorStop(0.76, '#B91C1C'); // Mid Mantle
      rg.addColorStop(0.92, '#7C2D12'); // Upper Mantle
      rg.addColorStop(0.95, '#57534E'); // Lithosphere
      rg.addColorStop(1.0, '#166534');  // Crust
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);

      // Convective swirl lines in mantle
      ctx.strokeStyle = 'rgba(253, 186, 116, 0.25)';
      ctx.lineWidth = 4;
      for (let r = 285; r < 455; r += 34) {
        ctx.beginPath();
        ctx.arc(0, h, r, -Math.PI / 2, 0);
        ctx.stroke();
      }
    },
    { aniso }
  );
}

/** Graduated laboratory glassware scale texture (for beaker & cylinder) */
export function createGraduatedGlassTexture(
  maxMl: number,
  aniso = 4
): THREE.CanvasTexture {
  return makeTex(
    512,
    512,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      const steps = 10;
      const top = 64;
      const bot = h - 42;
      for (let i = 0; i <= steps; i++) {
        const y = bot - (i / steps) * (bot - top);
        const major = i % 2 === 0;
        const len = major ? 76 : 42;
        ctx.lineWidth = major ? 4 : 2.5;
        ctx.beginPath();
        ctx.moveTo(w * 0.14, y);
        ctx.lineTo(w * 0.14 + len, y);
        ctx.stroke();

        // Mirror markings on opposite side for 360° readability
        ctx.beginPath();
        ctx.moveTo(w * 0.64, y);
        ctx.lineTo(w * 0.64 + len, y);
        ctx.stroke();

        if (major && i > 0) {
          const val = Math.round((i / steps) * maxMl);
          ctx.fillText(`${val}`, w * 0.14 + len + 10, y);
          ctx.fillText(`${val} mL`, w * 0.64 + len + 10, y);
        }
      }
      ctx.font = 'bold 18px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('BOROSILICATE 3.3', w * 0.14, 34);
    },
    { aniso }
  );
}

/** High-precision Celsius & Fahrenheit thermometer backplate texture */
export function createThermometerScaleTexture(aniso = 4): THREE.CanvasTexture {
  return makeTex(
    256,
    768,
    (ctx, w, h) => {
      const bg = ctx.createLinearGradient(0, 0, w, 0);
      bg.addColorStop(0, '#E2E8F0');
      bg.addColorStop(0.5, '#FFFFFF');
      bg.addColorStop(1, '#E2E8F0');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, w - 8, h - 8);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 28px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('°C', 52, 46);
      ctx.fillText('°F', w - 52, 46);

      const top = 84;
      const bot = h - 105;
      for (let c = -20; c <= 100; c += 5) {
        const t = (c + 20) / 120;
        const y = bot - t * (bot - top);
        const major = c % 20 === 0;
        ctx.strokeStyle = c <= 0 ? '#0284C7' : c >= 60 ? '#DC2626' : '#334155';
        ctx.lineWidth = major ? 3.5 : 2;
        // Left Celsius ticks
        ctx.beginPath();
        ctx.moveTo(w / 2 - 22, y);
        ctx.lineTo(w / 2 - (major ? 62 : 42), y);
        ctx.stroke();
        // Right Fahrenheit ticks
        ctx.beginPath();
        ctx.moveTo(w / 2 + 22, y);
        ctx.lineTo(w / 2 + (major ? 62 : 42), y);
        ctx.stroke();

        if (major) {
          ctx.fillStyle = c <= 0 ? '#0369A1' : c >= 60 ? '#B91C1C' : '#0F172A';
          ctx.font = 'bold 22px "Segoe UI", sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(`${c}`, w / 2 - 68, y + 7);
          const f = Math.round((c * 9) / 5 + 32);
          ctx.textAlign = 'left';
          ctx.fillText(`${f}`, w / 2 + 68, y + 7);
        }
      }
      // Subtle center channel groove
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(w / 2 - 14, 70, 28, h - 140);
    },
    { aniso }
  );
}

/** Realistic wood grain texture (for lab bases, oak density cube, magnifier handle) */
export function createWoodTexture(baseHex = '#7C4A26', aniso = 4): THREE.CanvasTexture {
  return makeTex(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) {
        const y = (i / 40) * h;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(38, 18, 8, 0.24)' : 'rgba(255, 224, 178, 0.14)';
        ctx.lineWidth = 2 + (i % 3);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 12) {
          const wy = y + Math.sin(x * 0.03 + i * 0.7) * 4;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
    },
    { aniso }
  );
}

/** Organic eukaryotic cytoplasm texture */
export function createCytoplasmTexture(aniso = 4): THREE.CanvasTexture {
  return makeTex(
    512,
    512,
    (ctx, w, h) => {
      const rg = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2);
      rg.addColorStop(0, '#D1FAE5');
      rg.addColorStop(0.65, '#86EFAC');
      rg.addColorStop(1, '#16A34A');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 220; i++) {
        const x = hash2D(i, 1, 2026) * w;
        const y = hash2D(i, 2, 2026) * h;
        const r = 3 + hash2D(i, 3, 2026) * 9;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(21,128,61,0.16)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    { aniso }
  );
}

/** Dark laboratory PCB / breadboard texture for circuit experiments */
export function createLabBenchPcbTexture(aniso = 4): THREE.CanvasTexture {
  return makeTex(
    512,
    384,
    (ctx, w, h) => {
      ctx.fillStyle = '#0B3A2D';
      ctx.fillRect(0, 0, w, h);

      // Fine silkscreen grid
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.14)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Copper traces
      ctx.strokeStyle = 'rgba(217, 169, 98, 0.5)';
      ctx.lineWidth = 3;
      ctx.strokeRect(48, 56, w - 96, h - 112);

      // Mounting holes
      const holes = [
        [20, 20],
        [w - 20, 20],
        [20, h - 20],
        [w - 20, h - 20],
      ];
      holes.forEach(([hx, hy]) => {
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.arc(hx, hy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(hx, hy, 5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = 'rgba(240, 253, 244, 0.72)';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('DC LAB BOARD • V = I × R', 56, 36);
    },
    { aniso }
  );
}
