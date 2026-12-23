import { Language } from '../i18n';

export type StampCategory = 'rewards' | 'evaluation';
export type StampSoundKind = 'reward' | 'check' | 'encourage' | 'wrong' | 'star';

export interface StampDef {
  id: string;
  category: StampCategory;
  ar: string;
  en: string;
  subAr: string;
  subEn: string;
  ringColor: string;
  bg1: string;
  bg2: string;
  textColor: string;
  illustration:
    | 'teacher-trophy'
    | 'gold-trophy'
    | 'teacher-board'
    | 'fountain-pen'
    | 'genius-bulb'
    | 'teacher-clap'
    | 'teacher-book'
    | 'spelling-crown'
    | 'abacus-math'
    | 'proud-hearts'
    | 'check-seal'
    | 'wrong-seal'
    | 'try-again'
    | 'pencil-can'
    | 'target-focus'
    | 'clipboard-review'
    | 'check-3d-emerald'
    | 'check-mint-medal'
    | 'check-crisp-blue'
    | 'cross-soft-coral'
    | 'cross-try-rose'
    | 'star-gold-3d'
    | 'star-rainbow-3d'
    | 'star-twin-gold'
    | 'heart-3d'
    | 'medal-3d'
    | 'thumbs-up-3d'
    | 'perfect-100-3d'
    | 'emoji';
  emoji?: string;
  soundKind: StampSoundKind;
}

export const TEACHER_STAMPS: StampDef[] = [
  // Rewards & Excellence Stamps
  {
    id: 'stamp-smart-student',
    category: 'rewards',
    ar: 'الطالب الشاطر',
    en: 'Smart Student',
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#D97706',
    bg1: '#FFFBEB',
    bg2: '#FDE68A',
    textColor: '#78350F',
    illustration: 'gold-trophy',
    soundKind: 'reward',
  },
  {
    id: 'stamp-class-champion',
    category: 'rewards',
    ar: 'بطل الحصة',
    en: 'Class Champion',
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#DC2626',
    bg1: '#FEF2F2',
    bg2: '#FECACA',
    textColor: '#7F1D1D',
    illustration: 'teacher-trophy',
    soundKind: 'reward',
  },
  {
    id: 'stamp-board-star',
    category: 'rewards',
    ar: 'نجم السبورة!',
    en: 'Board Star!',
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#0284C7',
    bg1: '#F0F9FF',
    bg2: '#BAE6FD',
    textColor: '#0C4A6E',
    illustration: 'teacher-board',
    soundKind: 'star',
  },
  {
    id: 'stamp-neat-writing',
    category: 'rewards',
    ar: 'خط جميل ونظيف!',
    en: 'Beautiful Handwriting!',
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#7C3AED',
    bg1: '#F5F3FF',
    bg2: '#DDD6FE',
    textColor: '#4C1D95',
    illustration: 'fountain-pen',
    soundKind: 'star',
  },
  {
    id: 'stamp-genius',
    category: 'rewards',
    ar: 'أنت عبقري!',
    en: "You're a Genius!",
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#EA580C',
    bg1: '#FFF7ED',
    bg2: '#FED7AA',
    textColor: '#7C2D12',
    illustration: 'genius-bulb',
    soundKind: 'reward',
  },
  {
    id: 'stamp-participation',
    category: 'rewards',
    ar: 'مشاركة ممتازة!',
    en: 'Great Participation!',
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#E11D48',
    bg1: '#FFF1F2',
    bg2: '#FECDD3',
    textColor: '#881337',
    illustration: 'teacher-clap',
    soundKind: 'reward',
  },
  {
    id: 'stamp-reader',
    category: 'rewards',
    ar: 'قارئ متميز!',
    en: 'Super Reader!',
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#0D9488',
    bg1: '#F0FDFA',
    bg2: '#99F6E4',
    textColor: '#134E4A',
    illustration: 'teacher-book',
    soundKind: 'star',
  },
  {
    id: 'stamp-spelling',
    category: 'rewards',
    ar: 'بطل الإملاء 10/10',
    en: 'Spelling Hero 10/10',
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#C026D3',
    bg1: '#FDF4FF',
    bg2: '#F5D0FE',
    textColor: '#701A75',
    illustration: 'spelling-crown',
    soundKind: 'reward',
  },
  {
    id: 'stamp-math',
    category: 'rewards',
    ar: 'أرقامك صحيحة!',
    en: 'Math Champion!',
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#2563EB',
    bg1: '#EFF6FF',
    bg2: '#BFDBFE',
    textColor: '#1E3A8A',
    illustration: 'abacus-math',
    soundKind: 'star',
  },
  {
    id: 'stamp-proud',
    category: 'rewards',
    ar: 'فخورة بك دائماً!',
    en: 'So Proud of You!',
    subAr: 'المعلمة رضوى الشافعي',
    subEn: "Tr. Radwa El-Shafe'y",
    ringColor: '#DB2777',
    bg1: '#FDF2F8',
    bg2: '#FBCFE8',
    textColor: '#831843',
    illustration: 'proud-hearts',
    soundKind: 'reward',
  },

  // Evaluation & Guidance Stamps
  {
    id: 'stamp-correct',
    category: 'evaluation',
    ar: 'إجابة صحيحة!',
    en: 'Correct Answer!',
    subAr: 'ختم التقييم · رضوى الشافعي',
    subEn: "Evaluation · Tr. Radwa",
    ringColor: '#16A34A',
    bg1: '#F0FDF4',
    bg2: '#BBF7D0',
    textColor: '#14532D',
    illustration: 'check-seal',
    soundKind: 'check',
  },
  {
    id: 'stamp-wrong',
    category: 'evaluation',
    ar: 'إجابة خاطئة · راجعها',
    en: 'Needs Correction',
    subAr: 'ختم التقييم · رضوى الشافعي',
    subEn: "Evaluation · Tr. Radwa",
    ringColor: '#E11D48',
    bg1: '#FFF1F2',
    bg2: '#FECDD3',
    textColor: '#881337',
    illustration: 'wrong-seal',
    soundKind: 'wrong',
  },
  {
    id: 'stamp-great-try',
    category: 'evaluation',
    ar: 'محاولة رائعة! أعد المحاولة',
    en: 'Great Effort! Try Again',
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#4F46E5',
    bg1: '#EEF2FF',
    bg2: '#C7D2FE',
    textColor: '#312E81',
    illustration: 'try-again',
    soundKind: 'encourage',
  },
  {
    id: 'stamp-can-do-it',
    category: 'evaluation',
    ar: 'تقدر تعملها!',
    en: 'You Can Do It!',
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#0284C7',
    bg1: '#E0F2FE',
    bg2: '#BAE6FD',
    textColor: '#0C4A6E',
    illustration: 'pencil-can',
    soundKind: 'encourage',
  },
  {
    id: 'stamp-focus',
    category: 'evaluation',
    ar: 'ركّز أكثر! 100%',
    en: 'Focus More!',
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#D97706',
    bg1: '#FFFBEB',
    bg2: '#FDE68A',
    textColor: '#78350F',
    illustration: 'target-focus',
    soundKind: 'encourage',
  },
  {
    id: 'stamp-checked',
    category: 'evaluation',
    ar: 'تم الفحص والمراجعة',
    en: 'Checked & Reviewed',
    subAr: 'ختم: المعلمة رضوى الشافعي',
    subEn: "Seal · Tr. Radwa El-Shafe'y",
    ringColor: '#B91C1C',
    bg1: '#FEF2F2',
    bg2: '#FECACA',
    textColor: '#7F1D1D',
    illustration: 'clipboard-review',
    soundKind: 'check',
  },
  // Expanded Quick Grading & 3D Tactile Stamps
  {
    id: 'stamp-check-3d-emerald',
    category: 'evaluation',
    ar: 'صح ممتاز ✓',
    en: 'Super Check ✓',
    subAr: 'ختم سريع 3D · رضوى الشافعي',
    subEn: "3D Quick Seal · Tr. Radwa",
    ringColor: '#059669',
    bg1: '#ECFDF5',
    bg2: '#A7F3D0',
    textColor: '#064E3B',
    illustration: 'check-3d-emerald',
    soundKind: 'check',
  },
  {
    id: 'stamp-check-mint-medal',
    category: 'evaluation',
    ar: 'أحسنتِ الإجابة ✓',
    en: 'Mint Check Medal ✓',
    subAr: 'ختم سريع 3D · رضوى الشافعي',
    subEn: "3D Quick Seal · Tr. Radwa",
    ringColor: '#10B981',
    bg1: '#F0FDF4',
    bg2: '#BBF7D0',
    textColor: '#065F46',
    illustration: 'check-mint-medal',
    soundKind: 'check',
  },
  {
    id: 'stamp-check-crisp-blue',
    category: 'evaluation',
    ar: 'عمل صحيح ومعتمد ✓',
    en: 'Verified Right ✓',
    subAr: 'ختم سريع 3D · رضوى الشافعي',
    subEn: "3D Quick Seal · Tr. Radwa",
    ringColor: '#0284C7',
    bg1: '#F0F9FF',
    bg2: '#BAE6FD',
    textColor: '#0C4A6E',
    illustration: 'check-crisp-blue',
    soundKind: 'check',
  },
  {
    id: 'stamp-cross-soft-coral',
    category: 'evaluation',
    ar: 'راجعي هذه الخطوة ✗',
    en: 'Review Gently ✗',
    subAr: 'توجيه لطيف 3D · رضوى الشافعي',
    subEn: "Gentle Cue · Tr. Radwa",
    ringColor: '#F43F5E',
    bg1: '#FFF1F2',
    bg2: '#FECDD3',
    textColor: '#881337',
    illustration: 'cross-soft-coral',
    soundKind: 'wrong',
  },
  {
    id: 'stamp-cross-try-rose',
    category: 'evaluation',
    ar: 'نقطة للمحاولة مجدداً ✗',
    en: 'Check & Retry ✗',
    subAr: 'تقييم سريع 3D · رضوى الشافعي',
    subEn: "Friendly Cue · Tr. Radwa",
    ringColor: '#DC2626',
    bg1: '#FEF2F2',
    bg2: '#FCA5A5',
    textColor: '#7F1D1D',
    illustration: 'cross-try-rose',
    soundKind: 'wrong',
  },
  {
    id: 'stamp-star-gold-3d',
    category: 'rewards',
    ar: 'نجمة ذهبية 3D ★',
    en: '3D Gold Star ★',
    subAr: 'ختم سريع 3D · رضوى الشافعي',
    subEn: "3D Quick Star · Tr. Radwa",
    ringColor: '#D97706',
    bg1: '#FFFBEB',
    bg2: '#FDE68A',
    textColor: '#78350F',
    illustration: 'star-gold-3d',
    soundKind: 'star',
  },
  {
    id: 'stamp-star-rainbow-3d',
    category: 'rewards',
    ar: 'نجمة قوس قزح ★',
    en: 'Rainbow Galaxy Star ★',
    subAr: 'ختم سريع 3D · رضوى الشافعي',
    subEn: "3D Quick Star · Tr. Radwa",
    ringColor: '#7C3AED',
    bg1: '#FAF5FF',
    bg2: '#E9D5FF',
    textColor: '#581C87',
    illustration: 'star-rainbow-3d',
    soundKind: 'star',
  },
  {
    id: 'stamp-star-twin-gold',
    category: 'rewards',
    ar: 'نجمتان للتفوق ★★',
    en: 'Twin Gold Stars ★★',
    subAr: 'ختم سريع 3D · رضوى الشافعي',
    subEn: "3D Quick Star · Tr. Radwa",
    ringColor: '#EA580C',
    bg1: '#FFF7ED',
    bg2: '#FED7AA',
    textColor: '#7C2D12',
    illustration: 'star-twin-gold',
    soundKind: 'star',
  },
  {
    id: 'stamp-heart-3d',
    category: 'rewards',
    ar: 'عمل رائع من القلب ♥',
    en: 'Heartfelt Work ♥',
    subAr: 'تشجيع 3D · رضوى الشافعي',
    subEn: "3D Love Seal · Tr. Radwa",
    ringColor: '#E11D48',
    bg1: '#FFF1F2',
    bg2: '#FBCFE8',
    textColor: '#831843',
    illustration: 'heart-3d',
    soundKind: 'reward',
  },
  {
    id: 'stamp-medal-3d',
    category: 'rewards',
    ar: 'ميدالية التميز الذهبية 🥇',
    en: 'Winner Medal 3D 🥇',
    subAr: 'تشجيع 3D · رضوى الشافعي',
    subEn: "3D Medal · Tr. Radwa",
    ringColor: '#B45309',
    bg1: '#FEF9C3',
    bg2: '#FDE047',
    textColor: '#713F12',
    illustration: 'medal-3d',
    soundKind: 'reward',
  },
  {
    id: 'stamp-thumbs-up-3d',
    category: 'rewards',
    ar: 'أداء رائع جداً 👍',
    en: 'Awesome Thumbs Up 👍',
    subAr: 'تشجيع 3D · رضوى الشافعي',
    subEn: "3D Praise · Tr. Radwa",
    ringColor: '#2563EB',
    bg1: '#EFF6FF',
    bg2: '#BFDBFE',
    textColor: '#1E3A8A',
    illustration: 'thumbs-up-3d',
    soundKind: 'reward',
  },
  {
    id: 'stamp-perfect-100',
    category: 'rewards',
    ar: '١٠٠٪ درجة كاملة 💯',
    en: '100% Perfect Score',
    subAr: 'تشجيع 3D · رضوى الشافعي',
    subEn: "3D Perfect · Tr. Radwa",
    ringColor: '#059669',
    bg1: '#ECFDF5',
    bg2: '#6EE7B7',
    textColor: '#064E3B',
    illustration: 'perfect-100-3d',
    soundKind: 'reward',
  },
];

