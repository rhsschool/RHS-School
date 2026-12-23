import {
  WORLD_LANDMASSES,
  ARAB_COUNTRIES,
  GEO_MOUNTAINS,
  GEO_WATERWAYS,
  NILE_RIVER_COORDS,
  BLUE_NILE_COORDS,
  NILE_DAMIETTA_COORDS,
  TIGRIS_RIVER_COORDS,
  EUPHRATES_RIVER_COORDS,
  AMAZON_RIVER_COORDS,
  MISSISSIPPI_RIVER_COORDS,
  YANGTZE_RIVER_COORDS,
} from '../../data/geoCoastlines';

function equirect(lat: number, lon: number, w: number, h: number): [number, number] {
  const x = ((lon + 180) / 360) * w;
  const y = ((90 - lat) / 180) * h;
  return [x, y];
}

function tracePoly(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  w: number,
  h: number,
  close = true
) {
  if (pts.length === 0) return;
  ctx.beginPath();
  let prevLon = pts[0][1];
  pts.forEach(([lat, lon], idx) => {
    const [x, y] = equirect(lat, lon, w, h);
    if (idx === 0 || Math.abs(lon - prevLon) > 160) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
    prevLon = lon;
  });
  if (close) ctx.closePath();
}

function biomeFill(biome: string): string {
  switch (biome) {
    case 'desert':
      return '#D6B87C';
    case 'savanna':
      return '#84B060';
    case 'steppe':
      return '#7A9E62';
    case 'ice':
      return '#E2EEF8';
    case 'forest':
    default:
      return '#3F8F54';
  }
}

/**
 * Draws a high-resolution (e.g. 2048x1024) satellite-inspired equirectangular Earth
 * texture using real continent polygons, Arab League country boundaries, major rivers,
 * mountain ranges, latitude/longitude graticules, and crisp ocean/continent labels.
 */
