import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Coins,
  CornerDownLeft,
  Droplets,
  Ruler,
  Scale,
  Scissors,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Language } from '../../i18n';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';
import { ManipulativeElement } from '../../types/whiteboard';
import { createClockCard } from '../../utils/subjectStamps';

export interface MeasurementMoneyLabProps {
  language: Language;
  numeralMode: NumeralMode;
  onInsertImage: (dataUrl: string, width: number, height: number, label: string) => void;
  onSpawnManipulative?: (kind: ManipulativeElement['kind'], overrides?: Partial<ManipulativeElement>) => void;
  onCloseParent?: () => void;
  hideResult?: boolean;
  pinVersion?: number;
}

type CurrencyCode = 'EGP' | 'SAR' | 'USD';

interface DenomMeta {
  value: number;
  kind: 'bill' | 'coin';
  bgFrom: string;
  bgTo: string;
  accent: string;
  textColor: string;
  labelAr: string;
  labelEn: string;
}

const CURRENCY_DENOMS: Record<CurrencyCode, DenomMeta[]> = {
  EGP: [
    { value: 200, kind: 'bill', bgFrom: '#D97706', bgTo: '#78350F', accent: '#FEF3C7', textColor: '#FFFBEB', labelAr: '٢٠٠ جنيه', labelEn: '200 EGP' },
    { value: 100, kind: 'bill', bgFrom: '#0F766E', bgTo: '#134E4A', accent: '#CCFBF1', textColor: '#F0FDFA', labelAr: '١٠٠ جنيه', labelEn: '100 EGP' },
    { value: 50, kind: 'bill', bgFrom: '#9F1239', bgTo: '#4C0519', accent: '#FFE4E6', textColor: '#FFF1F2', labelAr: '٥٠ جنيهاً', labelEn: '50 EGP' },
    { value: 20, kind: 'bill', bgFrom: '#047857', bgTo: '#064E3B', accent: '#D1FAE5', textColor: '#ECFDF5', labelAr: '٢٠ جنيهاً', labelEn: '20 EGP' },
    { value: 10, kind: 'bill', bgFrom: '#EA580C', bgTo: '#7C2D12', accent: '#FFEDD5', textColor: '#FFF7ED', labelAr: '١٠ جنيهات', labelEn: '10 EGP' },
    { value: 5, kind: 'bill', bgFrom: '#0369A1', bgTo: '#0C4A6E', accent: '#E0F2FE', textColor: '#F0F9FF', labelAr: '٥ جنيهات', labelEn: '5 EGP' },
    { value: 1, kind: 'coin', bgFrom: '#FBBF24', bgTo: '#B45309', accent: '#FEF3C7', textColor: '#451A03', labelAr: '١ جنيه', labelEn: '1 EGP' },
    { value: 0.5, kind: 'coin', bgFrom: '#EAB308', bgTo: '#854D0E', accent: '#FEF9C3', textColor: '#422006', labelAr: '٥٠ قرشاً', labelEn: '0.5 EGP' },
  ],
  SAR: [
    { value: 500, kind: 'bill', bgFrom: '#1D4ED8', bgTo: '#1E3A8A', accent: '#DBEAFE', textColor: '#EFF6FF', labelAr: '٥٠٠ ريال', labelEn: '500 SAR' },
    { value: 100, kind: 'bill', bgFrom: '#BE123C', bgTo: '#881337', accent: '#FFE4E6', textColor: '#FFF1F2', labelAr: '١٠٠ ريال', labelEn: '100 SAR' },
    { value: 50, kind: 'bill', bgFrom: '#15803D', bgTo: '#14532D', accent: '#DCFCE7', textColor: '#F0FDF4', labelAr: '٥٠ ريالاً', labelEn: '50 SAR' },
    { value: 10, kind: 'bill', bgFrom: '#B45309', bgTo: '#78350F', accent: '#FEF3C7', textColor: '#FFFBEB', labelAr: '١٠ ريالات', labelEn: '10 SAR' },
    { value: 5, kind: 'bill', bgFrom: '#7E22CE', bgTo: '#4C1D95', accent: '#F3E8FF', textColor: '#FAF5FF', labelAr: '٥ ريالات', labelEn: '5 SAR' },
    { value: 2, kind: 'coin', bgFrom: '#F59E0B', bgTo: '#92400E', accent: '#E2E8F0', textColor: '#1E293B', labelAr: '٢ ريال', labelEn: '2 SAR' },
    { value: 1, kind: 'coin', bgFrom: '#FBBF24', bgTo: '#B45309', accent: '#F1F5F9', textColor: '#1E293B', labelAr: '١ ريال', labelEn: '1 SAR' },
    { value: 0.5, kind: 'coin', bgFrom: '#CBD5E1', bgTo: '#64748B', accent: '#F8FAFC', textColor: '#0F172A', labelAr: '٥٠ هللة', labelEn: '0.5 SAR' },
  ],
  USD: [
    { value: 100, kind: 'bill', bgFrom: '#0F766E', bgTo: '#1E293B', accent: '#CCFBF1', textColor: '#F8FAFC', labelAr: '١٠٠ دولار', labelEn: '$100' },
    { value: 50, kind: 'bill', bgFrom: '#9D174D', bgTo: '#4C0519', accent: '#FCE7F3', textColor: '#FFF1F2', labelAr: '٥٠ دولاراً', labelEn: '$50' },
    { value: 20, kind: 'bill', bgFrom: '#15803D', bgTo: '#064E3B', accent: '#DCFCE7', textColor: '#F0FDF4', labelAr: '٢٠ دولاراً', labelEn: '$20' },
    { value: 10, kind: 'bill', bgFrom: '#CA8A04', bgTo: '#713F12', accent: '#FEF9C3', textColor: '#FEFCE8', labelAr: '١٠ دولارات', labelEn: '$10' },
    { value: 5, kind: 'bill', bgFrom: '#6D28D9', bgTo: '#3B0764', accent: '#EDE9FE', textColor: '#F5F3FF', labelAr: '٥ دولارات', labelEn: '$5' },
    { value: 1, kind: 'bill', bgFrom: '#16A34A', bgTo: '#14532D', accent: '#DCFCE7', textColor: '#F0FDF4', labelAr: '١ دولار', labelEn: '$1' },
    { value: 0.25, kind: 'coin', bgFrom: '#CBD5E1', bgTo: '#64748B', accent: '#F8FAFC', textColor: '#0F172A', labelAr: '٢٥ سنتاً', labelEn: '25¢' },
    { value: 0.1, kind: 'coin', bgFrom: '#E2E8F0', bgTo: '#475569', accent: '#FFFFFF', textColor: '#0F172A', labelAr: '١٠ سنتات', labelEn: '10¢' },
  ],
};

function getBreakdownOptions(currency: CurrencyCode, val: number): Array<{ labelAr: string; labelEn: string; parts: number[] }> {
  if (currency === 'EGP') {
    if (val === 200)
      return [
        { labelAr: '١٠٠ + ١٠٠', labelEn: '100 + 100', parts: [100, 100] },
        { labelAr: '١٠٠ + ٥٠ + ٥٠', labelEn: '100 + 50 + 50', parts: [100, 50, 50] },
        { labelAr: '٤ × ٥٠', labelEn: '4 × 50', parts: [50, 50, 50, 50] },
      ];
    if (val === 100)
      return [
        { labelAr: '٥٠ + ٥٠', labelEn: '50 + 50', parts: [50, 50] },
        { labelAr: '٥٠ + ٢٠ + ٢٠ + ١٠', labelEn: '50 + 20 + 20 + 10', parts: [50, 20, 20, 10] },
        { labelAr: '٥ × ٢٠', labelEn: '5 × 20', parts: [20, 20, 20, 20, 20] },
      ];
    if (val === 50)
      return [
        { labelAr: '٢٠ + ٢٠ + ١٠', labelEn: '20 + 20 + 10', parts: [20, 20, 10] },
        { labelAr: '٥ × ١٠', labelEn: '5 × 10', parts: [10, 10, 10, 10, 10] },
      ];
    if (val === 20)
      return [
        { labelAr: '١٠ + ١٠', labelEn: '10 + 10', parts: [10, 10] },
        { labelAr: '١٠ + ٥ + ٥', labelEn: '10 + 5 + 5', parts: [10, 5, 5] },
      ];
    if (val === 10) return [{ labelAr: '٥ + ٥', labelEn: '5 + 5', parts: [5, 5] }];
    if (val === 5) return [{ labelAr: '٥ × ١ جنيه', labelEn: '5 × 1', parts: [1, 1, 1, 1, 1] }];
    if (val === 1) return [{ labelAr: '٥٠ + ٥٠ قرش', labelEn: '0.5 + 0.5', parts: [0.5, 0.5] }];
    return [];
  }
  if (currency === 'SAR') {
    if (val === 500)
      return [
        { labelAr: '٥ × ١٠٠', labelEn: '5 × 100', parts: [100, 100, 100, 100, 100] },
        { labelAr: '٤ × ١٠٠ + ٥٠ + ٥٠', labelEn: '4×100 + 50 + 50', parts: [100, 100, 100, 100, 50, 50] },
      ];
    if (val === 100)
      return [
        { labelAr: '٥٠ + ٥٠', labelEn: '50 + 50', parts: [50, 50] },
        { labelAr: '٥٠ + ٥ × ١٠', labelEn: '50 + 5×10', parts: [50, 10, 10, 10, 10, 10] },
      ];
    if (val === 50) return [{ labelAr: '٥ × ١٠', labelEn: '5 × 10', parts: [10, 10, 10, 10, 10] }];
    if (val === 10) return [{ labelAr: '٥ + ٥', labelEn: '5 + 5', parts: [5, 5] }];
    if (val === 5)
      return [
        { labelAr: '٢ + ٢ + ١', labelEn: '2 + 2 + 1', parts: [2, 2, 1] },
        { labelAr: '٥ × ١ ريال', labelEn: '5 × 1', parts: [1, 1, 1, 1, 1] },
      ];
    if (val === 2) return [{ labelAr: '١ + ١', labelEn: '1 + 1', parts: [1, 1] }];
    if (val === 1) return [{ labelAr: '٥٠ + ٥٠ هللة', labelEn: '0.5 + 0.5', parts: [0.5, 0.5] }];
    return [];
  }
  // USD
  if (val === 100)
    return [
      { labelAr: '٥٠ + ٥٠', labelEn: '50 + 50', parts: [50, 50] },
      { labelAr: '٥ × ٢٠', labelEn: '5 × 20', parts: [20, 20, 20, 20, 20] },
    ];
  if (val === 50) return [{ labelAr: '٢٠ + ٢٠ + ١٠', labelEn: '20 + 20 + 10', parts: [20, 20, 10] }];
  if (val === 20)
    return [
      { labelAr: '١٠ + ١٠', labelEn: '10 + 10', parts: [10, 10] },
      { labelAr: '١٠ + ٥ + ٥', labelEn: '10 + 5 + 5', parts: [10, 5, 5] },
    ];
  if (val === 10) return [{ labelAr: '٥ + ٥', labelEn: '5 + 5', parts: [5, 5] }];
  if (val === 5) return [{ labelAr: '٥ × ١$', labelEn: '5 × $1', parts: [1, 1, 1, 1, 1] }];
  if (val === 1) return [{ labelAr: '٤ × ٢٥¢', labelEn: '4 × 25¢', parts: [0.25, 0.25, 0.25, 0.25] }];
  return [];
}

