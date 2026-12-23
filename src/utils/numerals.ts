export type NumeralMode = 'western' | 'eastern';

const EASTERN_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function formatNum(value: number | string, mode: NumeralMode): string {
  const str = String(value);
  if (mode === 'western') return str;
  return str.replace(/\d/g, (d) => EASTERN_DIGITS[Number(d)] ?? d);
}

export function formatTime(totalSeconds: number, mode: NumeralMode): string {
  const mins = Math.floor(Math.max(0, totalSeconds) / 60);
  const secs = Math.floor(Math.max(0, totalSeconds) % 60);
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return formatNum(formatted, mode);
}
