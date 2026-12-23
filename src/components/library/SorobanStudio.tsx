import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronUp,
  Compass,
  CornerDownLeft,
  Eye,
  EyeOff,
  Layers,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Timer,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { AbacusBeadShape, AbacusColumn, AbacusFrameStyle, ManipulativeElement } from '../../types/whiteboard';
import {
  computeSorobanGeometry,
  getSorobanPlaceLabel,
  MAX_SOROBAN_COLS,
  MIN_SOROBAN_COLS,
} from '../../utils/sorobanLayout';
import {
  BeadShapePreviewIcon,
  InteractiveBeadButton,
  SOROBAN_BEAD_SHAPES,
  SOROBAN_FRAME_THEMES,
  SOROBAN_KIDS_PALETTE,
  SOROBAN_THREE_GROUP_PALETTE,
  SorobanBead3DSvg,
} from '../SorobanBead3D';

export interface SorobanStudioProps {
  language: Language;
  numeralMode: NumeralMode;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
  onSpawnManipulative: (kind: ManipulativeElement['kind'], overrides?: Partial<ManipulativeElement>) => void;
  onCloseParent?: () => void;
  hideResult?: boolean;
  pinVersion?: number;
}

type SorobanPartId = 'frame' | 'beam' | 'heaven' | 'earth' | 'rods' | 'dots';

const SOROBAN_PARTS: Array<{
  id: SorobanPartId;
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
}> = [
  {
    id: 'frame',
    ar: 'الإطار الخارجي',
    en: 'Outer Frame',
    descAr: 'يحمل الأعمدة والخرزات ويحمي ترتيب الخانات أثناء الحساب السريع.',
    descEn: 'Holds the rods and beads securely in place during fast calculation.',
  },
  {
    id: 'beam',
    ar: 'العارضة الفاصلة',
    en: 'Reckoning Beam',
    descAr: 'تفصل بين خرزات الخمسة في الأعلى وخرزات الآحاد في الأسفل؛ أي خرزة تلامسها تُحتسب قيمتها.',
    descEn: 'Divides upper heaven beads (5) from lower earth beads (1); beads touching it are counted.',
  },
  {
    id: 'heaven',
    ar: 'الخرزات العلوية (قيمة ٥)',
    en: 'Heaven Beads (Value = 5)',
    descAr: 'خرزة واحدة في أعلى كل عمود، وعند إنزالها للعارضة تضيف ٥ إلى قيمة العمود.',
    descEn: 'One bead above the beam per rod; moving it down toward the beam adds 5.',
  },
  {
    id: 'earth',
    ar: 'الخرزات السفلية (قيمة ١)',
    en: 'Earth Beads (Value = 1)',
    descAr: 'أربع خرزات أسفل العارضة في كل عمود، كل خرزة تُرفع لأعلى تضيف ١ إلى قيمة العمود.',
    descEn: 'Four beads below the beam per rod; each bead pushed up adds 1.',
  },
  {
    id: 'rods',
    ar: 'الأعمدة (المنازل)',
    en: 'Place-Value Rods',
    descAr: 'يمثل كل عمود منزلة عددية من اليمين لليسار (آحاد، عشرات، مئات... حتى ٢٠ عموداً).',
    descEn: 'Each vertical rod represents a base-10 place value from right to left (1 to 20 rods).',
  },
  {
    id: 'dots',
    ar: 'نقاط تحديد الخانات',
    en: 'Unit Marker Dots',
    descAr: 'نقاط مضيئة على العارضة كل ٣ أعمدة (الآحاد، الألوف، الملايين...) لتسهيل قراءة الأعداد الكبيرة.',
    descEn: 'Inlaid dots every 3 rods (ones, thousands, millions...) for instant place reading.',
  },
];

