import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Dices,
  Grid3X3,
  Brain,
  Trophy,
  TrafficCone,
  RotateCcw,
  Plus,
  Trash2,
  X,
  Play,
  HelpCircle,
  CheckCircle2,
  ArrowUpDown,
  Sparkles,
  Gift,
  Timer,
  Volume2,
  VolumeX,
  Rocket,
  Gem,
  Target,
  Lightbulb,
  Type,
  Eye,
  Award,
  CircleDot,
  Compass,
  Crosshair,
  FilePlus2,
  Hammer,
  ListChecks,
  Star,
  Upload,
  Car,
  Layers,
  Swords,
  Gamepad2,
  Crown,
  GripVertical,
} from 'lucide-react';
import { formatNum, NumeralMode } from '../utils/numerals';
import { Language } from '../i18n';
import { soundEngine } from '../utils/soundEngine';
import { useFloatingPanel } from '../hooks/useFloatingDrag';
import { PanelResizeHandle, PanelWindowControls } from './FloatingPanelWindow';
import {
  Dice3DGame,
  Pop3DGame,
  Race3DGame,
  Treasure3DGame,
} from './Classroom3DGames';
import {
  Archery3DGame,
  Basket3DGame,
  Bowling3DGame,
  QuizStage3DGame,
  Wheel3DGame,
} from './Classroom3DGamesPackA';
import {
  Claw3DGame,
  Memory3DGame,
  Soccer3DGame,
  SpaceHop3DGame,
  Whack3DGame,
} from './Classroom3DGamesPackB';
import {
  CustomGameQuestion,
  DEFAULT_GAME_QUESTIONS,
  loadActiveQuestionsOffline,
  loadGameQuestions,
  parseBulkQuestionsText,
  QuestionSubject,
  saveActiveQuestionsOffline,
  saveGameQuestions,
  SUBJECT_LABELS,
} from '../data/gameQuestions';
import {
  CarRaceGame,
  MonsterTapGame,
  SortingArenaGame,
  TeamBattleGame,
} from './ClassroomGamesExtras';
import { Games100Hub } from './games100/Games100Hub';
import { SmartQuestionImporterPanel } from './SmartQuestionImporterPanel';
import {
  BalloonPop2DGame,
  MillionaireQuizShowGame,
  TugOfWarTeamsGame,
} from './ClassroomMillionaireAndTugGames';

export type GameTab =
  | 'hub100'
  | 'millionaire'
  | 'tugofwar'
  | 'balloonpop'
  | 'race3d'
  | 'dice3d'
  | 'treasure3d'
  | 'pop3d'
  | 'wheel3d'
  | 'quizstage3d'
  | 'basket3d'
  | 'bowling3d'
  | 'archery3d'
  | 'memory3d'
  | 'spacehop3d'
  | 'claw3d'
  | 'whack3d'
  | 'soccer3d'
  | 'carrace'
  | 'monstertap'
  | 'teambattle'
  | 'sorting'
  | 'questions'
  | 'riddles'
  | 'wordguess'
  | 'wheel'
  | 'quiz'
  | 'truefalse'
  | 'sequence'
  | 'pattern'
  | 'boxes'
  | 'timed'
  | 'memory'
  | 'tictactoe'
  | 'race'
  | 'traffic';

interface GamesModalProps {
  visible: boolean;
  onClose: () => void;
  initialTab?: GameTab;
  language: Language;
  numeralMode: NumeralMode;
  isOnline?: boolean;
  onCelebrate: () => void;
  onAwardPoints?: (points: number, isCorrect: boolean, message: string) => void;
}

const WHEEL_COLORS = ['#0EA5E9', '#F59E0B', '#10B981', '#EC4899', '#8B5CF6', '#EF4444', '#14B8A6', '#F97316'];

const MEMORY_DECKS = {
  numbers: ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨'],
  arabic: ['أ', 'ب', 'ت', 'ج', 'ح', 'س', 'ش', 'ق'],
  english: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  shapes: ['⭐', '🌙', '☀️', '🍎', '🚀', '🦋', '🎨', '🏆'],
};

interface QuizQuestion {
  id: string;
  subject: QuestionSubject;
  qAr: string;
  qEn: string;
  options: string[];
  answerIdx: number;
}

const DEFAULT_QUIZ_BANK: QuizQuestion[] = [
  { id: 'q1', subject: 'math', qAr: 'كم ناتج: ٧ × ٨ ؟', qEn: 'What is 7 × 8?', options: ['54', '56', '64', '49'], answerIdx: 1 },
  { id: 'q2', subject: 'math', qAr: 'ما الكسر المكافئ للنصف (١/٢)؟', qEn: 'Which fraction equals 1/2?', options: ['2/4', '2/3', '3/4', '1/3'], answerIdx: 0 },
  { id: 'q3', subject: 'math', qAr: 'مجموع زوايا المثلث يساوي:', qEn: 'Sum of angles in a triangle is:', options: ['90°', '180°', '270°', '360°'], answerIdx: 1 },
  { id: 'q4', subject: 'arabic', qAr: 'أي كلمة تبدأ بلام شمسية؟', qEn: 'Which word starts with Sun Lam?', options: ['القمر', 'الشمس', 'الكتاب', 'البحر'], answerIdx: 1 },
  { id: 'q5', subject: 'arabic', qAr: 'ما جمع كلمة «عالم»؟', qEn: 'Plural of «عالم» (scientist)?', options: ['علماء', 'عالمون', 'أعلام', 'معالم'], answerIdx: 0 },
  { id: 'q6', subject: 'english', qAr: 'اختر الفعل الصحيح: She ___ to school daily.', qEn: 'Choose the right verb: She ___ to school daily.', options: ['go', 'goes', 'going', 'gone'], answerIdx: 1 },
  { id: 'q7', subject: 'english', qAr: 'عكس كلمة "Happy" هو:', qEn: 'Opposite of "Happy" is:', options: ['Glad', 'Tall', 'Sad', 'Fast'], answerIdx: 2 },
  { id: 'q8', subject: 'science', qAr: 'العضو المسؤول عن ضخ الدم في الجسم هو:', qEn: 'Organ that pumps blood through the body:', options: ['الرئة', 'المعدة', 'القلب', 'الدماغ'], answerIdx: 2 },
  { id: 'q9', subject: 'science', qAr: 'أي كوكب يُعرف بالكوكب الأحمر؟', qEn: 'Which planet is known as the Red Planet?', options: ['الزهرة / Venus', 'المريخ / Mars', 'زحل / Saturn', 'المشتري / Jupiter'], answerIdx: 1 },
];

interface TrueFalseItem {
  qAr: string;
  qEn: string;
  isTrue: boolean;
  explainAr: string;
  explainEn: string;
}

const TRUE_FALSE_BANK: TrueFalseItem[] = [
  { qAr: 'العدد ٩ عدد أولي.', qEn: '9 is a prime number.', isTrue: false, explainAr: 'العدد ٩ يقبل القسمة على ٣ (٣ × ٣ = ٩).', explainEn: '9 is divisible by 3 (3 × 3 = 9).' },
  { qAr: 'الماء يغلي عند ١٠٠ درجة مئوية.', qEn: 'Water boils at 100°C at sea level.', isTrue: true, explainAr: 'نعم! درجة غليان الماء القياسية ١٠٠°س.', explainEn: 'Yes! Standard boiling point of water is 100°C.' },
  { qAr: 'حرف اللام في «القمر» لام قمرية تُنطق وتُكتب.', qEn: 'In Arabic «القمر», the Lam is Moon Lam (pronounced).', isTrue: true, explainAr: 'صحيح، اللام القمرية عليها سكون وتُنطق بوضوح.', explainEn: 'Correct! Moon Lam carries a sukun and is pronounced clearly.' },
  { qAr: 'للشكل السداسي ٥ أضلاع فقط.', qEn: 'A hexagon has only 5 sides.', isTrue: false, explainAr: 'للشكل السداسي ٦ أضلاع، بينما الخماسي له ٥ أضلاع.', explainEn: 'A hexagon has 6 sides; a pentagon has 5.' },
  { qAr: 'الأرض تدور حول الشمس دورة كاملة كل عام.', qEn: 'Earth orbits the Sun once every year.', isTrue: true, explainAr: 'نعم، وتستغرق الدورة ٣٦٥.٢٥ يوماً تقريباً.', explainEn: 'Yes, taking about 365.25 days.' },
  { qAr: 'الكلمة "Apple" تبدأ بحرف ساكن (Consonant).', qEn: 'The word "Apple" starts with a consonant.', isTrue: false, explainAr: 'تبدأ بحرف A وهو من حروف العلة (Vowels: A, E, I, O, U).', explainEn: 'It starts with A, which is a vowel!' },
];

interface SequenceChallenge {
  titleAr: string;
  titleEn: string;
  orderedItems: string[];
}

const SEQUENCE_CHALLENGES: SequenceChallenge[] = [
  { titleAr: 'رتّب الأعداد من الأصغر للأكبر', titleEn: 'Order numbers from smallest to largest', orderedItems: ['١٢', '٢٥', '٣٨', '٤٩', '٦٤', '٨١'] },
  { titleAr: 'رتّب الكسور تصاعدياً', titleEn: 'Order fractions ascending', orderedItems: ['1/8', '1/4', '1/2', '3/4', '1'] },
  { titleAr: 'رتّب خطوات دورة حياة النبات', titleEn: 'Order plant growth stages', orderedItems: ['🌱 بذرة', '🌿 بادرة', '🪴 نبات صغير', '🌸 زهرة', '🍎 ثمرة'] },
  { titleAr: 'رتّب الحروف العربية بالترتيب الهجائي', titleEn: 'Order Arabic letters alphabetically', orderedItems: ['أ', 'ب', 'ت', 'ث', 'ج', 'ح'] },
];

interface PatternChallenge {
  qAr: string;
  qEn: string;
  sequence: string[];
  choices: string[];
  answer: string;
}

const PATTERN_CHALLENGES: PatternChallenge[] = [
  { qAr: 'أكمل النمط العددي:', qEn: 'Complete the number pattern:', sequence: ['٢', '٤', '٦', '٨', '؟'], choices: ['٩', '١٠', '١١', '١٢'], answer: '١٠' },
  { qAr: 'أكمل نمط الأشكال:', qEn: 'Complete the shape pattern:', sequence: ['⭐', '🌙', '☀️', '⭐', '🌙', '؟'], choices: ['⭐', '☀️', '🌙', '🚀'], answer: '☀️' },
  { qAr: 'أكمل متتابعة القفز بمقدار ٥:', qEn: 'Complete skip-counting by 5:', sequence: ['١٥', '٢٠', '٢٥', '؟', '٣٥'], choices: ['٢٨', '٣٠', '٣٢', '٤٠'], answer: '٣٠' },
  { qAr: 'أكمل نمط الألوان:', qEn: 'Complete the color pattern:', sequence: ['🔴', '🔵', '🔴', '🔵', '؟'], choices: ['🟢', '🟡', '🔴', '🔵'], answer: '🔴' },
  { qAr: 'أكمل نمط الحروف:', qEn: 'Complete the letter pattern:', sequence: ['A', 'C', 'E', 'G', '؟'], choices: ['H', 'I', 'J', 'K'], answer: 'I' },
];

interface MysteryReward {
  labelAr: string;
  labelEn: string;
  points: number;
  emoji: string;
}