function drawHijabiTeacherPortrait(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  prop: 'trophy' | 'board' | 'clap' | 'book' | 'hearts' | 'bulb' | 'none' = 'none'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Soft pastel aura behind teacher
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.arc(0, 2, 42, 0, Math.PI * 2);
  ctx.fill();

  // Hijab / Robe shoulders (warm beige & rose scarf)
  ctx.fillStyle = '#C29B7B';
  ctx.strokeStyle = '#6D4C3D';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-28, 36);
  ctx.quadraticCurveTo(-24, 14, 0, 14);
  ctx.quadraticCurveTo(24, 14, 28, 36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hijab outer wrap
  ctx.fillStyle = '#E8C5B0';
  ctx.beginPath();
  ctx.arc(0, -8, 25, Math.PI * 0.85, Math.PI * 2.15);
  ctx.quadraticCurveTo(24, 20, 12, 24);
  ctx.lineTo(-12, 24);
  ctx.quadraticCurveTo(-24, 20, -24, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Face
  ctx.fillStyle = '#FFE0C8';
  ctx.beginPath();
  ctx.arc(0, -6, 16.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9C6B50';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 114, 182, 0.42)';
  ctx.beginPath();
  ctx.arc(-9.5, -1.5, 3.2, 0, Math.PI * 2);
  ctx.arc(9.5, -1.5, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Glasses frames
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-6.2, -7.5, 5.2, 0, Math.PI * 2);
  ctx.moveTo(-1, -7.5);
  ctx.lineTo(1, -7.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(6.2, -7.5, 5.2, 0, Math.PI * 2);
  ctx.stroke();

  // Eyes (happy curved eyes)
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-6.2, -7.5, 2.2, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(6.2, -7.5, 2.2, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();

  // Bright warm smile
  ctx.strokeStyle = '#BE123C';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(0, -2.5, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Props next to teacher
  if (prop === 'trophy') {
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, -14);
    ctx.lineTo(36, -14);
    ctx.lineTo(33, 2);
    ctx.quadraticCurveTo(28, 8, 23, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(26, 5, 4, 8);
    ctx.fillRect(22, 12, 12, 4);
  } else if (prop === 'board') {
    ctx.fillStyle = '#065F46';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 2.5;
    ctx.fillRect(16, -24, 24, 18);
    ctx.strokeRect(16, -24, 24, 18);
    ctx.fillStyle = '#FACC15';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', 28, -10);
  } else if (prop === 'clap') {
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('👏', 26, 12);
    ctx.fillText('⭐', -28, -14);
  } else if (prop === 'book') {
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#0369A1';
    ctx.lineWidth = 1.8;
    ctx.fillRect(-34, 14, 24, 16);
    ctx.strokeRect(-34, 14, 24, 16);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-32, 16, 9, 12);
    ctx.fillRect(-21, 16, 9, 12);
  } else if (prop === 'hearts') {
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('❤️', -28, -12);
    ctx.fillText('💖', 28, -12);
  } else if (prop === 'bulb') {
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💡', 27, -14);
  }

  ctx.restore();
}

function fitCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  fontTemplate: string
): number {
  let size = startSize;
  while (size > minSize) {
    ctx.font = fontTemplate.replace('{S}', String(size));
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 1;
  }
  ctx.font = fontTemplate.replace('{S}', String(size));
  return size;
}

export function renderStampDataUrl(stamp: StampDef, language: Language): string {
  const logicalSize = 340;
  const dpr = 2; // Crisp 680x680 HD stamp output
  const canvas = document.createElement('canvas');
  canvas.width = logicalSize * dpr;
  canvas.height = logicalSize * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.scale(dpr, dpr);
  const size = logicalSize;
  const cx = size / 2;
  const cy = size / 2;

  // Outer drop shadow halo for clear separation on any board background
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, 158, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Gradient inner seal fill (brighter center for crisp contrast)
  const grad = ctx.createRadialGradient(cx, cy - 28, 12, cx, cy, 149);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.55, stamp.bg1);
  grad.addColorStop(1, stamp.bg2);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 149, 0, Math.PI * 2);
  ctx.fill();

  // Bold double ink ring
  ctx.strokeStyle = stamp.ringColor;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 149, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 141, 0, Math.PI * 2);
  ctx.stroke();

  // Clean subtle inner ring
  ctx.save();
  ctx.strokeStyle = stamp.ringColor;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.arc(cx, cy, 134, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Side accent stars
  ctx.fillStyle = stamp.ringColor;
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', 36, cy - 18);
  ctx.fillText('★', size - 36, cy - 18);

  // High-contrast top label pill ("ختم · رضوى الشافعي" / "Tr. Radwa's Seal")
  const topLabel = language === 'ar' ? 'ختم · رضوى الشافعي' : "Tr. Radwa's Seal";
  ctx.save();
  fitCanvasText(ctx, topLabel, 198, 17, 13, '900 {S}px Cairo, Plus Jakarta Sans, sans-serif');
  const topPillW = Math.min(224, Math.max(158, ctx.measureText(topLabel).width + 28));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.roundRect(cx - topPillW / 2, 34, topPillW, 30, 15);
  ctx.fill();
  ctx.strokeStyle = stamp.ringColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = stamp.textColor;
  ctx.fillText(topLabel, cx, 50);
  ctx.restore();

  // Shift center artwork slightly up to give generous breathing room for text banner
  ctx.save();
  ctx.translate(0, -10);
  const icx = cx;

  // Center illustration
  if (stamp.illustration === 'teacher-trophy') {
    drawHijabiTeacherPortrait(ctx, cx - 4, 148, 1.1, 'trophy');
  } else if (stamp.illustration === 'teacher-board') {
    drawHijabiTeacherPortrait(ctx, cx - 4, 148, 1.1, 'board');
  } else if (stamp.illustration === 'teacher-clap') {
    drawHijabiTeacherPortrait(ctx, cx, 148, 1.1, 'clap');
  } else if (stamp.illustration === 'teacher-book') {
    drawHijabiTeacherPortrait(ctx, cx + 4, 148, 1.1, 'book');
  } else if (stamp.illustration === 'proud-hearts') {
    drawHijabiTeacherPortrait(ctx, cx, 148, 1.1, 'hearts');
  } else if (stamp.illustration === 'genius-bulb') {
    drawHijabiTeacherPortrait(ctx, cx - 4, 148, 1.08, 'bulb');
  } else if (stamp.illustration === 'gold-trophy') {
    ctx.font = '76px sans-serif';
    ctx.fillText('🏆', cx, 148);
  } else if (stamp.illustration === 'fountain-pen') {
    ctx.font = '72px sans-serif';
    ctx.fillText('✒️', cx, 146);
  } else if (stamp.illustration === 'spelling-crown') {
    ctx.font = '68px sans-serif';
    ctx.fillText('👑', cx, 134);
    ctx.fillStyle = stamp.ringColor;
    ctx.font = '900 22px IBM Plex Mono, sans-serif';
    ctx.fillText('10 / 10', cx, 178);
  } else if (stamp.illustration === 'abacus-math') {
    ctx.font = '72px sans-serif';
    ctx.fillText('🧮', cx, 148);
  } else if (stamp.illustration === 'check-seal') {
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.arc(cx, 146, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 21, 147);
    ctx.lineTo(cx - 5, 163);
    ctx.lineTo(cx + 24, 130);
    ctx.stroke();
  } else if (stamp.illustration === 'wrong-seal') {
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.arc(cx, 146, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 18, 128);
    ctx.lineTo(cx + 18, 164);
    ctx.moveTo(cx + 18, 128);
    ctx.lineTo(cx - 18, 164);
    ctx.stroke();
  } else if (stamp.illustration === 'try-again') {
    ctx.font = '70px sans-serif';
    ctx.fillText('🌟', cx, 146);
  } else if (stamp.illustration === 'pencil-can') {
    ctx.font = '70px sans-serif';
    ctx.fillText('✏️', cx, 146);
  } else if (stamp.illustration === 'target-focus') {
    ctx.font = '70px sans-serif';
    ctx.fillText('🎯', cx, 146);
  } else if (stamp.illustration === 'clipboard-review') {
    ctx.font = '70px sans-serif';
    ctx.fillText('📋', cx, 146);
  } else if (
    stamp.illustration === 'check-3d-emerald' ||
    stamp.illustration === 'check-mint-medal' ||
    stamp.illustration === 'check-crisp-blue'
  ) {
    const isMint = stamp.illustration === 'check-mint-medal';
    const isBlue = stamp.illustration === 'check-crisp-blue';
    const baseDark = isBlue ? '#0369A1' : isMint ? '#047857' : '#065F46';
    const gradTop = isBlue ? '#38BDF8' : isMint ? '#34D399' : '#10B981';
    const gradBot = isBlue ? '#0284C7' : isMint ? '#10B981' : '#059669';

    // 3D base shadow disc
    ctx.save();
    ctx.fillStyle = baseDark;
    ctx.beginPath();
    ctx.arc(cx, 152, 48, 0, Math.PI * 2);
    ctx.fill();

    if (isMint) {
      // Ribbon tails under medal
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.moveTo(cx - 24, 172);
      ctx.lineTo(cx - 32, 200);
      ctx.lineTo(cx - 14, 192);
      ctx.lineTo(cx - 4, 200);
      ctx.lineTo(cx - 2, 174);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 24, 172);
      ctx.lineTo(cx + 32, 200);
      ctx.lineTo(cx + 14, 192);
      ctx.lineTo(cx + 4, 200);
      ctx.lineTo(cx + 2, 174);
      ctx.fill();
    }

    const cg = ctx.createLinearGradient(cx, 96, cx, 192);
    cg.addColorStop(0, gradTop);
    cg.addColorStop(1, gradBot);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, 144, 48, 0, Math.PI * 2);
    ctx.fill();

    // Specular highlight dome
    const spec = ctx.createLinearGradient(cx, 98, cx, 144);
    spec.addColorStop(0, 'rgba(255,255,255,0.52)');
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec;
    ctx.beginPath();
    ctx.ellipse(cx, 120, 34, 19, 0, 0, Math.PI * 2);
    ctx.fill();

    // Thick 3D checkmark with subtle shadow
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 3;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 22, 146);
    ctx.lineTo(cx - 5, 163);
    ctx.lineTo(cx + 25, 127);
    ctx.stroke();
    ctx.restore();
  } else if (
    stamp.illustration === 'cross-soft-coral' ||
    stamp.illustration === 'cross-try-rose'
  ) {
    const isCoral = stamp.illustration === 'cross-soft-coral';
    ctx.save();
    // Friendly rounded square 3D badge
    ctx.fillStyle = isCoral ? '#BE123C' : '#991B1B';
    ctx.beginPath();
    ctx.roundRect(cx - 46, 104, 92, 92, 26);
    ctx.fill();

    const xg = ctx.createLinearGradient(cx, 98, cx, 188);
    xg.addColorStop(0, isCoral ? '#FB7185' : '#F87171');
    xg.addColorStop(1, isCoral ? '#E11D48' : '#DC2626');
    ctx.fillStyle = xg;
    ctx.beginPath();
    ctx.roundRect(cx - 46, 98, 92, 90, 26);
    ctx.fill();

    // Glossy top sheen
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.roundRect(cx - 38, 104, 76, 32, 16);
    ctx.fill();

    ctx.shadowColor = 'rgba(0,0,0,0.24)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 19, 125);
    ctx.lineTo(cx + 19, 163);
    ctx.moveTo(cx + 19, 125);
    ctx.lineTo(cx - 19, 163);
    ctx.stroke();
    ctx.restore();
  } else if (
    stamp.illustration === 'star-gold-3d' ||
    stamp.illustration === 'star-rainbow-3d' ||
    stamp.illustration === 'star-twin-gold'
  ) {
    const draw3DStar = (sx: number, sy: number, outerR: number, innerR: number, rainbow: boolean) => {
      ctx.save();
      ctx.translate(sx, sy);
      // 3D extruded shadow star
      ctx.fillStyle = rainbow ? '#5B21B6' : '#B45309';
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? outerR : innerR;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r + 6);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r + 6);
      }
      ctx.closePath();
      ctx.fill();

      // Main 3D star body
      const sg = rainbow
        ? ctx.createLinearGradient(-outerR, -outerR, outerR, outerR)
        : ctx.createLinearGradient(0, -outerR, 0, outerR);
      if (rainbow) {
        sg.addColorStop(0, '#F472B6');
        sg.addColorStop(0.35, '#FACC15');
        sg.addColorStop(0.7, '#34D399');
        sg.addColorStop(1, '#38BDF8');
      } else {
        sg.addColorStop(0, '#FEF08A');
        sg.addColorStop(0.5, '#FACC15');
        sg.addColorStop(1, '#D97706');
      }
      ctx.fillStyle = sg;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? outerR : innerR;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    };

    if (stamp.illustration === 'star-twin-gold') {
      draw3DStar(cx - 26, 148, 28, 13, false);
      draw3DStar(cx + 26, 138, 33, 15, false);
    } else {
      draw3DStar(cx, 144, 48, 22, stamp.illustration === 'star-rainbow-3d');
    }
  } else if (stamp.illustration === 'heart-3d') {
    ctx.save();
    ctx.translate(cx, 144);
    ctx.shadowColor = 'rgba(190, 18, 60, 0.35)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 6;
    const hg = ctx.createRadialGradient(-12, -16, 4, 0, 0, 50);
    hg.addColorStop(0, '#FDA4AF');
    hg.addColorStop(0.45, '#F43F5E');
    hg.addColorStop(1, '#BE123C');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.bezierCurveTo(-48, 8, -48, -32, -22, -36);
    ctx.bezierCurveTo(-8, -38, 0, -24, 0, -16);
    ctx.bezierCurveTo(0, -24, 8, -38, 22, -36);
    ctx.bezierCurveTo(48, -32, 48, 8, 0, 38);
    ctx.fill();
    // Specular pill shine
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-18, -18, 9, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (stamp.illustration === 'medal-3d') {
    ctx.save();
    // Ribbons
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.moveTo(cx - 28, 96);
    ctx.lineTo(cx - 6, 96);
    ctx.lineTo(cx + 2, 136);
    ctx.lineTo(cx - 18, 136);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(cx + 28, 96);
    ctx.lineTo(cx + 6, 96);
    ctx.lineTo(cx - 2, 136);
    ctx.lineTo(cx + 18, 136);
    ctx.closePath();
    ctx.fill();
    // Outer brass rim
    ctx.fillStyle = '#92400E';
    ctx.beginPath();
    ctx.arc(cx, 155, 40, 0, Math.PI * 2);
    ctx.fill();
    const mg = ctx.createRadialGradient(cx - 10, 140, 4, cx, 151, 40);
    mg.addColorStop(0, '#FEF08A');
    mg.addColorStop(0.65, '#FACC15');
    mg.addColorStop(1, '#D97706');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(cx, 150, 39, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFBEB';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, 150, 31, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#78350F';
    ctx.font = '900 30px Cairo, sans-serif';
    ctx.fillText('1', cx, 152);
    ctx.restore();
  } else if (stamp.illustration === 'thumbs-up-3d') {
    ctx.save();
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.arc(cx, 150, 46, 0, Math.PI * 2);
    ctx.fill();
    const tg = ctx.createLinearGradient(cx, 98, cx, 190);
    tg.addColorStop(0, '#60A5FA');
    tg.addColorStop(1, '#2563EB');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(cx, 144, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '52px sans-serif';
    ctx.fillText('👍', cx, 147);
    ctx.restore();
  } else if (stamp.illustration === 'perfect-100-3d') {
    ctx.save();
    ctx.fillStyle = '#065F46';
    ctx.beginPath();
    ctx.roundRect(cx - 58, 108, 116, 80, 24);
    ctx.fill();
    const pg = ctx.createLinearGradient(cx, 102, cx, 182);
    pg.addColorStop(0, '#34D399');
    pg.addColorStop(1, '#059669');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.roundRect(cx - 58, 102, 116, 78, 24);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 40px IBM Plex Mono, Cairo, sans-serif';
    ctx.fillText('100%', cx, 143);
    ctx.restore();
  } else if (stamp.illustration === 'emoji' && stamp.emoji) {
    ctx.font = '72px sans-serif';
    ctx.fillText(stamp.emoji, icx, 146);
  }
  ctx.restore();

  // Main Ultra-Bold High-Contrast Banner Ribbon
  const mainTitle = language === 'ar' ? stamp.ar : stamp.en;
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = stamp.ringColor;
  ctx.beginPath();
  ctx.roundRect(18, 200, size - 36, 56, 28);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(18, 200, size - 36, 56, 28);
  ctx.stroke();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitCanvasText(ctx, mainTitle, size - 68, 29, 17, '900 {S}px Cairo, Plus Jakarta Sans, sans-serif');
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.strokeText(mainTitle, cx, 229);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(mainTitle, cx, 229);
  ctx.restore();

  // High-contrast bottom subtitle chip (secondary language)
  const subTitle = language === 'ar' ? stamp.en : stamp.ar;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitCanvasText(ctx, subTitle, 210, 17, 12, '900 {S}px Plus Jakarta Sans, Cairo, sans-serif');
  const subW = Math.min(238, Math.max(136, ctx.measureText(subTitle).width + 28));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.roundRect(cx - subW / 2, 265, subW, 30, 15);
  ctx.fill();
  ctx.strokeStyle = stamp.ringColor;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = stamp.textColor;
  ctx.fillText(subTitle, cx, 281);
  ctx.restore();

  return canvas.toDataURL('image/png');
}

export type AnimatedStickerCategory = 'encourage' | 'attention' | 'fun';

export interface AnimatedStickerDef {
  id: string;
  category: AnimatedStickerCategory;
  ar: string;
  en: string;
  badgeAr: string;
  badgeEn: string;
  emoji: string;
  accentEmoji: string;
  imageUrl?: string;
  gradFrom: string;
  gradTo: string;
  border: string;
  animation: 'bounce' | 'pulse' | 'tada' | 'float';
  soundKind: 'celebrate' | 'star' | 'magic' | 'whistle' | 'laugh' | 'boost' | 'gentleWrong';
  showTeacherSeal?: boolean;
  isFlork?: boolean;
  is3D?: boolean;
}

export const ANIMATED_STICKERS: AnimatedStickerDef[] = [
  // الملصقات الكرتونية التفاعلية الناطقة
  {
    id: 'anim-illu-hero',
    category: 'encourage',
    ar: 'شاطر يا بطل!',
    en: 'Clever Champion!',
    badgeAr: 'تشجيع الأبطال 🎉',
    badgeEn: 'Champion Praise 🎉',
    emoji: '🐶',
    accentEmoji: '🏆',
    imageUrl: '/assets/aistudio/1796939523376_aab6a8bf.png',
    gradFrom: '#FEF3C7',
    gradTo: '#FDE68A',
    border: '#D97706',
    animation: 'tada',
    soundKind: 'celebrate',
    showTeacherSeal: true,
    is3D: true,
  },
  {
    id: 'anim-illu-focus',
    category: 'attention',
    ar: 'ركّز معايا!',
    en: 'Focus With Me!',
    badgeAr: 'الحقيقة واحدة دائماً! 🔍',
    badgeEn: 'Pay Attention! 🔍',
    emoji: '🔍',
    accentEmoji: '✨',
    imageUrl: '/assets/aistudio/1796939489119_c3d71e00.png',
    gradFrom: '#E0F2FE',
    gradTo: '#BAE6FD',
    border: '#0284C7',
    animation: 'tada',
    soundKind: 'whistle',
    showTeacherSeal: true,
    is3D: true,
  },
  {
    id: 'anim-illu-waiting',
    category: 'attention',
    ar: 'قاعد مستني إجابتك!',
    en: 'Waiting For Your Answer!',
    badgeAr: 'يلا ورّينا الشطارة! 🐒',
    badgeEn: 'Show Us Your Smarts! 🐒',
    emoji: '🐒',
    accentEmoji: '👀',
    imageUrl: '/assets/aistudio/1796939484496_1c3f7042.png',
    gradFrom: '#FEF9C3',
    gradTo: '#FDE047',
    border: '#CA8A04',
    animation: 'float',
    soundKind: 'magic',
    is3D: true,
  },
  {
    id: 'anim-illu-try-again',
    category: 'encourage',
    ar: 'خطأ! حاول مرة أخرى!',
    en: 'Oops! Try Again!',
    badgeAr: 'لا تستسلم يا بطل 🐰',
    badgeEn: 'Keep Trying! 🐰',
    emoji: '🐰',
    accentEmoji: '💪',
    imageUrl: '/assets/aistudio/1796939289147_33c7a5e2.png',
    gradFrom: '#FFE4E6',
    gradTo: '#FECDD3',
    border: '#E11D48',
    animation: 'bounce',
    soundKind: 'gentleWrong',
    is3D: true,
  },
  {
    id: 'anim-illu-what-answer',
    category: 'fun',
    ar: 'إجابة إيه دي؟!',
    en: 'What Answer Is That?!',
    badgeAr: 'نعامة فضولية مستغربة 👀',
    badgeEn: 'Curious Surprised Look 👀',
    emoji: '🪶',
    accentEmoji: '❓',
    imageUrl: '/assets/aistudio/1796939256062_e90aba3e.png',
    gradFrom: '#FFEDD5',
    gradTo: '#FED7AA',
    border: '#EA580C',
    animation: 'bounce',
    soundKind: 'laugh',
    is3D: true,
  },

  // مجموعة استيكرات فلوك الصفية 3D — اللوحة الأولى (15 استيكر)
  {
    id: 'flork-s1-r1-c1',
    category: 'encourage',
    ar: 'ما شاء الله! حلّت السؤال في ثانية!',
    en: 'Solved in a Second!',
    badgeAr: 'استيكر فلوك 3D 🤯',
    badgeEn: 'Flork 3D Sticker 🤯',
    emoji: '🤯',
    accentEmoji: '⚡',
    imageUrl: '/assets/aistudio/flork/s1_r1_c1.png',
    gradFrom: '#FEF3C7',
    gradTo: '#FDE68A',
    border: '#D97706',
    animation: 'tada',
    soundKind: 'celebrate',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r1-c2',
    category: 'encourage',
    ar: 'دقيقة صمت لإجابتكِ الأسطورية',
    en: 'Legendary Answer!',
    badgeAr: 'استيكر فلوك 3D 😎',
    badgeEn: 'Flork 3D Sticker 😎',
    emoji: '😎',
    accentEmoji: '⭐',
    imageUrl: '/assets/aistudio/flork/s1_r1_c2.png',
    gradFrom: '#E0F2FE',
    gradTo: '#BAE6FD',
    border: '#0284C7',
    animation: 'float',
    soundKind: 'star',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r1-c3',
    category: 'encourage',
    ar: 'أين الخطأ؟ لا يوجد! عبقرية!',
    en: 'Zero Mistakes! Pure Genius!',
    badgeAr: 'استيكر فلوك 3D 🔍',
    badgeEn: 'Flork 3D Sticker 🔍',
    emoji: '🔍',
    accentEmoji: '💡',
    imageUrl: '/assets/aistudio/flork/s1_r1_c3.png',
    gradFrom: '#EEF2FF',
    gradTo: '#C7D2FE',
    border: '#4F46E5',
    animation: 'pulse',
    soundKind: 'magic',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r2-c1',
    category: 'fun',
    ar: 'اكتبي الإجابة بسرعة قبل ما أنسى!',
    en: 'Write It Fast!',
    badgeAr: 'استيكر فلوك 3D 💨',
    badgeEn: 'Flork 3D Sticker 💨',
    emoji: '🏃',
    accentEmoji: '💨',
    imageUrl: '/assets/aistudio/flork/s1_r2_c1.png',
    gradFrom: '#ECFEFF',
    gradTo: '#A5F3FC',
    border: '#0891B2',
    animation: 'bounce',
    soundKind: 'whistle',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r2-c2',
    category: 'encourage',
    ar: 'منقذة الحصة وإجابة في الصميم!',
    en: 'Class Hero! Spot On!',
    badgeAr: 'استيكر فلوك 3D 🦸',
    badgeEn: 'Flork 3D Sticker 🦸',
    emoji: '🦸',
    accentEmoji: '🔥',
    imageUrl: '/assets/aistudio/flork/s1_r2_c2.png',
    gradFrom: '#DCFCE7',
    gradTo: '#86EFAC',
    border: '#15803D',
    animation: 'tada',
    soundKind: 'boost',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r2-c3',
    category: 'fun',
    ar: 'إجابة ذكية.. هل غششتِ من عقلكِ؟',
    en: 'Too Smart! Mind Trick?',
    badgeAr: 'استيكر فلوك 3D 👀',
    badgeEn: 'Flork 3D Sticker 👀',
    emoji: '👀',
    accentEmoji: '😂',
    imageUrl: '/assets/aistudio/flork/s1_r2_c3.png',
    gradFrom: '#FFEDD5',
    gradTo: '#FED7AA',
    border: '#EA580C',
    animation: 'bounce',
    soundKind: 'laugh',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r3-c1',
    category: 'encourage',
    ar: 'تستحقين جائزة نوبل للفصل!',
    en: 'Class Nobel Prize!',
    badgeAr: 'استيكر فلوك 3D 🏆',
    badgeEn: 'Flork 3D Sticker 🏆',
    emoji: '🏆',
    accentEmoji: '✨',
    imageUrl: '/assets/aistudio/flork/s1_r3_c1.png',
    gradFrom: '#FEF9C3',
    gradTo: '#FDE047',
    border: '#CA8A04',
    animation: 'tada',
    soundKind: 'celebrate',
    showTeacherSeal: true,
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r3-c2',
    category: 'encourage',
    ar: 'السؤال صعب بس أنتِ أصعب منه!',
    en: 'Tougher Than the Question!',
    badgeAr: 'استيكر فلوك 3D 💪',
    badgeEn: 'Flork 3D Sticker 💪',
    emoji: '💪',
    accentEmoji: '🌟',
    imageUrl: '/assets/aistudio/flork/s1_r3_c2.png',
    gradFrom: '#F3E8FF',
    gradTo: '#DDD6FE',
    border: '#7C3AED',
    animation: 'pulse',
    soundKind: 'boost',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r3-c3',
    category: 'encourage',
    ar: 'أنحني تقديراً لهذا الخط الجميل!',
    en: 'Respect This Neat Writing!',
    badgeAr: 'استيكر فلوك 3D 🖋️',
    badgeEn: 'Flork 3D Sticker 🖋️',
    emoji: '🖋️',
    accentEmoji: '💖',
    imageUrl: '/assets/aistudio/flork/s1_r3_c3.png',
    gradFrom: '#FDF2F8',
    gradTo: '#FBCFE8',
    border: '#DB2777',
    animation: 'float',
    soundKind: 'star',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r4-c1',
    category: 'attention',
    ar: 'أفيقي واختاري صديقة تجيب معكِ!',
    en: 'Wake Up & Pick a Friend!',
    badgeAr: 'استيكر فلوك 3D ⏰',
    badgeEn: 'Flork 3D Sticker ⏰',
    emoji: '⏰',
    accentEmoji: '😴',
    imageUrl: '/assets/aistudio/flork/s1_r4_c1.png',
    gradFrom: '#FFE4E6',
    gradTo: '#FECDD3',
    border: '#E11D48',
    animation: 'bounce',
    soundKind: 'whistle',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r4-c2',
    category: 'encourage',
    ar: 'أخيراً! إجابة صحيحة تستحق احتفال!',
    en: 'Finally! Celebration Time!',
    badgeAr: 'استيكر فلوك 3D 🥳',
    badgeEn: 'Flork 3D Sticker 🥳',
    emoji: '🥳',
    accentEmoji: '🎉',
    imageUrl: '/assets/aistudio/flork/s1_r4_c2.png',
    gradFrom: '#FEF3C7',
    gradTo: '#FCD34D',
    border: '#B45309',
    animation: 'tada',
    soundKind: 'celebrate',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r4-c3',
    category: 'fun',
    ar: 'صدمتيني بذكائكِ! صدمة إيجابية!',
    en: 'Mind-Blowing Smarts!',
    badgeAr: 'استيكر فلوك 3D ⚡',
    badgeEn: 'Flork 3D Sticker ⚡',
    emoji: '😲',
    accentEmoji: '⚡',
    imageUrl: '/assets/aistudio/flork/s1_r4_c3.png',
    gradFrom: '#E0F2FE',
    gradTo: '#7DD3FC',
    border: '#0369A1',
    animation: 'bounce',
    soundKind: 'boost',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r5-c1',
    category: 'attention',
    ar: 'السؤال ده على صديقتكِ.. دبريها!',
    en: 'Pass This Question to a Friend!',
    badgeAr: 'استيكر فلوك 3D 🤝',
    badgeEn: 'Flork 3D Sticker 🤝',
    emoji: '🤝',
    accentEmoji: '😅',
    imageUrl: '/assets/aistudio/flork/s1_r5_c1.png',
    gradFrom: '#F0FDFA',
    gradTo: '#99F6E4',
    border: '#0D9488',
    animation: 'float',
    soundKind: 'laugh',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r5-c2',
    category: 'fun',
    ar: 'إجابة تروّق البال وتعدّل المزاج!',
    en: 'Smooth & Refreshing Answer!',
    badgeAr: 'استيكر فلوك 3D ☕',
    badgeEn: 'Flork 3D Sticker ☕',
    emoji: '☕',
    accentEmoji: '👌',
    imageUrl: '/assets/aistudio/flork/s1_r5_c2.png',
    gradFrom: '#FEF3C7',
    gradTo: '#FDE68A',
    border: '#92400E',
    animation: 'float',
    soundKind: 'magic',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s1-r5-c3',
    category: 'encourage',
    ar: 'عشرة من عشرة وبدون نقاش!',
    en: '10/10 Without Debate!',
    badgeAr: 'استيكر فلوك 3D 💯',
    badgeEn: 'Flork 3D Sticker 💯',
    emoji: '💯',
    accentEmoji: '🔥',
    imageUrl: '/assets/aistudio/flork/s1_r5_c3.png',
    gradFrom: '#DCFCE7',
    gradTo: '#4ADE80',
    border: '#166534',
    animation: 'tada',
    soundKind: 'celebrate',
    showTeacherSeal: true,
    isFlork: true,
    is3D: true,
  },

  // مجموعة استيكرات فلوك الصفية 3D — اللوحة الثانية (15 استيكر)
  {
    id: 'flork-s2-r1-c1',
    category: 'encourage',
    ar: 'تستحقين وردة يا مبدعة!',
    en: 'A Flower For You, Creative Star!',
    badgeAr: 'استيكر فلوك 3D 🌸',
    badgeEn: 'Flork 3D Sticker 🌸',
    emoji: '🌸',
    accentEmoji: '💐',
    imageUrl: '/assets/aistudio/flork/s2_r1_c1.png',
    gradFrom: '#FDF2F8',
    gradTo: '#F9A8D4',
    border: '#BE185D',
    animation: 'float',
    soundKind: 'star',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r1-c2',
    category: 'encourage',
    ar: 'أنتِ نجمة الصف اليوم',
    en: "Today's Classroom Star!",
    badgeAr: 'استيكر فلوك 3D ⭐',
    badgeEn: 'Flork 3D Sticker ⭐',
    emoji: '⭐',
    accentEmoji: '😎',
    imageUrl: '/assets/aistudio/flork/s2_r1_c2.png',
    gradFrom: '#FFFBEB',
    gradTo: '#FDE047',
    border: '#D97706',
    animation: 'tada',
    soundKind: 'star',
    showTeacherSeal: true,
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r1-c3',
    category: 'attention',
    ar: 'اسألي صديقتكِ سؤالاً ذكياً',
    en: 'Ask a Smart Question!',
    badgeAr: 'استيكر فلوك 3D ❓',
    badgeEn: 'Flork 3D Sticker ❓',
    emoji: '❓',
    accentEmoji: '💭',
    imageUrl: '/assets/aistudio/flork/s2_r1_c3.png',
    gradFrom: '#F3E8FF',
    gradTo: '#C4B5FD',
    border: '#6D28D9',
    animation: 'pulse',
    soundKind: 'magic',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r2-c1',
    category: 'fun',
    ar: 'اختاري هدية من صندوق المفاجآت',
    en: 'Pick a Surprise Gift!',
    badgeAr: 'استيكر فلوك 3D 🎁',
    badgeEn: 'Flork 3D Sticker 🎁',
    emoji: '🎁',
    accentEmoji: '🎉',
    imageUrl: '/assets/aistudio/flork/s2_r2_c1.png',
    gradFrom: '#FCE7F3',
    gradTo: '#F0ABFC',
    border: '#A21CAF',
    animation: 'tada',
    soundKind: 'celebrate',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r2-c2',
    category: 'encourage',
    ar: 'إجابة صحيحة ومتميزة!',
    en: 'Correct & Distinguished!',
    badgeAr: 'استيكر فلوك 3D 👏',
    badgeEn: 'Flork 3D Sticker 👏',
    emoji: '👏',
    accentEmoji: '💖',
    imageUrl: '/assets/aistudio/flork/s2_r2_c2.png',
    gradFrom: '#DCFCE7',
    gradTo: '#86EFAC',
    border: '#15803D',
    animation: 'bounce',
    soundKind: 'star',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r2-c3',
    category: 'encourage',
    ar: 'تستحقين درجة كاملة!',
    en: 'You Deserve Full Marks!',
    badgeAr: 'استيكر فلوك 3D 💯',
    badgeEn: 'Flork 3D Sticker 💯',
    emoji: '💯',
    accentEmoji: '🌸',
    imageUrl: '/assets/aistudio/flork/s2_r2_c3.png',
    gradFrom: '#FFF1F2',
    gradTo: '#FDA4AF',
    border: '#E11D48',
    animation: 'tada',
    soundKind: 'celebrate',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r3-c1',
    category: 'encourage',
    ar: 'أنتِ فخر مدرستكِ!',
    en: 'Pride of Your School!',
    badgeAr: 'استيكر فلوك 3D 🎓',
    badgeEn: 'Flork 3D Sticker 🎓',
    emoji: '🎓',
    accentEmoji: '✌️',
    imageUrl: '/assets/aistudio/flork/s2_r3_c1.png',
    gradFrom: '#E0E7FF',
    gradTo: '#93C5FD',
    border: '#1D4ED8',
    animation: 'float',
    soundKind: 'boost',
    showTeacherSeal: true,
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r3-c2',
    category: 'fun',
    ar: 'داخل الصندوق هديتكِ شوكولاتة',
    en: 'Sweet Chocolate Treat Inside!',
    badgeAr: 'استيكر فلوك 3D 🍫',
    badgeEn: 'Flork 3D Sticker 🍫',
    emoji: '🍫',
    accentEmoji: '🎁',
    imageUrl: '/assets/aistudio/flork/s2_r3_c2.png',
    gradFrom: '#FFEDD5',
    gradTo: '#FDBA74',
    border: '#C2410C',
    animation: 'bounce',
    soundKind: 'laugh',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r3-c3',
    category: 'attention',
    ar: 'اكتبي جواباً واختاري طالبة تجيب عنه',
    en: 'Write & Tag a Classmate!',
    badgeAr: 'استيكر فلوك 3D ✍️',
    badgeEn: 'Flork 3D Sticker ✍️',
    emoji: '✍️',
    accentEmoji: '👉',
    imageUrl: '/assets/aistudio/flork/s2_r3_c3.png',
    gradFrom: '#E0F2FE',
    gradTo: '#BAE6FD',
    border: '#0284C7',
    animation: 'pulse',
    soundKind: 'whistle',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r4-c1',
    category: 'encourage',
    ar: 'حظكِ جميل.. درجة كاملة من نصيبكِ!',
    en: 'Lucky Star! Full Score!',
    badgeAr: 'استيكر فلوك 3D 🏅',
    badgeEn: 'Flork 3D Sticker 🏅',
    emoji: '🏅',
    accentEmoji: '✨',
    imageUrl: '/assets/aistudio/flork/s2_r4_c1.png',
    gradFrom: '#FEF9C3',
    gradTo: '#FCD34D',
    border: '#B45309',
    animation: 'tada',
    soundKind: 'magic',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r4-c2',
    category: 'fun',
    ar: 'أجيبي على السؤال وأنتِ تقفزين!',
    en: 'Jump & Answer Challenge!',
    badgeAr: 'استيكر فلوك 3D 🐰',
    badgeEn: 'Flork 3D Sticker 🐰',
    emoji: '🐰',
    accentEmoji: '⚡',
    imageUrl: '/assets/aistudio/flork/s2_r4_c2.png',
    gradFrom: '#ECFEFF',
    gradTo: '#67E8F9',
    border: '#0E7490',
    animation: 'bounce',
    soundKind: 'laugh',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r4-c3',
    category: 'encourage',
    ar: 'مبدعة، متميزة، متألقة!',
    en: 'Creative, Brilliant, Shining!',
    badgeAr: 'استيكر فلوك 3D ❤️',
    badgeEn: 'Flork 3D Sticker ❤️',
    emoji: '❤️',
    accentEmoji: '🌟',
    imageUrl: '/assets/aistudio/flork/s2_r4_c3.png',
    gradFrom: '#FFE4E6',
    gradTo: '#FDA4AF',
    border: '#BE123C',
    animation: 'tada',
    soundKind: 'star',
    showTeacherSeal: true,
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r5-c1',
    category: 'attention',
    ar: 'اختاري إحدى صديقاتكِ واطرحي عليها سؤالاً',
    en: 'Pick a Friend & Quiz Her!',
    badgeAr: 'استيكر فلوك 3D 🎯',
    badgeEn: 'Flork 3D Sticker 🎯',
    emoji: '🎯',
    accentEmoji: '👉',
    imageUrl: '/assets/aistudio/flork/s2_r5_c1.png',
    gradFrom: '#F0FDFA',
    gradTo: '#5EEAD4',
    border: '#0F766E',
    animation: 'pulse',
    soundKind: 'whistle',
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r5-c2',
    category: 'encourage',
    ar: 'أثق بقدراتكِ يا بطلة!',
    en: 'I Believe in You, Heroine!',
    badgeAr: 'استيكر فلوك 3D ⭐',
    badgeEn: 'Flork 3D Sticker ⭐',
    emoji: '🌟',
    accentEmoji: '💪',
    imageUrl: '/assets/aistudio/flork/s2_r5_c2.png',
    gradFrom: '#FEF3C7',
    gradTo: '#FDE047',
    border: '#CA8A04',
    animation: 'float',
    soundKind: 'boost',
    showTeacherSeal: true,
    isFlork: true,
    is3D: true,
  },
  {
    id: 'flork-s2-r5-c3',
    category: 'encourage',
    ar: 'شكراً لكِ على تفاعلكِ الرائع!',
    en: 'Thank You For Participating!',
    badgeAr: 'استيكر فلوك 3D 🌹',
    badgeEn: 'Flork 3D Sticker 🌹',
    emoji: '🌹',
    accentEmoji: '💖',
    imageUrl: '/assets/aistudio/flork/s2_r5_c3.png',
    gradFrom: '#FDF2F8',
    gradTo: '#FBCFE8',
    border: '#DB2777',
    animation: 'float',
    soundKind: 'star',
    showTeacherSeal: true,
    isFlork: true,
    is3D: true,
  },

  // التحفيز والتشجيع (Encourage)
  {
    id: 'anim-excellent',
    category: 'encourage',
    ar: 'ممتاز جداً!',
    en: 'Excellent Job!',
    badgeAr: 'تقدير رضوى الشافعي 🌟',
    badgeEn: "Tr. Radwa's Honor 🌟",
    emoji: '🏆',
    accentEmoji: '✨',
    gradFrom: '#FEF3C7',
    gradTo: '#FDE047',
    border: '#D97706',
    animation: 'tada',
    soundKind: 'celebrate',
    showTeacherSeal: true,
  },
  {
    id: 'anim-champion',
    category: 'encourage',
    ar: 'أنت بطل!',
    en: "You're a Champion!",
    badgeAr: 'وسام رضوى الشافعي 🦁',
    badgeEn: "Tr. Radwa Award 🦁",
    emoji: '🦁',
    accentEmoji: '🥇',
    gradFrom: '#DCFCE7',
    gradTo: '#86EFAC',
    border: '#15803D',
    animation: 'bounce',
    soundKind: 'star',
    showTeacherSeal: true,
  },
  {
    id: 'anim-genius',
    category: 'encourage',
    ar: 'أنت عبقري!',
    en: 'Pure Genius!',
    badgeAr: 'فخر رضوى الشافعي 💡',
    badgeEn: "Tr. Radwa Proud 💡",
    emoji: '🧠',
    accentEmoji: '💡',
    gradFrom: '#E0E7FF',
    gradTo: '#A5B4FC',
    border: '#4338CA',
    animation: 'pulse',
    soundKind: 'boost',
    showTeacherSeal: true,
  },
  {
    id: 'anim-great-try',
    category: 'encourage',
    ar: 'محاولة رائعة!',
    en: 'Awesome Effort!',
    badgeAr: 'شجاعة وإصرار 💪',
    badgeEn: 'Keep Shining 💪',
    emoji: '🌈',
    accentEmoji: '⭐',
    gradFrom: '#FCE7F3',
    gradTo: '#F9A8D4',
    border: '#BE185D',
    animation: 'float',
    soundKind: 'magic',
    showTeacherSeal: true,
  },
  {
    id: 'anim-super-star',
    category: 'encourage',
    ar: 'نجمة التفوق',
    en: 'Super Star!',
    badgeAr: 'رضوى الشافعي 🌸',
    badgeEn: "Tr. Radwa El-Shafe'y 🌸",
    emoji: '🌟',
    accentEmoji: '💫',
    gradFrom: '#FFFBEB',
    gradTo: '#FCD34D',
    border: '#B45309',
    animation: 'tada',
    soundKind: 'star',
    showTeacherSeal: true,
  },

  // انتباه وتفكير (Attention & Thinking)
  {
    id: 'anim-focus-here',
    category: 'attention',
    ar: 'ركّز هنا جيداً!',
    en: 'Focus Right Here!',
    badgeAr: 'نقطة هامة في الشرح',
    badgeEn: 'Key Lesson Spot',
    emoji: '👀',
    accentEmoji: '🔦',
    gradFrom: '#E0F2FE',
    gradTo: '#7DD3FC',
    border: '#0284C7',
    animation: 'pulse',
    soundKind: 'whistle',
  },
  {
    id: 'anim-think',
    category: 'attention',
    ar: 'فكّر قبل الإجابة!',
    en: 'Think Carefully!',
    badgeAr: 'وقت تشغيل العقل',
    badgeEn: 'Brain Time',
    emoji: '🤔',
    accentEmoji: '💭',
    gradFrom: '#F3E8FF',
    gradTo: '#D8B4FE',
    border: '#7C3AED',
    animation: 'float',
    soundKind: 'magic',
  },
  {
    id: 'anim-important-note',
    category: 'attention',
    ar: 'معلومة مهمة جداً!',
    en: 'Very Important Note!',
    badgeAr: 'احفظ هذه القاعدة',
    badgeEn: 'Remember This Rule',
    emoji: '📌',
    accentEmoji: '⚡',
    gradFrom: '#FFE4E6',
    gradTo: '#FDA4AF',
    border: '#E11D48',
    animation: 'bounce',
    soundKind: 'whistle',
  },
  {
    id: 'anim-listen-up',
    category: 'attention',
    ar: 'انتبهوا يا أبطال!',
    en: 'Eyes & Ears Open!',
    badgeAr: 'تنبيه رضوى الشافعي',
    badgeEn: "Tr. Radwa Alert",
    emoji: '🎯',
    accentEmoji: '🔔',
    gradFrom: '#FFEDD5',
    gradTo: '#FDBA74',
    border: '#EA580C',
    animation: 'tada',
    soundKind: 'whistle',
    showTeacherSeal: true,
  },

  // تعبيرات مرحة ومفاجآت (Fun & Surprises)
  {
    id: 'anim-surprise',
    category: 'fun',
    ar: 'مفاجأة سارة!',
    en: 'Big Surprise!',
    badgeAr: 'هدية الحصة 🎁',
    badgeEn: 'Class Gift 🎁',
    emoji: '🎁',
    accentEmoji: '🎉',
    gradFrom: '#FDF2F8',
    gradTo: '#F0ABFC',
    border: '#A21CAF',
    animation: 'tada',
    soundKind: 'celebrate',
    showTeacherSeal: true,
  },
  {
    id: 'anim-rocket',
    category: 'fun',
    ar: 'انطلاق نحو القمة!',
    en: 'Blast Off to Success!',
    badgeAr: 'حماس وطاقة عالية',
    badgeEn: 'High Energy!',
    emoji: '🚀',
    accentEmoji: '🔥',
    gradFrom: '#ECFEFF',
    gradTo: '#67E8F9',
    border: '#0891B2',
    animation: 'bounce',
    soundKind: 'boost',
  },
  {
    id: 'anim-applause-fun',
    category: 'fun',
    ar: 'تصفيق حار لكم!',
    en: 'Big Applause!',
    badgeAr: 'تحية الفصل كلها 👏',
    badgeEn: 'Standing Ovation 👏',
    emoji: '👏',
    accentEmoji: '🥳',
    gradFrom: '#FEF9C3',
    gradTo: '#FDE047',
    border: '#CA8A04',
    animation: 'pulse',
    soundKind: 'celebrate',
  },
  {
    id: 'anim-happy-love',
    category: 'fun',
    ar: 'سعيدة جداً بكم!',
    en: 'So Proud & Happy!',
    badgeAr: 'معلمتكم رضوى الشافعي',
    badgeEn: "Tr. Radwa El-Shafe'y",
    emoji: '🥰',
    accentEmoji: '💖',
    gradFrom: '#FFF1F2',
    gradTo: '#FBCFE8',
    border: '#DB2777',
    animation: 'float',
    soundKind: 'laugh',
    showTeacherSeal: true,
  },
];

const cutoutCache = new Map<string, string>();

/**
 * Flood-fills outer white/near-white background pixels to transparent while preserving
 * white interiors (like Flork's body, teeth, and eyes) for crisp cutout 2D stickers.
 */
export async function renderCutoutStickerDataUrl(imageUrl: string): Promise<string> {
  if (!imageUrl) return '';
  const cached = cutoutCache.get(imageUrl);
  if (cached) return cached;

  const loadImg = (url: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      if (/^https?:\/\//i.test(url) && typeof window !== 'undefined') {
        try {
          if (new URL(url, window.location.href).origin !== window.location.origin) {
            img.crossOrigin = 'anonymous';
          }
        } catch {
          // Skip crossOrigin for unparseable URLs
        }
      }
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });

  try {
    const img = await loadImg(imageUrl);
    const maxDim = 560;
    const nw = img.naturalWidth || 400;
    const nh = img.naturalHeight || 400;
    const scale = Math.min(1, maxDim / Math.max(nw, nh));
    const w = Math.max(1, Math.round(nw * scale));
    const h = Math.max(1, Math.round(nh * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return imageUrl;

    ctx.drawImage(img, 0, 0, w, h);
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;

    // If image already has significant transparent border pixels, return as-is
    let transparentCornerCount = 0;
    const corners = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + (w - 1)) * 4];
    for (const idx of corners) {
      if (data[idx + 3] < 32) transparentCornerCount++;
    }
    if (transparentCornerCount >= 3) {
      cutoutCache.set(imageUrl, imageUrl);
      return imageUrl;
    }

    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const isNearWhiteBg = (p: number) => {
      const o = p * 4;
      const a = data[o + 3];
      if (a < 20) return true;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      // Pure/near white or very faint neutral gray compression halo
      return minC >= 224 && maxC - minC <= 26;
    };

    const push = (x: number, y: number) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const p = y * w + x;
      if (visited[p]) return;
      visited[p] = 1;
      if (isNearWhiteBg(p)) {
        queue[tail++] = p;
      }
    };

    for (let x = 0; x < w; x++) {
      push(x, 0);
      push(x, h - 1);
    }
    for (let y = 1; y < h - 1; y++) {
      push(0, y);
      push(w - 1, y);
    }

    while (head < tail) {
      const p = queue[head++];
      const x = p % w;
      const y = (p - x) / w;
      data[p * 4 + 3] = 0;
      if (x > 0) push(x - 1, y);
      if (x + 1 < w) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y + 1 < h) push(x, y + 1);
    }

    // Soften 1px anti-aliased fringe adjacent to cleared background
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = y * w + x;
        const o = p * 4;
        if (data[o + 3] === 0) continue;
        const touchesCleared =
          data[(p - 1) * 4 + 3] === 0 ||
          data[(p + 1) * 4 + 3] === 0 ||
          data[(p - w) * 4 + 3] === 0 ||
          data[(p + w) * 4 + 3] === 0;
        if (touchesCleared) {
          const r = data[o];
          const g = data[o + 1];
          const b = data[o + 2];
          const minC = Math.min(r, g, b);
          const maxC = Math.max(r, g, b);
          if (minC >= 195 && maxC - minC <= 32) {
            data[o + 3] = Math.round(data[o + 3] * 0.25);
          }
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    // Crop tight to visible content for clean placement
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 24) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    let outUrl = '';
    if (maxX > minX && maxY > minY) {
      const pad = 8;
      const sx = Math.max(0, minX - pad);
      const sy = Math.max(0, minY - pad);
      const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
      const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);
      const crop = document.createElement('canvas');
      crop.width = sw;
      crop.height = sh;
      const cctx = crop.getContext('2d');
      if (cctx) {
        cctx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
        outUrl = crop.toDataURL('image/png');
      }
    }

    const finalUrl = outUrl || canvas.toDataURL('image/png');
    cutoutCache.set(imageUrl, finalUrl);
    return finalUrl;
  } catch {
    return imageUrl;
  }
}