function makeOptimalChange(amount: number, currency: CurrencyCode): number[] {
  let remCents = Math.round(amount * 100);
  const denoms = CURRENCY_DENOMS[currency].map((d) => d.value).sort((a, b) => b - a);
  const out: number[] = [];
  for (const d of denoms) {
    const dc = Math.round(d * 100);
    while (remCents >= dc && out.length < 30) {
      out.push(d);
      remCents -= dc;
    }
  }
  return out;
}

function formatSmartNumber(n: number, numeralMode: NumeralMode, maxDecimals = 6): string {
  if (!Number.isFinite(n)) return formatNum('0', numeralMode);
  const rounded = Math.abs(n) >= 1000 && Math.abs(n - Math.round(n)) < 1e-6
    ? Math.round(n).toLocaleString('en-US')
    : Number(n.toFixed(maxDecimals)).toString();
  return formatNum(rounded, numeralMode);
}

const LENGTH_UNITS = [
  { id: 'km', ar: 'كيلومتر', en: 'Kilometer', short: 'km', toMeter: 1000, color: '#4F46E5' },
  { id: 'm', ar: 'متر', en: 'Meter', short: 'm', toMeter: 1, color: '#0284C7' },
  { id: 'dm', ar: 'ديسيمتر', en: 'Decimeter', short: 'dm', toMeter: 0.1, color: '#0D9488' },
  { id: 'cm', ar: 'سنتيمتر', en: 'Centimeter', short: 'cm', toMeter: 0.01, color: '#059669' },
  { id: 'mm', ar: 'مليمتر', en: 'Millimeter', short: 'mm', toMeter: 0.001, color: '#10B981' },
] as const;

const MASS_UNITS = [
  { id: 'ton', ar: 'طن', en: 'Ton', short: 't', toGram: 1_000_000, color: '#7C3AED' },
  { id: 'kg', ar: 'كيلوجرام', en: 'Kilogram', short: 'kg', toGram: 1000, color: '#2563EB' },
  { id: 'g', ar: 'جرام', en: 'Gram', short: 'g', toGram: 1, color: '#059669' },
  { id: 'mg', ar: 'مليجرام', en: 'Milligram', short: 'mg', toGram: 0.001, color: '#D97706' },
] as const;

const CAPACITY_UNITS = [
  { id: 'L', ar: 'لتر', en: 'Liter', short: 'L', toMl: 1000, color: '#0284C7' },
  { id: 'dL', ar: 'ديسيلتر', en: 'Deciliter', short: 'dL', toMl: 100, color: '#0891B2' },
  { id: 'cL', ar: 'سنتيلتر', en: 'Centiliter', short: 'cL', toMl: 10, color: '#0D9488' },
  { id: 'mL', ar: 'مليلتر', en: 'Milliliter', short: 'mL', toMl: 1, color: '#14B8A6' },
] as const;

const STORE_PRODUCTS: Array<{
  id: string;
  emoji: string;
  ar: string;
  en: string;
  prices: Record<CurrencyCode, number>;
}> = [
  { id: 'book', emoji: '📘', ar: 'كتاب قصص مصورة', en: 'Story Book', prices: { EGP: 35, SAR: 18, USD: 8 } },
  { id: 'colors', emoji: '🎨', ar: 'علبة ألوان احترافية', en: 'Art Color Set', prices: { EGP: 65, SAR: 32, USD: 14 } },
  { id: 'ball', emoji: '⚽', ar: 'كرة قدم مدرسية', en: 'Football', prices: { EGP: 140, SAR: 55, USD: 22 } },
  { id: 'bag', emoji: '🎒', ar: 'حقيبة ظهر مدرسية', en: 'School Backpack', prices: { EGP: 280, SAR: 115, USD: 45 } },
  { id: 'snack', emoji: '🧃', ar: 'عصير وشطيرة', en: 'Juice & Snack', prices: { EGP: 15.5, SAR: 6.5, USD: 3.5 } },
];

