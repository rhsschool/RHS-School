import React from 'react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';

interface MathFormulaTextProps {
  text: string;
  language: Language;
  numeralMode: NumeralMode;
  block?: boolean;
  className?: string;
}

const FRACTION_OR_POWER_RE =
  /(\([^()]+\)\/\([^()]+\)|\([^()]+\)\/[A-Za-z0-9\u0660-\u0669]+|[A-Za-z0-9\u0660-\u0669]+\/[A-Za-z0-9\u0660-\u0669]+|[A-Za-z0-9]+\^[0-9]+|<=|>=|<=>|=>)/g;

function normalizeMathChars(raw: string, language: Language, numeralMode: NumeralMode): string {
  let s = raw
    .replace(/<=>/g, '⟺')
    .replace(/=>/g, '⟹')
    .replace(/<=/g, '≤')
    .replace(/>=/g, '≥');
  if (language === 'ar') {
    // Keep English variable tokens readable or map x/y cleanly in Arabic math expressions when standalone
    s = s.replace(/\bx\b/g, 'س').replace(/\by\b/g, 'ص');
  }
  return formatNum(s, numeralMode);
}

const StackedFraction: React.FC<{
  num: string;
  den: string;
  language: Language;
  numeralMode: NumeralMode;
}> = ({ num, den, language, numeralMode }) => (
  <span
    dir="ltr"
    className="inline-flex flex-col items-center justify-center align-middle mx-1 px-1 leading-none font-mono-num tabular-nums"
  >
    <span className="text-[0.84em] font-black pb-0.5 px-1 border-b-2 border-current">
      {normalizeMathChars(num, language, numeralMode)}
    </span>
    <span className="text-[0.84em] font-black pt-0.5 px-1">
      {normalizeMathChars(den, language, numeralMode)}
    </span>
  </span>
);

export const MathFormulaText: React.FC<MathFormulaTextProps> = ({
  text,
  language,
  numeralMode,
  block = false,
  className = '',
}) => {
  const tokens = text.split(FRACTION_OR_POWER_RE);

  const rendered = tokens.map((tok, idx) => {
    if (!tok) return null;
    if (tok === '<=' || tok === '>=' || tok === '<=>' || tok === '=>') {
      return (
        <span key={idx} className="mx-1 font-bold">
          {normalizeMathChars(tok, language, numeralMode)}
        </span>
      );
    }

    // Power like x^2 or 10^n
    const powMatch = tok.match(/^([A-Za-z0-9]+)\^([0-9]+)$/);
    if (powMatch) {
      return (
        <span key={idx} dir="ltr" className="inline-flex items-baseline font-mono-num tabular-nums mx-0.5">
          <span>{normalizeMathChars(powMatch[1], language, numeralMode)}</span>
          <sup className="text-[0.7em] font-black ms-0.5">
            {formatNum(powMatch[2], numeralMode)}
          </sup>
        </span>
      );
    }

    // Stacked fraction a/b
    const slashIdx = tok.indexOf('/');
    if (slashIdx > 0 && slashIdx < tok.length - 1 && !tok.includes('http')) {
      const left = tok.slice(0, slashIdx).replace(/^\((.+)\)$/, '$1');
      const right = tok.slice(slashIdx + 1).replace(/^\((.+)\)$/, '$1');
      return (
        <StackedFraction
          key={idx}
          num={left}
          den={right}
          language={language}
          numeralMode={numeralMode}
        />
      );
    }

    return (
      <React.Fragment key={idx}>
        {normalizeMathChars(tok, language, numeralMode)}
      </React.Fragment>
    );
  });

  if (block) {
    return (
      <div
        dir="ltr"
        className={`inline-flex flex-wrap items-center justify-center gap-1 px-3 py-2 rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 font-mono-num text-sm sm:text-base font-black text-slate-900 dark:text-white ${className}`}
      >
        {rendered}
      </div>
    );
  }

  return <span className={className}>{rendered}</span>;
};