export function drawDetailedGlobeAtlas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  language: 'ar' | 'en' = 'ar'
): void {
  const isAr = language === 'ar';

  // 1. Bathymetric Ocean Gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0.0, '#0B3A5E');
  oceanGrad.addColorStop(0.18, '#0A4D7A');
  oceanGrad.addColorStop(0.5, '#07619A');
  oceanGrad.addColorStop(0.82, '#0A4D7A');
  oceanGrad.addColorStop(1.0, '#0B3A5E');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle deep-sea contour glow around equator and Atlantic/Pacific basins
  const basinGlows: Array<[number, number, number]> = [
    [0, -150, 0.24],
    [15, -35, 0.16],
    [-20, 80, 0.18],
    [35, 165, 0.15],
  ];
  basinGlows.forEach(([lat, lon, radiusFrac]) => {
    const [gx, gy] = equirect(lat, lon, w, h);
    const rg = ctx.createRadialGradient(gx, gy, 0, gx, gy, w * radiusFrac);
    rg.addColorStop(0, 'rgba(3, 55, 94, 0.45)');
    rg.addColorStop(1, 'rgba(3, 55, 94, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
  });

  // 2. Graticule (every 15° subtle, every 30° clearer, equator & tropics distinct)
  for (let lon = -180; lon <= 180; lon += 15) {
    const [x] = equirect(0, lon, w, h);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.strokeStyle = lon === 0 ? 'rgba(250, 204, 21, 0.42)' : lon % 30 === 0 ? 'rgba(186, 230, 253, 0.22)' : 'rgba(186, 230, 253, 0.09)';
    ctx.lineWidth = lon === 0 ? Math.max(1.5, w / 900) : Math.max(0.8, w / 1600);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const [, y] = equirect(lat, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    if (lat === 0) {
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)';
      ctx.lineWidth = Math.max(1.6, w / 800);
    } else {
      ctx.strokeStyle = lat % 30 === 0 ? 'rgba(186, 230, 253, 0.22)' : 'rgba(186, 230, 253, 0.09)';
      ctx.lineWidth = Math.max(0.8, w / 1600);
    }
    ctx.stroke();
  }

  // Tropics of Cancer / Capricorn
  ctx.save();
  ctx.setLineDash([w / 220, w / 260]);
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
  ctx.lineWidth = Math.max(1, w / 1300);
  [23.44, -23.44].forEach((lat) => {
    const [, y] = equirect(lat, 0, w, h);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  });
  ctx.restore();

  // 3. Coastal shallow-water halo (gives realistic satellite coastal shelf look!)
  WORLD_LANDMASSES.forEach((land) => {
    tracePoly(ctx, land.pts, w, h, true);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.36)';
    ctx.lineWidth = Math.max(3, w / 230);
    ctx.lineJoin = 'round';
    ctx.stroke();
  });

  // 4. World Landmasses filled by biome + dark crisp coastline
  WORLD_LANDMASSES.forEach((land) => {
    tracePoly(ctx, land.pts, w, h, true);
    ctx.fillStyle = biomeFill(land.biome);
    ctx.fill();

    // Subtle elevation/latitude tint inside landmass
    ctx.save();
    ctx.clip();
    const minLat = Math.min(...land.pts.map((p) => p[0]));
    const maxLat = Math.max(...land.pts.map((p) => p[0]));
    const [, yTop] = equirect(maxLat, 0, w, h);
    const [, yBot] = equirect(minLat, 0, w, h);
    const lg = ctx.createLinearGradient(0, yTop, 0, yBot);
    if (land.biome === 'ice') {
      lg.addColorStop(0, 'rgba(255,255,255,0.45)');
      lg.addColorStop(1, 'rgba(186,230,253,0.35)');
    } else {
      lg.addColorStop(0, 'rgba(255,255,255,0.12)');
      lg.addColorStop(0.5, 'rgba(0,0,0,0)');
      lg.addColorStop(1, 'rgba(15,23,42,0.16)');
    }
    ctx.fillStyle = lg;
    ctx.fillRect(0, yTop - 4, w, yBot - yTop + 8);
    ctx.restore();

    tracePoly(ctx, land.pts, w, h, true);
    ctx.strokeStyle = land.biome === 'ice' ? '#94A3B8' : '#1E3A2F';
    ctx.lineWidth = Math.max(1.2, w / 900);
    ctx.lineJoin = 'round';
    ctx.stroke();
  });

  // Sahara & Arabian Desert relief belts
  const desertZones: Array<{ lat: number; lon: number; rx: number; ry: number; rot: number }> = [
    { lat: 23.5, lon: 12, rx: 0.095, ry: 0.055, rot: -0.05 }, // Sahara
    { lat: 23, lon: 46, rx: 0.036, ry: 0.042, rot: -0.35 },   // Arabian Peninsula
    { lat: -24, lon: 134, rx: 0.045, ry: 0.035, rot: 0 },     // Australian Outback
    { lat: 41, lon: 98, rx: 0.048, ry: 0.025, rot: -0.1 },    // Gobi
  ];
  desertZones.forEach((d) => {
    const [dx, dy] = equirect(d.lat, d.lon, w, h);
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(d.rot);
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, w * d.rx);
    rg.addColorStop(0, 'rgba(217, 179, 108, 0.72)');
    rg.addColorStop(0.7, 'rgba(210, 170, 96, 0.38)');
    rg.addColorStop(1, 'rgba(210, 170, 96, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * d.rx, h * d.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // 5. Arab League national borders (vivid detail for Middle East / North Africa)
  ARAB_COUNTRIES.forEach((c) => {
    tracePoly(ctx, c.poly, w, h, true);
    ctx.fillStyle = 'rgba(254, 243, 199, 0.24)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.58)';
    ctx.lineWidth = Math.max(1, w / 1100);
    ctx.stroke();

    // Capital dot
    const [cx, cy] = equirect(c.capitalLat, c.capitalLon, w, h);
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1.8, w / 520), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(0.7, w / 1400);
    ctx.stroke();
  });

  // 6. Major Rivers (Nile, Blue Nile, Tigris, Euphrates, Amazon, Mississippi, Yangtze)
  const rivers = [
    NILE_RIVER_COORDS,
    BLUE_NILE_COORDS,
    NILE_DAMIETTA_COORDS,
    TIGRIS_RIVER_COORDS,
    EUPHRATES_RIVER_COORDS,
    AMAZON_RIVER_COORDS,
    MISSISSIPPI_RIVER_COORDS,
    YANGTZE_RIVER_COORDS,
  ];
  ctx.save();
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = Math.max(1.6, w / 680);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  rivers.forEach((river) => {
    tracePoly(ctx, river, w, h, false);
    ctx.stroke();
  });
  ctx.restore();

  // 7. Mountain Ridge Markers (relief chevrons)
  GEO_MOUNTAINS.forEach((m) => {
    m.peaks.forEach(([lat, lon]) => {
      const [px, py] = equirect(lat, lon, w, h);
      const s = Math.max(2.6, w / 260);
      ctx.beginPath();
      ctx.moveTo(px - s, py + s * 0.7);
      ctx.lineTo(px, py - s * 0.85);
      ctx.lineTo(px + s, py + s * 0.7);
      ctx.closePath();
      ctx.fillStyle = 'rgba(100, 82, 68, 0.82)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = Math.max(0.6, w / 1800);
      ctx.stroke();
    });
  });

  // 8. Polar Ice Caps softness
  const northCap = ctx.createLinearGradient(0, 0, 0, h * 0.09);
  northCap.addColorStop(0, 'rgba(241, 245, 249, 0.92)');
  northCap.addColorStop(1, 'rgba(241, 245, 249, 0)');
  ctx.fillStyle = northCap;
  ctx.fillRect(0, 0, w, h * 0.09);

  const southCap = ctx.createLinearGradient(0, h, 0, h * 0.87);
  southCap.addColorStop(0, 'rgba(241, 245, 249, 0.96)');
  southCap.addColorStop(1, 'rgba(241, 245, 249, 0)');
  ctx.fillStyle = southCap;
  ctx.fillRect(0, h * 0.87, w, h * 0.13);

  // 9. Crisp Continent & Major Ocean Labels
  if (w >= 768) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Ocean labels
    const oceanFont = Math.round(w / 72);
    ctx.font = `700 ${oceanFont}px "Cairo", "Segoe UI", system-ui, sans-serif`;
    GEO_WATERWAYS.filter((ww) => ww.kind === 'ocean' || ww.id === 'mediterranean' || ww.id === 'red-sea').forEach(
      (ww) => {
        const [lx, ly] = equirect(ww.lat, ww.lon, w, h);
        const text = isAr ? ww.ar : ww.en;
        ctx.strokeStyle = 'rgba(7, 45, 76, 0.8)';
        ctx.lineWidth = Math.max(2, w / 520);
        ctx.strokeText(text, lx, ly);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.92)';
        ctx.fillText(text, lx, ly);
      }
    );

    // Continent labels
    const contFont = Math.round(w / 62);
    ctx.font = `800 ${contFont}px "Cairo", "Segoe UI", system-ui, sans-serif`;
    WORLD_LANDMASSES.forEach((land) => {
      // Skip tiny islands so globe stays clean
      if (
        !['africa', 'europe', 'asia', 'north-america', 'south-america', 'australia', 'antarctica', 'greenland', 'arabia'].includes(
          land.id
        )
      ) {
        return;
      }
      const [lx, ly] = equirect(land.labelLat, land.labelLon, w, h);
      const text = isAr ? land.ar : land.en;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.lineWidth = Math.max(2.2, w / 480);
      ctx.strokeText(text, lx, ly);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(text, lx, ly);
    });

    // Egypt & Saudi highlights for Arabic school curriculum clarity
    ctx.font = `800 ${Math.round(w / 92)}px "Cairo", "Segoe UI", system-ui, sans-serif`;
    const highlights = [
      { lat: 26.8, lon: 30.8, ar: 'مصر', en: 'Egypt' },
      { lat: 24.0, lon: 45.0, ar: 'السعودية', en: 'Saudi Arabia' },
    ];
    highlights.forEach((hl) => {
      const [lx, ly] = equirect(hl.lat, hl.lon, w, h);
      const text = isAr ? hl.ar : hl.en;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.lineWidth = Math.max(2, w / 550);
      ctx.strokeText(text, lx, ly);
      ctx.fillStyle = '#7C2D12';
      ctx.fillText(text, lx, ly);
    });
    ctx.restore();
  }
}
