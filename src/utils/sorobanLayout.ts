import { formatNum, NumeralMode } from './numerals';

export const MIN_SOROBAN_COLS = 1;
export const MAX_SOROBAN_COLS = 20;

export const SOROBAN_PLACE_NAMES_AR = [
  'آحاد',
  'عشرات',
  'مئات',
  'ألوف',
  'ع.ألوف',
  'م.ألوف',
  'مليون',
  'ع.مليون',
  'م.مليون',
  'مليار',
  'ع.مليار',
  'م.مليار',
  'تريليون',
  'ع.تريليون',
  'م.تريليون',
  'كوادريليون',
  'ع.كواد',
  'م.كواد',
  'كوينتيليون',
  'ع.كوينت',
] as const;

export const SOROBAN_PLACE_NAMES_EN = [
  '1s',
  '10s',
  '100s',
  '1K',
  '10K',
  '100K',
  '1M',
  '10M',
  '100M',
  '1B',
  '10B',
  '100B',
  '1T',
  '10T',
  '100T',
  '1Qa',
  '10Qa',
  '100Qa',
  '1Qi',
  '10Qi',
] as const;

export function getSorobanPlaceLabel(
  powerOfTen: number,
  isAr: boolean,
  numMode: NumeralMode
): string {
  if (isAr && powerOfTen >= 0 && powerOfTen < SOROBAN_PLACE_NAMES_AR.length) {
    return SOROBAN_PLACE_NAMES_AR[powerOfTen];
  }
  if (!isAr && powerOfTen >= 0 && powerOfTen < SOROBAN_PLACE_NAMES_EN.length) {
    return SOROBAN_PLACE_NAMES_EN[powerOfTen];
  }
  return formatNum(`10^${powerOfTen}`, numMode);
}

export interface SorobanGeometry {
  colCount: number;
  cardWidth: number;
  frameWidth: number;
  rodSlotWidth: number;
  rodGap: number;
  beadWidth: number;
  beadHeight: number;
  rodWidth: number;
  backplatePadX: number;
  backplatePadY: number;
  upperDeckHeight: number;
  beamHeight: number;
  lowerDeckHeight: number;
  heavenTravel: number;
  earthTravel: number;
  earthGap: number;
  compactLabels: boolean;
  ultraCompact: boolean;
}

/**
 * Computes exact, zero-overflow 3D Soroban dimensions for 1..20 columns
 * that always fit inside available viewport/container bounds.
 */
export function computeSorobanGeometry(opts: {
  colCount: number;
  maxAvailableWidth: number;
  desiredCardWidth?: number;
  desiredHeightScale?: number;
}): SorobanGeometry {
  const colCount = Math.max(MIN_SOROBAN_COLS, Math.min(MAX_SOROBAN_COLS, Math.round(opts.colCount)));
  const maxSafeCardW = Math.max(296, Math.floor(opts.maxAvailableWidth));

  // Preferred slot width per column before viewport pressure
  const idealSlotW = colCount <= 6 ? 56 : colCount <= 10 ? 50 : colCount <= 15 ? 44 : 40;
  const idealGap = colCount <= 10 ? 4 : colCount <= 16 ? 3 : 2;
  const chromePadding = 48; // card outer padding + wooden frame border/padding

  const idealFrameW = colCount * idealSlotW + Math.max(0, colCount - 1) * idealGap + chromePadding;
  const minControlCardW = Math.min(maxSafeCardW, 356);

  const targetCardWidth = opts.desiredCardWidth
    ? Math.max(minControlCardW, Math.min(maxSafeCardW, Math.round(opts.desiredCardWidth)))
    : Math.max(minControlCardW, Math.min(maxSafeCardW, idealFrameW));

  // If 1-3 columns inside a wider control tray, keep wooden frame authentic & centered instead of over-stretching
  const maxNaturalFrameForFewCols =
    colCount <= 3
      ? Math.max(152, colCount * 68 + Math.max(0, colCount - 1) * 8 + chromePadding)
      : targetCardWidth;

  const frameWidth = Math.min(targetCardWidth, maxNaturalFrameForFewCols);

  const backplatePadX = colCount >= 16 ? 6 : 10;
  const backplatePadY = 10;
  const frameOuterBorderAndPad = 24; // p-2.5 (20px) + border (4..6px)
  const usableInnerW = Math.max(60, frameWidth - frameOuterBorderAndPad - backplatePadX * 2);

  const rodGap =
    colCount === 1
      ? 0
      : usableInnerW / colCount < 24
      ? 1
      : usableInnerW / colCount < 34
      ? 2
      : colCount <= 10
      ? 4
      : 3;

  const rawSlotW = (usableInnerW - Math.max(0, colCount - 1) * rodGap) / colCount;
  const rodSlotWidth = Math.max(12, Math.min(72, Math.floor(rawSlotW)));

  // Scale bead width safely within slot so beads NEVER touch adjacent rods
  const horizontalClearance = rodSlotWidth <= 20 ? 1 : rodSlotWidth <= 30 ? 2 : 5;
  const beadWidth = Math.max(11, Math.min(54, rodSlotWidth - horizontalClearance));

  const heightScale = Math.max(0.72, Math.min(1.38, opts.desiredHeightScale ?? 1));
  const baseBeadH = Math.round(
    Math.max(12, Math.min(26, beadWidth * 0.54)) * (0.86 + (heightScale - 1) * 0.45)
  );
  const beadHeight = Math.max(12, Math.min(28, baseBeadH));

  const rodWidth = rodSlotWidth <= 22 ? 3 : rodSlotWidth <= 34 ? 4 : 6;
  const earthGap = beadHeight <= 14 ? 1.5 : 2.5;

  const heavenTravel = Math.max(13, Math.round(beadHeight * 0.96 * heightScale));
  const upperDeckHeight = beadHeight + heavenTravel;

  const beamHeight = Math.max(10, Math.min(15, Math.round(beadHeight * 0.56)));

  const earthTravel = Math.max(15, Math.round(beadHeight * 1.1 * heightScale));
  const lowerDeckHeight = Math.round(beadHeight * 4 + earthGap * 3 + earthTravel);

  return {
    colCount,
    cardWidth: targetCardWidth,
    frameWidth,
    rodSlotWidth,
    rodGap,
    beadWidth,
    beadHeight,
    rodWidth,
    backplatePadX,
    backplatePadY,
    upperDeckHeight,
    beamHeight,
    lowerDeckHeight,
    heavenTravel,
    earthTravel,
    earthGap,
    compactLabels: rodSlotWidth < 36,
    ultraCompact: rodSlotWidth < 24,
  };
}