const MYSTERY_REWARDS: MysteryReward[] = [
  { labelAr: '+٢٠ نقطة ذهبية!', labelEn: '+20 Gold Points!', points: 20, emoji: '🪙' },
  { labelAr: '+٣٠ نقطة بطل الحصة!', labelEn: '+30 Class Hero Points!', points: 30, emoji: '🏆' },
  { labelAr: '+١٥ نقطة نجمة لامعة!', labelEn: '+15 Shining Star!', points: 15, emoji: '⭐' },
  { labelAr: '+٢٥ نقطة صاروخ الذكاء!', labelEn: '+25 Brain Rocket!', points: 25, emoji: '🚀' },
  { labelAr: '+١٠ نقاط تشجيع!', labelEn: '+10 Bonus Cheer!', points: 10, emoji: '🎉' },
  { labelAr: '+٥٠ نقطة الكنز الأعظم!', labelEn: '+50 Grand Treasure!', points: 50, emoji: '💎' },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateTimedQuestion(): { prompt: string; choices: number[]; answer: number } {
  const opIdx = Math.floor(Math.random() * 3);
  let a = 2 + Math.floor(Math.random() * 11);
  let b = 2 + Math.floor(Math.random() * 11);
  let ans = a + b;
  let prompt = `${a} + ${b} = ؟`;
  if (opIdx === 1) {
    if (a < b) [a, b] = [b, a];
    ans = a - b;
    prompt = `${a} - ${b} = ؟`;
  } else if (opIdx === 2) {
    a = 2 + Math.floor(Math.random() * 8);
    b = 2 + Math.floor(Math.random() * 8);
    ans = a * b;
    prompt = `${a} × ${b} = ؟`;
  }
  const set = new Set<number>([ans]);
  while (set.size < 4) {
    const offset = Math.floor(Math.random() * 7) - 3;
    const cand = Math.max(0, ans + (offset === 0 ? 4 : offset));
    set.add(cand);
  }
  return { prompt, choices: shuffleArray(Array.from(set)), answer: ans };
}

interface RiddleItem {
  qAr: string;
  qEn: string;
  hintAr: string;
  hintEn: string;
  ansAr: string;
  ansEn: string;
}

const RIDDLE_BANK: RiddleItem[] = [
  {
    qAr: 'ما هو الشيء الذي يمشي بلا أرجل ويدق بلا قلب ويخبرنا بالوقت؟',
    qEn: 'What has hands and a face, but cannot hold anything or smile?',
    hintAr: 'تراها على الحائط أو في المعصم',
    hintEn: 'Tells you the time every day',
    ansAr: 'الساعة ⏰',
    ansEn: 'A Clock ⏰',
  },
  {
    qAr: 'ما هو الشيء الذي له أوراق كثيرة ولكنه ليس شجرة؟',
    qEn: 'What has many pages and stories inside, yet cannot speak?',
    hintAr: 'نقرأ فيه دروسنا وقصصنا',
    hintEn: 'Students read it in class',
    ansAr: 'الكتاب 📖',
    ansEn: 'A Book 📖',
  },
  {
    qAr: 'ما هو الشيء الذي فيه مدن وبحار وجبال بلا ماء ولا بشر؟',
    qEn: 'What has cities, mountains, and oceans, but no houses, trees, or water?',
    hintAr: 'تساعدنا في معرفة مواقع الدول',
    hintEn: 'Used in geography lessons',
    ansAr: 'الخريطة 🗺️',
    ansEn: 'A Map 🗺️',
  },
  {
    qAr: 'ما هو الشيء الذي كلما أخذت منه كبر، وكلما زدت فيه صغر؟',
    qEn: 'What gets bigger the more you take away from it?',
    hintAr: 'موجود في الأرض أو الرمل',
    hintEn: 'You dig it in the ground',
    ansAr: 'الحفرة 🕳️',
    ansEn: 'A Hole 🕳️',
  },
  {
    qAr: 'ما هو الشيء الذي يتكلم جميع لغات العالم بدون لسان ويعكس صورتك؟',
    qEn: 'What follows you everywhere during the sunny day and disappears in the dark?',
    hintAr: 'تراه خلفك أو أمامك تحت الشمس',
    hintEn: 'Created when light is blocked',
    ansAr: 'المرآة 🪞',
    ansEn: 'Your Shadow 👤',
  },
  {
    qAr: 'ما هو الرقم الذي إذا ضربته في أي رقم آخر بقي كما هو؟',
    qEn: 'Which number keeps any other number unchanged when multiplied by 1, or turns all to nothing?',
    hintAr: 'يمثل اللاشيء في الرياضيات',
    hintEn: 'Shaped like an oval in math',
    ansAr: 'الصفر (٠) 0️⃣',
    ansEn: 'Zero (0) 0️⃣',
  },
  {
    qAr: 'حشرة صغيرة تصنع العسل وتعيش في خلية منظمة، من هي؟',
    qEn: 'What flies from flower to flower and makes sweet honey?',
    hintAr: 'تزور الأزهار كل صباح',
    hintEn: 'Buzzes around flowers',
    ansAr: 'النحلة 🐝',
    ansEn: 'The Bee 🐝',
  },
];

const BRAIN_BREAK_CARDS: Array<{ titleAr: string; titleEn: string; descAr: string; descEn: string; emoji: string }> = [
  { emoji: '🦘', titleAr: 'قفز العد التنازلي', titleEn: 'Countdown Jumps', descAr: 'اقفز ١٠ قفزات خفيفة وعدّ بصوت مرتفع من ١٠ إلى ١!', descEn: 'Do 10 light jumps while counting down from 10 to 1!' },
  { emoji: '🌧️', titleAr: 'تصفيق المطر الإيقاعي', titleEn: 'Rainstorm Clap', descAr: 'ابدأ بنقر أصابع خفيف ثم تصفيق متوسط ثم قوي مثل صوت المطر!', descEn: 'Tap fingers softly, clap medium, then loudly like rain!' },
  { emoji: '🔎', titleAr: 'صائد الألوان السريع', titleEn: 'Color Hunter', descAr: 'أشر بسرعة إلى ٣ أشياء لونها أخضر أو أزرق في الغرفة!', descEn: 'Point to 3 green or blue items around you in 15 seconds!' },
  { emoji: '🤖', titleAr: 'رقصة الروبوت الذكي', titleEn: 'Robot Freeze', descAr: 'تحرك مثل الروبوت ٥ ثوانٍ ثم تجمد مثل التمثال عند التوقف!', descEn: 'Move like a robot then freeze like a statue when time ends!' },
  { emoji: '🧘', titleAr: 'تنفس الفراشة الهادئ', titleEn: 'Butterfly Breathing', descAr: 'شهيق عميق ٤ ثوانٍ ثم زفير بطيء لتجديد التركيز!', descEn: 'Inhale slowly for 4 seconds, exhale calmly to reset focus!' },
  { emoji: '✏️', titleAr: 'الكتابة في الهواء', titleEn: 'Air Drawing', descAr: 'ارسم في الهواء بإصبعك شكل نجمة أو أول حرف من اسمك!', descEn: 'Trace a giant star or your first initial in the air!' },
  { emoji: '🦩', titleAr: 'توازن طائر الفلامنجو', titleEn: 'Flamingo Balance', descAr: 'قف متوازناً على قدم واحدة لمدة ١٠ ثوانٍ مع الابتسام!', descEn: 'Balance on one foot for 10 seconds with a big smile!' },
  { emoji: '💬', titleAr: 'جملة تشجيع سريعة', titleEn: 'Speed Compliment', descAr: 'ابتسم لزميلك وقل له جملة تشجيع لطيفة قبل إكمال الدرس!', descEn: 'Give a classmate a quick encouraging cheer before continuing!' },
];

interface WordPuzzleItem {
  word: string;
  hintAr: string;
  hintEn: string;
  lang: 'ar' | 'en';
}

const WORD_PUZZLES: WordPuzzleItem[] = [
  { word: 'مدرسة', hintAr: 'المكان الذي نتعلم فيه كل يوم', hintEn: 'Place where we learn', lang: 'ar' },
  { word: 'شمس', hintAr: 'نجم مضيء يدفئ الأرض نهاراً', hintEn: 'Bright daytime star', lang: 'ar' },
  { word: 'كتاب', hintAr: 'نقرأ فيه القصص والمعلومات', hintEn: 'Filled with pages to read', lang: 'ar' },
  { word: 'فراشة', hintAr: 'حشرة جميلة بأجنحة ملونة', hintEn: 'Colorful winged insect', lang: 'ar' },
  { word: 'نحلة', hintAr: 'حشرة نشيطة تصنع العسل', hintEn: 'Makes sweet honey', lang: 'ar' },
  { word: 'حديقة', hintAr: 'مكان مليء بالأشجار والزهور', hintEn: 'Full of trees and flowers', lang: 'ar' },
  { word: 'قمر', hintAr: 'ينير السماء ليلاً', hintEn: 'Shines in night sky', lang: 'ar' },
  { word: 'PLANET', hintAr: 'جرم سماوي يدور حول الشمس', hintEn: 'Orbits around a star', lang: 'en' },
  { word: 'SCHOOL', hintAr: 'مكان التعلم والأصدقاء', hintEn: 'Where students learn', lang: 'en' },
  { word: 'ROCKET', hintAr: 'مركبة تنطلق إلى الفضاء', hintEn: 'Flies into outer space', lang: 'en' },
  { word: 'GARDEN', hintAr: 'مكان الزهور والنباتات', hintEn: 'Where flowers grow', lang: 'en' },
  { word: 'OCEAN', hintAr: 'مسطح مائي كبير جداً ومالح', hintEn: 'Huge body of salt water', lang: 'en' },
];

const AR_KEYBOARD = 'اأإآبتثجحخدذرزسشصضطظعغفقكلمنهويةى'.split('');
const EN_KEYBOARD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const GamesModal: React.FC<GamesModalProps> = ({
  visible,
  onClose,
  initialTab = 'wheel',
  language,
  numeralMode,
  isOnline = true,
  onCelebrate,
  onAwardPoints,
}) => {
  const [tab, setTab] = useState<GameTab>(initialTab);
  const [gameFilter, setGameFilter] = useState<'all' | '3d' | 'quiz' | 'fun'>('all');
  const [muted, setMuted] = useState(soundEngine.isMuted());
  const onCelebrateRef = useRef(onCelebrate);
  onCelebrateRef.current = onCelebrate;

  // Classroom Live 2-Team Scoreboard & Configurable Round Timer
  const [teamAName, setTeamAName] = useState('الفريق أ ⭐');
  const [teamBName, setTeamBName] = useState('الفريق ب 🏆');
  const [teamAScore, setTeamAScore] = useState(0);
  const [teamBScore, setTeamBScore] = useState(0);
  const [activeScoringTeam, setActiveScoringTeam] = useState<'none' | 'A' | 'B'>('none');
  const [roundSeconds, setRoundSeconds] = useState<number>(30);

  const awardTeamPoints = (team: 'A' | 'B', pts: number) => {
    if (team === 'A') setTeamAScore((s) => Math.max(0, s + pts));
    else setTeamBScore((s) => Math.max(0, s + pts));
  };

  const handleAwardPointsWithTeams = (points: number, isCorrect: boolean, message: string) => {
    onAwardPoints?.(points, isCorrect, message);
    if (isCorrect && points > 0 && activeScoringTeam !== 'none') {
      awardTeamPoints(activeScoringTeam, points);
    }
  };

  // Persistent Custom Question Bank shared across all 3D & 2D games (localStorage + IndexedDB)
  const [customQuestions, setCustomQuestions] = useState<CustomGameQuestion[]>(() => loadGameQuestions());
  const [activeSubjectFilter, setActiveSubjectFilter] = useState<QuestionSubject | 'all'>('all');
  const [qFormSubject, setQFormSubject] = useState<QuestionSubject>('math');
  const [qImportTag, setQImportTag] = useState('');
  const [qFormPrompt, setQFormPrompt] = useState('');
  const [qFormOpt1, setQFormOpt1] = useState('');
  const [qFormOpt2, setQFormOpt2] = useState('');
  const [qFormOpt3, setQFormOpt3] = useState('');
  const [qFormOpt4, setQFormOpt4] = useState('');
  const [qFormAnswerIdx, setQFormAnswerIdx] = useState(0);
  const [qFormBulkText, setQFormBulkText] = useState('');
  const [qFormNotice, setQFormNotice] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadActiveQuestionsOffline().then((idbList) => {
      if (alive && Array.isArray(idbList) && idbList.length > 0) {
        setCustomQuestions(idbList);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    saveGameQuestions(customQuestions);
    saveActiveQuestionsOffline(customQuestions);
  }, [customQuestions]);

  const activeGameQuestions = useMemo(() => {
    if (activeSubjectFilter === 'all') return customQuestions;
    const filtered = customQuestions.filter((q) => q.subject === activeSubjectFilter);
    return filtered.length > 0 ? filtered : customQuestions;
  }, [customQuestions, activeSubjectFilter]);

  const [useCustomBankInClassic, setUseCustomBankInClassic] = useState(true);

  // 12. Riddles & Brain Breaks
  const [riddleMode, setRiddleMode] = useState<'riddle' | 'break'>('riddle');
  const [riddleIdx, setRiddleIdx] = useState(0);
  const [riddleShowHint, setRiddleShowHint] = useState(false);
  const [riddleShowAns, setRiddleShowAns] = useState(false);
  const [breakIdx, setBreakIdx] = useState(0);
  const [breakTimer, setBreakTimer] = useState(15);
  const [breakRunning, setBreakRunning] = useState(false);

  // 13. Word Guess Puzzle
  const [wordList, setWordList] = useState<WordPuzzleItem[]>(WORD_PUZZLES);
  const [wordIdx, setWordIdx] = useState(0);
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [customWord, setCustomWord] = useState('');
  const [customHint, setCustomHint] = useState('');

  // 1. Spinning Wheel
  const [namesInput, setNamesInput] = useState('أحمد\nمريم\nيوسف\nسارة\nعمر\nنور');
  const [wheelAngle, setWheelAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [removeWinner, setRemoveWinner] = useState(false);
  const wheelCanvasRef = useRef<HTMLCanvasElement>(null);
  const wheelRafRef = useRef<number>(0);

  // 2. Quiz MCQ
  const panel = useFloatingPanel({
    panelId: 'games_modal',
    tier: 'modal',
    anchorX: 'center',
    anchorY: 'center',
    rtl: language === 'ar',
    minWidth: 360,
    minHeight: 300,
    maxWidthCap: 1280,
    visible,
  });
  const [quizBank, setQuizBank] = useState<QuizQuestion[]>(DEFAULT_QUIZ_BANK);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [newQuizQ, setNewQuizQ] = useState('');
  const [newQuizOpts, setNewQuizOpts] = useState('');
  const [newQuizAns, setNewQuizAns] = useState(0);

  // 3. True / False
  const [tfIdx, setTfIdx] = useState(0);
  const [tfPicked, setTfPicked] = useState<boolean | null>(null);

  // 4. Sequence Ordering
  const [seqIdx, setSeqIdx] = useState(0);
  const [seqPool, setSeqPool] = useState<string[]>([]);
  const [seqPicked, setSeqPicked] = useState<string[]>([]);
  const [seqStatus, setSeqStatus] = useState<'playing' | 'won' | 'wrong'>('playing');

  // 5. Pattern Complete
  const [patIdx, setPatIdx] = useState(0);
  const [patPicked, setPatPicked] = useState<string | null>(null);

  // 6. Mystery Surprise Boxes
  const [boxes, setBoxes] = useState<Array<{ id: number; opened: boolean; reward: MysteryReward }>>([]);

  // 7. Timed Blitz Challenge
  const [blitzActive, setBlitzActive] = useState(false);
  const [blitzTimeLeft, setBlitzTimeLeft] = useState(30);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzMode, setBlitzMode] = useState<'math' | 'custom'>('math');
  const [blitzCustomIdx, setBlitzCustomIdx] = useState(0);
  const [blitzQuestion, setBlitzQuestion] = useState(() => generateTimedQuestion());
  const [blitzFeedback, setBlitzFeedback] = useState<'ok' | 'err' | null>(null);

  // 8. Tic-Tac-Toe
  const [tttBoard, setTttBoard] = useState<Array<'X' | 'O' | null>>(Array(9).fill(null));
  const [tttTurn, setTttTurn] = useState<'X' | 'O'>('X');
  const [tttVsAi, setTttVsAi] = useState(true);
  const [tttScore, setTttScore] = useState({ X: 0, O: 0, draw: 0 });
  const tttTimerRef = useRef<number | null>(null);

  // 9. Memory Match
  const [memDeckKey, setMemDeckKey] = useState<keyof typeof MEMORY_DECKS | 'custom'>('shapes');
  const [memCards, setMemCards] = useState<Array<{ id: number; val: string; pairKey: string; flipped: boolean; matched: boolean }>>([]);
  const [memFlipped, setMemFlipped] = useState<number[]>([]);
  const [memMoves, setMemMoves] = useState(0);
  const memTimerRef = useRef<number | null>(null);

  // 10. Classroom Race / Climb
  const [racers, setRacers] = useState([
    { id: '1', name: 'فريق النجوم ⭐', score: 3, color: '#0EA5E9' },
    { id: '2', name: 'فريق الأبطال 🏆', score: 5, color: '#EC4899' },
    { id: '3', name: 'فريق المبدعين 🎨', score: 2, color: '#10B981' },
  ]);
  const [newRacerName, setNewRacerName] = useState('');
  const [raceTarget, setRaceTarget] = useState(15);

  // 11. Traffic Light
  const [lightState, setLightState] = useState<'red' | 'yellow' | 'green'>('green');

  useEffect(() => {
    setTab(initialTab);
    setGameFilter('all');
  }, [initialTab]);

  useEffect(() => {
    setMuted(soundEngine.isMuted());
    if (!visible) setBreakRunning(false);
  }, [visible]);

  useEffect(() => {
    if (!breakRunning || !visible) return;
    if (breakTimer <= 0) {
      setBreakRunning(false);
      soundEngine.playBell();
      return;
    }
    const id = window.setTimeout(() => {
      setBreakTimer((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [breakRunning, breakTimer, visible]);

  // Sequence init helper
  const initSequence = (challengeIdx: number) => {
    const ch = SEQUENCE_CHALLENGES[challengeIdx % SEQUENCE_CHALLENGES.length];
    setSeqIdx(challengeIdx % SEQUENCE_CHALLENGES.length);
    setSeqPool(shuffleArray(ch.orderedItems));
    setSeqPicked([]);
    setSeqStatus('playing');
  };

  // Boxes init helper
  const initBoxes = () => {
    const shuffled = shuffleArray([...MYSTERY_REWARDS, ...MYSTERY_REWARDS]).slice(0, 9);
    setBoxes(shuffled.map((reward, i) => ({ id: i, opened: false, reward })));
  };

  useEffect(() => {
    initSequence(0);
    initBoxes();
  }, []);

  // Timed blitz countdown
  useEffect(() => {
    if (!blitzActive || !visible) return;
    if (blitzTimeLeft <= 0) {
      setBlitzActive(false);
      onCelebrateRef.current();
      return;
    }
    const id = window.setTimeout(() => {
      setBlitzTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [blitzActive, blitzTimeLeft, visible]);

  // Clean up timers & wheel animation frame on close or unmount
  useEffect(() => {
    if (!visible) {
      if (wheelRafRef.current) cancelAnimationFrame(wheelRafRef.current);
      setSpinning(false);
      setBlitzActive(false);
      if (tttTimerRef.current !== null) clearTimeout(tttTimerRef.current);
      if (memTimerRef.current !== null) clearTimeout(memTimerRef.current);
    }
    return () => {
      if (wheelRafRef.current) cancelAnimationFrame(wheelRafRef.current);
      if (tttTimerRef.current !== null) clearTimeout(tttTimerRef.current);
      if (memTimerRef.current !== null) clearTimeout(memTimerRef.current);
    };
  }, [visible]);

  // Initialize Memory Game
  const initMemory = (deckKey: keyof typeof MEMORY_DECKS | 'custom' = memDeckKey) => {
    if (memTimerRef.current !== null) {
      clearTimeout(memTimerRef.current);
      memTimerRef.current = null;
    }
    if (deckKey === 'custom') {
      const sample = activeGameQuestions.slice(0, 6);
      const pairs: Array<{ val: string; pairKey: string }> = [];
      sample.forEach((q) => {
        const prompt = (language === 'ar' ? q.qAr : q.qEn).slice(0, 34);
        const ans = q.options[q.answerIdx] ?? q.options[0] ?? '';
        pairs.push({ val: prompt, pairKey: q.id });
        pairs.push({ val: ans, pairKey: q.id });
      });
      const shuffled = pairs
        .sort(() => Math.random() - 0.5)
        .map((p, idx) => ({ id: idx, val: p.val, pairKey: p.pairKey, flipped: false, matched: false }));
      setMemCards(shuffled);
      setMemFlipped([]);
      setMemMoves(0);
      return;
    }
    const base = MEMORY_DECKS[deckKey].slice(0, 6);
    const doubled = [...base, ...base]
      .sort(() => Math.random() - 0.5)
      .map((val, idx) => ({ id: idx, val, pairKey: val, flipped: false, matched: false }));
    setMemCards(doubled);
    setMemFlipped([]);
    setMemMoves(0);
  };

  useEffect(() => {
    initMemory(memDeckKey);
  }, [memDeckKey, activeGameQuestions]);

  const namesList = useMemo(
    () => namesInput.split('\n').map((s) => s.trim()).filter(Boolean),
    [namesInput]
  );

  // Draw Realistic Carnival Brass-Rim Spinning Wheel
  useEffect(() => {
    if (!visible || tab !== 'wheel') return;
    const canvas = wheelCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 20;
    ctx.clearRect(0, 0, size, size);

    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.35)';
    ctx.shadowBlur = 14;
    const rimGrad = ctx.createLinearGradient(0, 0, size, size);
    rimGrad.addColorStop(0, '#FDE047');
    rimGrad.addColorStop(0.5, '#D97706');
    rimGrad.addColorStop(1, '#78350F');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const list = namesList.length > 0 ? namesList : ['---'];
    const slice = (Math.PI * 2) / list.length;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(wheelAngle);

    list.forEach((name, i) => {
      const start = i * slice;
      const end = start + slice;
      const baseColor = WHEEL_COLORS[i % WHEEL_COLORS.length];

      const slGrad = ctx.createRadialGradient(0, 0, 12, 0, 0, r);
      slGrad.addColorStop(0, '#FFFFFF');
      slGrad.addColorStop(0.28, baseColor);
      slGrad.addColorStop(1, baseColor);
      ctx.fillStyle = slGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, start, end);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.save();
      ctx.rotate(start + slice / 2);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.font = '800 14.5px Cairo, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(name.slice(0, 14), r - 17, 1);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(name.slice(0, 14), r - 18, 0);
      ctx.restore();
    });

    for (let b = 0; b < 16; b++) {
      const ang = (b / 16) * Math.PI * 2;
      const bx = Math.cos(ang) * (r + 5);
      const by = Math.sin(ang) * (r + 5);
      ctx.fillStyle = b % 2 === 0 ? '#FEF9C3' : '#FDE047';
      ctx.beginPath();
      ctx.arc(bx, by, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    const hubGrad = ctx.createRadialGradient(-5, -5, 2, 0, 0, 24);
    hubGrad.addColorStop(0, '#FFFFFF');
    hubGrad.addColorStop(0.7, '#FDE68A');
    hubGrad.addColorStop(1, '#B45309');
    ctx.fillStyle = hubGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#78350F';
    ctx.font = '900 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', 0, 1);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 4;
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(size - 2, cy - 13);
    ctx.lineTo(size - 2, cy + 13);
    ctx.lineTo(size - 28, cy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }, [visible, tab, wheelAngle, namesList]);

  const spinWheel = () => {
    const snapshot = [...namesList];
    if (spinning || snapshot.length === 0) return;
    if (wheelRafRef.current) cancelAnimationFrame(wheelRafRef.current);
    setWinner(null);
    setSpinning(true);
    const extraSpins = Math.PI * 2 * (6 + Math.random() * 4);
    const startAngle = wheelAngle;
    const totalDelta = extraSpins;
    const duration = 3600;
    const startTime = performance.now();
    let lastTickSlice = -1;
    const slice = (Math.PI * 2) / snapshot.length;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startAngle + totalDelta * eased;
      setWheelAngle(current);

      const norm = (((-current) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const idx = Math.floor(norm / slice) % snapshot.length;
      if (idx !== lastTickSlice) {
        lastTickSlice = idx;
        soundEngine.playWheelTick();
      }

      if (t < 1) {
        wheelRafRef.current = requestAnimationFrame(animate);
      } else {
        wheelRafRef.current = 0;
        setSpinning(false);
        const picked = snapshot[idx];
        setWinner(picked);
        onCelebrate();
        onAwardPoints?.(10, true, `🎉 ${picked}`);
        if (removeWinner && snapshot.length > 1) {
          setNamesInput(snapshot.filter((_, i) => i !== idx).join('\n'));
        }
      }
    };
    wheelRafRef.current = requestAnimationFrame(animate);
  };

  // Tic-Tac-Toe helper
  const checkTttWinner = (b: Array<'X' | 'O' | null>): { win: 'X' | 'O' | 'draw'; line: number[] } | null => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    for (const [a, c, d] of lines) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return { win: b[a] as 'X' | 'O', line: [a, c, d] };
    }
    if (b.every(Boolean)) return { win: 'draw', line: [] };
    return null;
  };

  const resetTttBoard = (nextVsAi?: boolean) => {
    if (tttTimerRef.current !== null) {
      clearTimeout(tttTimerRef.current);
      tttTimerRef.current = null;
    }
    if (nextVsAi !== undefined) setTttVsAi(nextVsAi);
    setTttBoard(Array(9).fill(null));
    setTttTurn('X');
  };

  const tttResult = checkTttWinner(tttBoard);

  const handleTttClick = (idx: number) => {
    if (tttBoard[idx] || tttResult || tttTimerRef.current !== null) return;
    soundEngine.playClick();
    const next = [...tttBoard];
    next[idx] = tttTurn;
    const res = checkTttWinner(next);
    setTttBoard(next);

    if (res) {
      if (res.win === 'X') {
        setTttScore((s) => ({ ...s, X: s.X + 1 }));
        onCelebrate();
        onAwardPoints?.(15, true, language === 'ar' ? 'فوز رائع في X-O!' : 'X-O Victory!');
      } else if (res.win === 'O') {
        setTttScore((s) => ({ ...s, O: s.O + 1 }));
        onCelebrate();
        onAwardPoints?.(15, true, language === 'ar' ? 'فوز اللاعب O!' : 'Player O Wins!');
      } else {
        setTttScore((s) => ({ ...s, draw: s.draw + 1 }));
      }
      return;
    }

    if (tttVsAi && tttTurn === 'X') {
      tttTimerRef.current = window.setTimeout(() => {
        tttTimerRef.current = null;
        const empty = next.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
        if (empty.length === 0) return;
        let move = empty[Math.floor(Math.random() * empty.length)];
        for (const candidate of empty) {
          const testO = [...next];
          testO[candidate] = 'O';
          if (checkTttWinner(testO)?.win === 'O') {
            move = candidate;
            break;
          }
          const testX = [...next];
          testX[candidate] = 'X';
          if (checkTttWinner(testX)?.win === 'X') {
            move = candidate;
          }
        }
        if (next[4] === null && move === empty[0] && Math.random() > 0.3) move = 4;

        const afterAi = [...next];
        afterAi[move] = 'O';
        setTttBoard(afterAi);
        soundEngine.playClick();
        const aiRes = checkTttWinner(afterAi);
        if (aiRes) {
          if (aiRes.win === 'O') {
            setTttScore((s) => ({ ...s, O: s.O + 1 }));
            soundEngine.playGentleWrong();
          } else if (aiRes.win === 'draw') {
            setTttScore((s) => ({ ...s, draw: s.draw + 1 }));
          }
        }
      }, 320);
    } else {
      setTttTurn(tttTurn === 'X' ? 'O' : 'X');
    }
  };

  // Memory Flip handler
  const flipMemoryCard = (idx: number) => {
    if (memFlipped.length === 2 || memCards[idx].flipped || memCards[idx].matched) return;
    soundEngine.playClick();
    const updated = memCards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextFlipped = [...memFlipped, idx];
    setMemCards(updated);
    setMemFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMemMoves((m) => m + 1);
      const [a, b] = nextFlipped;
      if (updated[a].pairKey === updated[b].pairKey) {
        memTimerRef.current = window.setTimeout(() => {
          memTimerRef.current = null;
          soundEngine.playCheck();
          const matchedDeck = updated.map((c, i) =>
            i === a || i === b ? { ...c, matched: true } : c
          );
          setMemCards(matchedDeck);
          setMemFlipped([]);
          onAwardPoints?.(10, true, language === 'ar' ? 'تطابق ممتاز!' : 'Great Match!');
          if (matchedDeck.every((c) => c.matched)) {
            onCelebrate();
            onAwardPoints?.(25, true, language === 'ar' ? 'أكملت كروت الذاكرة!' : 'Memory Cleared!');
          }
        }, 300);
      } else {
        memTimerRef.current = window.setTimeout(() => {
          memTimerRef.current = null;
          soundEngine.playGentleWrong();
          setMemCards(updated.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c)));
          setMemFlipped([]);
        }, 700);
      }
    }
  };

  const currentWord = wordList[wordIdx % wordList.length];
  const wordChars = useMemo(
    () => (currentWord ? currentWord.word.split('') : []),
    [currentWord]
  );
  const wrongWordGuesses = useMemo(
    () => guessedLetters.filter((l) => !wordChars.includes(l)),
    [guessedLetters, wordChars]
  );
  const isWordSolved = wordChars.length > 0 && wordChars.every((ch) => ch === ' ' || guessedLetters.includes(ch));
  const isWordLost = wrongWordGuesses.length >= 6 && !isWordSolved;

  const effectiveQuizBank = useMemo<QuizQuestion[]>(() => {
    if (!useCustomBankInClassic || activeGameQuestions.length === 0) return quizBank;
    const mapped: QuizQuestion[] = activeGameQuestions.map((q) => ({
      id: q.id,
      subject: q.subject === 'general' ? 'math' : q.subject,
      qAr: q.qAr,
      qEn: q.qEn,
      options: q.options,
      answerIdx: q.answerIdx,
    }));
    return [...mapped, ...quizBank];
  }, [useCustomBankInClassic, activeGameQuestions, quizBank]);

  const effectiveTfBank = useMemo<TrueFalseItem[]>(() => {
    if (!useCustomBankInClassic || activeGameQuestions.length === 0) return TRUE_FALSE_BANK;
    const generated: TrueFalseItem[] = activeGameQuestions.map((q, idx) => {
      const wantTrue = idx % 2 === 0;
      const rightOpt = q.options[q.answerIdx] ?? q.options[0] ?? '';
      const wrongOpt = q.options.find((_, oi) => oi !== q.answerIdx) ?? rightOpt;
      const shownOpt = wantTrue ? rightOpt : wrongOpt;
      return {
        qAr: `${q.qAr} — الإجابة: «${shownOpt}»`,
        qEn: `${q.qEn} — Answer: "${shownOpt}"`,
        isTrue: wantTrue,
        explainAr: wantTrue
          ? `صحيح! الإجابة هي ${rightOpt}.`
          : `غير صحيح، الإجابة الصحيحة هي: ${rightOpt}.`,
        explainEn: wantTrue
          ? `Correct! The answer is ${rightOpt}.`
          : `Incorrect! The right answer is: ${rightOpt}.`,
      };
    });
    return [...generated, ...TRUE_FALSE_BANK];
  }, [useCustomBankInClassic, activeGameQuestions]);

  if (!visible) return null;

  const currentQuiz = effectiveQuizBank[quizIdx % effectiveQuizBank.length];
  const currentTf = effectiveTfBank[tfIdx % effectiveTfBank.length];
  const currentSeq = SEQUENCE_CHALLENGES[seqIdx % SEQUENCE_CHALLENGES.length];
  const currentPat = PATTERN_CHALLENGES[patIdx % PATTERN_CHALLENGES.length];
  const currentRiddle = RIDDLE_BANK[riddleIdx % RIDDLE_BANK.length];
  const currentBreak = BRAIN_BREAK_CARDS[breakIdx % BRAIN_BREAK_CARDS.length];

  const gameTabs: Array<{
    id: GameTab;
    cat: '3d' | 'quiz' | 'fun';
    is3D?: boolean;
    isBank?: boolean;
    icon: React.FC<{ className?: string }>;
    label: string;
  }> = [
    { id: 'millionaire', cat: 'quiz', icon: Crown, label: language === 'ar' ? 'من سيربح المليون 👑' : 'Millionaire Show' },
    { id: 'tugofwar', cat: 'fun', icon: Swords, label: language === 'ar' ? 'شد الحبل بين فريقين 🪢' : 'Tug of War 2-Team' },
    { id: 'balloonpop', cat: 'fun', icon: Sparkles, label: language === 'ar' ? 'فرقع البالونات 🎈' : 'Balloon Pop' },
    { id: 'race3d', cat: '3d', is3D: true, icon: Rocket, label: language === 'ar' ? 'سباق الصواريخ 3D' : '3D Rocket Race' },
    { id: 'wheel3d', cat: '3d', is3D: true, icon: CircleDot, label: language === 'ar' ? 'عجلة الحظ 3D' : '3D Wheel' },
    { id: 'quizstage3d', cat: '3d', is3D: true, icon: Award, label: language === 'ar' ? 'مسرح المسابقات 3D' : '3D Quiz Stage' },
    { id: 'basket3d', cat: '3d', is3D: true, icon: Trophy, label: language === 'ar' ? 'كرة السلة 3D' : '3D Basketball' },
    { id: 'soccer3d', cat: '3d', is3D: true, icon: Star, label: language === 'ar' ? 'ضربات الجزاء 3D' : '3D Soccer Kick' },
    { id: 'bowling3d', cat: '3d', is3D: true, icon: CircleDot, label: language === 'ar' ? 'البولينج 3D' : '3D Bowling' },
    { id: 'archery3d', cat: '3d', is3D: true, icon: Crosshair, label: language === 'ar' ? 'رماية السهم 3D' : '3D Archery' },
    { id: 'whack3d', cat: '3d', is3D: true, icon: Hammer, label: language === 'ar' ? 'مطرقة السرعة 3D' : '3D Whack Answer' },
    { id: 'memory3d', cat: '3d', is3D: true, icon: Brain, label: language === 'ar' ? 'طاولة الذاكرة 3D' : '3D Memory' },
    { id: 'spacehop3d', cat: '3d', is3D: true, icon: Compass, label: language === 'ar' ? 'رحلة الكواكب 3D' : '3D Space Hop' },
    { id: 'claw3d', cat: '3d', is3D: true, icon: Gift, label: language === 'ar' ? 'آلة المخلب 3D' : '3D Prize Claw' },
    { id: 'dice3d', cat: '3d', is3D: true, icon: Dices, label: language === 'ar' ? 'النرد 3D' : '3D Dice' },
    { id: 'treasure3d', cat: '3d', is3D: true, icon: Gem, label: language === 'ar' ? 'صناديق الكنز 3D' : '3D Chests' },
    { id: 'pop3d', cat: '3d', is3D: true, icon: Target, label: language === 'ar' ? 'البالونات 3D' : '3D Pop' },
    { id: 'carrace', cat: 'fun', icon: Car, label: language === 'ar' ? 'سباق السيارات 🏎️' : 'Car Race' },
    { id: 'monstertap', cat: 'quiz', icon: Sparkles, label: language === 'ar' ? 'مطاردة الوحوش 👾' : 'Monster Tap' },
    { id: 'teambattle', cat: 'fun', icon: Swords, label: language === 'ar' ? 'تحدي الفريقين ⚔️' : 'Team Duel' },
    { id: 'sorting', cat: 'quiz', icon: Layers, label: language === 'ar' ? 'ساحة الفرز 🧺' : 'Quick Sort' },
    { id: 'questions', cat: 'quiz', isBank: true, icon: ListChecks, label: language === 'ar' ? `بنك الأسئلة (${formatNum(customQuestions.length, numeralMode)})` : `Question Bank (${formatNum(customQuestions.length, numeralMode)})` },
    { id: 'riddles', cat: 'fun', icon: Lightbulb, label: language === 'ar' ? 'فوازير وكسر روتين' : 'Riddles & Break' },
    { id: 'wordguess', cat: 'quiz', icon: Type, label: language === 'ar' ? 'خمّن الكلمة' : 'Word Guess' },
    { id: 'quiz', cat: 'quiz', icon: HelpCircle, label: language === 'ar' ? 'اختيار إجابة' : 'Quiz MCQ' },
    { id: 'truefalse', cat: 'quiz', icon: CheckCircle2, label: language === 'ar' ? 'صح أم خطأ' : 'True/False' },
    { id: 'sequence', cat: 'quiz', icon: ArrowUpDown, label: language === 'ar' ? 'الترتيب' : 'Sequence' },
    { id: 'pattern', cat: 'quiz', icon: Sparkles, label: language === 'ar' ? 'إكمال النمط' : 'Pattern' },
    { id: 'boxes', cat: 'fun', icon: Gift, label: language === 'ar' ? 'المفاجآت' : 'Mystery Box' },
    { id: 'timed', cat: 'quiz', icon: Timer, label: language === 'ar' ? 'تحدي الوقت' : 'Timed Blitz' },
    { id: 'wheel', cat: 'fun', icon: Dices, label: language === 'ar' ? 'العجلة' : 'Spin Wheel' },
    { id: 'memory', cat: 'quiz', icon: Brain, label: language === 'ar' ? 'الذاكرة' : 'Memory' },
    { id: 'tictactoe', cat: 'fun', icon: Grid3X3, label: language === 'ar' ? 'X-O' : 'Tic-Tac-Toe' },
    { id: 'race', cat: 'fun', icon: Trophy, label: language === 'ar' ? 'السباق' : 'Race' },
    { id: 'traffic', cat: 'fun', icon: TrafficCone, label: language === 'ar' ? 'الإشارة' : 'Traffic' },
  ];

  const visibleTabs = gameFilter === 'all' ? gameTabs : gameTabs.filter((g) => g.cat === gameFilter);

  const openQuestionManager = () => {
    setGameFilter('all');
    setTab('questions');
    soundEngine.playClick();
  };

  const modalNode = (
    <div
      ref={panel.containerRef}
      dir={language === 'ar' ? 'rtl' : 'ltr'}
      style={panel.getFloatingStyle({ baseTransformX: '-50%', baseTransformY: '-50%' })}
      onPointerDown={(e) => {
        e.stopPropagation();
        panel.bringToFront();
      }}
      className={`fixed top-1/2 left-1/2 w-[95vw] max-w-[95vw] lg:max-w-5xl flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden animate-ui-pop ${
        panel.collapsed ? 'h-auto' : 'max-h-[85vh]'
      }`}
    >
      {/* Top Game Selector (Draggable Header) */}
      <div
        onPointerDown={(e) => panel.startDrag(e)}
        onDoubleClick={panel.resetPanel}
        className="px-2.5 sm:px-4 py-2 sm:py-2.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 space-y-2 shrink-0 cursor-grab active:cursor-grabbing select-none touch-none"
        title={language === 'ar' ? 'اسحب لتحريك نافذة الألعاب' : 'Drag to move games window'}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 text-[11px] font-extrabold min-w-0">
            <GripVertical className="w-4 h-4 text-slate-400 shrink-0 me-0.5" />
              {(
                [
                  { id: 'all', ar: '🎮 كل الألعاب (35)', en: '🎮 All Games (35)' },
                  { id: '3d', ar: '🧊 ألعاب 3D واقعية (14)', en: '🧊 3D Games (14)' },
                  { id: 'fun', ar: '🎉 كسر الروتين والفرق', en: '🎉 Routine Breaks' },
                  { id: 'quiz', ar: '🧠 تحديات وأسئلة', en: '🧠 Brain Quizzes' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setGameFilter(cat.id)}
                  className={`px-2.5 py-1.5 rounded-lg transition-colors ${
                    gameFilter === cat.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white/80 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700'
                  }`}
                >
                  {language === 'ar' ? cat.ar : cat.en}
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setTab('hub100');
                }}
                className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                  tab === 'hub100'
                    ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-sm'
                    : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-200 border border-indigo-300 dark:border-indigo-700 hover:bg-indigo-100'
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>
                  {language === 'ar'
                    ? '🌟 مركز ١٠٠ لعبة 3D'
                    : '🌟 100 Games 3D Hub'}
                </span>
              </button>

              <button
                type="button"
                onClick={openQuestionManager}
                className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                  tab === 'questions'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
                }`}
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>
                  {language === 'ar'
                    ? `+ بنك الأسئلة (${formatNum(customQuestions.length, numeralMode)})`
                    : `+ Question Bank (${formatNum(customQuestions.length, numeralMode)})`}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const next = !muted;
                  soundEngine.setMuted(next);
                  setMuted(next);
                }}
                className={`min-w-[38px] min-h-[38px] p-1.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1 ${
                  muted
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 border-rose-200'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                }`}
                title={language === 'ar' ? (muted ? 'تشغيل الصوت' : 'كتم الصوت') : muted ? 'Unmute' : 'Mute'}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <PanelWindowControls
                collapsed={panel.collapsed}
                maximized={panel.maximized}
                isCustomized={panel.isCustomized}
                onToggleCollapse={panel.toggleCollapsed}
                onToggleMaximize={panel.toggleMaximized}
                onReset={panel.resetPanel}
                onClose={onClose}
                language={language}
                compact
              />
            </div>
          </div>

          {!panel.collapsed && (
            <>
          <div className="flex flex-wrap items-center gap-1 text-[11px] font-bold max-h-24 overflow-y-auto">
            {visibleTabs.map((item) => {
              const Icon = item.icon;
              const isSelected = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-colors whitespace-nowrap ${
                    isSelected
                      ? item.is3D
                        ? 'bg-gradient-to-r from-indigo-600 to-sky-600 text-white shadow-sm'
                        : item.isBank
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-sky-600 text-white shadow-sm'
                      : item.is3D
                      ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100'
                      : item.isBank
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Live 2-Team Scoreboard & Configurable Round Timer Strip */}
          {tab !== 'hub100' && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-[11px] font-black">
              <div className="flex flex-wrap items-center gap-1.5">
                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg border ${
                    activeScoringTeam === 'A'
                      ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                      : 'bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200 border-sky-200 dark:border-sky-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveScoringTeam((t) => (t === 'A' ? 'none' : 'A'))}
                    className="font-black hover:underline"
                    title={language === 'ar' ? 'توجيه نقاط الإجابة الصحيحة للفريق أ' : 'Auto-award points to Team A'}
                  >
                    {teamAName}: {formatNum(teamAScore, numeralMode)}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playStar();
                      awardTeamPoints('A', 10);
                    }}
                    className="px-1.5 py-0.5 rounded bg-sky-500 text-white hover:bg-sky-400"
                  >
                    +10
                  </button>
                  <button
                    type="button"
                    onClick={() => awardTeamPoints('A', -5)}
                    className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                  >
                    -5
                  </button>
                </div>

                <span className="text-slate-400 font-bold">VS</span>

                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg border ${
                    activeScoringTeam === 'B'
                      ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                      : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border-rose-200 dark:border-rose-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveScoringTeam((t) => (t === 'B' ? 'none' : 'B'))}
                    className="font-black hover:underline"
                    title={language === 'ar' ? 'توجيه نقاط الإجابة الصحيحة للفريق ب' : 'Auto-award points to Team B'}
                  >
                    {teamBName}: {formatNum(teamBScore, numeralMode)}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playStar();
                      awardTeamPoints('B', 10);
                    }}
                    className="px-1.5 py-0.5 rounded bg-rose-500 text-white hover:bg-rose-400"
                  >
                    +10
                  </button>
                  <button
                    type="button"
                    onClick={() => awardTeamPoints('B', -5)}
                    className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                  >
                    -5
                  </button>
                </div>

                {(teamAScore > 0 || teamBScore > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setTeamAScore(0);
                      setTeamBScore(0);
                    }}
                    className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title={language === 'ar' ? 'تصفير نتائج الفريقين' : 'Reset Team Scores'}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5 text-amber-500" />
                <span className="text-slate-600 dark:text-slate-300">
                  {language === 'ar' ? 'مؤقت الجولة:' : 'Timer:'}
                </span>
                {[15, 30, 45, 60].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setRoundSeconds(sec)}
                    className={`px-2 py-0.5 rounded-md border ${
                      roundSeconds === sec
                        ? 'bg-amber-500 text-white border-amber-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {formatNum(sec, numeralMode)}s
                  </button>
                ))}
              </div>
            </div>
          )}
            </>
          )}
        </div>

        {/* Game Area */}
        {!panel.collapsed && (
          <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 bg-slate-50 dark:bg-slate-950">
          {/* 100 INTERACTIVE 3D GAMES HUB */}
          {tab === 'hub100' && (
            <Games100Hub
              language={language}
              numeralMode={numeralMode}
              isOnline={isOnline}
              questions={customQuestions}
              setQuestions={setCustomQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={handleAwardPointsWithTeams}
              muted={muted}
              onToggleMute={() => {
                const next = !muted;
                soundEngine.setMuted(next);
                setMuted(next);
              }}
            />
          )}

          {/* NEW EXPANDED CLASSROOM GAMES */}
          {tab === 'millionaire' && (
            <MillionaireQuizShowGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              roundSeconds={roundSeconds}
              onCelebrate={onCelebrate}
              onAwardPoints={handleAwardPointsWithTeams}
              onAwardTeam={awardTeamPoints}
              teamNames={{ A: teamAName, B: teamBName }}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'tugofwar' && (
            <TugOfWarTeamsGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              roundSeconds={roundSeconds}
              onCelebrate={onCelebrate}
              onAwardPoints={handleAwardPointsWithTeams}
              onAwardTeam={awardTeamPoints}
              teamNames={{ A: teamAName, B: teamBName }}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'balloonpop' && (
            <BalloonPop2DGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              roundSeconds={roundSeconds}
              onCelebrate={onCelebrate}
              onAwardPoints={handleAwardPointsWithTeams}
              onAwardTeam={awardTeamPoints}
              teamNames={{ A: teamAName, B: teamBName }}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {/* 14 INTERACTIVE 3D GAMES (Single Active WebGL Viewport) */}
          {tab === 'race3d' && (
            <Race3DGame
              language={language}
              numeralMode={numeralMode}
              racers={racers}
              setRacers={setRacers}
              raceTarget={raceTarget}
              setRaceTarget={setRaceTarget}
              newRacerName={newRacerName}
              setNewRacerName={setNewRacerName}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              questions={activeGameQuestions}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'wheel3d' && (
            <Wheel3DGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'quizstage3d' && (
            <QuizStage3DGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'basket3d' && (
            <Basket3DGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'soccer3d' && (
            <Soccer3DGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'bowling3d' && (
            <Bowling3DGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'archery3d' && (
            <Archery3DGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'whack3d' && (
            <Whack3DGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'memory3d' && (
            <Memory3DGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'spacehop3d' && (
            <SpaceHop3DGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'claw3d' && (
            <Claw3DGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'dice3d' && (
            <Dice3DGame
              language={language}
              numeralMode={numeralMode}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              questions={activeGameQuestions}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'treasure3d' && (
            <Treasure3DGame
              language={language}
              numeralMode={numeralMode}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              questions={activeGameQuestions}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {tab === 'pop3d' && (
            <Pop3DGame
              language={language}
              numeralMode={numeralMode}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              questions={activeGameQuestions}
              onOpenQuestionManager={openQuestionManager}
            />
          )}

          {/* 4 NEW INTERACTIVE CLASSROOM GAMES */}
          {tab === 'carrace' && (
            <CarRaceGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}
          {tab === 'monstertap' && (
            <MonsterTapGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}
          {tab === 'teambattle' && (
            <TeamBattleGame
              language={language}
              numeralMode={numeralMode}
              questions={activeGameQuestions}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
              onOpenQuestionManager={openQuestionManager}
            />
          )}
          {tab === 'sorting' && (
            <SortingArenaGame
              language={language}
              numeralMode={numeralMode}
              onCelebrate={onCelebrate}
              onAwardPoints={onAwardPoints}
            />
          )}

          {/* CUSTOM QUESTION BANK MANAGER FOR ALL GAMES */}
          {tab === 'questions' && (
            <div className="max-w-4xl mx-auto space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-sky-500/15 to-indigo-500/15 border border-emerald-300 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <ListChecks className="w-5 h-5 text-emerald-600" />
                    <span>
                      {language === 'ar'
                        ? 'بنك ومُدخِل الأسئلة الذكي — يغذي كل الألعاب التفاعلية و 3D'
                        : 'Smart Question Bank — Powers All Interactive & 3D Games'}
                    </span>
                  </h3>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                    {language === 'ar'
                      ? 'ارفع أي ملف أو ولّد بالذكاء الاصطناعي أو الصق نصاً أو احفظ بنوكاً للأوفلاين لتعمل فوراً في من سيربح المليون وشد الحبل وكل الألعاب!'
                      : 'Upload files, generate with AI, smart-paste text, or save offline banks — instantly ready across Millionaire, Tug of War, and all games!'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
                  <button
                    type="button"
                    onClick={() => setTab('millionaire')}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-xs"
                  >
                    👑 {language === 'ar' ? 'من سيربح المليون' : 'Millionaire'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('tugofwar')}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs"
                  >
                    🪢 {language === 'ar' ? 'شد الحبل' : 'Tug of War'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('quizstage3d')}
                    className="px-3 py-1.5 rounded-xl bg-sky-600 text-white hover:bg-sky-700 shadow-xs"
                  >
                    🎭 {language === 'ar' ? 'مسرح المسابقات 3D' : 'Quiz Stage 3D'}
                  </button>
                </div>
              </div>

              {qFormNotice && (
                <div className="px-4 py-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-400 text-emerald-800 dark:text-emerald-200 text-xs font-extrabold">
                  {qFormNotice}
                </div>
              )}

              <SmartQuestionImporterPanel
                language={language}
                numeralMode={numeralMode}
                isOnline={isOnline}
                subject={qFormSubject}
                setSubject={setQFormSubject}
                categoryTag={qImportTag}
                setCategoryTag={setQImportTag}
                activeQuestions={customQuestions}
                onApplyQuestions={(imported, mode) => {
                  setCustomQuestions((prev) =>
                    mode === 'replace' ? imported : [...imported, ...prev]
                  );
                }}
                onNotify={(msg) => setQFormNotice(msg)}
              />

              {/* Add Single Question Form */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-sky-600" />
                      <span>{language === 'ar' ? 'إضافة سؤال جديد للألعاب' : 'Add New Question'}</span>
                    </span>
                    <select
                      value={qFormSubject}
                      onChange={(e) => setQFormSubject(e.target.value as QuestionSubject)}
                      className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
                    >
                      {(Object.keys(SUBJECT_LABELS) as QuestionSubject[]).map((subj) => (
                        <option key={subj} value={subj}>
                          {SUBJECT_LABELS[subj].badge} {language === 'ar' ? SUBJECT_LABELS[subj].ar : SUBJECT_LABELS[subj].en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    value={qFormPrompt}
                    onChange={(e) => setQFormPrompt(e.target.value)}
                    placeholder={language === 'ar' ? 'اكتبي نص السؤال هنا...' : 'Type your question prompt...'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-bold outline-none focus:ring-2 focus:ring-sky-500"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { val: qFormOpt1, set: setQFormOpt1, idx: 0 },
                      { val: qFormOpt2, set: setQFormOpt2, idx: 1 },
                      { val: qFormOpt3, set: setQFormOpt3, idx: 2 },
                      { val: qFormOpt4, set: setQFormOpt4, idx: 3 },
                    ].map((item) => (
                      <div
                        key={item.idx}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border ${
                          qFormAnswerIdx === item.idx
                            ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950'
                        }`}
                      >
                        <input
                          type="radio"
                          name="correct-q-opt"
                          checked={qFormAnswerIdx === item.idx}
                          onChange={() => setQFormAnswerIdx(item.idx)}
                          className="accent-emerald-600 cursor-pointer"
                          title={language === 'ar' ? 'تحديد كإجابة صحيحة' : 'Mark as correct answer'}
                        />
                        <input
                          type="text"
                          value={item.val}
                          onChange={(e) => item.set(e.target.value)}
                          placeholder={`${language === 'ar' ? 'خيار' : 'Option'} ${item.idx + 1}`}
                          className="flex-1 min-w-0 bg-transparent text-xs font-bold outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const prompt = qFormPrompt.trim();
                      const rawOpts = [qFormOpt1, qFormOpt2, qFormOpt3, qFormOpt4]
                        .map((s) => s.trim())
                        .filter(Boolean);
                      if (!prompt || rawOpts.length < 2) {
                        setQFormNotice(language === 'ar' ? 'يرجى كتابة السؤال وخيارين على الأقل.' : 'Please enter a question and at least 2 options.');
                        return;
                      }
                      const created: CustomGameQuestion = {
                        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                        subject: qFormSubject,
                        qAr: prompt,
                        qEn: prompt,
                        options: rawOpts,
                        answerIdx: Math.min(qFormAnswerIdx, rawOpts.length - 1),
                      };
                      setCustomQuestions((prev) => [created, ...prev]);
                      setQFormPrompt('');
                      setQFormOpt1('');
                      setQFormOpt2('');
                      setQFormOpt3('');
                      setQFormOpt4('');
                      setQFormAnswerIdx(0);
                      soundEngine.playCheck();
                      setQFormNotice(language === 'ar' ? '✓ تمت إضافة السؤال وتفعيله في كل الألعاب 3D!' : '✓ Question added & active across all 3D games!');
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:brightness-105 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{language === 'ar' ? 'حفظ السؤال في بنك الألعاب' : 'Save Question to 3D Games'}</span>
                  </button>
                </div>

                {/* Bulk Import Box */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
                  <div className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-emerald-600" />
                    <span>{language === 'ar' ? 'استيراد سريع لعدة أسئلة دفعة واحدة' : 'Quick Bulk Question Importer'}</span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {language === 'ar'
                      ? 'سطر لكل سؤال: السؤال | الخيار1 | الخيار2 | الخيار3 | الخيار4 | رقم الإجابة الصحيحة (١-٤)'
                      : 'One per line: Question | Opt1 | Opt2 | Opt3 | Opt4 | CorrectNumber(1-4)'}
                  </p>
                  <textarea
                    rows={5}
                    value={qFormBulkText}
                    onChange={(e) => setQFormBulkText(e.target.value)}
                    placeholder={
                      language === 'ar'
                        ? 'ما عاصمة مصر؟ | الإسكندرية | القاهرة | أسوان | الأقصر | 2\nكم ناتج ٩ × ٤ ؟ | 32 | 36 | 40 | 28 | 2'
                        : 'Capital of Egypt? | Alexandria | Cairo | Aswan | Luxor | 2'
                    }
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const parsed = parseBulkQuestionsText(qFormBulkText, qFormSubject);
                        if (parsed.length === 0) {
                          setQFormNotice(language === 'ar' ? 'تأكدي من فصل السؤال والخيارات بعلامة |' : 'Separate question & options with |');
                          return;
                        }
                        setCustomQuestions((prev) => [...parsed, ...prev]);
                        setQFormBulkText('');
                        soundEngine.playStar();
                        setQFormNotice(
                          language === 'ar'
                            ? `✓ تم استيراد ${parsed.length} أسئلة بنجاح لجميع الألعاب 3D!`
                            : `✓ Imported ${parsed.length} questions to all 3D games!`
                        );
                      }}
                      className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'استيراد الأسئلة' : 'Import All'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomQuestions(DEFAULT_GAME_QUESTIONS);
                        soundEngine.playClick();
                        setQFormNotice(language === 'ar' ? 'تمت استعادة الأسئلة الافتراضية.' : 'Restored default questions.');
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'استعادة الافتراضي' : 'Reset Defaults'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Filter & Question List */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                    <button
                      type="button"
                      onClick={() => setActiveSubjectFilter('all')}
                      className={`px-2.5 py-1 rounded-lg border ${
                        activeSubjectFilter === 'all'
                          ? 'bg-sky-600 text-white border-sky-700'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {language === 'ar' ? 'الكل' : 'All'} ({formatNum(customQuestions.length, numeralMode)})
                    </button>
                    {(Object.keys(SUBJECT_LABELS) as QuestionSubject[]).map((subj) => {
                      const count = customQuestions.filter((q) => q.subject === subj).length;
                      return (
                        <button
                          key={subj}
                          type="button"
                          onClick={() => setActiveSubjectFilter(subj)}
                          className={`px-2.5 py-1 rounded-lg border ${
                            activeSubjectFilter === subj
                              ? 'bg-sky-600 text-white border-sky-700'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {SUBJECT_LABELS[subj].badge} {language === 'ar' ? SUBJECT_LABELS[subj].ar : SUBJECT_LABELS[subj].en} ({formatNum(count, numeralMode)})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pe-1">
                  {activeGameQuestions.map((q) => {
                    const meta = SUBJECT_LABELS[q.subject] || SUBJECT_LABELS.general;
                    return (
                      <div
                        key={q.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="text-[10px] font-extrabold text-sky-700 dark:text-sky-300">
                            {meta.badge} {language === 'ar' ? meta.ar : meta.en}
                          </div>
                          <div className="text-xs font-black text-slate-900 dark:text-white">
                            {language === 'ar' ? q.qAr : q.qEn}
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {q.options.map((opt, oi) => (
                              <span
                                key={oi}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                  oi === q.answerIdx
                                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border border-emerald-400'
                                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                {oi === q.answerIdx ? '✓ ' : ''}{opt}
                              </span>
                            ))}
                          </div>
                        </div>
                        {customQuestions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setCustomQuestions((prev) => prev.filter((item) => item.id !== q.id));
                              soundEngine.playClick();
                            }}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950/40 shrink-0"
                            title={language === 'ar' ? 'حذف السؤال' : 'Delete Question'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 12. RIDDLES & BRAIN BREAKS */}
          {tab === 'riddles' && (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold">
                <button
                  type="button"
                  onClick={() => setRiddleMode('riddle')}
                  className={`px-4 py-2 rounded-xl border ${
                    riddleMode === 'riddle'
                      ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {language === 'ar' ? '💡 فوازير الذكاء' : '💡 Smart Riddles'}
                </button>
                <button
                  type="button"
                  onClick={() => setRiddleMode('break')}
                  className={`px-4 py-2 rounded-xl border ${
                    riddleMode === 'break'
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {language === 'ar' ? '⚡ استراحة حركية ١٥ث' : '⚡ 15s Brain Break'}
                </button>
              </div>

              {riddleMode === 'riddle' && currentRiddle ? (
                <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-amber-300 dark:border-amber-700 shadow-lg text-center space-y-4">
                  <div className="text-xs font-bold text-amber-600 dark:text-amber-400 font-mono-num">
                    {language === 'ar' ? 'فزورة' : 'Riddle'} {formatNum((riddleIdx % RIDDLE_BANK.length) + 1, numeralMode)} / {formatNum(RIDDLE_BANK.length, numeralMode)}
                  </div>
                  <h3 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white leading-relaxed">
                    {language === 'ar' ? currentRiddle.qAr : currentRiddle.qEn}
                  </h3>

                  {riddleShowHint && (
                    <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-xs sm:text-sm font-bold text-sky-800 dark:text-sky-200">
                      💡 {language === 'ar' ? 'تلميح:' : 'Hint:'} {language === 'ar' ? currentRiddle.hintAr : currentRiddle.hintEn}
                    </div>
                  )}

                  {riddleShowAns && (
                    <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-400 text-lg sm:text-xl font-black text-emerald-700 dark:text-emerald-200">
                      {language === 'ar' ? currentRiddle.ansAr : currentRiddle.ansEn}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRiddleShowHint((v) => !v);
                        soundEngine.playClick();
                      }}
                      className="px-3.5 py-2 rounded-xl bg-sky-100 dark:bg-sky-900/50 text-sky-800 dark:text-sky-200 text-xs font-extrabold"
                    >
                      💡 {language === 'ar' ? 'تلميح' : 'Hint'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRiddleShowAns(true);
                        soundEngine.playCheck();
                      }}
                      className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'اكشف الإجابة' : 'Reveal Answer'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRiddleShowAns(true);
                        soundEngine.playStar();
                        onCelebrate();
                        onAwardPoints?.(15, true, language === 'ar' ? '💡 حل الفزورة! (+١٥)' : '💡 Riddle Solved! (+15)');
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold"
                    >
                      +15 ⭐ {language === 'ar' ? 'إجابة صحيحة' : 'Student Solved!'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRiddleIdx((i) => (i + 1) % RIDDLE_BANK.length);
                        setRiddleShowHint(false);
                        setRiddleShowAns(false);
                      }}
                      className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-extrabold"
                    >
                      {language === 'ar' ? 'فزورة تالية ◀' : 'Next Riddle ▶'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-300 dark:border-emerald-700 shadow-lg text-center space-y-4">
                  <div className="text-5xl">{currentBreak.emoji}</div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    {language === 'ar' ? currentBreak.titleAr : currentBreak.titleEn}
                  </h3>
                  <p className="text-sm sm:text-base font-bold text-slate-600 dark:text-slate-300">
                    {language === 'ar' ? currentBreak.descAr : currentBreak.descEn}
                  </p>
                  <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-num">
                    <Timer className={`w-5 h-5 ${breakTimer <= 5 && breakRunning ? 'text-rose-500' : 'text-emerald-600'}`} />
                    <span className="text-2xl font-black text-slate-900 dark:text-white">
                      {formatNum(breakTimer, numeralMode)}s
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBreakTimer(15);
                        setBreakRunning(true);
                        soundEngine.playWhistle();
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{breakRunning ? (language === 'ar' ? 'إعادة المؤقت' : 'Restart 15s') : language === 'ar' ? 'ابدأ ١٥ ثانية' : 'Start 15s'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playStar();
                        onCelebrate();
                        onAwardPoints?.(10, true, language === 'ar' ? '⚡ نشاط كسر الروتين (+١٠)' : '⚡ Brain Break Complete (+10)');
                      }}
                      className="px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-extrabold"
                    >
                      +10 🎉 {language === 'ar' ? 'تحفيز الفصل' : 'Award Class'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBreakIdx((i) => (i + 1) % BRAIN_BREAK_CARDS.length);
                        setBreakTimer(15);
                        setBreakRunning(false);
                      }}
                      className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-extrabold"
                    >
                      {language === 'ar' ? 'نشاط آخر ◀' : 'Next Activity ▶'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 13. AR / EN WORD GUESS PUZZLE */}
          {tab === 'wordguess' && currentWord && (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                <span className="text-rose-600 font-mono-num">
                  ❤️ {language === 'ar' ? 'المحاولات المتبقية:' : 'Lives:'} {formatNum(Math.max(0, 6 - wrongWordGuesses.length), numeralMode)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setWordIdx((i) => (i + 1) % wordList.length);
                    setGuessedLetters([]);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-sky-600 text-white"
                >
                  {language === 'ar' ? 'كلمة تالية ◀' : 'Next Word ▶'}
                </button>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-indigo-200 dark:border-slate-700 shadow-md text-center space-y-4">
                <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  💡 {language === 'ar' ? currentWord.hintAr : currentWord.hintEn}
                </div>

                {/* Letter Slots */}
                <div
                  dir={currentWord.lang === 'ar' ? 'rtl' : 'ltr'}
                  className="flex flex-wrap items-center justify-center gap-2 py-2"
                >
                  {wordChars.map((ch, idx) => {
                    const show = ch === ' ' || guessedLetters.includes(ch) || isWordLost;
                    return (
                      <div
                        key={idx}
                        className={`w-10 h-12 sm:w-12 sm:h-14 rounded-xl border-2 flex items-center justify-center text-xl sm:text-2xl font-black transition-all ${
                          isWordSolved
                            ? 'bg-emerald-100 dark:bg-emerald-900/50 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                            : show
                            ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-400 text-slate-900 dark:text-white'
                            : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-transparent'
                        }`}
                      >
                        {show ? ch : '؟'}
                      </div>
                    );
                  })}
                </div>

                {isWordSolved && (
                  <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 font-black text-sm">
                    {language === 'ar' ? '🎉 أحسنتم! اكتشفتم الكلمة الصحيحة! +٢٠' : '🎉 Awesome! Word Solved! +20'}
                  </div>
                )}
                {isWordLost && (
                  <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 font-black text-sm">
                    {language === 'ar' ? `الكلمة كانت: ${currentWord.word}` : `Word was: ${currentWord.word}`}
                  </div>
                )}

                {/* On-Screen Letter Pad */}
                <div
                  dir={currentWord.lang === 'ar' ? 'rtl' : 'ltr'}
                  className="flex flex-wrap items-center justify-center gap-1.5 pt-2"
                >
                  {(currentWord.lang === 'ar' ? AR_KEYBOARD : EN_KEYBOARD).map((letter) => {
                    const used = guessedLetters.includes(letter);
                    const hit = used && wordChars.includes(letter);
                    return (
                      <button
                        key={letter}
                        type="button"
                        disabled={used || isWordSolved || isWordLost}
                        onClick={() => {
                          const next = [...guessedLetters, letter];
                          setGuessedLetters(next);
                          if (wordChars.includes(letter)) {
                            soundEngine.playCheck();
                            const done = wordChars.every((ch) => ch === ' ' || next.includes(ch));
                            if (done) {
                              onCelebrate();
                              onAwardPoints?.(20, true, `🔤 ${currentWord.word} (+20)`);
                            }
                          } else {
                            soundEngine.playGentleWrong();
                            if (next.filter((x) => !wordChars.includes(x)).length >= 6) {
                              onAwardPoints?.(0, false, language === 'ar' ? 'انتهت المحاولات — جرب كلمة أخرى' : 'Out of tries!');
                            }
                          }
                        }}
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg text-sm font-black border transition-all ${
                          hit
                            ? 'bg-emerald-500 text-white border-emerald-600'
                            : used
                            ? 'bg-rose-100 dark:bg-rose-950/50 text-rose-400 border-rose-200 dark:border-rose-900 opacity-50'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 hover:bg-sky-100 dark:hover:bg-sky-900/50 active:scale-95'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Teacher Custom Word Adder */}
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={customWord}
                  onChange={(e) => setCustomWord(e.target.value)}
                  placeholder={language === 'ar' ? 'أضف كلمة للدرس (عربي/إنجليزي)...' : 'Add lesson word...'}
                  className="flex-1 min-w-[140px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs outline-none"
                />
                <input
                  type="text"
                  value={customHint}
                  onChange={(e) => setCustomHint(e.target.value)}
                  placeholder={language === 'ar' ? 'تلميح قصير...' : 'Short hint...'}
                  className="flex-1 min-w-[120px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = customWord.trim();
                    if (clean.length < 2) return;
                    const isAr = /[\u0600-\u06FF]/.test(clean);
                    const normalized = isAr ? clean : clean.toUpperCase();
                    const nextList = [
                      ...wordList,
                      {
                        word: normalized,
                        hintAr: customHint.trim() || 'كلمة من درس اليوم',
                        hintEn: customHint.trim() || 'Lesson vocabulary word',
                        lang: isAr ? ('ar' as const) : ('en' as const),
                      },
                    ];
                    setWordList(nextList);
                    setWordIdx(nextList.length - 1);
                    setGuessedLetters([]);
                    setCustomWord('');
                    setCustomHint('');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'إضافة وتشغيل' : 'Add & Play'}</span>
                </button>
              </div>
            </div>
          )}

          {/* 1. QUIZ MCQ */}
          {tab === 'quiz' && currentQuiz && (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-500 font-mono-num">
                <div className="flex items-center gap-2">
                  <span>
                    {language === 'ar' ? 'سؤال' : 'Question'} {formatNum((quizIdx % effectiveQuizBank.length) + 1, numeralMode)} / {formatNum(effectiveQuizBank.length, numeralMode)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setUseCustomBankInClassic((v) => !v);
                      setQuizIdx(0);
                      setQuizPicked(null);
                      setQuizFeedback(null);
                    }}
                    className={`px-2 py-0.5 rounded-lg border text-[11px] font-extrabold ${
                      useCustomBankInClassic
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300'
                        : 'bg-white dark:bg-slate-900 border-slate-300 text-slate-500'
                    }`}
                  >
                    📚 {language === 'ar' ? `بنك الأسئلة: ${useCustomBankInClassic ? 'مفعّل' : 'متوقف'}` : `Custom Bank: ${useCustomBankInClassic ? 'ON' : 'OFF'}`}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setQuizIdx((i) => (i + 1) % effectiveQuizBank.length);
                    setQuizPicked(null);
                    setQuizFeedback(null);
                  }}
                  className="px-3 py-1 rounded-xl bg-sky-600 text-white"
                >
                  {language === 'ar' ? 'السؤال التالي ◀' : 'Next Question ▶'}
                </button>
              </div>
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-sky-200 dark:border-slate-700 shadow-md text-center space-y-4">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {language === 'ar' ? currentQuiz.qAr : currentQuiz.qEn}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQuiz.options.map((opt, idx) => {
                    const isPicked = quizPicked === idx;
                    const isRight = idx === currentQuiz.answerIdx;
                    const cls =
                      quizPicked === null
                        ? 'bg-slate-50 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-900/40 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                        : isRight
                        ? 'bg-emerald-100 dark:bg-emerald-900/50 border-emerald-500 text-emerald-900 dark:text-emerald-100 ring-2 ring-emerald-400'
                        : isPicked
                        ? 'bg-rose-100 dark:bg-rose-900/40 border-rose-400 text-rose-800 dark:text-rose-200'
                        : 'bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 opacity-60';
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          if (quizPicked !== null && quizPicked === currentQuiz.answerIdx) return;
                          setQuizPicked(idx);
                          if (idx === currentQuiz.answerIdx) {
                            soundEngine.playCheck();
                            onCelebrate();
                            const msg = language === 'ar' ? 'أحسنت! إجابة صحيحة 🌟 +15' : 'Bravo! Correct Answer 🌟 +15';
                            setQuizFeedback({ ok: true, text: msg });
                            onAwardPoints?.(15, true, msg);
                          } else {
                            soundEngine.playGentleWrong();
                            const msg = language === 'ar' ? 'محاولة جميلة! جرّب خياراً آخر 💪' : 'Nice try! Try another option 💪';
                            setQuizFeedback({ ok: false, text: msg });
                            onAwardPoints?.(0, false, msg);
                          }
                        }}
                        className={`p-4 rounded-xl border-2 font-extrabold text-base sm:text-lg transition-all active:scale-95 ${cls}`}
                      >
                        {formatNum(opt, numeralMode)}
                      </button>
                    );
                  })}
                </div>
                {quizFeedback && (
                  <div
                    className={`px-4 py-2 rounded-xl text-sm font-extrabold ${
                      quizFeedback.ok
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200'
                    }`}
                  >
                    {quizFeedback.text}
                  </div>
                )}
              </div>
              {/* Custom teacher question builder (syncs directly with Shared Question Bank) */}
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
                <input
                  type="text"
                  value={newQuizQ}
                  onChange={(e) => setNewQuizQ(e.target.value)}
                  placeholder={language === 'ar' ? 'أضف سؤالاً مخصصاً (يعمل في جميع الألعاب)...' : 'Add custom question (syncs to all games)...'}
                  className="flex-1 min-w-[160px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
                />
                <input
                  type="text"
                  value={newQuizOpts}
                  onChange={(e) => setNewQuizOpts(e.target.value)}
                  placeholder={language === 'ar' ? 'الخيارات مفصولة بفاصلة: أ,ب,ج,د' : 'Options comma-separated'}
                  className="flex-1 min-w-[160px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
                />
                <select
                  value={newQuizAns}
                  onChange={(e) => setNewQuizAns(Number(e.target.value))}
                  className="px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                >
                  {[0, 1, 2, 3].map((i) => (
                    <option key={i} value={i}>
                      {language === 'ar' ? `الصحيح #${i + 1}` : `Correct #${i + 1}`}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const opts = newQuizOpts.split(',').map((s) => s.trim()).filter(Boolean);
                    if (!newQuizQ.trim() || opts.length < 2) return;
                    const ansIdx = Math.min(newQuizAns, opts.length - 1);
                    const created: QuizQuestion = {
                      id: `cq-${Date.now()}`,
                      subject: 'math',
                      qAr: newQuizQ.trim(),
                      qEn: newQuizQ.trim(),
                      options: opts,
                      answerIdx: ansIdx,
                    };
                    setQuizBank((prev) => [...prev, created]);
                    setCustomQuestions((prev) => [
                      {
                        id: created.id,
                        subject: 'general',
                        qAr: created.qAr,
                        qEn: created.qEn,
                        options: created.options,
                        answerIdx: created.answerIdx,
                      },
                      ...prev,
                    ]);
                    setQuizIdx(0);
                    setUseCustomBankInClassic(true);
                    setQuizPicked(null);
                    setQuizFeedback(null);
                    setNewQuizQ('');
                    setNewQuizOpts('');
                    soundEngine.playCheck();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'إضافة وحفظ' : 'Add & Save'}</span>
                </button>
              </div>
            </div>
          )}

          {/* 2. TRUE / FALSE */}
          {tab === 'truefalse' && currentTf && (
            <div className="max-w-xl mx-auto space-y-5 text-center">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-500 font-mono-num">
                <div className="flex items-center gap-2">
                  <span>
                    {formatNum((tfIdx % effectiveTfBank.length) + 1, numeralMode)} / {formatNum(effectiveTfBank.length, numeralMode)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setUseCustomBankInClassic((v) => !v);
                      setTfIdx(0);
                      setTfPicked(null);
                    }}
                    className={`px-2 py-0.5 rounded-lg border text-[11px] font-extrabold ${
                      useCustomBankInClassic
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300'
                        : 'bg-white dark:bg-slate-900 border-slate-300 text-slate-500'
                    }`}
                  >
                    📚 {language === 'ar' ? `بنك الأسئلة: ${useCustomBankInClassic ? 'مفعّل' : 'متوقف'}` : `Custom Bank: ${useCustomBankInClassic ? 'ON' : 'OFF'}`}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTfIdx((i) => (i + 1) % effectiveTfBank.length);
                    setTfPicked(null);
                  }}
                  className="px-3 py-1 rounded-xl bg-sky-600 text-white"
                >
                  {language === 'ar' ? 'التالي ◀' : 'Next ▶'}
                </button>
              </div>
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-indigo-200 dark:border-slate-700 shadow-lg space-y-5">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {language === 'ar' ? currentTf.qAr : currentTf.qEn}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setTfPicked(true);
                      if (currentTf.isTrue) {
                        soundEngine.playCheck();
                        onCelebrate();
                        onAwardPoints?.(10, true, language === 'ar' ? 'إجابة صحيحة ✓' : 'Correct ✓');
                      } else {
                        soundEngine.playGentleWrong();
                        onAwardPoints?.(0, false, language === 'ar' ? 'حاول مجدداً' : 'Try again');
                      }
                    }}
                    className="py-5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xl font-black shadow-lg active:scale-95 transition-transform"
                  >
                    ✓ {language === 'ar' ? 'صح' : 'True'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTfPicked(false);
                      if (!currentTf.isTrue) {
                        soundEngine.playCheck();
                        onCelebrate();
                        onAwardPoints?.(10, true, language === 'ar' ? 'إجابة صحيحة ✗' : 'Correct ✗');
                      } else {
                        soundEngine.playGentleWrong();
                        onAwardPoints?.(0, false, language === 'ar' ? 'حاول مجدداً' : 'Try again');
                      }
                    }}
                    className="py-5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white text-xl font-black shadow-lg active:scale-95 transition-transform"
                  >
                    ✗ {language === 'ar' ? 'خطأ' : 'False'}
                  </button>
                </div>
                {tfPicked !== null && (
                  <div
                    className={`p-3 rounded-xl text-sm font-bold ${
                      tfPicked === currentTf.isTrue
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200'
                    }`}
                  >
                    {tfPicked === currentTf.isTrue ? '🎉 ' : '💡 '}
                    {language === 'ar' ? currentTf.explainAr : currentTf.explainEn}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. SEQUENCE ORDERING */}
          {tab === 'sequence' && currentSeq && (
            <div className="max-w-2xl mx-auto space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  {language === 'ar' ? currentSeq.titleAr : currentSeq.titleEn}
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => initSequence(seqIdx)}
                    className="px-3 py-1 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'إعادة' : 'Reset'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => initSequence(seqIdx + 1)}
                    className="px-3 py-1 rounded-xl bg-sky-600 text-white text-xs font-bold"
                  >
                    {language === 'ar' ? 'التحدي التالي ◀' : 'Next Challenge ▶'}
                  </button>
                </div>
              </div>

              {/* Target ordered slots */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-dashed border-sky-300 dark:border-slate-700 min-h-[84px] flex flex-wrap items-center justify-center gap-2.5">
                {seqPicked.length === 0 && (
                  <span className="text-xs font-bold text-slate-400">
                    {language === 'ar' ? 'اضغط على البطاقات بالأسفل بالترتيب الصحيح...' : 'Click cards below in the correct order...'}
                  </span>
                )}
                {seqPicked.map((item, idx) => (
                  <span
                    key={idx}
                    className="px-4 py-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 border-2 border-emerald-500 text-emerald-900 dark:text-emerald-100 font-black text-base shadow-sm"
                  >
                    {formatNum(item, numeralMode)}
                  </span>
                ))}
              </div>

              {/* Remaining pool */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                {seqPool.map((item, idx) => (
                  <button
                    key={`${item}-${idx}`}
                    type="button"
                    onClick={() => {
                      const expected = currentSeq.orderedItems[seqPicked.length];
                      if (item === expected) {
                        soundEngine.playCheck();
                        const nextPicked = [...seqPicked, item];
                        const nextPool = seqPool.filter((_, pIdx) => pIdx !== idx);
                        setSeqPicked(nextPicked);
                        setSeqPool(nextPool);
                        setSeqStatus(nextPool.length === 0 ? 'won' : 'playing');
                        if (nextPool.length === 0) {
                          onCelebrate();
                          onAwardPoints?.(20, true, language === 'ar' ? 'ترتيب عبقري! +20' : 'Perfect Sequence! +20');
                        }
                      } else {
                        soundEngine.playGentleWrong();
                        setSeqStatus('wrong');
                        onAwardPoints?.(0, false, language === 'ar' ? 'ابحث عن الخطوة التالية الصحيحة' : 'Look for the next item in order');
                      }
                    }}
                    className="px-5 py-3 rounded-2xl bg-white dark:bg-slate-900 border-2 border-sky-400 hover:bg-sky-50 dark:hover:bg-sky-900/40 font-black text-lg text-slate-800 dark:text-slate-100 shadow-md active:scale-95 transition-transform"
                  >
                    {formatNum(item, numeralMode)}
                  </button>
                ))}
              </div>

              {seqStatus === 'won' && (
                <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 font-black text-center">
                  🎉 {language === 'ar' ? 'أحسنت! تم الترتيب بنجاح ١٠٠٪!' : 'Awesome! 100% Ordered!'}
                </div>
              )}
              {seqStatus === 'wrong' && (
                <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 font-bold text-center text-xs">
                  💡 {language === 'ar' ? 'ليس هذا الترتيب بعد — جرّب البطاقة المناسبة التالية!' : 'Not that one yet — try the next expected card!'}
                </div>
              )}
            </div>
          )}

          {/* 4. PATTERN COMPLETION */}
          {tab === 'pattern' && currentPat && (
            <div className="max-w-xl mx-auto space-y-5 text-center">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>{language === 'ar' ? currentPat.qAr : currentPat.qEn}</span>
                <button
                  type="button"
                  onClick={() => {
                    setPatIdx((i) => (i + 1) % PATTERN_CHALLENGES.length);
                    setPatPicked(null);
                  }}
                  className="px-3 py-1 rounded-xl bg-sky-600 text-white"
                >
                  {language === 'ar' ? 'نمط آخر ◀' : 'Next Pattern ▶'}
                </button>
              </div>
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-violet-200 dark:border-slate-700 shadow-lg space-y-5">
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {currentPat.sequence.map((item, idx) => (
                    <div
                      key={idx}
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black border-2 ${
                        item === '؟'
                          ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-600 animate-pulse'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {item === '؟' && patPicked === currentPat.answer ? formatNum(currentPat.answer, numeralMode) : formatNum(item, numeralMode)}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {currentPat.choices.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => {
                        setPatPicked(ch);
                        if (ch === currentPat.answer) {
                          soundEngine.playCheck();
                          onCelebrate();
                          onAwardPoints?.(15, true, language === 'ar' ? 'أكملت النمط! +15' : 'Pattern Complete! +15');
                        } else {
                          soundEngine.playGentleWrong();
                          onAwardPoints?.(0, false, language === 'ar' ? 'فكّر في التكرار وجرب ثانية' : 'Check the repeating rule');
                        }
                      }}
                      className={`py-3 rounded-xl border-2 text-xl font-black transition-all active:scale-95 ${
                        patPicked === ch
                          ? ch === currentPat.answer
                            ? 'bg-emerald-500 text-white border-emerald-600'
                            : 'bg-rose-500 text-white border-rose-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-violet-50'
                      }`}
                    >
                      {formatNum(ch, numeralMode)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. MYSTERY SURPRISE BOXES */}
          {tab === 'boxes' && (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {language === 'ar' ? '🎁 اختر صندوق مفاجآت للفصل!' : '🎁 Pick a Mystery Surprise Box!'}
                </h3>
                <button
                  type="button"
                  onClick={initBoxes}
                  className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'إغلاق وخلط الصناديق' : 'Shuffle Boxes'}</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {boxes.map((box, idx) => (
                  <button
                    key={box.id}
                    type="button"
                    disabled={box.opened}
                    onClick={() => {
                      soundEngine.playStar();
                      onCelebrate();
                      setBoxes((prev) => prev.map((b) => (b.id === box.id ? { ...b, opened: true } : b)));
                      const label = language === 'ar' ? box.reward.labelAr : box.reward.labelEn;
                      onAwardPoints?.(box.reward.points, true, `${box.reward.emoji} ${label}`);
                    }}
                    className={`h-28 sm:h-32 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all shadow-md ${
                      box.opened
                        ? 'bg-gradient-to-br from-amber-100 to-yellow-50 dark:from-amber-950/60 dark:to-slate-900 border-amber-400'
                        : 'bg-gradient-to-br from-rose-500 via-pink-500 to-orange-500 border-white/60 text-white hover:scale-105 active:scale-95 cursor-pointer'
                    }`}
                  >
                    {box.opened ? (
                      <>
                        <span className="text-3xl">{box.reward.emoji}</span>
                        <span className="text-xs sm:text-sm font-black text-amber-900 dark:text-amber-200 px-2 text-center">
                          {language === 'ar' ? box.reward.labelAr : box.reward.labelEn}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-3xl">🎁</span>
                        <span className="text-lg font-black font-mono-num">#{formatNum(idx + 1, numeralMode)}</span>
                      </>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 6. TIMED BLITZ CHALLENGE */}
          {tab === 'timed' && (
            <div className="max-w-lg mx-auto space-y-5 text-center">
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs font-extrabold">
                <button
                  type="button"
                  onClick={() => setBlitzMode('math')}
                  className={`px-3 py-1 rounded-xl border ${
                    blitzMode === 'math'
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  🔢 {language === 'ar' ? 'حساب سريع' : 'Quick Math'}
                </button>
                <button
                  type="button"
                  onClick={() => setBlitzMode('custom')}
                  className={`px-3 py-1 rounded-xl border ${
                    blitzMode === 'custom'
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  📚 {language === 'ar' ? `بنك الأسئلة (${formatNum(activeGameQuestions.length, numeralMode)})` : `Question Bank (${formatNum(activeGameQuestions.length, numeralMode)})`}
                </button>
              </div>

              <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="text-sm font-black font-mono-num text-rose-600">
                  ⏱ {formatNum(blitzTimeLeft, numeralMode)}s
                </div>
                <div className="text-sm font-black font-mono-num text-emerald-600">
                  🏆 {language === 'ar' ? 'النتيجة:' : 'Score:'} {formatNum(blitzScore, numeralMode)}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBlitzTimeLeft(roundSeconds);
                    setBlitzScore(0);
                    setBlitzQuestion(generateTimedQuestion());
                    setBlitzCustomIdx(0);
                    setBlitzFeedback(null);
                    setBlitzActive(true);
                  }}
                  className="px-4 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold"
                >
                  {blitzActive
                    ? language === 'ar'
                      ? 'إعادة'
                      : 'Restart'
                    : language === 'ar'
                    ? `ابدأ ${formatNum(roundSeconds, numeralMode)} ثانية!`
                    : `Start ${roundSeconds}s!`}
                </button>
              </div>

              {blitzMode === 'custom' && activeGameQuestions.length > 0 ? (
                (() => {
                  const bq = activeGameQuestions[blitzCustomIdx % activeGameQuestions.length];
                  return (
                    <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-300 dark:border-slate-700 shadow-xl space-y-5">
                      <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                        {language === 'ar' ? bq.qAr : bq.qEn}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {bq.options.map((opt, oi) => (
                          <button
                            key={oi}
                            type="button"
                            disabled={!blitzActive}
                            onClick={() => {
                              if (oi === bq.answerIdx) {
                                soundEngine.playCheck();
                                setBlitzFeedback('ok');
                                setBlitzScore((s) => s + 10);
                                onAwardPoints?.(10, true, language === 'ar' ? 'سرعة وذكاء! +10' : 'Speedy Answer! +10');
                                setBlitzCustomIdx((i) => i + 1);
                              } else {
                                soundEngine.playGentleWrong();
                                setBlitzFeedback('err');
                                onAwardPoints?.(0, false, language === 'ar' ? 'ركز وجرب التالية' : 'Keep going!');
                              }
                            }}
                            className="py-3.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 disabled:opacity-50 text-base sm:text-lg font-black border-2 border-slate-200 dark:border-slate-700 active:scale-95 transition-transform"
                          >
                            {formatNum(opt, numeralMode)}
                          </button>
                        ))}
                      </div>
                      {blitzFeedback && (
                        <div className={`text-xs font-extrabold ${blitzFeedback === 'ok' ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {blitzFeedback === 'ok'
                            ? language === 'ar' ? '⚡ إجابة فورية ممتازة!' : '⚡ Fast & Accurate!'
                            : language === 'ar' ? '💪 جرّب الخيار الصحيح!' : '💪 Try the right answer!'}
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-sky-300 dark:border-slate-700 shadow-xl space-y-5">
                  <div className="text-4xl font-black font-mono-num text-slate-900 dark:text-white" dir="ltr">
                    {formatNum(blitzQuestion.prompt, numeralMode)}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {blitzQuestion.choices.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        disabled={!blitzActive}
                        onClick={() => {
                          if (ch === blitzQuestion.answer) {
                            soundEngine.playCheck();
                            setBlitzFeedback('ok');
                            setBlitzScore((s) => s + 10);
                            onAwardPoints?.(10, true, language === 'ar' ? 'سرعة وذكاء! +10' : 'Speedy Math! +10');
                            setBlitzQuestion(generateTimedQuestion());
                          } else {
                            soundEngine.playGentleWrong();
                            setBlitzFeedback('err');
                            onAwardPoints?.(0, false, language === 'ar' ? 'ركز وجرب التالية' : 'Keep going!');
                          }
                        }}
                        className="py-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 disabled:opacity-50 text-2xl font-black font-mono-num border-2 border-slate-200 dark:border-slate-700 active:scale-95 transition-transform"
                      >
                        {formatNum(ch, numeralMode)}
                      </button>
                    ))}
                  </div>
                  {blitzFeedback && (
                    <div className={`text-xs font-extrabold ${blitzFeedback === 'ok' ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {blitzFeedback === 'ok'
                        ? language === 'ar' ? '⚡ إجابة فورية ممتازة!' : '⚡ Fast & Accurate!'
                        : language === 'ar' ? '💪 جرّب الرقم الصحيح!' : '💪 Try the right answer!'}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 7. SPINNING WHEEL */}
          {tab === 'wheel' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="flex flex-col items-center gap-3">
                <canvas ref={wheelCanvasRef} width={340} height={340} className="max-w-full" />
                {winner && (
                  <div className="px-5 py-2 rounded-2xl bg-emerald-100 dark:bg-emerald-900/50 border border-emerald-400 text-emerald-900 dark:text-emerald-100 font-extrabold text-lg">
                    🎉 {language === 'ar' ? 'الفائز:' : 'Winner:'} {winner}
                  </div>
                )}
                <button
                  type="button"
                  disabled={spinning || namesList.length === 0}
                  onClick={spinWheel}
                  className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-bold text-sm flex items-center gap-2 shadow-lg"
                >
                  <Play className="w-4 h-4" />
                  <span>{spinning ? (language === 'ar' ? 'جاري التدوير...' : 'Spinning...') : language === 'ar' ? 'أدر العجلة!' : 'Spin the Wheel!'}</span>
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    {language === 'ar' ? 'أسماء الطلاب / الأسئلة (عنصر في كل سطر):' : 'Names / Prompts (one per line):'}
                  </label>
                  <div className="flex flex-wrap items-center gap-1 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setNamesInput('أحمد\nمريم\nيوسف\nسارة\nعمر\nنور')}
                      className="px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-sky-100"
                    >
                      {language === 'ar' ? 'طلاب' : 'Names'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNamesInput('1\n2\n3\n4\n5\n6\n7\n8')}
                      className="px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-sky-100 font-mono-num"
                    >
                      {formatNum('1-8', numeralMode)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNamesInput('⭐ النجوم\n🏆 الأبطال\n🎨 المبدعون\n🚀 الرواد')}
                      className="px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-sky-100"
                    >
                      {language === 'ar' ? 'فرق' : 'Teams'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setNamesInput(
                          activeGameQuestions
                            .slice(0, 8)
                            .map((q) => (language === 'ar' ? q.qAr : q.qEn).slice(0, 26))
                            .join('\n')
                        )
                      }
                      className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 hover:bg-emerald-200"
                    >
                      📚 {language === 'ar' ? 'بنك الأسئلة' : 'Custom Qs'}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={8}
                  value={namesInput}
                  onChange={(e) => setNamesInput(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-sky-500"
                />
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={removeWinner}
                    onChange={(e) => setRemoveWinner(e.target.checked)}
                    className="accent-sky-600"
                  />
                  <span>{language === 'ar' ? 'حذف اسم الفائز تلقائياً بعد القرعة' : 'Remove winner automatically after spin'}</span>
                </label>
              </div>
            </div>
          )}

          {/* 8. TIC-TAC-TOE */}
          {tab === 'tictactoe' && (
            <div className="max-w-md mx-auto flex flex-col items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => resetTttBoard(true)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold ${tttVsAi ? 'bg-sky-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700'}`}
                >
                  {language === 'ar' ? 'ضد الحاسوب الذكي' : 'vs Smart AI'}
                </button>
                <button
                  type="button"
                  onClick={() => resetTttBoard(false)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold ${!tttVsAi ? 'bg-sky-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700'}`}
                >
                  {language === 'ar' ? 'لاعبان (٢)' : '2 Players'}
                </button>
              </div>

              <div className="flex items-center gap-6 text-xs font-bold font-mono-num">
                <span className="text-sky-600">X: {formatNum(tttScore.X, numeralMode)}</span>
                <span className="text-slate-500">{language === 'ar' ? 'تعادل:' : 'Draw:'} {formatNum(tttScore.draw, numeralMode)}</span>
                <span className="text-rose-600">O: {formatNum(tttScore.O, numeralMode)}</span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 bg-slate-200 dark:bg-slate-800 p-3 rounded-2xl">
                {tttBoard.map((cell, idx) => {
                  const isWinCell = tttResult?.line.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleTttClick(idx)}
                      className={`w-24 h-24 rounded-xl text-4xl font-extrabold flex items-center justify-center transition-all ${
                        isWinCell
                          ? 'bg-emerald-100 dark:bg-emerald-900/60 ring-2 ring-emerald-500'
                          : 'bg-white dark:bg-slate-900 hover:bg-sky-50 dark:hover:bg-slate-800'
                      } ${cell === 'X' ? 'text-sky-600' : 'text-rose-600'}`}
                    >
                      {cell}
                    </button>
                  );
                })}
              </div>

              {tttResult && (
                <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                  {tttResult.win === 'draw'
                    ? language === 'ar' ? 'تعادل!' : 'It is a Draw!'
                    : `${language === 'ar' ? 'الفائز:' : 'Winner:'} ${tttResult.win}`}
                </div>
              )}

              <button
                type="button"
                onClick={() => resetTttBoard()}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-bold flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{language === 'ar' ? 'جولة جديدة' : 'New Round'}</span>
              </button>
            </div>
          )}

          {/* 9. MEMORY MATCH */}
          {tab === 'memory' && (
            <div className="max-w-xl mx-auto space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['shapes', 'numbers', 'arabic', 'english', 'custom'] as const).map((dk) => (
                    <button
                      key={dk}
                      type="button"
                      onClick={() => setMemDeckKey(dk)}
                      className={`px-2.5 py-1 rounded-lg border ${
                        memDeckKey === dk
                          ? dk === 'custom'
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-sky-600 text-white border-sky-700'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {dk === 'custom'
                        ? language === 'ar'
                          ? '📚 بنك الأسئلة'
                          : '📚 Custom Q&A'
                        : dk.toUpperCase()}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3 font-mono-num">
                  <span>{language === 'ar' ? 'الحركات:' : 'Moves:'} {formatNum(memMoves, numeralMode)}</span>
                  <button
                    type="button"
                    onClick={() => initMemory(memDeckKey)}
                    className="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'إعادة' : 'Reset'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3">
                {memCards.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => flipMemoryCard(idx)}
                    className={`h-24 rounded-2xl px-2 font-extrabold flex items-center justify-center text-center border-2 transition-all active:scale-95 shadow-md ${
                      memDeckKey === 'custom' ? 'text-xs sm:text-sm leading-tight' : 'text-3xl'
                    } ${
                      c.matched
                        ? 'bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/60 dark:to-teal-900/50 border-emerald-500 text-emerald-700 dark:text-emerald-200 ring-2 ring-emerald-400/50'
                        : c.flipped
                        ? 'bg-white dark:bg-slate-900 border-sky-500 shadow-lg scale-[1.03]'
                        : 'bg-gradient-to-br from-sky-500 via-sky-600 to-indigo-700 border-sky-800 text-sky-100 hover:brightness-110'
                    }`}
                  >
                    {c.flipped || c.matched ? formatNum(c.val, numeralMode) : <span className="text-2xl opacity-85">✦</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 10. CLASSROOM RACE / SUMMIT CLIMB */}
          {tab === 'race' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newRacerName}
                    onChange={(e) => setNewRacerName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newRacerName.trim() && racers.length < 6) {
                        setRacers((prev) => [
                          ...prev,
                          {
                            id: String(Date.now()),
                            name: newRacerName.trim(),
                            score: 0,
                            color: WHEEL_COLORS[prev.length % WHEEL_COLORS.length],
                          },
                        ]);
                        setNewRacerName('');
                      }
                    }}
                    placeholder={language === 'ar' ? 'اسم فريق أو طالب...' : 'Add team/student...'}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newRacerName.trim() || racers.length >= 6) return;
                      setRacers((prev) => [
                        ...prev,
                        {
                          id: String(Date.now()),
                          name: newRacerName.trim(),
                          score: 0,
                          color: WHEEL_COLORS[prev.length % WHEEL_COLORS.length],
                        },
                      ]);
                      setNewRacerName('');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
                  </button>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span>{language === 'ar' ? 'نقاط القمة:' : 'Goal:'} {formatNum(raceTarget, numeralMode)}</span>
                  <input type="range" min={5} max={30} value={raceTarget} onChange={(e) => setRaceTarget(Number(e.target.value))} className="w-24 accent-sky-600" />
                </div>
              </div>

              <div className="space-y-3">
                {racers.map((r) => {
                  const pct = Math.min(100, (r.score / raceTarget) * 100);
                  const reached = r.score >= raceTarget;
                  return (
                    <div
                      key={r.id}
                      className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm"
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full shadow-xs" style={{ backgroundColor: r.color }} />
                          <span>{r.name}</span>
                          {reached && <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800">🏆 {language === 'ar' ? 'وصل للقمة!' : 'Summit!'}</span>}
                        </span>
                        <div className="flex items-center gap-1.5 font-mono-num">
                          <span>{formatNum(r.score, numeralMode)} / {formatNum(raceTarget, numeralMode)}</span>
                          <button
                            type="button"
                            onClick={() => setRacers((prev) => prev.map((x) => (x.id === r.id ? { ...x, score: Math.max(0, x.score - 1) } : x)))}
                            className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800"
                          >
                            -1
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playStar();
                              onAwardPoints?.(5, true, `${r.name} +5`);
                              const nextScore = Math.min(raceTarget, r.score + 1);
                              setRacers((prev) =>
                                prev.map((x) =>
                                  x.id === r.id ? { ...x, score: Math.min(raceTarget, x.score + 1) } : x
                                )
                              );
                              if (nextScore === raceTarget && r.score < raceTarget) {
                                onCelebrateRef.current();
                              }
                            }}
                            className="px-2 py-0.5 rounded bg-sky-600 text-white"
                          >
                            +1
                          </button>
                          {racers.length > 2 && (
                            <button
                              type="button"
                              onClick={() => setRacers((prev) => prev.filter((x) => x.id !== r.id))}
                              className="p-1 text-rose-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="relative h-6 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden shadow-inner border border-slate-200 dark:border-slate-700">
                        <span className="absolute right-2 top-0.5 text-[11px] opacity-60 pointer-events-none">🏁</span>
                        <div
                          className="h-full rounded-full transition-all duration-300 flex items-center justify-end pe-1.5 text-xs shadow-sm"
                          style={{
                            width: `${Math.max(8, pct)}%`,
                            background: `linear-gradient(90deg, ${r.color}, ${r.color}dd)`,
                          }}
                        >
                          🧗
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 11. INTERACTIVE REALISTIC GLASS-LENS TRAFFIC LIGHT */}
          {tab === 'traffic' && (
            <div className="flex flex-col items-center gap-5 py-4">
              <div
                className="p-5 rounded-[2rem] border-4 border-slate-700 shadow-2xl flex flex-col items-center gap-4 relative"
                style={{ background: 'linear-gradient(145deg, #334155, #0F172A 60%, #020617)' }}
              >
                {(
                  [
                    { id: 'red', litGrad: 'radial-gradient(circle at 35% 30%, #FECACA, #EF4444 45%, #991B1B)', glow: '0 0 34px #F43F5E', labelAr: 'هدوء وتركيز تام', labelEn: 'Quiet Focus' },
                    { id: 'yellow', litGrad: 'radial-gradient(circle at 35% 30%, #FEF08A, #FACC15 45%, #A16207)', glow: '0 0 34px #FBBF24', labelAr: 'استعداد / إنهاء العمل', labelEn: 'Wrap Up / Whisper' },
                    { id: 'green', litGrad: 'radial-gradient(circle at 35% 30%, #A7F3D0, #10B981 45%, #065F46)', glow: '0 0 34px #10B981', labelAr: 'مناقشة وتفاعل حر', labelEn: 'Active Discussion' },
                  ] as const
                ).map((l) => {
                  const isOn = lightState === l.id;
                  return (
                    <div key={l.id} className="relative p-1 rounded-full bg-slate-950 border-t-4 border-slate-600 shadow-inner">
                      <button
                        type="button"
                        onClick={() => {
                          if (l.id === 'red') soundEngine.playWhistle();
                          else soundEngine.playCheck();
                          setLightState(l.id);
                        }}
                        style={{
                          background: isOn ? l.litGrad : 'radial-gradient(circle at 35% 30%, #334155, #0F172A)',
                          boxShadow: isOn ? l.glow : 'inset 0 4px 10px rgba(0,0,0,0.8)',
                        }}
                        className={`w-24 h-24 rounded-full border-4 border-slate-800 transition-all duration-200 ${
                          isOn ? 'scale-105' : 'opacity-45 hover:opacity-70'
                        }`}
                        aria-label={language === 'ar' ? l.labelAr : l.labelEn}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="text-center">
                <div className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {lightState === 'red'
                    ? language === 'ar' ? '🔴 هدوء وتركيز تام' : '🔴 Quiet Focus'
                    : lightState === 'yellow'
                    ? language === 'ar' ? '🟡 استعداد / إنهاء العمل' : '🟡 Wrap Up / Whisper'
                    : language === 'ar' ? '🟢 مناقشة وتفاعل حر' : '🟢 Active Discussion'}
                </div>
              </div>
            </div>
          )}
        </div>
        )}

      {!panel.collapsed && !panel.maximized && (
        <PanelResizeHandle onPointerDown={panel.startResize} rtl={language === 'ar'} language={language} />
      )}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
