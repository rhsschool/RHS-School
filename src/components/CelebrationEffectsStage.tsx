import React, { useState } from 'react';
import { CelebrationEffectId, getCelebrationEffectMeta } from '../data/celebrationEffects';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';

export interface ActiveCelebrationBurst {
  id: string;
  kind: CelebrationEffectId;
}

interface CelebrationEffectsStageProps {
  bursts: ActiveCelebrationBurst[];
  language: Language;
  onInteractBurst?: (burstId: string) => void;
}

const BALLOON_CONFIGS = [
  { left: '10%', color: '#F43F5E', highlight: '#FDA4AF', delay: '0ms', size: 66 },
  { left: '24%', color: '#0EA5E9', highlight: '#7DD3FC', delay: '140ms', size: 74 },
  { left: '40%', color: '#F59E0B', highlight: '#FDE047', delay: '70ms', size: 70 },
  { left: '58%', color: '#10B981', highlight: '#6EE7B7', delay: '190ms', size: 76 },
  { left: '74%', color: '#8B5CF6', highlight: '#C4B5FD', delay: '110ms', size: 68 },
  { left: '88%', color: '#EC4899', highlight: '#F9A8D4', delay: '230ms', size: 64 },
];

const BUBBLE_CONFIGS = [
  { left: '12%', size: 52, delay: '0ms', hue: '#38BDF8' },
  { left: '22%', size: 72, delay: '180ms', hue: '#A78BFA' },
  { left: '34%', size: 58, delay: '90ms', hue: '#2DD4BF' },
  { left: '47%', size: 82, delay: '240ms', hue: '#F472B6' },
  { left: '61%', size: 62, delay: '130ms', hue: '#60A5FA' },
  { left: '73%', size: 76, delay: '40ms', hue: '#34D399' },
  { left: '85%', size: 54, delay: '210ms', hue: '#C084FC' },
  { left: '53%', size: 48, delay: '320ms', hue: '#38BDF8' },
];

const BUTTERFLY_CONFIGS = [
  { top: '66%', wingA: '#EC4899', wingB: '#F472B6', body: '#831843', delay: '0ms', scale: 1.1 },
  { top: '42%', wingA: '#0EA5E9', wingB: '#38BDF8', body: '#0C4A6E', delay: '180ms', scale: 0.98 },
  { top: '76%', wingA: '#F59E0B', wingB: '#FBBF24', body: '#78350F', delay: '320ms', scale: 1.16 },
  { top: '28%', wingA: '#8B5CF6', wingB: '#C084FC', body: '#4C1D95', delay: '120ms', scale: 1.02 },
  { top: '54%', wingA: '#10B981', wingB: '#34D399', body: '#064E3B', delay: '420ms', scale: 0.94 },
];

const STAR_POSITIONS = [
  { left: '16%', top: '24%', size: 44, color: '#FACC15', delay: '0ms' },
  { left: '32%', top: '16%', size: 54, color: '#FDE047', delay: '120ms' },
  { left: '50%', top: '28%', size: 60, color: '#38BDF8', delay: '60ms' },
  { left: '68%', top: '18%', size: 48, color: '#FBBF24', delay: '190ms' },
  { left: '84%', top: '28%', size: 44, color: '#F472B6', delay: '140ms' },
  { left: '24%', top: '50%', size: 42, color: '#A78BFA', delay: '240ms' },
  { left: '76%', top: '50%', size: 48, color: '#FACC15', delay: '280ms' },
];

const TROPHY_ITEMS = [
  { left: '18%', type: 'crown' as const, delay: '80ms', size: 70 },
  { left: '36%', type: 'trophy' as const, delay: '0ms', size: 82 },
  { left: '50%', type: 'crown' as const, delay: '140ms', size: 88 },
  { left: '64%', type: 'trophy' as const, delay: '60ms', size: 80 },
  { left: '82%', type: 'crown' as const, delay: '200ms', size: 68 },
];