export const MeasurementClockMoneyTool: React.FC<MeasurementMoneyLabProps> = ({
  language,
  numeralMode,
  onInsertImage,
  onSpawnManipulative,
  onCloseParent,
  hideResult = false,
  pinVersion,
}) => {
  const isAr = language === 'ar';
  const [sub, setSub] = useState<'measure' | 'money' | 'clock'>('measure');

  // --- CLOCK + ELAPSED TIME ---
  const [clockMode, setClockMode] = useState<'single' | 'elapsed'>('single');
  const [hour, setHour] = useState(10);
  const [minute, setMinute] = useState(15);
  const [ampm, setAmpm] = useState<'AM' | 'PM'>('AM');
  const [endHour, setEndHour] = useState(11);
  const [endMinute, setEndMinute] = useState(45);

  // --- COMPREHENSIVE MEASUREMENT LAB (LENGTH, MASS, CAPACITY) ---
  const [station, setStation] = useState<'length' | 'mass' | 'capacity'>('length');

  // 1. Length Station
  const [lengthMode, setLengthMode] = useState<'cm' | 'm' | 'km'>('cm');
  const [lengthMeters, setLengthMeters] = useState(0.145); // 14.5 cm default
  const [lenFrom, setLenFrom] = useState<string>('m');
  const [lenTo, setLenTo] = useState<string>('cm');
  const rulerRef = useRef<SVGSVGElement | null>(null);

  // 2. Mass Station
  const [leftPanItems, setLeftPanItems] = useState<Array<{ id: string; g: number; ar: string; en: string; icon: string }>>([
    { id: 'apple-1', g: 250, ar: 'رمانة', en: 'Pomegranate', icon: '🍎' },
    { id: 'book-1', g: 500, ar: 'كتاب', en: 'Book', icon: '📘' },
  ]);
  const [rightPanWeights, setRightPanWeights] = useState<number[]>([500, 250]);
  const [massStairFrom, setMassStairFrom] = useState<string>('kg');
  const [massStairTo, setMassStairTo] = useState<string>('g');
  const [massStairInput, setMassStairInput] = useState<number>(2.5);

  const leftTotalG = leftPanItems.reduce((s, item) => s + item.g, 0);
  const rightTotalG = rightPanWeights.reduce((s, w) => s + w, 0);
  const balanceTiltDeg = Math.max(-14, Math.min(14, ((rightTotalG - leftTotalG) / Math.max(250, Math.max(leftTotalG, rightTotalG) * 0.6)) * 12));
  const isBalanced = Math.abs(leftTotalG - rightTotalG) < 0.001 && leftTotalG > 0;

  // 3. Capacity Station
  const [liquidMl, setLiquidMl] = useState(600);
  const [pourSourceMl, setPourSourceMl] = useState<1000 | 500>(1000);
  const [pourCupMl, setPourCupMl] = useState<500 | 250 | 100>(250);
  const [pouredCups, setPouredCups] = useState(2);
  const [capFrom, setCapFrom] = useState<string>('L');
  const [capTo, setCapTo] = useState<string>('mL');
  const maxCups = Math.floor(pourSourceMl / pourCupMl);
  const effectivePouredCups = Math.min(pouredCups, maxCups);
  const sourceRemainingMl = Math.max(0, pourSourceMl - effectivePouredCups * pourCupMl);

  // --- MONEY LAB ---
  const [currency, setCurrency] = useState<CurrencyCode>('EGP');
  const [moneyMode, setMoneyMode] = useState<'wallet' | 'shop'>('wallet');
  const [wallet, setWallet] = useState<number[]>([100, 50, 20, 5]);
  const [selectedBreakIdx, setSelectedBreakIdx] = useState<number | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string>('colors');
  const [customPrice, setCustomPrice] = useState<number | null>(null);
  const [paidBills, setPaidBills] = useState<number[]>([100]);

  const curMeta = CURRENCY_DENOMS[currency];
  const curSymbol = currency === 'EGP' ? (isAr ? 'ج.م' : 'EGP') : currency === 'SAR' ? (isAr ? 'ر.س' : 'SAR') : '$';
  const walletTotal = Math.round(wallet.reduce((a, b) => a + b, 0) * 100) / 100;

  const activeProduct = STORE_PRODUCTS.find((p) => p.id === selectedProductId) || STORE_PRODUCTS[0];
  const itemPrice = customPrice !== null ? customPrice : activeProduct.prices[currency];
  const paidTotal = Math.round(paidBills.reduce((a, b) => a + b, 0) * 100) / 100;
  const changeDiff = Math.round((paidTotal - itemPrice) * 100) / 100;
  const optimalChangeList = useMemo(
    () => (changeDiff > 0 ? makeOptimalChange(changeDiff, currency) : []),
    [changeDiff, currency]
  );

  // Switch currency cleanly with realistic preset wallet/payment
  const handleSwitchCurrency = (next: CurrencyCode) => {
    soundEngine.playClick();
    setCurrency(next);
    setSelectedBreakIdx(null);
    if (next === 'EGP') {
      setWallet([100, 50, 20, 5]);
      setPaidBills([100]);
    } else if (next === 'SAR') {
      setWallet([100, 50, 10, 5]);
      setPaidBills([100]);
    } else {
      setWallet([50, 20, 10, 5]);
      setPaidBills([50]);
    }
    setCustomPrice(null);
  };

  // Clock Dragging
  const startPreviewHandDrag = (
    e: React.PointerEvent,
    hand: 'hour' | 'minute',
    target: 'start' | 'end' = 'start'
  ) => {
    e.stopPropagation();
    e.preventDefault();
    const svgEl = (e.currentTarget as Element).closest('svg');
    if (!svgEl) return;
    const rect = svgEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let curH = target === 'start' ? hour : endHour;
    let curM = target === 'start' ? minute : endMinute;
    const setH = target === 'start' ? setHour : setEndHour;
    const setM = target === 'start' ? setMinute : setEndMinute;

    const updateAngle = (clientX: number, clientY: number) => {
      const rad = Math.atan2(clientY - cy, clientX - cx);
      let deg = (rad * 180) / Math.PI + 90;
      deg = ((deg % 360) + 360) % 360;
      if (hand === 'minute') {
        const nextM = Math.round(deg / 6) % 60;
        if (curM >= 45 && nextM <= 15) curH = curH === 12 ? 1 : curH + 1;
        else if (curM <= 15 && nextM >= 45) curH = curH === 1 ? 12 : curH - 1;
        if (nextM !== curM) {
          curM = nextM;
          setH(curH);
          setM(curM);
          soundEngine.playClick();
        }
      } else {
        const nextH = Math.round(deg / 30) % 12 || 12;
        if (nextH !== curH) {
          curH = nextH;
          setH(curH);
          soundEngine.playClick();
        }
      }
    };

    updateAngle(e.clientX, e.clientY);
    const onMove = (ev: PointerEvent) => updateAngle(ev.clientX, ev.clientY);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const elapsedMinutes = (() => {
    const sMin = (hour % 12) * 60 + minute;
    const eMin = (endHour % 12) * 60 + endMinute;
    let diff = eMin - sMin;
    if (diff < 0) diff += 12 * 60;
    return diff;
  })();
  const elHrs = Math.floor(elapsedMinutes / 60);
  const elMins = elapsedMinutes % 60;

  // Ruler SVG pointer drag
  const handleRulerPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.preventDefault();
    const svg = rulerRef.current;
    if (!svg) return;
    const updateFromClient = (clientX: number) => {
      const rect = svg.getBoundingClientRect();
      const rel = Math.max(0, Math.min(1, (clientX - (rect.left + rect.width * 0.04)) / (rect.width * 0.92)));
      if (lengthMode === 'cm') {
        const cm = Math.round(rel * 200) / 10; // 0.0 to 20.0 cm in 1mm increments
        setLengthMeters(Number((cm / 100).toFixed(4)));
      } else if (lengthMode === 'm') {
        const m = Math.round(rel * 100) / 10; // 0 to 10.0 m
        setLengthMeters(Number(m.toFixed(2)));
      } else {
        const km = Math.round(rel * 100) / 10; // 0 to 10.0 km
        setLengthMeters(Math.round(km * 1000));
      }
    };
    updateFromClient(e.clientX);
    soundEngine.playClick();
    const onMove = (ev: PointerEvent) => updateFromClient(ev.clientX);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // Pin / Stamp current view to board
  const stampActiveMeasure = () => {
    if (sub === 'clock') {
      if (clockMode === 'single') {
        const out = createClockCard(hour, minute, numeralMode, language, { ampm, hideDigital: hideResult });
        onInsertImage(out.dataUrl, out.width, out.height, out.label);
      } else {
        const c = document.createElement('canvas');
        c.width = 500;
        c.height = 200;
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(0, 0, 500, 200, 22);
        ctx.fill();
        ctx.strokeStyle = '#4F46E5';
        ctx.lineWidth = 4;
        ctx.strokeRect(6, 6, 488, 188);
        ctx.fillStyle = '#312E81';
        ctx.font = '800 18px Cairo, Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isAr ? 'حساب الوقت المنقضي' : 'Elapsed Time', 250, 38);
        ctx.font = '900 28px IBM Plex Mono, Cairo, sans-serif';
        ctx.fillStyle = '#0F172A';
        ctx.fillText(
          `${formatNum(String(hour).padStart(2, '0'), numeralMode)}:${formatNum(String(minute).padStart(2, '0'), numeralMode)}  →  ${formatNum(String(endHour).padStart(2, '0'), numeralMode)}:${formatNum(String(endMinute).padStart(2, '0'), numeralMode)}`,
          250,
          100
        );
        ctx.fillStyle = '#4F46E5';
        ctx.font = '800 20px Cairo, sans-serif';
        ctx.fillText(
          hideResult
            ? isAr ? 'المدة = ؟' : 'Elapsed = ?'
            : isAr ? `المدة: ${formatNum(elHrs, numeralMode)} س و ${formatNum(elMins, numeralMode)} د` : `Duration: ${elHrs}h ${elMins}m`,
          250,
          154
        );
        onInsertImage(c.toDataURL('image/png'), 390, 156, 'Elapsed Time');
      }
      soundEngine.playCheck();
      return;
    }

    if (sub === 'measure') {
      const c = document.createElement('canvas');
      c.width = 540;
      c.height = 210;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.roundRect(0, 0, 540, 210, 22);
      ctx.fill();
      ctx.strokeStyle = station === 'length' ? '#059669' : station === 'mass' ? '#2563EB' : '#0284C7';
      ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, 528, 198);
      ctx.textAlign = 'center';

      if (station === 'length') {
        const cmVal = lengthMeters * 100;
        const mmVal = lengthMeters * 1000;
        ctx.fillStyle = '#065F46';
        ctx.font = '800 20px Cairo, sans-serif';
        ctx.fillText(isAr ? 'مختبر الأطوال (تحويل الوحدات)' : 'Length Measurement Lab', 270, 42);
        ctx.fillStyle = '#0F172A';
        ctx.font = '900 26px IBM Plex Mono, Cairo, sans-serif';
        ctx.fillText(
          hideResult
            ? `${formatSmartNumber(cmVal, numeralMode, 2)} cm = ؟ mm = ؟ m`
            : `${formatSmartNumber(cmVal, numeralMode, 2)} cm = ${formatSmartNumber(mmVal, numeralMode, 1)} mm = ${formatSmartNumber(lengthMeters, numeralMode, 4)} m`,
          270,
          112
        );
        ctx.fillStyle = '#047857';
        ctx.font = '700 15px Cairo, sans-serif';
        ctx.fillText(
          isAr ? '1 كم = 1000 م  |  1 م = 10 دسم = 100 سم = 1000 مم' : '1 km = 1000 m  |  1 m = 10 dm = 100 cm = 1000 mm',
          270,
          168
        );
      } else if (station === 'mass') {
        ctx.fillStyle = '#1E3A8A';
        ctx.font = '800 20px Cairo, sans-serif';
        ctx.fillText(isAr ? 'مختبر الكتلة والميزان' : 'Mass & Balance Lab', 270, 42);
        ctx.fillStyle = '#0F172A';
        ctx.font = '900 26px IBM Plex Mono, Cairo, sans-serif';
        ctx.fillText(
          hideResult
            ? `${formatSmartNumber(leftTotalG, numeralMode, 1)} g   ⚖️   ؟`
            : `${formatSmartNumber(leftTotalG, numeralMode, 1)} g   ⚖️   ${formatSmartNumber(rightTotalG, numeralMode, 1)} g  (${formatSmartNumber(leftTotalG / 1000, numeralMode, 3)} kg)`,
          270,
          112
        );
        ctx.fillStyle = '#1D4ED8';
        ctx.font = '700 15px Cairo, sans-serif';
        ctx.fillText(
          isAr ? '1 طن = 1000 كجم  |  1 كجم = 1000 جم  |  1 جم = 1000 مجم' : '1 ton = 1000 kg  |  1 kg = 1000 g  |  1 g = 1000 mg',
          270,
          168
        );
      } else {
        ctx.fillStyle = '#075985';
        ctx.font = '800 20px Cairo, sans-serif';
        ctx.fillText(isAr ? 'مختبر السعة والمخبار المدرج' : 'Capacity & Graduated Cylinder Lab', 270, 42);
        ctx.fillStyle = '#0F172A';
        ctx.font = '900 26px IBM Plex Mono, Cairo, sans-serif';
        ctx.fillText(
          hideResult
            ? `${formatSmartNumber(liquidMl, numeralMode, 0)} mL = ؟ L`
            : `${formatSmartNumber(liquidMl, numeralMode, 0)} mL = ${formatSmartNumber(liquidMl / 100, numeralMode, 2)} dL = ${formatSmartNumber(liquidMl / 1000, numeralMode, 3)} L`,
          270,
          112
        );
        ctx.fillStyle = '#0369A1';
        ctx.font = '700 15px Cairo, sans-serif';
        ctx.fillText(
          isAr ? '1 لتر = 10 ديسيلتر = 100 سنتيلتر = 1000 مليلتر' : '1 L = 10 dL = 100 cL = 1000 mL',
          270,
          168
        );
      }
      onInsertImage(c.toDataURL('image/png'), 420, 164, 'Measurement Lab');
      soundEngine.playCheck();
      return;
    }

    // Money stamp
    const c = document.createElement('canvas');
    c.width = 520;
    c.height = 190;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.roundRect(0, 0, 520, 190, 22);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 508, 178);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#92400E';
    ctx.font = '800 19px Cairo, sans-serif';
    if (moneyMode === 'shop') {
      ctx.fillText(isAr ? 'مسألة شراء وحساب الباقي' : 'Payment & Change Problem', 260, 42);
      ctx.fillStyle = '#0F172A';
      ctx.font = '900 24px IBM Plex Mono, Cairo, sans-serif';
      const chText = hideResult ? '؟' : `${formatSmartNumber(Math.max(0, changeDiff), numeralMode, 2)} ${curSymbol}`;
      ctx.fillText(
        `${formatSmartNumber(paidTotal, numeralMode, 2)} - ${formatSmartNumber(itemPrice, numeralMode, 2)} = ${chText}`,
        260,
        106
      );
      ctx.fillStyle = '#B45309';
      ctx.font = '700 14px Cairo, sans-serif';
      ctx.fillText(isAr ? `السلعة: ${activeProduct.ar}` : `Item: ${activeProduct.en}`, 260, 152);
    } else {
      ctx.fillText(isAr ? 'مجموع النقود في المحفظة' : 'Wallet Money Total', 260, 42);
      ctx.fillStyle = '#0F172A';
      ctx.font = '900 30px IBM Plex Mono, Cairo, sans-serif';
      ctx.fillText(hideResult ? `؟ ${curSymbol}` : `${formatSmartNumber(walletTotal, numeralMode, 2)} ${curSymbol}`, 260, 110);
      ctx.fillStyle = '#B45309';
      ctx.font = '700 14px Cairo, sans-serif';
      ctx.fillText(`${formatNum(wallet.length, numeralMode)} ${isAr ? 'فئات نقدية' : 'bills / coins'}`, 260, 152);
    }
    onInsertImage(c.toDataURL('image/png'), 400, 146, 'Money Lab');
    soundEngine.playCheck();
  };

  usePinTrigger(pinVersion, stampActiveMeasure);

  const renderAnalogClockSvg = (
    h: number,
    m: number,
    target: 'start' | 'end',
    sizePx = 190,
    highlightSector?: { startDeg: number; endDeg: number }
  ) => (
    <svg width={sizePx} height={sizePx} viewBox="0 0 110 110" className="drop-shadow-lg select-none touch-none">
      <circle cx={55} cy={55} r={52} fill={target === 'start' ? '#4F46E5' : '#059669'} />
      <circle cx={55} cy={55} r={46} fill="#FFFFFF" stroke="#475569" strokeWidth={1.2} />
      {highlightSector &&
        (() => {
          const a0 = ((highlightSector.startDeg - 90) * Math.PI) / 180;
          const a1 = ((highlightSector.endDeg - 90) * Math.PI) / 180;
          let sweep = highlightSector.endDeg - highlightSector.startDeg;
          if (sweep < 0) sweep += 360;
          if (sweep === 0) return null;
          const large = sweep > 180 ? 1 : 0;
          const x1 = 55 + 42 * Math.cos(a0);
          const y1 = 55 + 42 * Math.sin(a0);
          const x2 = 55 + 42 * Math.cos(a1);
          const y2 = 55 + 42 * Math.sin(a1);
          return <path d={`M 55 55 L ${x1} ${y1} A 42 42 0 ${large} 1 ${x2} ${y2} Z`} fill="rgba(16, 185, 129, 0.18)" />;
        })()}
      <circle cx={55} cy={55} r={40} fill="none" stroke="transparent" strokeWidth={13} className="cursor-pointer" onPointerDown={(e) => startPreviewHandDrag(e, 'minute', target)} />
      {Array.from({ length: 60 }).map((_, mk) => {
        const a = ((mk * 6 - 90) * Math.PI) / 180;
        const isHr = mk % 5 === 0;
        const r1 = isHr ? 40 : 42.5;
        return (
          <line
            key={mk}
            x1={55 + r1 * Math.cos(a)}
            y1={55 + r1 * Math.sin(a)}
            x2={55 + 44.8 * Math.cos(a)}
            y2={55 + 44.8 * Math.sin(a)}
            stroke={isHr ? '#0F172A' : '#94A3B8'}
            strokeWidth={isHr ? 1.4 : 0.7}
            className="pointer-events-none"
          />
        );
      })}
      {Array.from({ length: 12 }).map((_, i) => {
        const hr = i === 0 ? 12 : i;
        const a = ((i * 30 - 90) * Math.PI) / 180;
        const hx = 55 + 32.5 * Math.cos(a);
        const hy = 55 + 32.5 * Math.sin(a);
        return (
          <g
            key={hr}
            onClick={() => {
              soundEngine.playClick();
              if (target === 'start') setHour(hr);
              else setEndHour(hr);
            }}
            className="cursor-pointer"
          >
            <circle cx={hx} cy={hy} r={6.5} fill={h === hr ? (target === 'start' ? '#4F46E5' : '#059669') : 'transparent'} />
            <text x={hx} y={hy + 3} textAnchor="middle" className={`text-[8.5px] font-black font-mono-num ${h === hr ? 'fill-white' : 'fill-slate-800'}`}>
              {formatNum(hr, numeralMode)}
            </text>
          </g>
        );
      })}
      <g className="cursor-grab active:cursor-grabbing" onPointerDown={(e) => startPreviewHandDrag(e, 'hour', target)}>
        <line
          x1={55}
          y1={55}
          x2={55 + 22 * Math.cos((((h % 12) + m / 60) * 30 - 90) * (Math.PI / 180))}
          y2={55 + 22 * Math.sin((((h % 12) + m / 60) * 30 - 90) * (Math.PI / 180))}
          stroke="transparent"
          strokeWidth={13}
          strokeLinecap="round"
        />
        <line
          x1={55}
          y1={55}
          x2={55 + 22 * Math.cos((((h % 12) + m / 60) * 30 - 90) * (Math.PI / 180))}
          y2={55 + 22 * Math.sin((((h % 12) + m / 60) * 30 - 90) * (Math.PI / 180))}
          stroke="#DC2626"
          strokeWidth={4}
          strokeLinecap="round"
        />
      </g>
      <g className="cursor-grab active:cursor-grabbing" onPointerDown={(e) => startPreviewHandDrag(e, 'minute', target)}>
        <line
          x1={55}
          y1={55}
          x2={55 + 34 * Math.cos((m * 6 - 90) * (Math.PI / 180))}
          y2={55 + 34 * Math.sin((m * 6 - 90) * (Math.PI / 180))}
          stroke="transparent"
          strokeWidth={13}
          strokeLinecap="round"
        />
        <line
          x1={55}
          y1={55}
          x2={55 + 34 * Math.cos((m * 6 - 90) * (Math.PI / 180))}
          y2={55 + 34 * Math.sin((m * 6 - 90) * (Math.PI / 180))}
          stroke="#0284C7"
          strokeWidth={2.8}
          strokeLinecap="round"
        />
      </g>
      <circle cx={55} cy={55} r={4} fill="#F59E0B" stroke="#0F172A" strokeWidth={1} className="pointer-events-none" />
    </svg>
  );

  // Helper to render authentic banknote / coin graphic
  const renderCurrencyGraphic = (val: number, size: 'md' | 'sm' = 'md') => {
    const meta = curMeta.find((d) => d.value === val) || curMeta[0];
    const displayNum = formatNum(String(val), numeralMode);
    if (meta.kind === 'coin') {
      const dim = size === 'md' ? 'w-14 h-14 text-xs' : 'w-11 h-11 text-[10px]';
      return (
        <div
          className={`${dim} rounded-full flex flex-col items-center justify-center font-black font-mono-num shadow-md border-2 border-white/70 relative overflow-hidden select-none`}
          style={{
            background: `radial-gradient(circle at 30% 30%, ${meta.accent}, ${meta.bgFrom} 48%, ${meta.bgTo} 100%)`,
            color: meta.textColor,
          }}
        >
          <div className="absolute inset-1 rounded-full border border-dashed border-current opacity-35 pointer-events-none" />
          <span className="leading-none">{displayNum}</span>
          <span className="text-[8px] font-extrabold opacity-85 mt-0.5">{curSymbol}</span>
        </div>
      );
    }
    const dim = size === 'md' ? 'w-[104px] h-[54px]' : 'w-[86px] h-[44px]';
    return (
      <div
        className={`${dim} rounded-xl px-2 py-1 flex flex-col justify-between shadow-md border border-white/35 relative overflow-hidden select-none`}
        style={{
          background: `linear-gradient(135deg, ${meta.bgFrom} 0%, ${meta.bgTo} 100%)`,
          color: meta.textColor,
        }}
      >
        <div
          className="absolute -right-3 -bottom-3 w-12 h-12 rounded-full opacity-20 pointer-events-none"
          style={{ backgroundColor: meta.accent }}
        />
        <div className="flex items-center justify-between text-[9px] font-extrabold opacity-90">
          <span>{curSymbol}</span>
          <span className="font-mono-num">{displayNum}</span>
        </div>
        <div className="text-center font-black font-mono-num text-base leading-none tracking-tight">
          {displayNum}
        </div>
        <div className="h-1 rounded-full opacity-40" style={{ backgroundColor: meta.accent }} />
      </div>
    );
  };

  // --- LENGTH CONVERSION STEP COMPUTATION ---
  const lenFromObj = LENGTH_UNITS.find((u) => u.id === lenFrom) || LENGTH_UNITS[1];
  const lenToObj = LENGTH_UNITS.find((u) => u.id === lenTo) || LENGTH_UNITS[3];
  const lenInputInFrom = lengthMeters / lenFromObj.toMeter;
  const lenConvertedTo = lengthMeters / lenToObj.toMeter;
  const lenRatio = lenFromObj.toMeter / lenToObj.toMeter;
  const lenOpLabel =
    lenRatio === 1
      ? isAr ? 'نفس الوحدة (× ١)' : 'Same unit (× 1)'
      : lenRatio > 1
      ? `× ${formatNum(lenRatio.toLocaleString('en-US'), numeralMode)}`
      : `÷ ${formatNum(Math.round(1 / lenRatio).toLocaleString('en-US'), numeralMode)}`;

  // --- MASS STAIRCASE COMPUTATION ---
  const massFromObj = MASS_UNITS.find((u) => u.id === massStairFrom) || MASS_UNITS[1];
  const massToObj = MASS_UNITS.find((u) => u.id === massStairTo) || MASS_UNITS[2];
  const massRatio = massFromObj.toGram / massToObj.toGram;
  const massConvertedVal = massStairInput * massRatio;
  const massOpLabel =
    massRatio === 1
      ? isAr ? '× ١' : '× 1'
      : massRatio > 1
      ? `× ${formatNum(massRatio.toLocaleString('en-US'), numeralMode)}`
      : `÷ ${formatNum(Math.round(1 / massRatio).toLocaleString('en-US'), numeralMode)}`;

  // --- CAPACITY CONVERSION STEP COMPUTATION ---
  const capFromObj = CAPACITY_UNITS.find((u) => u.id === capFrom) || CAPACITY_UNITS[0];
  const capToObj = CAPACITY_UNITS.find((u) => u.id === capTo) || CAPACITY_UNITS[3];
  const capRatio = capFromObj.toMl / capToObj.toMl;
  const capInputVal = liquidMl / capFromObj.toMl;
  const capConvertedVal = liquidMl / capToObj.toMl;
  const capOpLabel =
    capRatio === 1
      ? isAr ? '× ١' : '× 1'
      : capRatio > 1
      ? `× ${formatNum(capRatio.toLocaleString('en-US'), numeralMode)}`
      : `÷ ${formatNum(Math.round(1 / capRatio).toLocaleString('en-US'), numeralMode)}`;

  return (
    <div className="space-y-4">
      {/* Main Studio Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSub('measure');
            }}
            className={`px-3.5 py-2 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
              sub === 'measure'
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Ruler className="w-4 h-4" />
            <span>{isAr ? 'مختبر القياسات (الطول · الكتلة · السعة)' : 'Measurement Lab (Length · Mass · Capacity)'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSub('money');
            }}
            className={`px-3.5 py-2 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
              sub === 'money'
                ? 'bg-amber-600 text-white border-amber-700 shadow-sm'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Coins className="w-4 h-4" />
            <span>{isAr ? 'معمل النقود والفك والباقي' : 'Money, Breakdown & Change Lab'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setSub('clock');
            }}
            className={`px-3.5 py-2 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
              sub === 'clock'
                ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <span>🕐</span>
            <span>{isAr ? 'الساعة والوقت المنقضي' : 'Clock & Elapsed Time'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={stampActiveMeasure}
          className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <CornerDownLeft className="w-3.5 h-3.5" />
          <span>{isAr ? 'تثبيت بطاقة للسبورة' : 'Stamp Card to Board'}</span>
        </button>
      </div>

      {/* ============================ 1. COMPREHENSIVE MEASUREMENT LAB ============================ */}
      {sub === 'measure' && (
        <div className="space-y-4">
          {/* 3 Visual Station Switcher */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setStation('length');
              }}
              className={`p-3 rounded-2xl border-2 text-start transition-all cursor-pointer flex items-center gap-2.5 ${
                station === 'length'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-100 shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Ruler className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black truncate">{isAr ? '١. محطة الأطوال' : '1. Length Station'}</div>
                <div className="text-[10px] font-bold opacity-75 truncate">km · m · dm · cm · mm</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setStation('mass');
              }}
              className={`p-3 rounded-2xl border-2 text-start transition-all cursor-pointer flex items-center gap-2.5 ${
                station === 'mass'
                  ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-900 dark:text-blue-100 shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Scale className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black truncate">{isAr ? '٢. محطة الكتلة' : '2. Mass Station'}</div>
                <div className="text-[10px] font-bold opacity-75 truncate">ton · kg · g · mg</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setStation('capacity');
              }}
              className={`p-3 rounded-2xl border-2 text-start transition-all cursor-pointer flex items-center gap-2.5 ${
                station === 'capacity'
                  ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-500 text-sky-900 dark:text-sky-100 shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                <Droplets className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black truncate">{isAr ? '٣. محطة السعة' : '3. Capacity Station'}</div>
                <div className="text-[10px] font-bold opacity-75 truncate">L · dL · cL · mL</div>
              </div>
            </button>
          </div>

          {/* ---------------- STATION 1: LENGTH ---------------- */}
          {station === 'length' && (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
              {/* Top Mode & Value Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
                  <span className="text-slate-500 dark:text-slate-400">{isAr ? 'نطاق المسطرة:' : 'Tape Range:'}</span>
                  {(
                    [
                      { id: 'cm', ar: 'تفصيلي (0 – 20 سم)', en: 'Fine (0–20 cm)', defM: 0.145 },
                      { id: 'm', ar: 'متر (0 – 10 م)', en: 'Meters (0–10 m)', defM: 2.5 },
                      { id: 'km', ar: 'مسافات (0 – 10 كم)', en: 'Distance (0–10 km)', defM: 1500 },
                    ] as const
                  ).map((rng) => (
                    <button
                      key={rng.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setLengthMode(rng.id);
                        setLengthMeters(rng.defM);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                        lengthMode === rng.id
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isAr ? rng.ar : rng.en}
                    </button>
                  ))}
                </div>

                {/* Real-world clickable visual examples */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                  <span className="text-slate-400">{isAr ? 'أمثلة:' : 'Examples:'}</span>
                  {[
                    { icon: '🪙', ar: 'سمك عملة (2 مم)', en: 'Coin edge (2 mm)', mode: 'cm' as const, m: 0.002 },
                    { icon: '✏️', ar: 'قلم (14.5 سم)', en: 'Pencil (14.5 cm)', mode: 'cm' as const, m: 0.145 },
                    { icon: '📐', ar: 'ديسيمتر (10 سم)', en: '1 dm (10 cm)', mode: 'cm' as const, m: 0.1 },
                    { icon: '🚪', ar: 'ارتفاع باب (2 م)', en: 'Door (2 m)', mode: 'm' as const, m: 2 },
                    { icon: '🛣️', ar: 'طريق (1.5 كم)', en: 'Road (1.5 km)', mode: 'km' as const, m: 1500 },
                  ].map((ex) => (
                    <button
                      key={ex.en}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setLengthMode(ex.mode);
                        setLengthMeters(ex.m);
                      }}
                      className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 cursor-pointer"
                    >
                      {ex.icon} {isAr ? ex.ar : ex.en}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Extendable Measuring Tape SVG */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-emerald-700 dark:text-emerald-300">
                    {isAr ? 'اسحب الشريط مباشرة أو حرك المؤشر للقياس:' : 'Drag directly along the tape to measure:'}
                  </span>
                  <span className="font-mono-num px-2.5 py-0.5 rounded-lg bg-slate-900 text-emerald-300 tabular-nums" dir="ltr">
                    {lengthMode === 'cm'
                      ? `${formatSmartNumber(lengthMeters * 100, numeralMode, 1)} cm`
                      : lengthMode === 'm'
                      ? `${formatSmartNumber(lengthMeters, numeralMode, 2)} m`
                      : `${formatSmartNumber(lengthMeters / 1000, numeralMode, 2)} km`}
                  </span>
                </div>

                <div dir="ltr">
                  <svg
                    ref={rulerRef}
                    viewBox="0 0 650 132"
                    onPointerDown={handleRulerPointerDown}
                    className="w-full h-auto cursor-ew-resize select-none touch-none"
                  >
                    {/* Visual Object / Ribbon on top of ruler */}
                    {(() => {
                      const pct =
                        lengthMode === 'cm'
                          ? Math.min(1, Math.max(0, (lengthMeters * 100) / 20))
                          : lengthMode === 'm'
                          ? Math.min(1, Math.max(0, lengthMeters / 10))
                          : Math.min(1, Math.max(0, lengthMeters / 10000));
                      const startX = 26;
                      const spanW = 598;
                      const endX = startX + pct * spanW;
                      return (
                        <>
                          {/* Measuring Bar */}
                          <rect x={startX} y={12} width={Math.max(2, endX - startX)} height={26} rx={7} fill="url(#lenGrad)" opacity={0.92} />
                          <defs>
                            <linearGradient id="lenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#10B981" />
                              <stop offset="100%" stopColor="#0284C7" />
                            </linearGradient>
                          </defs>
                          {/* Guide Dashed Drop Line */}
                          <line x1={endX} y1={10} x2={endX} y2={114} stroke="#E11D48" strokeWidth={2} strokeDasharray="4 3" />
                          {/* Draggable Handle */}
                          <circle cx={endX} cy={25} r={10} fill="#E11D48" stroke="#FFFFFF" strokeWidth={2.5} />
                          <text x={endX} y={29} textAnchor="middle" fill="#FFFFFF" fontSize={10} fontWeight={900}>
                            ↔
                          </text>
                        </>
                      );
                    })()}

                    {/* Tape / Ruler Body */}
                    <rect x={16} y={48} width={618} height={68} rx={8} fill="#FEF3C7" stroke="#D97706" strokeWidth={2.2} />
                    {lengthMode === 'cm' &&
                      Array.from({ length: 201 }).map((_, mm) => {
                        const x = 26 + (mm / 200) * 598;
                        const isCm = mm % 10 === 0;
                        const isDm = mm % 100 === 0;
                        const isHalf = mm % 5 === 0 && !isCm;
                        const h = isDm ? 30 : isCm ? 24 : isHalf ? 15 : 9;
                        return (
                          <g key={mm}>
                            <line
                              x1={x}
                              y1={48}
                              x2={x}
                              y2={48 + h}
                              stroke={isDm ? '#0F766E' : isCm ? '#78350F' : '#B45309'}
                              strokeWidth={isDm ? 2.2 : isCm ? 1.5 : 0.7}
                            />
                            {isCm && (
                              <text
                                x={x}
                                y={92}
                                textAnchor="middle"
                                fontSize={isDm ? 11.5 : 9.5}
                                fontWeight={isDm ? 900 : 800}
                                fill={isDm ? '#0F766E' : '#451A03'}
                                className="font-mono-num"
                              >
                                {formatNum(mm / 10, numeralMode)}
                              </text>
                            )}
                            {isDm && mm > 0 && (
                              <text x={x} y={108} textAnchor="middle" fontSize={8.5} fontWeight={800} fill="#0D9488">
                                {formatNum(mm / 100, numeralMode)} dm
                              </text>
                            )}
                          </g>
                        );
                      })}

                    {lengthMode !== 'cm' &&
                      Array.from({ length: 101 }).map((_, tick) => {
                        const x = 26 + (tick / 100) * 598;
                        const isMajor = tick % 10 === 0;
                        const isMid = tick % 5 === 0 && !isMajor;
                        const h = isMajor ? 26 : isMid ? 16 : 9;
                        return (
                          <g key={tick}>
                            <line
                              x1={x}
                              y1={48}
                              x2={x}
                              y2={48 + h}
                              stroke={isMajor ? '#78350F' : '#B45309'}
                              strokeWidth={isMajor ? 1.7 : 0.8}
                            />
                            {isMajor && (
                              <text x={x} y={95} textAnchor="middle" fontSize={10.5} fontWeight={900} fill="#451A03" className="font-mono-num">
                                {formatNum(tick / 10, numeralMode)} {lengthMode}
                              </text>
                            )}
                          </g>
                        );
                      })}
                  </svg>
                </div>

                <input
                  type="range"
                  min={0}
                  max={lengthMode === 'cm' ? 20 : 10}
                  step={lengthMode === 'cm' ? 0.1 : 0.1}
                  value={
                    lengthMode === 'cm'
                      ? Number((lengthMeters * 100).toFixed(1))
                      : lengthMode === 'm'
                      ? Number(lengthMeters.toFixed(1))
                      : Number((lengthMeters / 1000).toFixed(1))
                  }
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (lengthMode === 'cm') setLengthMeters(Number((v / 100).toFixed(4)));
                    else if (lengthMode === 'm') setLengthMeters(v);
                    else setLengthMeters(Math.round(v * 1000));
                  }}
                  className="w-full accent-emerald-600"
                />
              </div>

              {/* Live Simultaneous Readings in All 5 Length Units */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {LENGTH_UNITS.map((u) => {
                  const val = lengthMeters / u.toMeter;
                  const isActiveBase =
                    (lengthMode === 'cm' && u.id === 'cm') ||
                    (lengthMode === 'm' && u.id === 'm') ||
                    (lengthMode === 'km' && u.id === 'km');
                  return (
                    <div
                      key={u.id}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        isActiveBase
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400'
                          : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                        {isAr ? u.ar : u.en} ({u.short})
                      </div>
                      <div className="text-base font-black font-mono-num tabular-nums mt-0.5" style={{ color: u.color }} dir="ltr">
                        {hideResult && !isActiveBase ? '؟' : formatSmartNumber(val, numeralMode, 6)}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Visual Conversion Staircase (Length) */}
              <div className="rounded-2xl bg-gradient-to-br from-emerald-50/80 to-sky-50/70 dark:from-emerald-950/30 dark:to-sky-950/30 border border-emerald-200 dark:border-emerald-800 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="text-emerald-900 dark:text-emerald-200">
                    🪜 {isAr ? 'سلّم التحويل البصري للأطوال (اضغط على درجتين للمقارنة):' : 'Visual Length Conversion Staircase (Select From → To):'}
                  </span>
                  <div className="flex items-center gap-1.5" dir="ltr">
                    <select
                      value={lenFrom}
                      onChange={(e) => setLenFrom(e.target.value)}
                      className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 text-xs font-black"
                    >
                      {LENGTH_UNITS.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.short} ({isAr ? u.ar : u.en})
                        </option>
                      ))}
                    </select>
                    <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-700" />
                    <select
                      value={lenTo}
                      onChange={(e) => setLenTo(e.target.value)}
                      className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 text-xs font-black"
                    >
                      {LENGTH_UNITS.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.short} ({isAr ? u.ar : u.en})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Stepped Visual Staircase */}
                <div className="grid grid-cols-5 gap-1.5 items-end pt-1" dir="ltr">
                  {LENGTH_UNITS.map((u, idx) => {
                    const isFrom = lenFrom === u.id;
                    const isTo = lenTo === u.id;
                    const padBottom = (4 - idx) * 10;
                    const stepFactor = idx === 0 ? '× 1000' : '× 10';
                    return (
                      <div key={u.id} className="flex flex-col items-center" style={{ paddingBottom: `${padBottom}px` }}>
                        {idx < 4 && (
                          <div className="text-[9px] font-black text-emerald-700 dark:text-emerald-300 mb-0.5 self-end -mr-1">
                            {idx === 0 ? '↘ ×1000' : '↘ ×10'}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            if (lenFrom !== u.id && lenTo !== u.id) setLenTo(u.id);
                            else setLenFrom(u.id);
                          }}
                          style={{ borderColor: isFrom || isTo ? u.color : undefined }}
                          className={`w-full py-2 px-1 rounded-xl border-2 text-center transition-all cursor-pointer ${
                            isFrom
                              ? 'bg-emerald-600 text-white shadow-md scale-[1.03]'
                              : isTo
                              ? 'bg-sky-600 text-white shadow-md scale-[1.03]'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-emerald-400'
                          }`}
                        >
                          <div className="text-xs font-black">{u.short}</div>
                          <div className="text-[9px] font-bold opacity-85 truncate">{isAr ? u.ar : u.en}</div>
                        </button>
                        {idx > 0 && <div className="text-[9px] font-bold text-slate-400 mt-0.5">{stepFactor}</div>}
                      </div>
                    );
                  })}
                </div>

                {/* Step-by-step equation strip */}
                <div className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="text-slate-600 dark:text-slate-300">
                    {isAr ? 'العملية:' : 'Operation:'}{' '}
                    <span className="text-emerald-700 dark:text-emerald-300 font-mono-num" dir="ltr">
                      {lenOpLabel}
                    </span>
                  </span>
                  <span className="font-mono-num text-sm font-black text-slate-900 dark:text-white tabular-nums" dir="ltr">
                    {formatSmartNumber(lenInputInFrom, numeralMode, 4)} {lenFromObj.short}{' '}
                    {lenOpLabel.startsWith('×') || lenOpLabel.startsWith('÷') ? `(${lenOpLabel})` : ''} ={' '}
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {hideResult ? '؟' : formatSmartNumber(lenConvertedTo, numeralMode, 6)} {lenToObj.short}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- STATION 2: MASS (2-PAN BALANCE + DIAL SCALE + STAIRCASE) ---------------- */}
          {station === 'mass' && (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                {/* 2-Pan Balance Scale SVG */}
                <div className="lg:col-span-7 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 flex flex-col items-center">
                  <svg viewBox="0 0 460 225" className="w-full max-w-[440px] h-auto select-none">
                    {/* Base Pillar */}
                    <rect x={165} y={196} width={130} height={18} rx={7} fill="#334155" />
                    <rect x={221} y={42} width={18} height={158} rx={6} fill="#475569" />
                    <polygon points="230,22 242,46 218,46" fill={isBalanced ? '#10B981' : '#F59E0B'} />

                    {/* Tilting Beam + Pans */}
                    <g transform={`rotate(${balanceTiltDeg} 230 56)`} style={{ transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
                      <rect x={68} y={50} width={324} height={12} rx={6} fill="#1E293B" />
                      <circle cx={230} cy={56} r={9} fill="#F59E0B" stroke="#0F172A" strokeWidth={2} />

                      {/* Left Pan (Objects / Weights) */}
                      <g transform={`rotate(${-balanceTiltDeg} 92 56)`}>
                        <line x1={92} y1={56} x2={52} y2={132} stroke="#94A3B8" strokeWidth={2} />
                        <line x1={92} y1={56} x2={132} y2={132} stroke="#94A3B8" strokeWidth={2} />
                        <path d="M 42 132 Q 92 162 142 132 Z" fill="#2563EB" />
                        <text x={92} y={124} textAnchor="middle" fontSize={18}>
                          {leftPanItems.slice(0, 3).map((i) => i.icon).join('')}
                        </text>
                        <text x={92} y={172} textAnchor="middle" fontSize={13} fontWeight={900} fill="#1D4ED8" className="font-mono-num">
                          {formatSmartNumber(leftTotalG, numeralMode, 1)} g
                        </text>
                      </g>

                      {/* Right Pan (Standard Masses) */}
                      <g transform={`rotate(${-balanceTiltDeg} 368 56)`}>
                        <line x1={368} y1={56} x2={328} y2={132} stroke="#94A3B8" strokeWidth={2} />
                        <line x1={368} y1={56} x2={408} y2={132} stroke="#94A3B8" strokeWidth={2} />
                        <path d="M 318 132 Q 368 162 418 132 Z" fill="#D97706" />
                        {/* Brass Weights Graphic */}
                        {rightPanWeights.slice(0, 4).map((w, idx) => (
                          <g key={idx} transform={`translate(${335 + idx * 18}, 109)`}>
                            <rect x={0} y={4} width={15} height={18} rx={3} fill="#F59E0B" stroke="#78350F" strokeWidth={1.2} />
                            <text x={7.5} y={16} textAnchor="middle" fontSize={6.5} fontWeight={900} fill="#451A03">
                              {w >= 1000 ? `${w / 1000}k` : w}
                            </text>
                          </g>
                        ))}
                        <text x={368} y={172} textAnchor="middle" fontSize={13} fontWeight={900} fill="#B45309" className="font-mono-num">
                          {hideResult ? '؟ g' : `${formatSmartNumber(rightTotalG, numeralMode, 1)} g`}
                        </text>
                      </g>
                    </g>
                  </svg>

                  <div
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black ${
                      isBalanced
                        ? 'bg-emerald-600 text-white'
                        : leftTotalG > rightTotalG
                        ? 'bg-blue-100 text-blue-900 dark:bg-blue-950/60 dark:text-blue-200'
                        : 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                    }`}
                  >
                    {isBalanced
                      ? isAr ? '⚖️ الكفتان متوازنتان تماماً!' : '⚖️ Perfectly Balanced!'
                      : leftTotalG > rightTotalG
                      ? isAr ? 'الكفة اليسرى أثقل ← أضف أوزاناً لليمين' : 'Left pan is heavier — add weights to right'
                      : isAr ? 'الكفة اليمنى أثقل ← خفف الأوزان' : 'Right pan is heavier — remove weights'}
                  </div>
                </div>

                {/* Graduated Dial Scale */}
                <div className="lg:col-span-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 flex flex-col items-center justify-center gap-2">
                  <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
                    {isAr ? 'الميزان المدرج بمؤشر (0 – 5 كجم)' : 'Graduated Dial Scale (0–5 kg)'}
                  </div>
                  <svg viewBox="0 0 180 155" className="w-44 h-auto select-none">
                    {/* Scale Platform */}
                    <rect x={48} y={10} width={84} height={9} rx={4} fill="#3B82F6" />
                    <rect x={85} y={19} width={10} height={11} fill="#64748B" />
                    <circle cx={90} cy={88} r={58} fill="#FFFFFF" stroke="#1E293B" strokeWidth={5} />
                    {[0, 1, 2, 3, 4].map((kgMark) => {
                      const ang = ((kgMark / 5) * 360 - 90) * (Math.PI / 180);
                      const tx = 90 + 40 * Math.cos(ang);
                      const ty = 88 + 40 * Math.sin(ang);
                      return (
                        <g key={kgMark}>
                          <line
                            x1={90 + 48 * Math.cos(ang)}
                            y1={88 + 48 * Math.sin(ang)}
                            x2={90 + 54 * Math.cos(ang)}
                            y2={88 + 54 * Math.sin(ang)}
                            stroke="#0F172A"
                            strokeWidth={2.2}
                          />
                          <text x={tx} y={ty + 3.5} textAnchor="middle" fontSize={10} fontWeight={900} fill="#0F172A" className="font-mono-num">
                            {formatNum(kgMark, numeralMode)}kg
                          </text>
                        </g>
                      );
                    })}
                    {(() => {
                      const clampedKg = Math.min(5, leftTotalG / 1000);
                      const needleAng = ((clampedKg / 5) * 360 - 90) * (Math.PI / 180);
                      return (
                        <line
                          x1={90}
                          y1={88}
                          x2={90 + 36 * Math.cos(needleAng)}
                          y2={88 + 36 * Math.sin(needleAng)}
                          stroke="#E11D48"
                          strokeWidth={3.2}
                          strokeLinecap="round"
                        />
                      );
                    })()}
                    <circle cx={90} cy={88} r={5} fill="#0F172A" />
                  </svg>
                  <div className="px-3 py-1 rounded-xl bg-slate-900 text-sky-300 font-mono-num text-sm font-black tabular-nums" dir="ltr">
                    {hideResult
                      ? '؟ kg'
                      : `${formatSmartNumber(leftTotalG / 1000, numeralMode, 3)} kg = ${formatSmartNumber(leftTotalG, numeralMode, 0)} g`}
                  </div>
                </div>
              </div>

              {/* Add Visual Objects (Left Pan) & Standard Weights (Right Pan) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-bold">
                <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 space-y-2">
                  <div className="flex items-center justify-between text-blue-900 dark:text-blue-200 font-extrabold">
                    <span>{isAr ? 'عناصر الكفة اليسرى:' : 'Left Pan Objects:'}</span>
                    <button type="button" onClick={() => setLeftPanItems([])} className="text-[11px] text-rose-600 underline cursor-pointer">
                      {isAr ? 'إفراغ' : 'Clear'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { icon: '🪶', g: 1, ar: 'ريشة (1 جم)', en: 'Feather (1g)' },
                      { icon: '🍓', g: 20, ar: 'فراولة (20 جم)', en: 'Berry (20g)' },
                      { icon: '🍎', g: 150, ar: 'تفاحة (150 جم)', en: 'Apple (150g)' },
                      { icon: '📘', g: 500, ar: 'كتاب (500 جم)', en: 'Book (500g)' },
                      { icon: '🍉', g: 2000, ar: 'بطيخة (2 كجم)', en: 'Melon (2kg)' },
                    ].map((obj) => (
                      <button
                        key={obj.en}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setLeftPanItems((p) => [...p, { id: `${Date.now()}-${Math.random()}`, ...obj }]);
                        }}
                        className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-700 hover:bg-blue-100 cursor-pointer"
                      >
                        + {obj.icon} {isAr ? obj.ar : obj.en}
                      </button>
                    ))}
                  </div>
                  {leftPanItems.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {leftPanItems.map((it) => (
                        <button
                          key={it.id}
                          type="button"
                          onClick={() => setLeftPanItems((p) => p.filter((x) => x.id !== it.id))}
                          className="px-2 py-0.5 rounded-lg bg-blue-600 text-white text-[11px] cursor-pointer"
                          title={isAr ? 'اضغط للإزالة' : 'Click to remove'}
                        >
                          {it.icon} {formatSmartNumber(it.g, numeralMode, 0)}g ✕
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2">
                  <div className="flex items-center justify-between text-amber-900 dark:text-amber-200 font-extrabold">
                    <span>{isAr ? 'أوزان الكفة اليمنى (جرام):' : 'Right Pan Brass Weights:'}</span>
                    <button type="button" onClick={() => setRightPanWeights([])} className="text-[11px] text-rose-600 underline cursor-pointer">
                      {isAr ? 'إفراغ' : 'Clear'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[1000, 500, 250, 100, 50, 20, 10, 1].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setRightPanWeights((p) => [...p, w]);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 font-mono-num hover:bg-amber-100 cursor-pointer"
                      >
                        +{w >= 1000 ? `${formatNum(1, numeralMode)} kg` : `${formatNum(w, numeralMode)} g`}
                      </button>
                    ))}
                  </div>
                  {rightPanWeights.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {rightPanWeights.map((w, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setRightPanWeights((p) => p.filter((_, i) => i !== idx))}
                          className="px-2 py-0.5 rounded-lg bg-amber-600 text-white text-[11px] font-mono-num cursor-pointer"
                        >
                          {w >= 1000 ? `${formatNum(1, numeralMode)}kg` : `${formatNum(w, numeralMode)}g`} ✕
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Mass Conversion Staircase (ton - kg - g - mg) */}
              <div className="rounded-2xl bg-gradient-to-br from-blue-50/80 to-indigo-50/70 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-800 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="text-blue-900 dark:text-blue-200">
                    🪜 {isAr ? 'سلّم تحويل وحدات الكتلة (×1000 للنزول، ÷1000 للصعود):' : 'Mass Conversion Steps (×1000 down, ÷1000 up):'}
                  </span>
                  <div className="flex items-center gap-1.5" dir="ltr">
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={massStairInput}
                      onChange={(e) => setMassStairInput(Math.max(0, Number(e.target.value) || 0))}
                      className="w-20 px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-blue-300 font-mono-num font-black text-center"
                    />
                    <select
                      value={massStairFrom}
                      onChange={(e) => setMassStairFrom(e.target.value)}
                      className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-blue-300 font-black"
                    >
                      {MASS_UNITS.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.short}
                        </option>
                      ))}
                    </select>
                    <span>→</span>
                    <select
                      value={massStairTo}
                      onChange={(e) => setMassStairTo(e.target.value)}
                      className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-blue-300 font-black"
                    >
                      {MASS_UNITS.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.short}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2" dir="ltr">
                  {MASS_UNITS.map((u, idx) => (
                    <div key={u.id} className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 text-center">
                      <div className="text-xs font-black" style={{ color: u.color }}>
                        {u.short} · {isAr ? u.ar : u.en}
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 mt-0.5">
                        {idx < 3 ? (isAr ? '↓ × 1000' : '↓ × 1000') : isAr ? 'أصغر وحدة' : 'Smallest'}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="text-slate-600 dark:text-slate-300">
                    {isAr ? 'الخطوة:' : 'Step:'}{' '}
                    <span className="text-blue-700 dark:text-blue-300 font-mono-num" dir="ltr">
                      {massOpLabel}
                    </span>
                  </span>
                  <span className="font-mono-num text-sm font-black tabular-nums" dir="ltr">
                    {formatSmartNumber(massStairInput, numeralMode, 4)} {massFromObj.short} ={' '}
                    <span className="text-blue-600 dark:text-blue-400">
                      {hideResult ? '؟' : formatSmartNumber(massConvertedVal, numeralMode, 6)} {massToObj.short}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- STATION 3: CAPACITY (GRADUATED CYLINDER + POUR INTO SMALLER VESSELS) ---------------- */}
          {station === 'capacity' && (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                {/* Interactive Graduated Cylinder */}
                <div className="lg:col-span-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-center gap-4">
                  <svg width={132} height={224} viewBox="0 0 132 224" className="select-none shrink-0">
                    <defs>
                      <linearGradient id="liqGradCap" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#38BDF8" />
                        <stop offset="100%" stopColor="#0284C7" />
                      </linearGradient>
                    </defs>
                    <rect x={22} y={204} width={88} height={14} rx={5} fill="#475569" />
                    <rect x={34} y={14} width={64} height={190} rx={8} fill="#FFFFFF" stroke="#334155" strokeWidth={2.5} />
                    <rect
                      x={36}
                      y={202 - (liquidMl / 1000) * 184}
                      width={60}
                      height={(liquidMl / 1000) * 184}
                      rx={4}
                      fill="url(#liqGradCap)"
                      opacity={0.88}
                      style={{ transition: 'all 260ms ease-out' }}
                    />
                    {liquidMl > 0 && (
                      <ellipse
                        cx={66}
                        cy={202 - (liquidMl / 1000) * 184}
                        rx={29}
                        ry={3.2}
                        fill="#BAE6FD"
                        opacity={0.9}
                        style={{ transition: 'all 260ms ease-out' }}
                      />
                    )}
                    {[100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].map((mlMark) => {
                      const y = 202 - (mlMark / 1000) * 184;
                      const major = mlMark % 200 === 0;
                      return (
                        <g key={mlMark}>
                          <line x1={34} y1={y} x2={major ? 54 : 45} y2={y} stroke="#0F172A" strokeWidth={major ? 1.5 : 0.9} />
                          {major && (
                            <text x={58} y={y + 3} fontSize={8.5} fontWeight={900} fill="#0F172A" className="font-mono-num">
                              {formatNum(mlMark, numeralMode)}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>

                  <div className="space-y-2.5 flex-1 min-w-[140px]">
                    <div className="text-xs font-extrabold text-sky-800 dark:text-sky-300">
                      {isAr ? 'اسحب مستوى السائل أو صُب:' : 'Adjust or Pour Liquid:'}
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1000}
                      step={25}
                      value={liquidMl}
                      onChange={(e) => setLiquidMl(Number(e.target.value))}
                      className="w-full accent-sky-600"
                    />
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-black">
                      {[100, 250, 500].map((add) => (
                        <button
                          key={add}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setLiquidMl((v) => Math.min(1000, v + add));
                          }}
                          className="px-2 py-1 rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer font-mono-num"
                        >
                          +{formatNum(add, numeralMode)} mL
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setLiquidMl(0)}
                        className="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        {isAr ? 'تفريغ' : 'Empty'}
                      </button>
                    </div>

                    {/* All 4 Capacity Units Readout */}
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      {CAPACITY_UNITS.map((u) => {
                        const val = liquidMl / u.toMl;
                        const isBase = u.id === 'mL';
                        return (
                          <div key={u.id} className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800 text-center">
                            <div className="text-[10px] font-extrabold text-slate-500">
                              {isAr ? u.ar : u.en} ({u.short})
                            </div>
                            <div className="text-sm font-black font-mono-num tabular-nums" style={{ color: u.color }} dir="ltr">
                              {hideResult && !isBase ? '؟' : formatSmartNumber(val, numeralMode, 4)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Interactive Pour Large Container into Smaller Containers Visualizer */}
                <div className="lg:col-span-7 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                    <span className="text-sky-900 dark:text-sky-200">
                      🫗 {isAr ? 'تفريغ الوعاء الكبير في أوعية أصغر:' : 'Pour Large Pitcher into Smaller Cups:'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <select
                        value={pourSourceMl}
                        onChange={(e) => {
                          setPourSourceMl(Number(e.target.value) as 1000 | 500);
                          setPouredCups(0);
                        }}
                        className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-sky-300 font-black"
                      >
                        <option value={1000}>{isAr ? 'وعاء ١ لتر (١٠٠٠ مل)' : '1 L Pitcher (1000 mL)'}</option>
                        <option value={500}>{isAr ? 'وعاء ٠٫٥ لتر (٥٠٠ مل)' : '0.5 L Pitcher (500 mL)'}</option>
                      </select>
                      <select
                        value={pourCupMl}
                        onChange={(e) => {
                          setPourCupMl(Number(e.target.value) as 500 | 250 | 100);
                          setPouredCups(0);
                        }}
                        className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-sky-300 font-black"
                      >
                        <option value={500}>{isAr ? 'أكواب ٥٠٠ مل' : '500 mL cups'}</option>
                        <option value={250}>{isAr ? 'أكواب ٢٥٠ مل (ربع لتر)' : '250 mL cups'}</option>
                        <option value={100}>{isAr ? 'أكواب ١٠٠ مل (١ ديسيلتر)' : '100 mL (1 dL) cups'}</option>
                      </select>
                    </div>
                  </div>

                  {/* Pitcher -> Cups Visual Row */}
                  <div className="flex flex-wrap items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800">
                    {/* Big Pitcher */}
                    <div className="flex flex-col items-center shrink-0">
                      <div className="relative w-14 h-20 rounded-b-xl rounded-t-md border-2 border-slate-700 bg-slate-100 overflow-hidden flex items-end">
                        <div
                          className="w-full bg-gradient-to-t from-sky-600 to-sky-400 transition-all duration-300"
                          style={{ height: `${(sourceRemainingMl / pourSourceMl) * 100}%` }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-slate-900 font-mono-num drop-shadow-xs">
                          {formatNum(sourceRemainingMl, numeralMode)}mL
                        </span>
                      </div>
                      <span className="text-[10px] font-extrabold text-slate-600 dark:text-slate-300 mt-1">
                        {isAr ? 'المتبقي' : 'Left'}
                      </span>
                    </div>

                    <span className="text-lg font-black text-sky-600">→</span>

                    {/* Small Cups Grid */}
                    <div className="flex-1 flex flex-wrap gap-2 items-end">
                      {Array.from({ length: maxCups }).map((_, idx) => {
                        const filled = idx < effectivePouredCups;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setPouredCups(filled ? idx : idx + 1);
                            }}
                            className="flex flex-col items-center cursor-pointer group"
                            title={isAr ? 'اضغط لصب أو إفراغ الكوب' : 'Click to fill/empty cup'}
                          >
                            <div className="relative w-9 h-12 rounded-b-lg border-2 border-sky-700/70 bg-slate-50 overflow-hidden flex items-end group-hover:scale-105 transition-transform">
                              <div
                                className="w-full bg-gradient-to-t from-sky-500 to-cyan-300 transition-all duration-300"
                                style={{ height: filled ? '88%' : '0%' }}
                              />
                              <span className="absolute inset-0 flex items-center justify-center text-[8px] font-black text-slate-800 font-mono-num">
                                {formatNum(pourCupMl, numeralMode)}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                    <span className="text-slate-700 dark:text-slate-200 font-mono-num" dir="ltr">
                      {formatNum(effectivePouredCups, numeralMode)} × {formatNum(pourCupMl, numeralMode)} mL ={' '}
                      <span className="text-sky-600 dark:text-sky-400">
                        {hideResult ? '؟' : formatNum(effectivePouredCups * pourCupMl, numeralMode)} mL
                      </span>{' '}
                      / {formatNum(pourSourceMl, numeralMode)} mL
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playCheck();
                          setPouredCups((c) => Math.min(maxCups, c + 1));
                        }}
                        disabled={effectivePouredCups >= maxCups}
                        className="px-2.5 py-1 rounded-lg bg-sky-600 text-white disabled:opacity-40 cursor-pointer"
                      >
                        {isAr ? 'صب كوب +١' : 'Pour +1 Cup'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playCelebration();
                          setPouredCups(maxCups);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white cursor-pointer"
                      >
                        {isAr ? 'ملء الكل' : 'Fill All'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPouredCups(0)}
                        className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        {isAr ? 'إعادة' : 'Reset'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Capacity Conversion Staircase */}
              <div className="rounded-2xl bg-sky-50/60 dark:bg-sky-950/25 border border-sky-200 dark:border-sky-800 p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                <div className="flex items-center gap-1.5" dir="ltr">
                  <span className="text-sky-900 dark:text-sky-200 font-sans">🪜 {isAr ? 'تحويل السعة:' : 'Convert:'}</span>
                  <select
                    value={capFrom}
                    onChange={(e) => setCapFrom(e.target.value)}
                    className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-sky-300 font-black"
                  >
                    {CAPACITY_UNITS.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.short} ({isAr ? u.ar : u.en})
                      </option>
                    ))}
                  </select>
                  <span>→</span>
                  <select
                    value={capTo}
                    onChange={(e) => setCapTo(e.target.value)}
                    className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-sky-300 font-black"
                  >
                    {CAPACITY_UNITS.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.short} ({isAr ? u.ar : u.en})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="font-mono-num text-sm font-black tabular-nums" dir="ltr">
                  {formatSmartNumber(capInputVal, numeralMode, 4)} {capFromObj.short} ({capOpLabel}) ={' '}
                  <span className="text-sky-600 dark:text-sky-400">
                    {hideResult ? '؟' : formatSmartNumber(capConvertedVal, numeralMode, 4)} {capToObj.short}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================ 2. INTERACTIVE MONEY, BREAKDOWN & CHANGE LAB ============================ */}
      {sub === 'money' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
          {/* Currency Switcher & Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 text-xs font-extrabold">
              {(
                [
                  { id: 'EGP', ar: '🇪🇬 الجنيه المصري (ج.م)', en: '🇪🇬 EGP' },
                  { id: 'SAR', ar: '🇸🇦 الريال السعودي (ر.س)', en: '🇸🇦 SAR' },
                  { id: 'USD', ar: '🇺🇸 الدولار الأمريكي ($)', en: '🇺🇸 USD' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSwitchCurrency(c.id)}
                  className={`px-3 py-1.5 rounded-xl border cursor-pointer ${
                    currency === c.id
                      ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {isAr ? c.ar : c.en}
                </button>
              ))}
            </div>

            <div className="flex gap-1.5 text-xs font-extrabold">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMoneyMode('wallet');
                }}
                className={`px-3 py-1.5 rounded-xl border flex items-center gap-1 cursor-pointer ${
                  moneyMode === 'wallet'
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>{isAr ? 'تكوين وفك العملات' : 'Build & Break Down'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMoneyMode('shop');
                }}
                className={`px-3 py-1.5 rounded-xl border flex items-center gap-1 cursor-pointer ${
                  moneyMode === 'shop'
                    ? 'bg-indigo-600 text-white border-indigo-700'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{isAr ? 'الشراء وحساب الباقي' : 'Pay & Calculate Change'}</span>
              </button>
            </div>
          </div>

          {/* Clickable Authentic Denomination Tray */}
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
              {moneyMode === 'wallet'
                ? isAr ? 'اضغط على أي فئة لإضافتها إلى طاولة النقود:' : 'Click any bill or coin to add to the tray:'
                : isAr ? 'اضغط على العملات للدفع عند أمين الصندوق:' : 'Click bills & coins to pay:'}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {curMeta.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (moneyMode === 'wallet') setWallet((p) => [...p, d.value]);
                    else setPaidBills((p) => [...p, d.value]);
                  }}
                  className="hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                  title={isAr ? d.labelAr : d.labelEn}
                >
                  {renderCurrencyGraphic(d.value, 'md')}
                </button>
              ))}
            </div>
          </div>

          {/* WALLET + MULTI-OPTION BREAKDOWN MODE */}
          {moneyMode === 'wallet' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
                <div className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
                  {isAr ? 'مجموع المحفظة:' : 'Wallet Total:'}{' '}
                  <span className="text-xl font-black font-mono-num text-amber-700 dark:text-amber-300 tabular-nums">
                    {hideResult ? `؟ ${curSymbol}` : `${formatSmartNumber(walletTotal, numeralMode, 2)} ${curSymbol}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setWallet([]);
                    setSelectedBreakIdx(null);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إفراغ' : 'Clear'}</span>
                </button>
              </div>

              {/* Active Bills Tray with Breakdown Pop-options */}
              <div className="min-h-[120px] p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-dashed border-amber-300 dark:border-amber-800 flex flex-wrap gap-3 items-start">
                {wallet.length === 0 ? (
                  <span className="text-xs font-bold text-slate-400 m-auto">
                    {isAr ? 'الطاولة فارغة — اختر فئات نقدية من الأعلى' : 'Tray is empty — click bills or coins above'}
                  </span>
                ) : (
                  wallet.map((val, idx) => {
                    const opts = getBreakdownOptions(currency, val);
                    const isSelected = selectedBreakIdx === idx;
                    return (
                      <div key={idx} className="flex flex-col items-center gap-1.5">
                        <div className="relative group">
                          <div
                            onClick={() => {
                              if (opts.length > 0) setSelectedBreakIdx(isSelected ? null : idx);
                            }}
                            className={opts.length > 0 ? 'cursor-pointer' : ''}
                          >
                            {renderCurrencyGraphic(val, 'sm')}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setWallet((p) => p.filter((_, i) => i !== idx));
                              setSelectedBreakIdx(null);
                            }}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center shadow cursor-pointer"
                            title={isAr ? 'حذف' : 'Remove'}
                          >
                            ✕
                          </button>
                        </div>
                        {opts.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedBreakIdx(isSelected ? null : idx)}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold border flex items-center gap-1 cursor-pointer ${
                              isSelected
                                ? 'bg-amber-600 text-white border-amber-700'
                                : 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                            }`}
                          >
                            <Scissors className="w-3 h-3" />
                            <span>{isAr ? 'فك العملة' : 'Break'}</span>
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Selected Breakdown Choices Strip */}
              {selectedBreakIdx !== null && wallet[selectedBreakIdx] !== undefined && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="text-emerald-900 dark:text-emerald-200">
                    ✂️ {isAr ? `اختر طريقة فك فئة ${formatNum(wallet[selectedBreakIdx], numeralMode)}:` : `Break ${wallet[selectedBreakIdx]} into:`}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {getBreakdownOptions(currency, wallet[selectedBreakIdx]).map((opt, oi) => (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => {
                          soundEngine.playCheck();
                          const idx = selectedBreakIdx;
                          setWallet((prev) => [...prev.slice(0, idx), ...opt.parts, ...prev.slice(idx + 1)]);
                          setSelectedBreakIdx(null);
                        }}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-mono-num cursor-pointer"
                      >
                        {isAr ? opt.labelAr : opt.labelEn}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PAY & CALCULATE CHANGE MODE */}
          {moneyMode === 'shop' && (
            <div className="space-y-3">
              {/* Product Shelf */}
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs font-extrabold">
                {STORE_PRODUCTS.map((prod) => {
                  const active = customPrice === null && selectedProductId === prod.id;
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedProductId(prod.id);
                        setCustomPrice(null);
                      }}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="text-xl">{prod.emoji}</div>
                      <div className="text-[10.5px] truncate mt-0.5">{isAr ? prod.ar : prod.en}</div>
                      <div className="font-mono-num text-[11px] font-black mt-0.5 opacity-90">
                        {formatSmartNumber(prod.prices[currency], numeralMode, 2)} {curSymbol}
                      </div>
                    </button>
                  );
                })}
                <div className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex flex-col items-center justify-center gap-1">
                  <span className="text-[10px] font-bold">{isAr ? 'سعر مخصص:' : 'Custom:'}</span>
                  <input
                    type="number"
                    min={0.5}
                    step="0.5"
                    placeholder={String(itemPrice)}
                    value={customPrice ?? ''}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setCustomPrice(v > 0 ? v : null);
                    }}
                    className="w-full px-1.5 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 text-center font-mono-num font-black text-xs"
                  />
                </div>
              </div>

              {/* Payment Summary Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-[11px] font-bold text-slate-500">{isAr ? 'سعر السلعة' : 'Item Price'}</div>
                  <div className="text-lg font-black font-mono-num text-slate-900 dark:text-white tabular-nums">
                    {formatSmartNumber(itemPrice, numeralMode, 2)} {curSymbol}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
                  <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">{isAr ? 'المبلغ المدفوع' : 'Paid'}</div>
                  <div className="text-lg font-black font-mono-num text-indigo-700 dark:text-indigo-300 tabular-nums">
                    {hideResult ? `؟ ${curSymbol}` : `${formatSmartNumber(paidTotal, numeralMode, 2)} ${curSymbol}`}
                  </div>
                </div>
                <div
                  className={`p-2.5 rounded-xl border ${
                    changeDiff >= 0
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800'
                  }`}
                >
                  <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {changeDiff >= 0 ? (isAr ? 'الباقي المستحق' : 'Change Due') : isAr ? 'المتبقي للدفع' : 'Still Needed'}
                  </div>
                  <div
                    className={`text-lg font-black font-mono-num tabular-nums ${
                      changeDiff >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {hideResult
                      ? `؟ ${curSymbol}`
                      : `${formatSmartNumber(Math.abs(changeDiff), numeralMode, 2)} ${curSymbol}`}
                  </div>
                </div>
              </div>

              {/* Paid Bills + Visual Change Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span>{isAr ? 'النقود المدفوعة:' : 'Bills Paid:'}</span>
                    <button type="button" onClick={() => setPaidBills([])} className="text-rose-600 underline text-[11px] cursor-pointer">
                      {isAr ? 'مسح' : 'Clear'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {paidBills.length === 0 ? (
                      <span className="text-xs text-slate-400">{isAr ? 'أضف عملات للدفع من الأعلى' : 'Click bills above to pay'}</span>
                    ) : (
                      paidBills.map((b, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setPaidBills((p) => p.filter((_, i) => i !== idx))}
                          className="cursor-pointer hover:opacity-80"
                          title={isAr ? 'اضغط للإزالة' : 'Click to remove'}
                        >
                          {renderCurrencyGraphic(b, 'sm')}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-2">
                  <div className="text-xs font-extrabold text-emerald-900 dark:text-emerald-200">
                    {isAr ? '💰 الباقي بالعملات:' : '💰 Change Breakdown:'}
                  </div>
                  {hideResult ? (
                    <div className="text-xs font-bold text-slate-500 py-2">
                      {isAr ? 'الباقي مخفي للاختبار — احسب الفرق أولاً ثم أظهر الحل.' : 'Hidden for quiz — calculate the change then reveal.'}
                    </div>
                  ) : changeDiff < 0 ? (
                    <div className="text-xs font-bold text-rose-600">
                      {isAr ? 'المبلغ المدفوع أقل من سعر السلعة.' : 'Paid amount is less than item price.'}
                    </div>
                  ) : changeDiff === 0 ? (
                    <div className="text-xs font-black text-emerald-700">
                      ✅ {isAr ? 'المبلغ مضبوط تماماً — لا يوجد باقٍ!' : 'Exact amount paid — zero change!'}
                    </div>
                  ) : (
                    <>
                      <div className="text-[11px] font-mono-num font-bold text-emerald-800 dark:text-emerald-200" dir="ltr">
                        {formatSmartNumber(paidTotal, numeralMode, 2)} − {formatSmartNumber(itemPrice, numeralMode, 2)} ={' '}
                        {formatSmartNumber(changeDiff, numeralMode, 2)} {curSymbol}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {optimalChangeList.map((v, idx) => (
                          <div key={idx}>{renderCurrencyGraphic(v, 'sm')}</div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================ 3. CLOCK & ELAPSED TIME ============================ */}
      {sub === 'clock' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setClockMode('single')}
                className={`px-3 py-1.5 rounded-xl border cursor-pointer ${
                  clockMode === 'single' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? 'ساعة واحدة' : 'Single Clock'}
              </button>
              <button
                type="button"
                onClick={() => setClockMode('elapsed')}
                className={`px-3 py-1.5 rounded-xl border cursor-pointer ${
                  clockMode === 'elapsed' ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isAr ? '⏱ حساب الوقت المنقضي (ساعتان)' : '⏱ Elapsed Time (Dual Clocks)'}
              </button>
            </div>
          </div>

          {clockMode === 'single' ? (
            <div className="flex flex-wrap items-center justify-around gap-4">
              {renderAnalogClockSvg(hour, minute, 'start', 210)}
              <div className="space-y-3 text-xs font-bold">
                <div className="text-slate-500 dark:text-slate-400">
                  {isAr ? 'اسحب العقرب الأحمر (الساعات) أو الأزرق (الدقائق) مباشرة!' : 'Drag Red (Hour) or Blue (Minute) hand directly!'}
                </div>
                <div className="text-3xl font-black font-mono-num text-indigo-700 dark:text-indigo-300 tabular-nums" dir="ltr">
                  {hideResult ? '؟؟:؟؟' : `${formatNum(String(hour).padStart(2, '0'), numeralMode)}:${formatNum(String(minute).padStart(2, '0'), numeralMode)}`}{' '}
                  {isAr ? (ampm === 'AM' ? 'ص' : 'م') : ampm}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 5, 15, 30, 45].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMinute(m)}
                      className={`px-2.5 py-1 rounded-lg border font-mono-num cursor-pointer ${minute === m ? 'bg-indigo-600 text-white' : 'bg-slate-50 dark:bg-slate-800'}`}
                    >
                      :{formatNum(String(m).padStart(2, '0'), numeralMode)}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAmpm((a) => (a === 'AM' ? 'PM' : 'AM'))}
                    className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 cursor-pointer"
                  >
                    {isAr ? (ampm === 'AM' ? 'صباحاً' : 'مساءً') : ampm}
                  </button>
                </div>
                {onSpawnManipulative && (
                  <button
                    type="button"
                    onClick={() => {
                      onSpawnManipulative('clock', { clockHour: hour, clockMinute: minute, clockAmPm: ampm, clockShowDigital: !hideResult });
                      soundEngine.playCelebration();
                      onCloseParent?.();
                    }}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-extrabold flex items-center gap-1.5 shadow-md cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isAr ? 'إدراج ساعة حية تفاعلية للسبورة' : 'Add Live Clock to Board'}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 flex flex-col items-center gap-2">
                  <span className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">{isAr ? 'وقت البداية (اسحب العقارب)' : 'Start Time'}</span>
                  {renderAnalogClockSvg(hour, minute, 'start', 175)}
                  <div className="text-xl font-black font-mono-num tabular-nums" dir="ltr">
                    {formatNum(String(hour).padStart(2, '0'), numeralMode)}:{formatNum(String(minute).padStart(2, '0'), numeralMode)}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-col items-center gap-2">
                  <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">{isAr ? 'وقت النهاية (مظلل المدة)' : 'End Time (Shaded)'}</span>
                  {renderAnalogClockSvg(endHour, endMinute, 'end', 175, {
                    startDeg: ((hour % 12) + minute / 60) * 30,
                    endDeg: ((endHour % 12) + endMinute / 60) * 30,
                  })}
                  <div className="text-xl font-black font-mono-num tabular-nums" dir="ltr">
                    {formatNum(String(endHour).padStart(2, '0'), numeralMode)}:{formatNum(String(endMinute).padStart(2, '0'), numeralMode)}
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-gradient-to-r from-indigo-50 to-emerald-50 dark:from-indigo-950/30 dark:to-emerald-950/30 border border-indigo-200 dark:border-indigo-800 flex flex-wrap items-center justify-between gap-2 text-sm font-black">
                <span>⏱ {isAr ? 'الوقت المنقضي:' : 'Elapsed Time:'}</span>
                <span className="text-lg text-emerald-700 dark:text-emerald-300 font-mono-num tabular-nums">
                  {hideResult
                    ? isAr ? '؟ ساعة و ؟ دقيقة' : '? hr ? min'
                    : isAr
                    ? `${formatNum(elHrs, numeralMode)} ساعة و ${formatNum(elMins, numeralMode)} دقيقة (${formatNum(elapsedMinutes, numeralMode)} دقيقة)`
                    : `${elHrs} hr ${elMins} min (${elapsedMinutes} min total)`}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Local Pin Trigger Hook (same semantics as MathLibraryTools.tsx)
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
