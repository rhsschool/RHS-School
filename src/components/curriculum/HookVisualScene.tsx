import React from 'react';
import { HookIllustrationKind } from '../../data/lessonPathwayTypes';
import { NumeralMode, formatNum } from '../../utils/numerals';

interface HookVisualSceneProps {
  kind: HookIllustrationKind;
  numeralMode: NumeralMode;
  isAr: boolean;
}

export const HookVisualScene: React.FC<HookVisualSceneProps> = ({
  kind,
  numeralMode,
  isAr,
}) => {
  return (
    <div className="w-full h-36 sm:h-40 rounded-2xl bg-gradient-to-br from-sky-50 via-indigo-50/70 to-emerald-50 dark:from-slate-800 dark:via-slate-850 dark:to-slate-900 border border-sky-200/80 dark:border-slate-700 flex items-center justify-center p-3 overflow-hidden">
      {kind === 'fractions_pizza' && (
        <svg viewBox="0 0 260 110" className="w-full h-full max-w-[260px]" aria-hidden="true">
          <circle cx="70" cy="55" r="40" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
          <path d="M70 55 L70 15 A40 40 0 0 1 110 55 Z" fill="#F59E0B" opacity="0.85" />
          <path d="M70 55 L110 55 A40 40 0 0 1 70 95 Z" fill="#F59E0B" opacity="0.85" />
          <line x1="70" y1="15" x2="70" y2="95" stroke="#B45309" strokeWidth="2" />
          <line x1="30" y1="55" x2="110" y2="55" stroke="#B45309" strokeWidth="2" />
          <text x="130" y="61" fontSize="22" fontWeight="900" fill="#0F172A" textAnchor="middle">+</text>
          <circle cx="190" cy="55" r="40" fill="#ECFDF5" stroke="#059669" strokeWidth="3" />
          <path d="M190 55 L190 15 A40 40 0 0 1 230 55 Z" fill="#10B981" opacity="0.85" />
          <line x1="190" y1="15" x2="190" y2="95" stroke="#047857" strokeWidth="2" />
          <line x1="150" y1="55" x2="230" y2="55" stroke="#047857" strokeWidth="2" />
        </svg>
      )}

      {kind === 'balance_equation' && (
        <svg viewBox="0 0 260 110" className="w-full h-full max-w-[260px]" aria-hidden="true">
          <polygon points="130,30 120,95 140,95" fill="#475569" />
          <rect x="98" y="95" width="64" height="8" rx="4" fill="#334155" />
          <line x1="46" y1="36" x2="214" y2="36" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
          <rect x="28" y="42" width="42" height="24" rx="6" fill="#3B82F6" />
          <text x="49" y="59" fontSize="13" fontWeight="900" fill="#FFF" textAnchor="middle">
            {isAr ? '٢ س' : '2x'}
          </text>
          <circle cx="84" cy="54" r="11" fill="#F59E0B" />
          <text x="84" y="58" fontSize="11" fontWeight="900" fill="#FFF" textAnchor="middle">
            {formatNum(4, numeralMode)}
          </text>
          <rect x="176" y="42" width="48" height="24" rx="6" fill="#10B981" />
          <text x="200" y="59" fontSize="13" fontWeight="900" fill="#FFF" textAnchor="middle">
            {formatNum(14, numeralMode)}
          </text>
        </svg>
      )}

      {kind === 'geometry_angles' && (
        <svg viewBox="0 0 260 110" className="w-full h-full max-w-[260px]" aria-hidden="true">
          <polygon points="45,88 140,88 95,22" fill="#BAE6FD" stroke="#0284C7" strokeWidth="3" />
          <path d="M58 88 A14 14 0 0 0 53 76" fill="none" stroke="#EA580C" strokeWidth="2.5" />
          <rect x="165" y="28" width="65" height="58" rx="6" fill="#D1FAE5" stroke="#059669" strokeWidth="3" />
          <text x="197" y="62" fontSize="12" fontWeight="900" fill="#065F46" textAnchor="middle">
            {formatNum('l × w', numeralMode)}
          </text>
        </svg>
      )}

      {kind === 'coordinate_map' && (
        <svg viewBox="0 0 260 110" className="w-full h-full max-w-[260px]" aria-hidden="true">
          <line x1="30" y1="90" x2="230" y2="90" stroke="#64748B" strokeWidth="2" />
          <line x1="40" y1="12" x2="40" y2="98" stroke="#64748B" strokeWidth="2" />
          <line x1="40" y1="90" x2="195" y2="26" stroke="#2563EB" strokeWidth="3.5" />
          <line x1="40" y1="90" x2="195" y2="90" stroke="#10B981" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="195" y1="90" x2="195" y2="26" stroke="#F59E0B" strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="40" cy="90" r="5" fill="#DC2626" />
          <circle cx="195" cy="26" r="6" fill="#2563EB" />
        </svg>
      )}

      {kind === 'venn_groups' && (
        <svg viewBox="0 0 260 110" className="w-full h-full max-w-[260px]" aria-hidden="true">
          <circle cx="105" cy="55" r="38" fill="#3B82F6" opacity="0.35" stroke="#1D4ED8" strokeWidth="2.5" />
          <circle cx="155" cy="55" r="38" fill="#10B981" opacity="0.35" stroke="#047857" strokeWidth="2.5" />
          <text x="80" y="59" fontSize="13" fontWeight="900" fill="#1E3A8A" textAnchor="middle">A</text>
          <text x="130" y="59" fontSize="13" fontWeight="900" fill="#0F172A" textAnchor="middle">∩</text>
          <text x="180" y="59" fontSize="13" fontWeight="900" fill="#065F46" textAnchor="middle">B</text>
        </svg>
      )}

      {kind === 'stats_chart' && (
        <svg viewBox="0 0 260 110" className="w-full h-full max-w-[260px]" aria-hidden="true">
          <line x1="35" y1="90" x2="225" y2="90" stroke="#475569" strokeWidth="2.5" />
          <rect x="52" y="52" width="26" height="38" rx="4" fill="#38BDF8" />
          <rect x="92" y="32" width="26" height="58" rx="4" fill="#818CF8" />
          <rect x="132" y="20" width="26" height="70" rx="4" fill="#10B981" />
          <rect x="172" y="42" width="26" height="48" rx="4" fill="#F59E0B" />
        </svg>
      )}

      {kind === 'place_value_towers' && (
        <svg viewBox="0 0 260 110" className="w-full h-full max-w-[260px]" aria-hidden="true">
          <rect x="35" y="18" width="46" height="74" rx="8" fill="#6366F1" />
          <rect x="95" y="34" width="46" height="58" rx="8" fill="#0EA5E9" />
          <rect x="155" y="50" width="46" height="42" rx="8" fill="#10B981" />
          <text x="58" y="60" fontSize="16" fontWeight="900" fill="#FFF" textAnchor="middle">{formatNum(3, numeralMode)}</text>
          <text x="118" y="66" fontSize="16" fontWeight="900" fill="#FFF" textAnchor="middle">{formatNum(5, numeralMode)}</text>
          <text x="178" y="74" fontSize="16" fontWeight="900" fill="#FFF" textAnchor="middle">{formatNum(4, numeralMode)}</text>
        </svg>
      )}

      {(kind === 'area_garden' || kind === 'shopping_money' || kind === 'number_line_hop' || kind === 'clock_schedule' || kind === 'measurement_lab') && (
        <svg viewBox="0 0 260 110" className="w-full h-full max-w-[260px]" aria-hidden="true">
          <line x1="25" y1="68" x2="235" y2="68" stroke="#0284C7" strokeWidth="3.5" strokeLinecap="round" />
          {[0, 1, 2, 3, 4, 5].map((step) => {
            const x = 40 + step * 36;
            return (
              <g key={step}>
                <line x1={x} y1="60" x2={x} y2="76" stroke="#0284C7" strokeWidth="2.5" />
                <text x={x} y="92" fontSize="11" fontWeight="900" fill="#334155" textAnchor="middle">
                  {formatNum(step * 2, numeralMode)}
                </text>
              </g>
            );
          })}
          <path d="M 40 60 Q 94 16 148 60" fill="none" stroke="#F59E0B" strokeWidth="3" strokeDasharray="5 3" />
          <circle cx="148" cy="68" r="7" fill="#10B981" stroke="#FFF" strokeWidth="2" />
        </svg>
      )}
    </div>
  );
};