const CAR_CONFIGS = [
  {
    top: '26%',
    delay: '0ms',
    body: '#EF4444',
    roof: '#FCA5A5',
    stripe: '#FACC15',
    num: '1',
    type: 'racer' as const,
  },
  {
    top: '44%',
    delay: '220ms',
    body: '#0EA5E9',
    roof: '#7DD3FC',
    stripe: '#FFFFFF',
    num: '7',
    type: 'racer' as const,
  },
  {
    top: '61%',
    delay: '420ms',
    body: '#F59E0B',
    roof: '#FDE047',
    stripe: '#1E293B',
    num: '🚌',
    type: 'bus' as const,
  },
  {
    top: '76%',
    delay: '120ms',
    body: '#10B981',
    roof: '#6EE7B7',
    stripe: '#FEF08A',
    num: '5',
    type: 'racer' as const,
  },
];

export const CelebrationEffectsStage: React.FC<CelebrationEffectsStageProps> = ({
  bursts,
  language,
  onInteractBurst,
}) => {
  const [reactions, setReactions] = useState<Record<string, { count: number; badge: string }>>({});

  if (bursts.length === 0) return null;

  const triggerItemReact = (
    burstId: string,
    itemKey: string,
    kind: CelebrationEffectId,
    badgeAr: string,
    badgeEn: string,
    speechAr: string,
    speechEn: string
  ) => {
    onInteractBurst?.(burstId);
    setReactions((prev) => ({
      ...prev,
      [itemKey]: {
        count: (prev[itemKey]?.count ?? 0) + 1,
        badge: language === 'ar' ? badgeAr : badgeEn,
      },
    }));

    if (kind === 'cars') soundEngine.playCarHonkZoom();
    else if (kind === 'bubbles' || kind === 'balloons') soundEngine.playBubblePop();
    else if (kind === 'butterflies') soundEngine.playButterfliesChime();
    else if (kind === 'rocket') soundEngine.playRocketLaunch();
    else if (kind === 'airplane') soundEngine.playAirplaneFlyby();
    else if (kind === 'trophy') soundEngine.playTrophyFanfare();
    else if (kind === 'applause') soundEngine.playApplause();
    else soundEngine.playStar();

    soundEngine.speakText(language === 'ar' ? speechAr : speechEn, language);
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-30 overflow-hidden"
    >
      {bursts.map((burst) => {
        const meta = getCelebrationEffectMeta(burst.kind);
        const label = language === 'ar' ? meta.ar : meta.en;

        return (
          <div key={burst.id} className="absolute inset-0 pointer-events-none">
            {/* Non-blocking top celebratory pill badge */}
            <div
              className="animate-celeb-banner absolute top-4 left-1/2 px-4 py-1.5 rounded-2xl shadow-lg border backdrop-blur-md flex items-center gap-2 text-xs sm:text-sm font-black"
              style={{
                backgroundColor: meta.softBgLight,
                borderColor: meta.borderTint,
                color: '#0F172A',
              }}
            >
              <span className="text-base sm:text-lg leading-none">{meta.emoji}</span>
              <span className="whitespace-nowrap">{label}</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white/80 text-slate-600 hidden sm:inline">
                {language === 'ar' ? 'انقر للتفاعل 👆' : 'Tap items 👆'}
              </span>
            </div>

            {/* INTERACTIVE RACE CARS & SCHOOL BUS */}
            {burst.kind === 'cars' && (
              <div className="absolute inset-0 pointer-events-none">
                {CAR_CONFIGS.map((car, idx) => {
                  const key = `${burst.id}-car-${idx}`;
                  const react = reactions[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() =>
                        triggerItemReact(
                          burst.id,
                          key,
                          'cars',
                          'بيييب! 🏎️💨',
                          'Beep Beep! 🏎️',
                          'انطلق يا بطل!',
                          'Zoom zoom champion!'
                        )
                      }
                      style={{ top: car.top, animationDelay: car.delay }}
                      className="animate-celeb-car pointer-events-auto cursor-pointer absolute left-0 focus:outline-none group"
                    >
                      <div className={`relative transition-transform ${react ? 'animate-celeb-react' : ''} group-hover:scale-110`}>
                        {react && (
                          <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-xl bg-amber-300 text-slate-950 text-xs font-black shadow-md whitespace-nowrap border border-white">
                            {react.badge}
                          </span>
                        )}
                        <svg width="136" height="72" viewBox="0 0 136 72" fill="none" className="drop-shadow-xl">
                          {/* Speed wind lines */}
                          <path d="M2 30 H18 M5 38 H22 M8 46 H19" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
                          {car.type === 'bus' ? (
                            <>
                              <rect x="22" y="16" width="96" height="36" rx="10" fill={car.body} stroke="#FFFFFF" strokeWidth="2.5" />
                              <rect x="28" y="21" width="20" height="14" rx="3" fill="#E0F2FE" />
                              <rect x="52" y="21" width="20" height="14" rx="3" fill="#E0F2FE" />
                              <rect x="76" y="21" width="20" height="14" rx="3" fill="#E0F2FE" />
                              <path d="M100 21 H111 L114 35 H100 Z" fill="#BAE6FD" />
                              <rect x="24" y="40" width="92" height="5" fill={car.stripe} />
                            </>
                          ) : (
                            <>
                              <path d="M22 48 L26 29 L46 26 L60 14 H88 L104 28 L120 33 C124 35 126 41 124 48 Z" fill={car.body} stroke="#FFFFFF" strokeWidth="2.5" />
                              <path d="M52 27 L62 17 H84 L96 27 Z" fill="#E0F2FE" />
                              <rect x="28" y="34" width="84" height="5" rx="2.5" fill={car.stripe} />
                              <circle cx="72" cy="37" r="9" fill="#FFFFFF" />
                              <text x="72" y="41" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0F172A">
                                {car.num}
                              </text>
                              {/* Spoiler */}
                              <path d="M20 24 L30 24 L27 32 L18 32 Z" fill={car.stripe} />
                            </>
                          )}
                          {/* Headlight glow */}
                          <ellipse cx="122" cy="39" rx="5" ry="4" fill="#FEF08A" />
                          {/* Wheels */}
                          <circle cx="44" cy="52" r="12" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2.5" />
                          <circle cx="44" cy="52" r="5" fill="#CBD5E1" />
                          <circle cx="100" cy="52" r="12" fill="#1E293B" stroke="#FFFFFF" strokeWidth="2.5" />
                          <circle cx="100" cy="52" r="5" fill="#CBD5E1" />
                        </svg>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 1. APPLAUSE */}
            {burst.kind === 'applause' && (
              <div className="absolute inset-0 pointer-events-none">
                {[
                  { left: '22%', top: '54%', delay: '0ms', scale: 0.95 },
                  { left: '50%', top: '44%', delay: '120ms', scale: 1.25 },
                  { left: '78%', top: '54%', delay: '220ms', scale: 0.95 },
                ].map((spot, idx) => {
                  const key = `${burst.id}-clap-${idx}`;
                  const react = reactions[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() =>
                        triggerItemReact(
                          burst.id,
                          key,
                          'applause',
                          'تصفيق حار! 👏',
                          'Big Cheers! 👏',
                          'أحسنتم جميعاً!',
                          'Great applause!'
                        )
                      }
                      style={{ left: spot.left, top: spot.top }}
                      className="pointer-events-auto cursor-pointer absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                    >
                      <div
                        className="animate-celeb-ring absolute left-1/2 top-1/2 w-24 h-24 rounded-full border-4 border-amber-400/70 pointer-events-none"
                        style={{ animationDelay: spot.delay }}
                      />
                      <div
                        className={`animate-celeb-clap flex flex-col items-center ${react ? 'animate-celeb-react' : ''}`}
                        style={{
                          animationDelay: spot.delay,
                          transform: `scale(${spot.scale})`,
                        }}
                      >
                        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 shadow-2xl border-4 border-white flex items-center justify-center">
                          <span className="text-4xl sm:text-5xl leading-none drop-shadow">👏</span>
                        </div>
                        <span className="mt-1.5 text-lg font-black text-amber-500 drop-shadow-sm">
                          {react ? react.badge : '✨ ♫ ✨'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 2. COLORFUL BALLOONS */}
            {burst.kind === 'balloons' && (
              <div className="absolute inset-0 pointer-events-none">
                {BALLOON_CONFIGS.map((b, idx) => {
                  const key = `${burst.id}-bal-${idx}`;
                  const react = reactions[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() =>
                        triggerItemReact(
                          burst.id,
                          key,
                          'balloons',
                          'بوب! 🎈',
                          'Pop! 🎈',
                          'رائع!',
                          'Pop!'
                        )
                      }
                      className="animate-celeb-balloon pointer-events-auto cursor-pointer absolute bottom-0 focus:outline-none"
                      style={{ left: b.left, animationDelay: b.delay }}
                    >
                      <div className={`relative ${react ? 'animate-celeb-react' : ''}`}>
                        {react && (
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-lg bg-white text-slate-900 text-xs font-black shadow">
                            {react.badge}
                          </span>
                        )}
                        <svg
                          width={b.size}
                          height={Math.round(b.size * 1.6)}
                          viewBox="0 0 80 128"
                          fill="none"
                          className="drop-shadow-lg"
                        >
                          <path
                            d="M40 84 Q33 98 44 108 Q36 118 41 127"
                            stroke="#94A3B8"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                          <polygon points="34,82 46,82 40,74" fill={b.color} />
                          <ellipse cx="40" cy="40" rx="28" ry="35" fill={b.color} />
                          <ellipse
                            cx="29"
                            cy="26"
                            rx="8"
                            ry="14"
                            transform="rotate(-18 29 26)"
                            fill={b.highlight}
                            fillOpacity="0.65"
                          />
                          <circle cx="25" cy="18" r="3" fill="#FFFFFF" fillOpacity="0.85" />
                        </svg>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 3. ROCKET LAUNCH */}
            {burst.kind === 'rocket' && (
              <div className="absolute inset-0 pointer-events-none">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() =>
                    triggerItemReact(
                      burst.id,
                      `${burst.id}-rocket`,
                      'rocket',
                      'انطلاق! 🚀',
                      'Blast Off! 🚀',
                      'إلى القمة!',
                      'To the stars!'
                    )
                  }
                  className="animate-celeb-rocket pointer-events-auto cursor-pointer absolute left-[24%] bottom-[4%] focus:outline-none"
                >
                  <div className={`relative flex flex-col items-center ${reactions[`${burst.id}-rocket`] ? 'animate-celeb-react' : ''}`}>
                    <svg width="110" height="155" viewBox="0 0 110 155" fill="none" className="drop-shadow-2xl">
                      <path d="M32 82 L12 114 L34 108 Z" fill="#EF4444" />
                      <path d="M78 82 L98 114 L76 108 Z" fill="#EF4444" />
                      <path d="M55 90 L48 118 L62 118 Z" fill="#DC2626" />
                      <path
                        d="M55 8 C34 32 30 68 35 106 L75 106 C80 68 76 32 55 8 Z"
                        fill="#F8FAFC"
                        stroke="#CBD5E1"
                        strokeWidth="2"
                      />
                      <path d="M55 8 C44 20 39 32 37 42 L73 42 C71 32 66 20 55 8 Z" fill="#F97316" />
                      <circle cx="55" cy="64" r="14" fill="#0284C7" stroke="#E2E8F0" strokeWidth="4" />
                      <circle cx="51" cy="60" r="4" fill="#BAE6FD" fillOpacity="0.85" />
                      <rect x="43" y="106" width="24" height="8" rx="3" fill="#475569" />
                      <g className="animate-celeb-flame">
                        <path d="M42 114 Q55 154 68 114 Z" fill="#F59E0B" />
                        <path d="M47 114 Q55 142 63 114 Z" fill="#FEF08A" />
                      </g>
                    </svg>
                    <div className="relative -mt-4 flex items-center gap-2">
                      <span className="animate-celeb-smoke w-7 h-7 rounded-full bg-white/85 blur-[1px]" />
                      <span className="animate-celeb-smoke w-9 h-9 rounded-full bg-amber-100/80 blur-[1px]" style={{ animationDelay: '180ms' }} />
                      <span className="animate-celeb-smoke w-6 h-6 rounded-full bg-white/80 blur-[1px]" style={{ animationDelay: '340ms' }} />
                    </div>
                  </div>
                </button>
              </div>
            )}

            {/* 4. FLYING AIRPLANE */}
            {burst.kind === 'airplane' && (
              <div className="absolute inset-0 pointer-events-none">
                <div
                  className="animate-celeb-contrail absolute left-0 top-[46%] w-[85vw] h-3 -rotate-[12deg] rounded-full pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(56,189,248,0) 0%, rgba(224,242,254,0.75) 55%, rgba(56,189,248,0.85) 100%)',
                  }}
                />
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() =>
                    triggerItemReact(
                      burst.id,
                      `${burst.id}-plane`,
                      'airplane',
                      'تحليق! ✈️',
                      'Sky High! ✈️',
                      'تحليق رائع!',
                      'Flying high!'
                    )
                  }
                  className="animate-celeb-plane pointer-events-auto cursor-pointer absolute left-0 top-[40%] focus:outline-none"
                >
                  <svg width="138" height="82" viewBox="0 0 140 84" fill="none" className="drop-shadow-xl">
                    <path d="M22 40 L8 18 L28 24 L36 42 Z" fill="#0284C7" />
                    <path d="M58 36 L82 14 L96 14 L78 38 Z" fill="#38BDF8" />
                    <path
                      d="M16 44 C18 35 34 33 68 33 L106 35 C124 36 134 42 134 46 C134 51 122 54 102 54 L40 52 C24 51 15 48 16 44 Z"
                      fill="#FFFFFF"
                      stroke="#0EA5E9"
                      strokeWidth="2.5"
                    />
                    <path d="M26 45 L118 46" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
                    <path d="M108 37 C118 38 125 41 126 44 L108 44 Z" fill="#0369A1" />
                    <circle cx="52" cy="40" r="2.6" fill="#0EA5E9" />
                    <circle cx="64" cy="40" r="2.6" fill="#0EA5E9" />
                    <circle cx="76" cy="40" r="2.6" fill="#0EA5E9" />
                    <circle cx="88" cy="40" r="2.6" fill="#0EA5E9" />
                    <path d="M54 48 L36 70 L54 70 L78 49 Z" fill="#0EA5E9" />
                  </svg>
                </button>
              </div>
            )}

            {/* 5. FIREWORKS OVERLAY ACCENTS */}
            {burst.kind === 'fireworks' && (
              <div className="absolute inset-0 pointer-events-none">
                {[
                  { left: '25%', top: '30%', color: '#F43F5E', delay: '0ms' },
                  { left: '50%', top: '24%', color: '#F59E0B', delay: '180ms' },
                  { left: '75%', top: '32%', color: '#8B5CF6', delay: '320ms' },
                ].map((fw, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() =>
                      triggerItemReact(
                        burst.id,
                        `${burst.id}-fw-${idx}`,
                        'fireworks',
                        'رائع! 🎆',
                        'Boom! 🎆',
                        'احتفال جميل!',
                        'Awesome fireworks!'
                      )
                    }
                    style={{ left: fw.left, top: fw.top }}
                    className="pointer-events-auto cursor-pointer absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                  >
                    <div
                      className="animate-celeb-ring w-32 h-32 rounded-full border-4"
                      style={{ borderColor: fw.color, animationDelay: fw.delay }}
                    />
                    <div
                      className="animate-celeb-twinkle absolute inset-0 flex items-center justify-center text-4xl"
                      style={{ animationDelay: fw.delay }}
                    >
                      ✨
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* 6. CONFETTI POPPER ARCS */}
            {burst.kind === 'confetti' && (
              <div className="absolute inset-0 pointer-events-none">
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() =>
                    triggerItemReact(burst.id, `${burst.id}-cf1`, 'confetti', '🎉', '🎉', 'مبروك!', 'Celebrate!')
                  }
                  className="animate-celeb-twinkle pointer-events-auto cursor-pointer absolute left-[8%] bottom-[14%] text-5xl sm:text-6xl drop-shadow-lg focus:outline-none"
                >
                  🎉
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() =>
                    triggerItemReact(burst.id, `${burst.id}-cf2`, 'confetti', '🎊', '🎊', 'أحسنت!', 'Yay!')
                  }
                  className="animate-celeb-twinkle pointer-events-auto cursor-pointer absolute right-[8%] bottom-[14%] text-5xl sm:text-6xl drop-shadow-lg -scale-x-100 focus:outline-none"
                  style={{ animationDelay: '120ms' }}
                >
                  🎊
                </button>
              </div>
            )}

            {/* 7. SHOOTING STARS & TWINKLES */}
            {burst.kind === 'stars' && (
              <div className="absolute inset-0 pointer-events-none">
                {[
                  { left: '12%', top: '16%', delay: '0ms' },
                  { left: '34%', top: '10%', delay: '220ms' },
                  { left: '56%', top: '18%', delay: '400ms' },
                ].map((m, idx) => (
                  <div
                    key={idx}
                    className="animate-celeb-meteor absolute flex items-center pointer-events-none"
                    style={{ left: m.left, top: m.top, animationDelay: m.delay }}
                  >
                    <div className="w-28 h-1.5 rounded-full bg-gradient-to-r from-transparent via-amber-300 to-yellow-100 rotate-[34deg] origin-right" />
                    <span className="text-3xl -ml-3 drop-shadow-[0_0_12px_rgba(250,204,21,0.9)]">🌟</span>
                  </div>
                ))}
                {STAR_POSITIONS.map((s, idx) => {
                  const key = `${burst.id}-star-${idx}`;
                  const react = reactions[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() =>
                        triggerItemReact(burst.id, key, 'stars', 'نجمة! ⭐', 'Star! ⭐', 'نجمة تفوق!', 'Super star!')
                      }
                      className="animate-celeb-twinkle pointer-events-auto cursor-pointer absolute focus:outline-none"
                      style={{ left: s.left, top: s.top, animationDelay: s.delay }}
                    >
                      <div className={`relative ${react ? 'animate-celeb-react' : ''}`}>
                        {react && (
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-lg bg-amber-300 text-slate-900 text-[11px] font-black shadow">
                            +1 ⭐
                          </span>
                        )}
                        <svg width={s.size} height={s.size} viewBox="0 0 48 48" fill="none">
                          <path
                            d="M24 3 L29 17 L44 19 L33 29 L36 44 L24 36 L12 44 L15 29 L4 19 L19 17 Z"
                            fill={s.color}
                            stroke="#FFFFFF"
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 8. SOAP BUBBLES */}
            {burst.kind === 'bubbles' && (
              <div className="absolute inset-0 pointer-events-none">
                {BUBBLE_CONFIGS.map((b, idx) => {
                  const key = `${burst.id}-bub-${idx}`;
                  const react = reactions[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() =>
                        triggerItemReact(burst.id, key, 'bubbles', 'بووب! 🫧', 'Pop! 🫧', 'رائع!', 'Pop!')
                      }
                      className="animate-celeb-bubble pointer-events-auto cursor-pointer absolute bottom-[4%] focus:outline-none"
                      style={{ left: b.left, animationDelay: b.delay }}
                    >
                      <div
                        style={{
                          width: b.size,
                          height: b.size,
                          background: `radial-gradient(circle at 30% 28%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.28) 28%, ${b.hue}38 72%, ${b.hue}85 100%)`,
                          boxShadow: `inset 0 0 10px rgba(255,255,255,0.85), 0 4px 16px ${b.hue}33`,
                        }}
                        className={`rounded-full border-2 border-white/80 relative flex items-center justify-center ${
                          react ? 'animate-celeb-react' : ''
                        }`}
                      >
                        <span className="absolute top-[16%] left-[20%] w-[24%] h-[16%] rounded-full bg-white/90 -rotate-25" />
                        {react && <span className="text-xs font-black text-slate-800">{react.badge}</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 9. COLORFUL BUTTERFLIES */}
            {burst.kind === 'butterflies' && (
              <div className="absolute inset-0 pointer-events-none">
                {BUTTERFLY_CONFIGS.map((bf, idx) => {
                  const key = `${burst.id}-bf-${idx}`;
                  const react = reactions[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() =>
                        triggerItemReact(
                          burst.id,
                          key,
                          'butterflies',
                          'فراشة! 🦋',
                          'Flutter! 🦋',
                          'جميلة!',
                          'Pretty butterfly!'
                        )
                      }
                      className="animate-celeb-butterfly pointer-events-auto cursor-pointer absolute left-0 focus:outline-none"
                      style={{ top: bf.top, animationDelay: bf.delay }}
                    >
                      <div style={{ transform: `scale(${bf.scale})` }} className={react ? 'animate-celeb-react' : ''}>
                        {react && (
                          <span className="block text-center text-xs font-black text-indigo-700 bg-white/90 rounded-lg px-2 py-0.5 shadow mb-1">
                            {react.badge}
                          </span>
                        )}
                        <svg width="72" height="64" viewBox="0 0 72 64" fill="none" className="animate-celeb-wing drop-shadow-md">
                          <path d="M35 30 C24 8 4 10 8 28 C10 35 20 36 33 34 Z" fill={bf.wingA} stroke="#FFFFFF" strokeWidth="1.5" />
                          <path d="M34 34 C20 35 12 46 20 54 C27 59 34 49 35 37 Z" fill={bf.wingB} stroke="#FFFFFF" strokeWidth="1.5" />
                          <path d="M37 30 C48 8 68 10 64 28 C62 35 52 36 39 34 Z" fill={bf.wingA} stroke="#FFFFFF" strokeWidth="1.5" />
                          <path d="M38 34 C52 35 60 46 52 54 C45 59 38 49 37 37 Z" fill={bf.wingB} stroke="#FFFFFF" strokeWidth="1.5" />
                          <circle cx="20" cy="24" r="3" fill="#FEF08A" fillOpacity="0.9" />
                          <circle cx="52" cy="24" r="3" fill="#FEF08A" fillOpacity="0.9" />
                          <rect x="34" y="21" width="4" height="24" rx="2" fill={bf.body} />
                          <path d="M35 22 Q30 12 25 11" stroke={bf.body} strokeWidth="1.6" strokeLinecap="round" />
                          <path d="M37 22 Q42 12 47 11" stroke={bf.body} strokeWidth="1.6" strokeLinecap="round" />
                        </svg>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 10. TROPHIES & CROWNS */}
            {burst.kind === 'trophy' && (
              <div className="absolute inset-0 pointer-events-none">
                {TROPHY_ITEMS.map((item, idx) => {
                  const key = `${burst.id}-tr-${idx}`;
                  const react = reactions[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() =>
                        triggerItemReact(
                          burst.id,
                          key,
                          'trophy',
                          'وسام التميز! 🏆',
                          'Champion! 🏆',
                          'أنت بطل!',
                          'You are a champion!'
                        )
                      }
                      className="animate-celeb-trophy pointer-events-auto cursor-pointer absolute bottom-[18%] -translate-x-1/2 focus:outline-none"
                      style={{ left: item.left, animationDelay: item.delay }}
                    >
                      <div className={`relative flex flex-col items-center ${react ? 'animate-celeb-react' : ''}`}>
                        {react && (
                          <span className="mb-1 px-2 py-0.5 rounded-lg bg-amber-300 text-slate-950 text-xs font-black shadow">
                            {react.badge}
                          </span>
                        )}
                        {item.type === 'trophy' ? (
                          <svg width={item.size} height={item.size} viewBox="0 0 80 80" fill="none" className="drop-shadow-xl">
                            <path d="M22 18 H58 V34 C58 46 50 53 40 53 C30 53 22 46 22 34 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
                            <path d="M22 22 H12 C12 34 16 40 23 40" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
                            <path d="M58 22 H68 C68 34 64 40 57 40" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
                            <rect x="35" y="53" width="10" height="10" fill="#D97706" />
                            <rect x="24" y="63" width="32" height="9" rx="3" fill="#92400E" />
                            <path d="M40 25 L43 31 L49 32 L44.5 36 L45.5 42 L40 39 L34.5 42 L35.5 36 L31 32 L37 31 Z" fill="#FEF9C3" />
                          </svg>
                        ) : (
                          <svg width={item.size} height={item.size} viewBox="0 0 80 80" fill="none" className="drop-shadow-xl">
                            <path
                              d="M12 58 L18 24 L32 40 L40 18 L48 40 L62 24 L68 58 Z"
                              fill="#FACC15"
                              stroke="#B45309"
                              strokeWidth="2.5"
                              strokeLinejoin="round"
                            />
                            <rect x="12" y="58" width="56" height="8" rx="3" fill="#D97706" />
                            <circle cx="18" cy="22" r="4" fill="#F43F5E" />
                            <circle cx="40" cy="16" r="5" fill="#0EA5E9" />
                            <circle cx="62" cy="22" r="4" fill="#10B981" />
                          </svg>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