export const SorobanInteractiveTool: React.FC<SorobanStudioProps> = ({
  language,
  numeralMode,
  onInsertImage,
  onSpawnManipulative,
  onCloseParent,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const [cols, setCols] = useState<AbacusColumn[]>(
    Array.from({ length: 7 }, () => ({ heaven: false, earth: 0 }))
  );
  const [localNumMode, setLocalNumMode] = useState<NumeralMode>(numeralMode);
  const [themeId, setThemeId] = useState<AbacusFrameStyle>('ebony-rainbow');
  const [beadShape, setBeadShape] = useState<AbacusBeadShape>('soroban');
  const [showPlaceLabels, setShowPlaceLabels] = useState(true);
  const [openBack, setOpenBack] = useState(true);
  const [groupByThreeColors, setGroupByThreeColors] = useState(false);
  const [muted, setMuted] = useState(false);
  const [hideReading, setHideReading] = useState(false);
  const [hideSettings, setHideSettings] = useState(false);

  // Responsive container measurement for zero horizontal overflow
  const frameWrapRef = useRef<HTMLDivElement>(null);
  const [wrapWidth, setWrapWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? Math.min(820, window.innerWidth - 64) : 700
  );

  useEffect(() => {
    const node = frameWrapRef.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setWrapWidth(Math.floor(entry.contentRect.width));
        }
      }
    });
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  // Explore Soroban Parts Mode
  const [explorePartsMode, setExplorePartsMode] = useState(false);
  const [selectedPart, setSelectedPart] = useState<SorobanPartId>('beam');

  // Learning Modes: 'free' | 'auto' | 'quiz' | 'flash'
  const [studyMode, setStudyMode] = useState<'free' | 'auto' | 'quiz' | 'flash'>('free');

  // Auto Step-by-Step Representation (up to 20 digits)
  const [autoTargetInput, setAutoTargetInput] = useState('4725');
  const [isAutoAnimating, setIsAutoAnimating] = useState(false);
  const [autoStepNote, setAutoStepNote] = useState<string | null>(null);
  const [highlightColIdx, setHighlightColIdx] = useState<number | null>(null);
  const autoTimersRef = useRef<number[]>([]);

  // Timer + Quiz Challenge
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [challengeTarget, setChallengeTarget] = useState<{ expr: string; ans: number } | null>(null);
  const [challengeStatus, setChallengeStatus] = useState<'correct' | 'wrong' | null>(null);
  const [streak, setStreak] = useState(0);

  // Flash Anzan Mode
  const [flashSpeedMs, setFlashSpeedMs] = useState<number>(950);
  const [flashCount, setFlashCount] = useState<number>(4);
  const [flashDigits, setFlashDigits] = useState<1 | 2>(1);
  const [flashState, setFlashState] = useState<'idle' | 'running' | 'answer'>('idle');
  const [flashSequence, setFlashSequence] = useState<number[]>([]);
  const [flashStepIdx, setFlashStepIdx] = useState<number>(-1);
  const [flashTargetSum, setFlashTargetSum] = useState<number>(0);
  const [flashFeedback, setFlashFeedback] = useState<'correct' | 'wrong' | null>(null);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setLocalNumMode(numeralMode);
  }, [numeralMode]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const clearAutoTimers = () => {
    autoTimersRef.current.forEach((t) => window.clearTimeout(t));
    autoTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearAutoTimers();
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const playBeadAudio = (isHeaven: boolean) => {
    if (!muted) soundEngine.playAbacusBead(isHeaven);
  };

  // Exact BigInt total (works seamlessly up to 20 columns!)
  const totalBigInt = cols.reduce(
    (acc, col) => acc * 10n + BigInt((col.heaven ? 5 : 0) + col.earth),
    0n
  );
  const formattedTotal = formatNum(totalBigInt.toLocaleString('en-US'), localNumMode);

  const setColumnCount = (targetLen: number) => {
    const clamped = Math.max(MIN_SOROBAN_COLS, Math.min(MAX_SOROBAN_COLS, Math.round(targetLen)));
    if (clamped === cols.length) return;
    if (!muted) soundEngine.playClick();
    setCols((prev) =>
      clamped > prev.length
        ? [
            ...Array.from({ length: clamped - prev.length }, () => ({ heaven: false, earth: 0 })),
            ...prev,
          ]
        : prev.slice(prev.length - clamped)
    );
  };

  const resetAbacus = () => {
    clearAutoTimers();
    setIsAutoAnimating(false);
    setHighlightColIdx(null);
    setAutoStepNote(null);
    playBeadAudio(true);
    setCols((prev) => prev.map(() => ({ heaven: false, earth: 0 })));
    setChallengeStatus(null);
  };

  const speakNumber = (valStr: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(valStr);
    u.lang = isAr ? 'ar-SA' : 'en-US';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  // Step-by-step animated representation (up to 20 digits)
  const runAutoRepresent = () => {
    const clean = autoTargetInput.replace(/[^0-9]/g, '').slice(0, MAX_SOROBAN_COLS);
    if (!clean) return;
    const paddedNeeded = clean.length;
    const activeLen = Math.max(cols.length, Math.min(MAX_SOROBAN_COLS, paddedNeeded));

    clearAutoTimers();
    setIsAutoAnimating(true);
    setHighlightColIdx(null);

    const emptyCols: AbacusColumn[] = Array.from({ length: activeLen }, () => ({
      heaven: false,
      earth: 0,
    }));
    setCols(emptyCols);

    const digits = clean.padStart(activeLen, '0').split('').map(Number);
    let delay = 220;

    digits.forEach((digit, cIdx) => {
      if (digit === 0) return;
      const powerIdx = activeLen - 1 - cIdx;
      const placeLabel = getSorobanPlaceLabel(powerIdx, isAr, localNumMode);
      const needHeaven = digit >= 5;
      const needEarth = digit % 5;

      if (needHeaven) {
        const t = window.setTimeout(() => {
          playBeadAudio(true);
          setHighlightColIdx(cIdx);
          setAutoStepNote(
            isAr
              ? `${placeLabel}: ننزل خرزة الخمسة (٥)`
              : `${placeLabel}: Move heaven bead down (5)`
          );
          setCols((prev) => prev.map((col, idx) => (idx === cIdx ? { ...col, heaven: true } : col)));
        }, delay);
        autoTimersRef.current.push(t);
        delay += 420;
      }

      if (needEarth > 0) {
        const t = window.setTimeout(() => {
          playBeadAudio(false);
          setHighlightColIdx(cIdx);
          setAutoStepNote(
            isAr
              ? `${placeLabel}: نرفع ${formatNum(needEarth, localNumMode)} خرزة آحاد (${formatNum(
                  digit,
                  localNumMode
                )})`
              : `${placeLabel}: Raise ${needEarth} earth bead(s) (= ${digit})`
          );
          setCols((prev) =>
            prev.map((col, idx) => (idx === cIdx ? { ...col, earth: needEarth } : col))
          );
        }, delay);
        autoTimersRef.current.push(t);
        delay += 460;
      }
    });

    const endT = window.setTimeout(() => {
      setIsAutoAnimating(false);
      setHighlightColIdx(null);
      setAutoStepNote(
        isAr
          ? `✅ اكتمل تمثيل العدد ${formatNum(BigInt(clean).toLocaleString('en-US'), localNumMode)}!`
          : `✅ Represented ${BigInt(clean).toLocaleString('en-US')}!`
      );
      if (!muted) soundEngine.playCheck();
    }, delay + 140);
    autoTimersRef.current.push(endT);
  };

  // Standard Quiz Challenge
  const startQuizChallenge = () => {
    const ops: Array<'+' | '-'> = ['+', '-'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    const maxN = cols.length >= 3 ? 250 : cols.length === 1 ? 4 : 45;
    const a = Math.floor(Math.random() * maxN) + (cols.length === 1 ? 1 : 8);
    const b =
      op === '+'
        ? Math.floor(Math.random() * maxN) + 1
        : Math.floor(Math.random() * Math.max(1, a - 1)) + 1;
    const ans = op === '+' ? a + b : a - b;
    setChallengeTarget({
      expr: `${formatNum(a, localNumMode)} ${op} ${formatNum(b, localNumMode)}`,
      ans,
    });
    setChallengeStatus(null);
    setCols((prev) => prev.map(() => ({ heaven: false, earth: 0 })));
    if (!timerRunning) setTimerRunning(true);
    if (!muted) soundEngine.playClick();
  };

  const checkQuizAnswer = () => {
    if (!challengeTarget) return;
    if (totalBigInt === BigInt(challengeTarget.ans)) {
      setChallengeStatus('correct');
      setStreak((s) => s + 1);
      if (!muted) soundEngine.playCelebration();
    } else {
      setChallengeStatus('wrong');
      setStreak(0);
      if (!muted) soundEngine.playClick();
    }
  };

  // Flash Anzan Challenge
  const startFlashChallenge = () => {
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    resetAbacus();
    const maxItem = flashDigits === 1 ? 9 : 49;
    const seq: number[] = [];
    let runningSum = 0;
    for (let i = 0; i < flashCount; i++) {
      const canSub = i > 0 && runningSum > 4 && Math.random() < 0.35;
      if (canSub) {
        const sub = -(Math.floor(Math.random() * Math.min(maxItem, runningSum - 1)) + 1);
        seq.push(sub);
        runningSum += sub;
      } else {
        const add = Math.floor(Math.random() * maxItem) + 1;
        seq.push(add);
        runningSum += add;
      }
    }
    setFlashSequence(seq);
    setFlashTargetSum(runningSum);
    setFlashFeedback(null);
    setFlashState('running');
    setFlashStepIdx(0);
    if (!timerRunning) setTimerRunning(true);

    let step = 0;
    const advance = () => {
      if (!muted) soundEngine.playClick();
      if (step < seq.length - 1) {
        step += 1;
        setFlashStepIdx(step);
        flashTimerRef.current = window.setTimeout(advance, flashSpeedMs);
      } else {
        flashTimerRef.current = window.setTimeout(() => {
          setFlashState('answer');
          setFlashStepIdx(-1);
        }, flashSpeedMs);
      }
    };
    flashTimerRef.current = window.setTimeout(advance, flashSpeedMs);
  };

  const checkFlashAnswer = () => {
    if (totalBigInt === BigInt(flashTargetSum)) {
      setFlashFeedback('correct');
      setStreak((s) => s + 1);
      if (!muted) soundEngine.playCelebration();
    } else {
      setFlashFeedback('wrong');
      setStreak(0);
      if (!muted) soundEngine.playClick();
    }
  };

  // Stamp current Soroban to whiteboard
  const stampSoroban = () => {
    const colW = cols.length > 14 ? 28 : cols.length > 10 ? 34 : 46;
    const w = Math.max(260, cols.length * colW + 44);
    const h = 230;
    const c = document.createElement('canvas');
    c.width = w * 2;
    c.height = h * 2;
    const ctx = c.getContext('2d')!;
    ctx.scale(2, 2);

    ctx.fillStyle =
      themeId === 'ebony-rainbow'
        ? '#1B1E24'
        : themeId === 'modern'
        ? '#1E293B'
        : themeId === 'pastel'
        ? '#0284C7'
        : themeId === 'maple'
        ? '#B45309'
        : themeId === 'bamboo'
        ? '#826114'
        : '#5C2109';
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 14);
    ctx.fill();
    if (openBack) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.roundRect(10, 10, w - 20, h - 54, 8);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle =
        themeId === 'modern' || themeId === 'ebony-rainbow'
          ? '#F1F5F9'
          : themeId === 'pastel'
          ? '#F8FAFC'
          : '#FEF3C7';
      ctx.beginPath();
      ctx.roundRect(10, 10, w - 20, h - 54, 8);
      ctx.fill();
    }

    const startX = (w - cols.length * colW) / 2;
    cols.forEach((col, i) => {
      const cx = startX + i * colW + colW / 2;
      ctx.strokeStyle = themeId === 'ebony-rainbow' ? '#E7DAB0' : '#78716C';
      ctx.lineWidth = Math.max(2, Math.min(3, colW * 0.08));
      ctx.beginPath();
      ctx.moveTo(cx, 12);
      ctx.lineTo(cx, h - 46);
      ctx.stroke();

      const beadW = Math.min(30, colW - 6);
      const hy = col.heaven ? 48 : 24;
      ctx.fillStyle =
        themeId === 'ebony-rainbow' || themeId === 'pastel'
          ? SOROBAN_KIDS_PALETTE[i % SOROBAN_KIDS_PALETTE.length].main
          : themeId === 'modern'
          ? '#2563EB'
          : '#E11D48';
      ctx.beginPath();
      ctx.roundRect(cx - beadW / 2, hy - 8, beadW, 15, 7);
      ctx.fill();

      for (let b = 1; b <= 4; b++) {
        const active = b <= col.earth;
        const ey = (active ? 76 : 94) + (b - 1) * 19;
        ctx.fillStyle =
          themeId === 'ebony-rainbow' || themeId === 'pastel'
            ? SOROBAN_KIDS_PALETTE[i % SOROBAN_KIDS_PALETTE.length].main
            : themeId === 'modern'
            ? '#0EA5E9'
            : '#D97706';
        ctx.beginPath();
        ctx.roundRect(cx - beadW / 2, ey, beadW, 15, 7);
        ctx.fill();
      }
    });

    ctx.fillStyle =
      themeId === 'ebony-rainbow' || themeId === 'pastel'
        ? '#F8FAFC'
        : themeId === 'modern'
        ? '#0F172A'
        : '#1F0B02';
    ctx.fillRect(10, 62, w - 20, 8);
    cols.forEach((_, i) => {
      const cx = startX + i * colW + colW / 2;
      const rev = cols.length - 1 - i;
      if (rev % 3 === 0) {
        ctx.fillStyle = themeId === 'ebony-rainbow' || themeId === 'pastel' ? '#0F172A' : '#FEF3C7';
        ctx.beginPath();
        ctx.arc(cx, 66, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 17px IBM Plex Mono, Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      hideResult || hideReading
        ? isAr
          ? 'المعداد: ؟'
          : 'Soroban: ?'
        : `${isAr ? 'القيمة:' : 'Value:'} ${formattedTotal}`,
      w / 2,
      h - 14
    );

    onInsertImage(c.toDataURL('image/png'), Math.min(620, w), Math.min(280, h), 'Soroban Abacus');
    if (!muted) soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampSoroban);

  const effectiveHide = hideResult || hideReading;
  const frameTheme = SOROBAN_FRAME_THEMES.find((f) => f.id === themeId) || SOROBAN_FRAME_THEMES[0];
  const geo = computeSorobanGeometry({
    colCount: cols.length,
    maxAvailableWidth: Math.max(296, wrapWidth - 8),
    desiredHeightScale: 1.05,
  });
  const beamTop = geo.backplatePadY + geo.upperDeckHeight;
  const activePartMeta = SOROBAN_PARTS.find((p) => p.id === selectedPart) || SOROBAN_PARTS[1];

  return (
    <div className="space-y-3.5">
      {hideSettings && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => {
              if (!muted) soundEngine.playClick();
              setHideSettings(false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/90 hover:bg-slate-800 text-amber-300 border border-white/25 text-xs font-black shadow-md transition-colors cursor-pointer"
            title={isAr ? 'إظهار شريط الإعدادات العلوي' : 'Show top settings bar'}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{isAr ? 'إظهار الإعدادات' : 'Show Settings'}</span>
          </button>
        </div>
      )}

      {/* Top Bar: Digital Value + Audio / Hide / Columns (1-20) / Actions */}
      {!hideSettings && (
      <>
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-900 text-white border border-amber-500/30 shadow-md">
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-4 py-1.5 rounded-xl bg-amber-950/90 border border-amber-500/40 font-mono-num text-xl sm:text-2xl font-black text-amber-300 tracking-wide shadow-inner tabular-nums max-w-full truncate">
            {effectiveHide ? '؟؟؟؟' : formattedTotal}
          </div>
          <button
            type="button"
            onClick={() => setHideReading((h) => !h)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1 cursor-pointer ${
              hideReading
                ? 'bg-amber-600 border-amber-400 text-white'
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {hideReading ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{hideReading ? (isAr ? 'إظهار القراءة' : 'Show') : isAr ? 'إخفاء القراءة' : 'Hide'}</span>
          </button>
          <button
            type="button"
            onClick={() => speakNumber(totalBigInt.toString())}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-300 cursor-pointer"
            title={isAr ? 'نطق العدد' : 'Speak Number'}
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1 cursor-pointer ${
              muted
                ? 'bg-rose-900/60 border-rose-500/50 text-rose-200'
                : 'bg-slate-800 border-slate-700 text-emerald-300'
            }`}
            title={isAr ? 'صوت الخرزات' : 'Bead Audio'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{muted ? (isAr ? 'صامت' : 'Muted') : isAr ? 'صوت' : 'Sound'}</span>
          </button>
          <button
            type="button"
            onClick={() => setLocalNumMode((m) => (m === 'eastern' ? 'western' : 'eastern'))}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-black font-mono-num cursor-pointer"
          >
            {localNumMode === 'eastern' ? '٠١٢٣' : '1234'}
          </button>
        </div>

        {/* Column Count 1–20 + Slider + Stamp/Board Actions */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
          <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1 rounded-xl border border-slate-700">
            <span className="text-[11px] text-amber-200">{isAr ? 'الأعمدة:' : 'Rods:'}</span>
            <button
              type="button"
              onClick={() => setColumnCount(cols.length - 1)}
              disabled={cols.length <= MIN_SOROBAN_COLS}
              className="w-6 h-6 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-40 flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-3 h-3" />
            </button>
            <input
              type="number"
              min={MIN_SOROBAN_COLS}
              max={MAX_SOROBAN_COLS}
              value={cols.length}
              onChange={(e) => setColumnCount(Number(e.target.value) || 1)}
              className="w-11 text-center bg-slate-900 border border-slate-600 rounded-lg py-0.5 font-mono-num text-amber-300 font-black"
            />
            <button
              type="button"
              onClick={() => setColumnCount(cols.length + 1)}
              disabled={cols.length >= MAX_SOROBAN_COLS}
              className="w-6 h-6 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-40 flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-3 h-3" />
            </button>
            <input
              type="range"
              min={MIN_SOROBAN_COLS}
              max={MAX_SOROBAN_COLS}
              value={cols.length}
              onChange={(e) => setColumnCount(Number(e.target.value))}
              className="w-20 accent-amber-400 cursor-pointer"
              title={isAr ? 'اسحب لاختيار ١ إلى ٢٠ عموداً' : 'Slide 1 to 20 columns'}
            />
          </div>

          <button
            type="button"
            onClick={resetAbacus}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'تصفير' : 'Reset'}</span>
          </button>
          <button
            type="button"
            onClick={stampSoroban}
            className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white flex items-center gap-1 cursor-pointer"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>{isAr ? 'كصورة' : 'Stamp'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSpawnManipulative('abacus', {
                columns: cols,
                abacusBeadShape: beadShape,
                abacusFrameStyle: themeId,
                abacusOpenBack: openBack,
                abacusShowPlaceNames: showPlaceLabels,
                abacusMuted: muted,
                numeralMode: localNumMode,
              });
              if (!muted) soundEngine.playCelebration();
              onCloseParent?.();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-1 shadow-sm cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAr ? 'تثبيت معداد تفاعلي بالسبورة' : 'Add Live Abacus to Board'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!muted) soundEngine.playClick();
              setHideSettings(true);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 flex items-center gap-1 cursor-pointer"
            title={isAr ? 'إخفاء شريط الإعدادات العلوي' : 'Hide top settings bar'}
          >
            <EyeOff className="w-3.5 h-3.5" />
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Second Bar: Frame Themes + Bead Shapes + Place Labels + Explore Parts + Learning Modes */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
        <div className="flex flex-wrap items-center gap-1.5">
          {SOROBAN_FRAME_THEMES.map((th) => (
            <button
              key={th.id}
              type="button"
              onClick={() => {
                if (!muted) soundEngine.playClick();
                setThemeId(th.id);
              }}
              className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 cursor-pointer ${
                themeId === th.id
                  ? 'bg-amber-600 text-white border-amber-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-white/70 shrink-0"
                style={{ backgroundColor: th.swatch }}
              />
              <span>{isAr ? th.ar : th.en}</span>
            </button>
          ))}

          <div className="flex items-center gap-0.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            {SOROBAN_BEAD_SHAPES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (!muted) soundEngine.playClick();
                  setBeadShape(s.id);
                }}
                title={isAr ? `خرز ${s.ar}` : `${s.en} beads`}
                className={`px-1.5 py-0.5 rounded-lg cursor-pointer ${
                  beadShape === s.id
                    ? 'bg-amber-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <BeadShapePreviewIcon shape={s.id} />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowPlaceLabels((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl border cursor-pointer ${
              showPlaceLabels
                ? 'bg-emerald-600 text-white border-emerald-700'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isAr ? 'مسميات الخانات' : 'Place Labels'}
          </button>

          <button
            type="button"
            onClick={() => {
              if (!muted) soundEngine.playClick();
              setOpenBack((v) => !v);
            }}
            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1 cursor-pointer ${
              openBack
                ? 'bg-sky-600 text-white border-sky-700'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{openBack ? (isAr ? 'معداد مفرغ' : 'Hollow Frame') : isAr ? 'خلفية كاملة' : 'Solid Back'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!muted) soundEngine.playClick();
              setGroupByThreeColors((v) => !v);
            }}
            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 cursor-pointer ${
              groupByThreeColors
                ? 'bg-violet-600 text-white border-violet-700 shadow-sm'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
            title={isAr ? 'تلوين كل ٣ أعمدة بلون مختلف (آحاد/ألوف/ملايين...)' : 'Color every 3 rods by place-value group'}
          >
            <span className="flex items-center gap-0.5">
              {SOROBAN_THREE_GROUP_PALETTE.slice(0, 3).map((sw, idx) => (
                <span
                  key={idx}
                  className="w-2 h-2 rounded-full border border-white/60"
                  style={{ backgroundColor: sw.main }}
                />
              ))}
            </span>
            <span>{isAr ? 'كل ٣ أعمدة بلون' : 'Every 3 Rods'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!muted) soundEngine.playClick();
              setExplorePartsMode((v) => !v);
            }}
            className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1 cursor-pointer ${
              explorePartsMode
                ? 'bg-violet-600 text-white border-violet-700 shadow-sm'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{isAr ? 'تعرّف على أجزاء المعداد' : 'Explore Parts'}</span>
          </button>
        </div>

        {/* Learning Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'free', ar: 'حساب حر', en: 'Free Mode' },
              { id: 'auto', ar: 'تمثيل آلي خطوة بخطوة', en: 'Auto Step-by-Step' },
              { id: 'quiz', ar: 'مسائل وتحدي', en: 'Math Quiz' },
              { id: 'flash', ar: '⚡ تحدي الومض', en: '⚡ Flash Challenge' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                if (!muted) soundEngine.playClick();
                setStudyMode(m.id);
              }}
              className={`px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                studyMode === m.id
                  ? 'bg-indigo-600 text-white border-indigo-700'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              {isAr ? m.ar : m.en}
            </button>
          ))}
        </div>
      </div>

      {/* Explore Parts Interactive Card */}
      {explorePartsMode && (
        <div className="p-3 rounded-2xl bg-violet-50 dark:bg-violet-950/40 border border-violet-300 dark:border-violet-800 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {SOROBAN_PARTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  if (!muted) soundEngine.playClick();
                  setSelectedPart(p.id);
                }}
                className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  selectedPart === p.id
                    ? 'bg-violet-600 text-white border-violet-700 shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-violet-200 dark:border-violet-800 text-violet-900 dark:text-violet-200'
                }`}
              >
                {isAr ? p.ar : p.en}
              </button>
            ))}
          </div>
          <div className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-violet-200 dark:border-violet-800 text-xs font-bold text-slate-700 dark:text-slate-200">
            <span className="font-black text-violet-700 dark:text-violet-300">
              {isAr ? activePartMeta.ar : activePartMeta.en}:
            </span>{' '}
            {isAr ? activePartMeta.descAr : activePartMeta.descEn}
          </div>
        </div>
      )}

      {/* Auto Step-by-Step Control Strip */}
      {studyMode === 'auto' && (
        <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sky-900 dark:text-sky-200">
              {isAr ? 'أدخل أي عدد للتمثيل (حتى ٢٠ خانة):' : 'Enter number (up to 20 digits):'}
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={autoTargetInput}
              onChange={(e) =>
                setAutoTargetInput(e.target.value.replace(/[^0-9]/g, '').slice(0, MAX_SOROBAN_COLS))
              }
              className="w-44 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-sky-300 font-mono-num font-black text-sm"
              dir="ltr"
            />
            <button
              type="button"
              onClick={runAutoRepresent}
              disabled={isAutoAnimating || !autoTargetInput}
              className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white disabled:opacity-45 flex items-center gap-1 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{isAr ? 'ابدأ التمثيل خطوة بخطوة' : 'Animate Step-by-Step'}</span>
            </button>
            {isAutoAnimating && (
              <button
                type="button"
                onClick={() => {
                  clearAutoTimers();
                  setIsAutoAnimating(false);
                  setHighlightColIdx(null);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white flex items-center gap-1 cursor-pointer"
              >
                <Square className="w-3 h-3" />
                <span>{isAr ? 'إيقاف' : 'Stop'}</span>
              </button>
            )}
          </div>
          {autoStepNote && (
            <div className="px-3 py-1 rounded-xl bg-white dark:bg-slate-900 border border-sky-300 text-sky-900 dark:text-sky-200">
              {autoStepNote}
            </div>
          )}
        </div>
      )}

      {/* Quiz Mode Control Strip */}
      {studyMode === 'quiz' && (
        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={startQuizChallenge}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isAr ? 'سؤال جديد' : 'New Question'}</span>
            </button>
            {challengeTarget && (
              <>
                <span
                  className="px-3 py-1 rounded-xl bg-white dark:bg-slate-900 border border-emerald-300 font-mono-num text-sm"
                  dir="ltr"
                >
                  {challengeTarget.expr} = ?
                </span>
                <button
                  type="button"
                  onClick={checkQuizAnswer}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white cursor-pointer"
                >
                  {isAr ? 'تحقق من المعداد' : 'Check Abacus'}
                </button>
              </>
            )}
            {challengeStatus === 'correct' && (
              <span className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isAr ? 'إجابة صحيحة!' : 'Correct!'}
              </span>
            )}
            {challengeStatus === 'wrong' && (
              <span className="px-2.5 py-1 rounded-xl bg-rose-600 text-white">
                {isAr ? 'حاول مرة أخرى' : 'Try Again'}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 font-mono-num">
            <span className="px-2.5 py-1 rounded-xl bg-slate-900 text-amber-300 flex items-center gap-1">
              <Timer className="w-3.5 h-3.5" />
              {formatNum(
                `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(
                  elapsedSec % 60
                ).padStart(2, '0')}`,
                localNumMode
              )}
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-amber-100 text-amber-900">
              🔥 {formatNum(streak, localNumMode)}
            </span>
          </div>
        </div>
      )}

      {/* Flash Anzan Challenge Strip */}
      {studyMode === 'flash' && (
        <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 space-y-2 text-xs font-extrabold">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={flashSpeedMs}
                onChange={(e) => setFlashSpeedMs(Number(e.target.value))}
                className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-amber-300"
              >
                <option value={1400}>{isAr ? 'سرعة بطيئة' : 'Slow (1.4s)'}</option>
                <option value={950}>{isAr ? 'سرعة متوسطة' : 'Medium (0.95s)'}</option>
                <option value={580}>{isAr ? 'سرعة فائقة' : 'Fast (0.58s)'}</option>
              </select>
              <select
                value={flashCount}
                onChange={(e) => setFlashCount(Number(e.target.value))}
                className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-amber-300"
              >
                <option value={3}>{isAr ? '٣ أعداد' : '3 numbers'}</option>
                <option value={4}>{isAr ? '٤ أعداد' : '4 numbers'}</option>
                <option value={6}>{isAr ? '٦ أعداد' : '6 numbers'}</option>
              </select>
              <select
                value={flashDigits}
                onChange={(e) => setFlashDigits(Number(e.target.value) as 1 | 2)}
                className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-amber-300"
              >
                <option value={1}>{isAr ? 'أرقام آحاد' : '1-digit'}</option>
                <option value={2}>{isAr ? 'أرقام عشرات' : '2-digit'}</option>
              </select>
              <button
                type="button"
                onClick={startFlashChallenge}
                className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-1 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{isAr ? 'بدء الومض' : 'Start Flash'}</span>
              </button>
            </div>

            {flashState === 'answer' && (
              <div className="flex items-center gap-2">
                <span className="text-amber-950 dark:text-amber-200">
                  {isAr ? 'مثّل الناتج على المعداد ثم تحقق:' : 'Represent sum & check:'}
                </span>
                <button
                  type="button"
                  onClick={checkFlashAnswer}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white cursor-pointer"
                >
                  {isAr ? 'تحقق' : 'Check'}
                </button>
              </div>
            )}
          </div>

          {flashState === 'running' && flashStepIdx >= 0 && (
            <div
              className="py-3 rounded-xl bg-slate-950 text-center font-mono-num text-4xl font-black text-amber-300 tracking-wider animate-pulse"
              dir="ltr"
            >
              {flashSequence[flashStepIdx] > 0
                ? `+${formatNum(flashSequence[flashStepIdx], localNumMode)}`
                : formatNum(flashSequence[flashStepIdx], localNumMode)}
            </div>
          )}

          {flashFeedback && (
            <div
              className={`px-3 py-1.5 rounded-xl text-white font-black ${
                flashFeedback === 'correct' ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
            >
              {flashFeedback === 'correct'
                ? isAr
                  ? `🎉 رائع! المجموع الصحيح هو ${formatNum(flashTargetSum, localNumMode)}`
                  : `🎉 Correct! Sum is ${flashTargetSum}`
                : isAr
                ? `الناتج الصحيح هو ${formatNum(flashTargetSum, localNumMode)} — جرّب مرة أخرى!`
                : `Correct sum was ${flashTargetSum}`}
            </div>
          )}
        </div>
      )}
      </>
      )}

      {/* Responsive Zero-Overflow 3D Soroban Frame (1 to 20 Columns) */}
      <div ref={frameWrapRef} className="w-full flex flex-col items-center overflow-hidden pb-1" dir="ltr">
        <div
          className={`relative rounded-[14px] p-3 overflow-hidden transition-all ${
            explorePartsMode && selectedPart === 'frame' ? 'ring-4 ring-violet-500' : ''
          }`}
          style={{
            width: geo.frameWidth,
            maxWidth: '100%',
            background: frameTheme.frameGrad,
            border: `3px solid ${frameTheme.border}`,
            boxShadow: `inset 0 1.5px 2px ${frameTheme.frameInnerLip}, inset 0 -5px 10px rgba(0,0,0,0.56), 0 16px 32px rgba(0,0,0,0.34)`,
          }}
          onClick={() => {
            if (explorePartsMode) setSelectedPart('frame');
          }}
        >
          {frameTheme.woodGrainOpacity > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                opacity: frameTheme.woodGrainOpacity,
                backgroundImage:
                  'repeating-linear-gradient(12deg, rgba(255,235,205,0.18) 0px, rgba(255,235,205,0.18) 2px, rgba(0,0,0,0.25) 2px, rgba(0,0,0,0.25) 7px)',
              }}
            />
          )}

          {/* Inner Molded Aperture (Open/Hollow when openBack is true!) */}
          <div
            className="relative rounded-[8px] flex items-stretch justify-center overflow-hidden"
            style={{
              background: openBack ? 'transparent' : frameTheme.plateGrad,
              border: `1.5px solid ${frameTheme.innerMoldingBorder}`,
              boxShadow: openBack
                ? 'inset 0 8px 14px rgba(0,0,0,0.42), inset 0 -3px 8px rgba(0,0,0,0.24), inset 4px 0 10px rgba(0,0,0,0.22), inset -4px 0 10px rgba(0,0,0,0.22)'
                : 'inset 0 8px 16px rgba(0,0,0,0.32), inset 0 -3px 8px rgba(0,0,0,0.18)',
              paddingLeft: geo.backplatePadX,
              paddingRight: geo.backplatePadX,
              paddingTop: geo.backplatePadY,
              paddingBottom: geo.backplatePadY,
              gap: geo.rodGap,
            }}
          >
            {/* Sculpted White / Metallic Reckoning Beam with Dark Groove & Unit Marker Dots */}
            <div
              onClick={(e) => {
                if (explorePartsMode) {
                  e.stopPropagation();
                  setSelectedPart('beam');
                }
              }}
              className={`absolute left-0 right-0 z-20 flex items-center justify-center ${
                explorePartsMode ? 'cursor-pointer' : 'pointer-events-none'
              } ${explorePartsMode && selectedPart === 'beam' ? 'ring-2 ring-violet-400' : ''}`}
              style={{
                top: beamTop,
                height: geo.beamHeight,
                paddingLeft: geo.backplatePadX,
                paddingRight: geo.backplatePadX,
                gap: geo.rodGap,
                background: frameTheme.beamGrad,
                boxShadow:
                  '0 4px 8px rgba(0,0,0,0.48), inset 0 1px 1px rgba(255,255,255,0.75), inset 0 -1px 1px rgba(0,0,0,0.35)',
              }}
            >
              <div
                aria-hidden="true"
                className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px]"
                style={{ backgroundColor: frameTheme.beamGrooveColor }}
              />
              {cols.map((_, idx) => {
                const rev = cols.length - 1 - idx;
                const dotSize = geo.ultraCompact ? 3.5 : geo.compactLabels ? 5 : 6.5;
                return (
                  <div
                    key={idx}
                    style={{ width: geo.rodSlotWidth }}
                    className="relative z-10 flex justify-center shrink-0"
                  >
                    {rev % 3 === 0 && (
                      <span
                        onClick={(e) => {
                          if (explorePartsMode) {
                            e.stopPropagation();
                            setSelectedPart('dots');
                          }
                        }}
                        style={{
                          width: dotSize,
                          height: dotSize,
                          backgroundColor: frameTheme.beamDotColor,
                          boxShadow: `0 0 0 1px ${frameTheme.beamDotRing}`,
                        }}
                        className={`rounded-full ${
                          explorePartsMode && selectedPart === 'dots'
                            ? 'ring-4 ring-violet-400 scale-125'
                            : ''
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Individual Place-Value Rods */}
            {cols.map((col, colIdx) => {
              const placePower = cols.length - 1 - colIdx;
              const groupCol =
                SOROBAN_THREE_GROUP_PALETTE[
                  Math.floor(placePower / 3) % SOROBAN_THREE_GROUP_PALETTE.length
                ];
              const kidCol = groupByThreeColors
                ? groupCol
                : SOROBAN_KIDS_PALETTE[colIdx % SOROBAN_KIDS_PALETTE.length];
              const isHighlighted = highlightColIdx === colIdx;

              const heavenColor =
                groupByThreeColors || frameTheme.colorfulColumns
                  ? kidCol
                  : themeId === 'modern'
                  ? { main: '#2563EB', light: '#93C5FD', dark: '#1E3A8A' }
                  : col.heaven
                  ? { main: '#E11D48', light: '#FDA4AF', dark: '#881337' }
                  : { main: '#9F1239', light: '#FB7185', dark: '#4C0519' };

              const earthColor =
                groupByThreeColors || frameTheme.colorfulColumns
                  ? kidCol
                  : themeId === 'modern'
                  ? { main: '#0EA5E9', light: '#7DD3FC', dark: '#0369A1' }
                  : { main: '#EAB308', light: '#FEF08A', dark: '#854D0E' };

              return (
                <div
                  key={colIdx}
                  style={{ width: geo.rodSlotWidth }}
                  className={`relative flex flex-col items-center shrink-0 rounded-lg transition-all ${
                    isHighlighted ? 'bg-amber-300/35 ring-2 ring-amber-500' : ''
                  }`}
                >
                  {/* Cream / Metallic Cylindrical 3D Rod */}
                  <div
                    onClick={(e) => {
                      if (explorePartsMode) {
                        e.stopPropagation();
                        setSelectedPart('rods');
                      }
                    }}
                    className={`absolute left-1/2 -translate-x-1/2 z-0 rounded-full ${
                      explorePartsMode && selectedPart === 'rods' ? 'ring-2 ring-violet-500' : ''
                    }`}
                    style={{
                      top: -geo.backplatePadY,
                      bottom: -geo.backplatePadY,
                      width: geo.rodWidth,
                      background: frameTheme.rodGrad,
                      boxShadow: '2px 2px 4px rgba(0,0,0,0.42)',
                    }}
                  />

                  {/* Upper Deck: Heaven Bead (5) */}
                  <div
                    style={{ height: geo.upperDeckHeight }}
                    className="w-full flex flex-col justify-start items-center z-10"
                  >
                    <InteractiveBeadButton
                      translateY={col.heaven ? geo.heavenTravel : 0}
                      ariaLabel={isAr ? 'خرزة الخمسة' : 'Heaven bead'}
                      onTapToggle={() => {
                        if (explorePartsMode) {
                          setSelectedPart('heaven');
                          return;
                        }
                        playBeadAudio(true);
                        setCols((prev) =>
                          prev.map((c, i) => (i === colIdx ? { ...c, heaven: !c.heaven } : c))
                        );
                      }}
                      onSlideDirection={(dir) => {
                        if (explorePartsMode) {
                          setSelectedPart('heaven');
                          return;
                        }
                        const wantActive = dir === 'down';
                        setCols((prev) =>
                          prev.map((c, i) => {
                            if (i !== colIdx || c.heaven === wantActive) return c;
                            playBeadAudio(true);
                            return { ...c, heaven: wantActive };
                          })
                        );
                      }}
                    >
                      <SorobanBead3DSvg
                        shape={beadShape}
                        uid={`st-h-${colIdx}-${themeId}`}
                        mainColor={heavenColor.main}
                        lightColor={heavenColor.light}
                        darkColor={heavenColor.dark}
                        isActive={col.heaven}
                        width={geo.beadWidth}
                        height={geo.beadHeight}
                        glowRing={explorePartsMode && selectedPart === 'heaven'}
                      />
                    </InteractiveBeadButton>
                  </div>

                  {/* Beam Spacer */}
                  <div style={{ height: geo.beamHeight }} />

                  {/* Lower Deck: 4 Earth Beads (1 each) */}
                  <div
                    style={{
                      height: geo.lowerDeckHeight,
                      gap: geo.earthGap,
                    }}
                    className="w-full flex flex-col justify-end items-center z-10"
                  >
                    {[1, 2, 3, 4].map((b) => {
                      const active = b <= col.earth;
                      const cMain = active
                        ? earthColor.main
                        : frameTheme.colorfulColumns || themeId === 'modern'
                        ? earthColor.main
                        : '#B45309';

                      return (
                        <InteractiveBeadButton
                          key={b}
                          translateY={active ? -geo.earthTravel : 0}
                          ariaLabel={isAr ? `خرزة ${b}` : `Earth bead ${b}`}
                          onTapToggle={() => {
                            if (explorePartsMode) {
                              setSelectedPart('earth');
                              return;
                            }
                            playBeadAudio(false);
                            const nextVal = active ? b - 1 : b;
                            setCols((prev) =>
                              prev.map((c, i) => (i === colIdx ? { ...c, earth: nextVal } : c))
                            );
                          }}
                          onSlideDirection={(dir) => {
                            if (explorePartsMode) {
                              setSelectedPart('earth');
                              return;
                            }
                            setCols((prev) =>
                              prev.map((c, i) => {
                                if (i !== colIdx) return c;
                                const nextVal =
                                  dir === 'up' ? Math.max(c.earth, b) : Math.min(c.earth, b - 1);
                                if (nextVal === c.earth) return c;
                                playBeadAudio(false);
                                return { ...c, earth: nextVal };
                              })
                            );
                          }}
                        >
                          <SorobanBead3DSvg
                            shape={beadShape}
                            uid={`st-e-${colIdx}-${b}-${themeId}`}
                            mainColor={cMain}
                            lightColor={earthColor.light}
                            darkColor={earthColor.dark}
                            isActive={active}
                            width={geo.beadWidth}
                            height={geo.beadHeight}
                            glowRing={explorePartsMode && selectedPart === 'earth'}
                          />
                        </InteractiveBeadButton>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Rod Values & Place Names Cleanly Aligned Below the Hollow Frame */}
        <div
          className="mt-2 flex items-start justify-center"
          style={{
            width: geo.frameWidth,
            paddingLeft: geo.backplatePadX + 12,
            paddingRight: geo.backplatePadX + 12,
            gap: geo.rodGap,
          }}
        >
          {cols.map((col, colIdx) => {
            const powerIdx = cols.length - 1 - colIdx;
            const digitVal = (col.heaven ? 5 : 0) + col.earth;
            const placeStr = getSorobanPlaceLabel(powerIdx, isAr, localNumMode);
            return (
              <div
                key={`st-lbl-${colIdx}`}
                style={{ width: geo.rodSlotWidth }}
                className="flex flex-col items-center shrink-0"
              >
                <span
                  className={`rounded-md bg-slate-900 text-amber-200 font-black font-mono-num shadow-xs tabular-nums ${
                    geo.ultraCompact
                      ? 'px-1 py-0 text-[9px]'
                      : geo.compactLabels
                      ? 'px-1.5 py-0.5 text-[10px]'
                      : 'px-2 py-0.5 text-[11px]'
                  }`}
                >
                  {effectiveHide ? '؟' : formatNum(digitVal, localNumMode)}
                </span>
                {showPlaceLabels && (
                  <span
                    title={placeStr}
                    className={`mt-0.5 font-extrabold truncate max-w-full ${
                      geo.ultraCompact
                        ? 'text-[7px]'
                        : geo.compactLabels
                        ? 'text-[8px]'
                        : 'text-[9.5px]'
                    } text-slate-700 dark:text-slate-300`}
                  >
                    {placeStr}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

function usePinTrigger(pinVersion: number | undefined, handler: () => void) {
  const prevRef = useRef<number | undefined>(pinVersion);
  const handlerRef = useRef(handler);
  handlerRef.current = handler;
  useEffect(() => {
    if (pinVersion !== undefined && prevRef.current !== undefined && pinVersion !== prevRef.current) {
      handlerRef.current();
    }
    prevRef.current = pinVersion;
  }, [pinVersion]);
}