export function renderAnimatedStickerDataUrl(st: AnimatedStickerDef, language: Language): string {
  const dpr = 2;
  const w = 440;
  const h = 230;
  const canvas = document.createElement('canvas');
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  // Transparent cutout 2D sticker: no heavy rectangle card box!
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Floating decorative sparkles
  ctx.font = '30px sans-serif';
  ctx.fillText(st.accentEmoji, w / 2 - 74, 54);
  ctx.fillText(st.accentEmoji, w / 2 + 74, 54);

  // Large crisp central emoji
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.font = '84px sans-serif';
  ctx.fillText(st.emoji, w / 2, 74);
  ctx.restore();

  // Bold 2D sticker-outlined main phrase (reads clearly on any dark or light board!)
  const mainText = language === 'ar' ? st.ar : st.en;
  ctx.save();
  fitCanvasText(ctx, mainText, w - 36, 36, 22, '900 {S}px Cairo, Plus Jakarta Sans, sans-serif');
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#FFFFFF';
  ctx.strokeText(mainText, w / 2, 148);
  ctx.fillStyle = st.border;
  ctx.fillText(mainText, w / 2, 148);
  ctx.restore();

  // Crisp outlined subtitle
  const badgeText = language === 'ar' ? st.badgeAr : st.badgeEn;
  ctx.save();
  fitCanvasText(ctx, badgeText, w - 60, 19, 13, '900 {S}px Cairo, Plus Jakarta Sans, sans-serif');
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#FFFFFF';
  ctx.strokeText(badgeText, w / 2, 194);
  ctx.fillStyle = '#0F172A';
  ctx.fillText(badgeText, w / 2, 194);
  ctx.restore();

  return canvas.toDataURL('image/png');
}

