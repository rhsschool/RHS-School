import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';

export interface MathLabProps {
  language: Language;
  numeralMode: NumeralMode;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
  hideResult?: boolean;
  pinVersion?: number;
}

export function gcdInt(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcmInt(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.round(a * b)) / gcdInt(a, b);
}

export function simplifyFraction(num: number, den: number): { n: number; d: number } {
  if (den === 0) return { n: num, d: 1 };
  const sign = den < 0 ? -1 : 1;
  const g = gcdInt(num, den);
  return { n: (num * sign) / g, d: Math.abs(den) / g };
}

export function fmtNum(val: number | string, numeralMode: NumeralMode, maxDp = 3): string {
  if (typeof val === 'string') return formatNum(val, numeralMode);
  if (!Number.isFinite(val)) return '—';
  const rounded = Math.abs(val) < 1e-10 ? 0 : Number(val.toFixed(maxDp));
  return formatNum(String(rounded), numeralMode);
}

export function stampMathSummaryCard(opts: {
  title: string;
  subtitle?: string;
  lines: string[];
  accent?: string;
  label?: string;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
}) {
  const { title, subtitle, lines, accent = '#2563EB', label, onInsertImage } = opts;
  const c = document.createElement('canvas');
  const h = Math.max(200, 110 + lines.length * 36);
  c.width = 560;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(4, 4, 552, h - 8, 22);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(4, 4, 552, 54, [20, 20, 0, 0]);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 20px Cairo, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(title.slice(0, 48), 22, 31, 516);

  let y = 76;
  if (subtitle) {
    ctx.fillStyle = '#475569';
    ctx.font = '700 14px Cairo, sans-serif';
    ctx.fillText(subtitle.slice(0, 62), 22, y, 516);
    y += 28;
  }

  ctx.fillStyle = '#0F172A';
  ctx.font = '700 16px "IBM Plex Mono", Cairo, monospace';
  lines.slice(0, 8).forEach((ln) => {
    ctx.fillText(ln.slice(0, 62), 22, y, 516);
    y += 32;
  });

  onInsertImage(c.toDataURL('image/png'), 420, Math.round((h / 560) * 420), label || title);
}

// Error function & standard normal CDF (Abramowitz & Stegun 7.1.26)
export function erfApprox(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) *
      Math.exp(-ax * ax);
  return sign * y;
}

export function normalCdf(z: number): number {
  return 0.5 * (1 + erfApprox(z / Math.SQRT2));
}

export function normalPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

// Safe recursive-descent math expression parser (no eval / new Function)
type Token =
  | { kind: 'num'; val: number }
  | { kind: 'id'; val: string }
  | { kind: 'op'; val: string }
  | { kind: 'lparen' }
  | { kind: 'rparen' };

function tokenizeMathExpr(raw: string): Token[] {
  const cleaned = raw
    .replace(/−/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/π/g, 'pi')
    .replace(/\s+/g, '');

  const tokens: Token[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let end = i + 1;
      while (end < cleaned.length && ((cleaned[end] >= '0' && cleaned[end] <= '9') || cleaned[end] === '.')) {
        end++;
      }
      tokens.push({ kind: 'num', val: parseFloat(cleaned.slice(i, end)) });
      i = end;
      continue;
    }
    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      let end = i + 1;
      while (end < cleaned.length && ((cleaned[end] >= 'a' && cleaned[end] <= 'z') || (cleaned[end] >= 'A' && cleaned[end] <= 'Z'))) {
        end++;
      }
      tokens.push({ kind: 'id', val: cleaned.slice(i, end).toLowerCase() });
      i = end;
      continue;
    }
    if (ch === '(') {
      tokens.push({ kind: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ kind: 'rparen' });
      i++;
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      tokens.push({ kind: 'op', val: ch });
      i++;
      continue;
    }
    i++;
  }

  // Insert implicit multiplication: num|rparen|var before id|lparen
  const out: Token[] = [];
  const fnNames = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sqrt', 'abs', 'ln', 'log', 'exp']);
  for (let k = 0; k < tokens.length; k++) {
    const cur = tokens[k];
    if (k > 0) {
      const prev = tokens[k - 1];
      const prevEndsVal =
        prev.kind === 'num' ||
        prev.kind === 'rparen' ||
        (prev.kind === 'id' && !fnNames.has(prev.val));
      const curStartsVal = cur.kind === 'id' || cur.kind === 'lparen' || cur.kind === 'num';
      if (prevEndsVal && curStartsVal && !(prev.kind === 'id' && fnNames.has(prev.val) && cur.kind === 'lparen')) {
        out.push({ kind: 'op', val: '*' });
      }
    }
    out.push(cur);
  }
  return out;
}

export function evalMathExpr(expr: string, xVal: number): number {
  try {
    const tokens = tokenizeMathExpr(expr);
    if (tokens.length === 0) return NaN;
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    const parseAddSub = (): number => {
      let left = parseMulDiv();
      while (peek()?.kind === 'op' && (peek() as { kind: 'op'; val: string }).val.match(/^[+-]$/)) {
        const op = (consume() as { kind: 'op'; val: string }).val;
        const right = parseMulDiv();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };

    const parseMulDiv = (): number => {
      let left = parseUnary();
      while (peek()?.kind === 'op' && (peek() as { kind: 'op'; val: string }).val.match(/^[*/]$/)) {
        const op = (consume() as { kind: 'op'; val: string }).val;
        const right = parseUnary();
        left = op === '*' ? left * right : left / right;
      }
      return left;
    };

    const parseUnary = (): number => {
      const t = peek();
      if (t?.kind === 'op' && (t.val === '+' || t.val === '-')) {
        consume();
        const v = parseUnary();
        return t.val === '-' ? -v : v;
      }
      return parsePow();
    };

    const parsePow = (): number => {
      const base = parsePrimary();
      if (peek()?.kind === 'op' && (peek() as { kind: 'op'; val: string }).val === '^') {
        consume();
        const exp = parseUnary();
        return Math.pow(base, exp);
      }
      return base;
    };

    const parsePrimary = (): number => {
      const t = peek();
      if (!t) return NaN;
      if (t.kind === 'num') {
        consume();
        return t.val;
      }
      if (t.kind === 'lparen') {
        consume();
        const val = parseAddSub();
        if (peek()?.kind === 'rparen') consume();
        return val;
      }
      if (t.kind === 'id') {
        consume();
        if (t.val === 'x') return xVal;
        if (t.val === 'pi') return Math.PI;
        if (t.val === 'e') return Math.E;
        let arg = NaN;
        if (peek()?.kind === 'lparen') {
          consume();
          arg = parseAddSub();
          if (peek()?.kind === 'rparen') consume();
        } else {
          arg = parseUnary();
        }
        switch (t.val) {
          case 'sin':
            return Math.sin(arg);
          case 'cos':
            return Math.cos(arg);
          case 'tan':
            return Math.tan(arg);
          case 'asin':
            return Math.asin(arg);
          case 'acos':
            return Math.acos(arg);
          case 'atan':
            return Math.atan(arg);
          case 'sqrt':
            return arg < 0 ? NaN : Math.sqrt(arg);
          case 'abs':
            return Math.abs(arg);
          case 'ln':
            return arg <= 0 ? NaN : Math.log(arg);
          case 'log':
            return arg <= 0 ? NaN : Math.log10(arg);
          case 'exp':
            return Math.exp(arg);
          default:
            return NaN;
        }
      }
      return NaN;
    };

    const res = parseAddSub();
    return Number.isFinite(res) ? res : NaN;
  } catch {
    return NaN;
  }
}