// Renders a glossy beveled 3D-framed sticker plaque onto a crisp PNG for pinning onto the whiteboard
export async function renderSticker3DCardDataUrl(
  st: AnimatedStickerDef,
  language: Language
): Promise<string> {
  if (!st.imageUrl) {
    return renderAnimatedStickerDataUrl(st, language);
  }
  const size = 360;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return st.imageUrl;

  const loadImg = (url: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      if (/^https?:\/\//i.test(url) && typeof window !== 'undefined') {
        try {
          if (new URL(url, window.location.href).origin !== window.location.origin) {
            img.crossOrigin = 'anonymous';
          }
        } catch {
          // Skip crossOrigin for unparseable URLs
        }
      }
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });

  try {
    const img = await loadImg(st.imageUrl);

    // 3D Extruded Bottom Rim & Shadow
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.34)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = st.border;
    ctx.beginPath();
    ctx.roundRect(16, 22, size - 32, size - 34, 40);
    ctx.fill();
    ctx.restore();

    // Metallic Bevel Outer Plaque
    const frameGrad = ctx.createLinearGradient(16, 12, size - 16, size - 24);
    frameGrad.addColorStop(0, st.gradFrom);
    frameGrad.addColorStop(0.5, '#FFFFFF');
    frameGrad.addColorStop(1, st.gradTo);
    ctx.fillStyle = frameGrad;
    ctx.beginPath();
    ctx.roundRect(16, 12, size - 32, size - 36, 40);
    ctx.fill();

    ctx.strokeStyle = st.border;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Crisp Inner Card Well
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(28, 24, size - 56, size - 60, 30);
    ctx.fill();

    // Draw Sticker Artwork proportionally inside inner card
    const pad = 34;
    const boxW = size - pad * 2;
    const boxH = size - pad * 2 - 12;
    const scale = Math.min(boxW / (img.naturalWidth || 1), boxH / (img.naturalHeight || 1));
    const drawW = (img.naturalWidth || boxW) * scale;
    const drawH = (img.naturalHeight || boxH) * scale;
    ctx.drawImage(img, (size - drawW) / 2, (size - 10 - drawH) / 2, drawW, drawH);

    // Glossy Specular Glass Sweep
    const gloss = ctx.createLinearGradient(0, 14, 0, size * 0.45);
    gloss.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gloss;
    ctx.beginPath();
    ctx.roundRect(26, 20, size - 52, size * 0.36, 28);
    ctx.fill();

    return canvas.toDataURL('image/png');
  } catch {
    return st.imageUrl;
  }
}

