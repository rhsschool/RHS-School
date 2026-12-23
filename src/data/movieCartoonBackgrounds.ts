import { KidsThemeId } from '../types/whiteboard';

export type CartoonBgDimmerTone = 'auto' | 'light' | 'dark';

export interface MovieCartoonBackgroundDef {
  id: KidsThemeId;
  nameAr: string;
  nameEn: string;
  hintAr: string;
  hintEn: string;
  isDarkScene: boolean;
  accent: string;
  /** Encoded layered SVG vector data URL (1600x900) — zero external URLs, zero API keys */
  svgUrl: string;
}

export interface MovieCartoonBgPrefs {
  selectedId?: KidsThemeId;
  overlayDimmer: number; // 0..0.85
  dimmerTone: CartoonBgDimmerTone;
  cycleCartoonOnly: boolean;
}

export const MOVIE_CARTOON_BG_PREFS_KEY = 'rhs_movie_cartoon_bg_prefs_v1';

export const DEFAULT_MOVIE_CARTOON_BG_PREFS: MovieCartoonBgPrefs = {
  overlayDimmer: 0.36,
  dimmerTone: 'auto',
  cycleCartoonOnly: false,
};

function encodeSvg(svg: string): string {
  const compact = svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(compact)}`;
}

// 1. Paris Night City — warm glowing streetlights, iconic wrought-iron tower silhouette, dreamy moonlit clouds
const PARIS_NIGHT_SVG = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="pn-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0B102E"/>
      <stop offset="42%" stop-color="#1D2258"/>
      <stop offset="76%" stop-color="#5B3378"/>
      <stop offset="100%" stop-color="#D97B6C"/>
    </linearGradient>
    <radialGradient id="pn-moon" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFFCE6"/>
      <stop offset="40%" stop-color="#FFEBA8" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="#FFEBA8" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="pn-tower-glow" cx="50%" cy="62%" r="48%">
      <stop offset="0%" stop-color="#FFB347" stop-opacity="0.52"/>
      <stop offset="55%" stop-color="#FF7F50" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#FF7F50" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="pn-water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2F2958"/>
      <stop offset="50%" stop-color="#1B1F42"/>
      <stop offset="100%" stop-color="#0D1229"/>
    </linearGradient>
    <linearGradient id="pn-tower" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#3E2A40"/>
      <stop offset="50%" stop-color="#6B4440"/>
      <stop offset="100%" stop-color="#2A1D33"/>
    </linearGradient>
    <radialGradient id="pn-lamp" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFF6C2"/>
      <stop offset="45%" stop-color="#FBBF24" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
    </radialGradient>
    <filter id="pn-blur"><feGaussianBlur stdDeviation="8"/></filter>
  </defs>
  <rect width="1600" height="900" fill="url(#pn-sky)"/>
  <!-- Starfield -->
  <g fill="#FFF9DB">
    <circle cx="140" cy="95" r="2.2" opacity="0.9"/><circle cx="290" cy="145" r="1.5" opacity="0.7"/>
    <circle cx="420" cy="70" r="2.5" opacity="0.95"/><circle cx="560" cy="180" r="1.6" opacity="0.65"/>
    <circle cx="690" cy="88" r="2" opacity="0.85"/><circle cx="880" cy="120" r="1.8" opacity="0.8"/>
    <circle cx="1010" cy="65" r="2.6" opacity="0.9"/><circle cx="1150" cy="150" r="1.7" opacity="0.75"/>
    <circle cx="1420" cy="110" r="2.2" opacity="0.85"/><circle cx="1510" cy="210" r="1.5" opacity="0.6"/>
    <circle cx="210" cy="240" r="1.4" opacity="0.7"/><circle cx="760" cy="210" r="1.3" opacity="0.7"/>
    <circle cx="1320" cy="245" r="1.6" opacity="0.8"/><circle cx="490" cy="260" r="1.4" opacity="0.6"/>
  </g>
  <!-- Dreamy moon glow -->
  <circle cx="1240" cy="190" r="175" fill="url(#pn-moon)"/>
  <circle cx="1240" cy="190" r="56" fill="#FFFBEB"/>
  <circle cx="1222" cy="176" r="12" fill="#FDE68A" opacity="0.35"/>
  <!-- Soft cinematic clouds -->
  <g opacity="0.28" filter="url(#pn-blur)">
    <ellipse cx="320" cy="290" rx="220" ry="42" fill="#C084FC"/>
    <ellipse cx="1020" cy="260" rx="250" ry="38" fill="#F9A8D4"/>
    <ellipse cx="760" cy="390" rx="340" ry="50" fill="#FB923C"/>
    <ellipse cx="1360" cy="380" rx="260" ry="44" fill="#F472B6"/>
  </g>
  <!-- Warm glow halo behind tower -->
  <ellipse cx="800" cy="495" rx="410" ry="340" fill="url(#pn-tower-glow)"/>
  <!-- Distant skyline silhouette -->
  <g fill="#261D42">
    <path d="M0 640 L0 520 L65 520 L65 490 L130 490 L130 535 L205 535 L205 470 L280 470 L280 515 L360 515 L360 495 L430 495 L430 545 L510 545 L510 510 L610 510 L610 570 L990 570 L990 500 L1085 500 L1085 535 L1170 535 L1170 465 L1250 465 L1250 515 L1335 515 L1335 480 L1410 480 L1410 530 L1500 530 L1500 495 L1600 495 L1600 640 Z"/>
  </g>
  <!-- Iconic stylized Paris lattice tower (original artwork) -->
  <g transform="translate(800, 128)">
    <!-- Spire beacon -->
    <circle cx="0" cy="-6" r="24" fill="url(#pn-lamp)"/>
    <rect x="-3" y="0" width="6" height="65" fill="#FDE68A" opacity="0.85"/>
    <!-- Upper shaft -->
    <path d="M-9 62 L-22 250 L22 250 L9 62 Z" fill="url(#pn-tower)"/>
    <path d="M-22 250 L-58 370 L58 370 L22 250 Z" fill="url(#pn-tower)"/>
    <!-- Lower curved legs -->
    <path d="M-58 370 Q-78 445 -132 512 L-72 512 Q-46 446 0 434 Q46 446 72 512 L132 512 Q78 445 58 370 Z" fill="url(#pn-tower)"/>
    <!-- Warm golden observation decks -->
    <rect x="-28" y="138" width="56" height="8" rx="4" fill="#FDE68A" opacity="0.85"/>
    <rect x="-36" y="246" width="72" height="12" rx="5" fill="#FDBA74" opacity="0.9"/>
    <rect x="-68" y="364" width="136" height="15" rx="6" fill="#FCD34D" opacity="0.92"/>
    <!-- Sparkling golden lights along the tower -->
    <g fill="#FEF08A" opacity="0.9">
      <circle cx="-10" cy="180" r="2.2"/><circle cx="10" cy="210" r="2"/><circle cx="0" cy="295" r="2.8"/>
      <circle cx="-26" cy="312" r="2"/><circle cx="26" cy="312" r="2"/><circle cx="-38" cy="346" r="2.4"/>
      <circle cx="38" cy="346" r="2.4"/><circle cx="-62" cy="410" r="2.6"/><circle cx="62" cy="410" r="2.6"/>
      <circle cx="-86" cy="458" r="2.5"/><circle cx="86" cy="458" r="2.5"/>
    </g>
    <!-- Diagonal lattice highlights -->
    <path d="M-20 250 L20 364 M20 250 L-20 364 M-52 378 L-108 504 M52 378 L108 504" stroke="#FBBF24" stroke-opacity="0.32" stroke-width="2.2" fill="none"/>
  </g>
  <!-- Mid-ground Parisian mansard rooftops -->
  <g fill="#191632">
    <rect x="0" y="575" width="460" height="90"/><rect x="1140" y="575" width="460" height="90"/>
    <!-- Mansard domes -->
    <path d="M120 575 Q175 510 230 575 Z"/><path d="M1320 575 Q1385 505 1450 575 Z"/>
  </g>
  <!-- Warm glowing apartment windows -->
  <g fill="#FDE68A" opacity="0.72">
    <rect x="35" y="595" width="14" height="22" rx="3"/><rect x="68" y="595" width="14" height="22" rx="3"/>
    <rect x="150" y="598" width="14" height="22" rx="3"/><rect x="240" y="596" width="14" height="22" rx="3"/>
    <rect x="320" y="600" width="14" height="22" rx="3"/><rect x="385" y="594" width="14" height="22" rx="3"/>
    <rect x="1185" y="595" width="14" height="22" rx="3"/><rect x="1265" y="600" width="14" height="22" rx="3"/>
    <rect x="1355" y="594" width="14" height="22" rx="3"/><rect x="1420" y="598" width="14" height="22" rx="3"/>
    <rect x="1510" y="594" width="14" height="22" rx="3"/>
  </g>
  <!-- River Seine with shimmering golden reflections -->
  <rect x="0" y="640" width="1600" height="260" fill="url(#pn-water)"/>
  <g opacity="0.52">
    <ellipse cx="800" cy="680" rx="165" ry="12" fill="#FBBF24" filter="url(#pn-blur)"/>
    <ellipse cx="800" cy="720" rx="125" ry="9" fill="#FDBA74" filter="url(#pn-blur)"/>
    <ellipse cx="800" cy="765" rx="90" ry="7" fill="#FDE68A" filter="url(#pn-blur)"/>
    <ellipse cx="1240" cy="710" rx="70" ry="8" fill="#FEF3C7" filter="url(#pn-blur)"/>
    <ellipse cx="260" cy="730" rx="58" ry="7" fill="#FBBF24" filter="url(#pn-blur)"/>
  </g>
  <!-- Foreground curved stone bridge & glowing street lamps -->
  <path d="M0 780 Q400 725 800 760 Q1200 795 1600 740 L1600 900 L0 900 Z" fill="#12122B"/>
  <path d="M0 780 Q400 725 800 760 Q1200 795 1600 740" stroke="#FBBF24" stroke-opacity="0.35" stroke-width="4" fill="none"/>
  <!-- Street lamps -->
  <g>
    <rect x="196" y="660" width="7" height="106" fill="#0B0B1E"/>
    <circle cx="199" cy="656" r="56" fill="url(#pn-lamp)"/>
    <circle cx="199" cy="656" r="10" fill="#FFFBEB"/>
    <rect x="1396" y="655" width="7" height="108" fill="#0B0B1E"/>
    <circle cx="1399" cy="650" r="58" fill="url(#pn-lamp)"/>
    <circle cx="1399" cy="650" r="10" fill="#FFFBEB"/>
  </g>
  <!-- Floating warm bokeh orbs -->
  <g fill="#FDE68A" opacity="0.24">
    <circle cx="140" cy="430" r="18"/><circle cx="380" cy="360" r="10"/>
    <circle cx="1460" cy="450" r="22"/><circle cx="1110" cy="440" r="12"/>
    <circle cx="540" cy="560" r="14"/><circle cx="1050" cy="580" r="11"/>
  </g>
</svg>
`);

// 2. Ice Palace & Aurora Sky — crystalline towers, shimmering snow peaks, emerald-violet aurora ribbons
const ICE_PALACE_SVG = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="ip-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#071936"/>
      <stop offset="44%" stop-color="#0E3A6E"/>
      <stop offset="78%" stop-color="#2881B8"/>
      <stop offset="100%" stop-color="#A8E6FA"/>
    </linearGradient>
    <linearGradient id="ip-aurora1" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#34D399" stop-opacity="0"/>
      <stop offset="28%" stop-color="#2DD4BF" stop-opacity="0.72"/>
      <stop offset="65%" stop-color="#A78BFA" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="ip-aurora2" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#60A5FA" stop-opacity="0"/>
      <stop offset="45%" stop-color="#6EE7B7" stop-opacity="0.6"/>
      <stop offset="80%" stop-color="#C084FC" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#60A5FA" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="ip-crystal-a" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F0F9FF"/>
      <stop offset="50%" stop-color="#7DD3FC"/>
      <stop offset="100%" stop-color="#0284C7"/>
    </linearGradient>
    <linearGradient id="ip-crystal-b" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E0F2FE"/>
      <stop offset="100%" stop-color="#0369A1"/>
    </linearGradient>
    <radialGradient id="ip-glow" cx="50%" cy="55%" r="48%">
      <stop offset="0%" stop-color="#E0F2FE" stop-opacity="0.68"/>
      <stop offset="55%" stop-color="#38BDF8" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ip-snow" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E0F2FE"/>
      <stop offset="100%" stop-color="#93C5FD"/>
    </linearGradient>
    <filter id="ip-blur"><feGaussianBlur stdDeviation="16"/></filter>
  </defs>
  <rect width="1600" height="900" fill="url(#ip-sky)"/>
  <!-- Aurora Borealis ribbons -->
  <g filter="url(#ip-blur)">
    <path d="M-80 280 Q280 90 660 220 T1460 120 L1680 180 L1680 340 Q1200 220 760 350 T-80 390 Z" fill="url(#ip-aurora1)"/>
    <path d="M-60 190 Q380 40 820 155 T1650 90 L1650 220 Q1180 160 720 265 T-60 285 Z" fill="url(#ip-aurora2)"/>
  </g>
  <!-- Crisp stars -->
  <g fill="#FFFFFF">
    <circle cx="150" cy="110" r="2.1" opacity="0.9"/><circle cx="340" cy="80" r="1.7" opacity="0.75"/>
    <circle cx="520" cy="145" r="2.4" opacity="0.88"/><circle cx="960" cy="88" r="2.2" opacity="0.9"/>
    <circle cx="1180" cy="130" r="1.6" opacity="0.7"/><circle cx="1390" cy="95" r="2.6" opacity="0.95"/>
    <circle cx="1490" cy="215" r="1.8" opacity="0.75"/><circle cx="240" cy="260" r="1.6" opacity="0.7"/>
  </g>
  <!-- Distant snowy mountain range -->
  <polygon points="0,700 180,430 390,620 560,470 760,670 0,700" fill="#1E5285" opacity="0.75"/>
  <polygon points="180,430 250,505 180,490 120,515" fill="#E0F2FE" opacity="0.85"/>
  <polygon points="880,680 1120,410 1340,590 1480,460 1600,620 1600,720 880,720" fill="#1A497A" opacity="0.78"/>
  <polygon points="1120,410 1190,485 1110,475 1055,500" fill="#E0F2FE" opacity="0.82"/>
  <!-- Halo glow behind Ice Palace -->
  <circle cx="800" cy="485" r="390" fill="url(#ip-glow)"/>
  <!-- Stylized Crystalline Ice Palace (layered translucent 3D facets) -->
  <g transform="translate(800, 145)">
    <!-- Back spires -->
    <polygon points="-210,480 -175,205 -140,480" fill="url(#ip-crystal-b)" opacity="0.8"/>
    <polygon points="210,480 175,205 140,480" fill="url(#ip-crystal-b)" opacity="0.8"/>
    <!-- Mid side crystal towers -->
    <polygon points="-155,480 -128,155 -88,195 -88,480" fill="url(#ip-crystal-a)"/>
    <polygon points="155,480 128,155 88,195 88,480" fill="url(#ip-crystal-a)"/>
    <!-- Central grand cathedral spire -->
    <polygon points="-85,485 -56,120 0,0 56,120 85,485" fill="url(#ip-crystal-a)"/>
    <!-- Dark ice facet shading for 3D depth -->
    <polygon points="0,0 56,120 85,485 0,485" fill="#0369A1" opacity="0.28"/>
    <polygon points="0,0 -34,130 -44,485 0,485" fill="#FFFFFF" opacity="0.34"/>
    <!-- Luminous icy arched gateway -->
    <path d="M-42 485 L-42 365 Q0 285 42 365 L42 485 Z" fill="#E0F2FE" opacity="0.9"/>
    <path d="M-24 485 L-24 382 Q0 328 24 382 L24 485 Z" fill="#0EA5E9" opacity="0.55"/>
    <!-- Floating crystal star atop palace -->
    <g transform="translate(0, -18)" fill="#FFFFFF">
      <polygon points="0,-24 5,-5 24,0 5,5 0,24 -5,5 -24,0 -5,-5"/>
    </g>
    <!-- Crystal terraces -->
    <polygon points="-180,365 0,320 180,365 145,392 -145,392" fill="#BAE6FD" opacity="0.9"/>
  </g>
  <!-- Foreground snow drifts & faceted ice crystals -->
  <path d="M0 710 Q320 650 740 705 T1600 675 L1600 900 L0 900 Z" fill="url(#ip-snow)"/>
  <path d="M0 770 Q420 715 900 765 T1600 735 L1600 900 L0 900 Z" fill="#FFFFFF" opacity="0.72"/>
  <!-- Corner crystal clusters -->
  <g transform="translate(95, 760)">
    <polygon points="-38,60 -16,-78 24,60" fill="url(#ip-crystal-a)" opacity="0.9"/>
    <polygon points="10,60 44,-36 74,60" fill="url(#ip-crystal-b)" opacity="0.82"/>
  </g>
  <g transform="translate(1485, 755)">
    <polygon points="-68,65 -36,-54 -6,65" fill="url(#ip-crystal-b)" opacity="0.82"/>
    <polygon points="-24,65 18,-88 52,65" fill="url(#ip-crystal-a)" opacity="0.92"/>
  </g>
  <!-- Falling shimmering snowflakes -->
  <g fill="#FFFFFF" opacity="0.82">
    <circle cx="240" cy="400" r="4"/><circle cx="460" cy="310" r="3"/>
    <circle cx="630" cy="240" r="4.5"/><circle cx="990" cy="290" r="3.5"/>
    <circle cx="1210" cy="370" r="4.2"/><circle cx="1390" cy="310" r="3.2"/>
    <circle cx="340" cy="590" r="3.8"/><circle cx="1140" cy="575" r="3.5"/>
    <circle cx="710" cy="520" r="2.8"/><circle cx="885" cy="465" r="3.4"/>
  </g>
</svg>
`);

// 3. Enchanted Glowing Forest — towering trees, bioluminescent mushrooms, fireflies, starry teal sky
const ENCHANTED_FOREST_SVG = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="ef-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#071B24"/>
      <stop offset="48%" stop-color="#0F3C47"/>
      <stop offset="82%" stop-color="#1E6058"/>
      <stop offset="100%" stop-color="#2D7B63"/>
    </linearGradient>
    <radialGradient id="ef-ray" cx="50%" cy="18%" r="70%">
      <stop offset="0%" stop-color="#6EE7B7" stop-opacity="0.45"/>
      <stop offset="55%" stop-color="#34D399" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#10B981" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ef-mush-pink" cx="50%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#FDE68A"/>
      <stop offset="45%" stop-color="#F472B6"/>
      <stop offset="100%" stop-color="#9D174D"/>
    </radialGradient>
    <radialGradient id="ef-mush-cyan" cx="50%" cy="40%" r="55%">
      <stop offset="0%" stop-color="#ECFDF5"/>
      <stop offset="45%" stop-color="#2DD4BF"/>
      <stop offset="100%" stop-color="#0F766E"/>
    </radialGradient>
    <radialGradient id="ef-glow-p" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#F472B6" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#F472B6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ef-glow-c" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#5EEAD4" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#5EEAD4" stop-opacity="0"/>
    </radialGradient>
    <filter id="ef-blur"><feGaussianBlur stdDeviation="10"/></filter>
  </defs>
  <rect width="1600" height="900" fill="url(#ef-sky)"/>
  <circle cx="800" cy="210" r="640" fill="url(#ef-ray)"/>
  <!-- Starry forest canopy sky -->
  <g fill="#FEF9C3" opacity="0.88">
    <circle cx="520" cy="110" r="2.5"/><circle cx="710" cy="70" r="2"/><circle cx="850" cy="125" r="2.8"/>
    <circle cx="1010" cy="82" r="2.1"/><circle cx="620" cy="195" r="1.8"/><circle cx="940" cy="180" r="1.9"/>
  </g>
  <!-- Distant glowing trees silhouette -->
  <g fill="#0A2B33" opacity="0.8">
    <rect x="290" y="190" width="52" height="540"/>
    <rect x="520" y="240" width="38" height="490"/>
    <rect x="1040" y="220" width="44" height="510"/>
    <rect x="1260" y="175" width="58" height="555"/>
    <ellipse cx="316" cy="200" rx="145" ry="95"/>
    <ellipse cx="539" cy="240" rx="120" ry="75"/>
    <ellipse cx="1062" cy="220" rx="135" ry="85"/>
    <ellipse cx="1289" cy="185" rx="160" ry="100"/>
  </g>
  <!-- Diagonal sun/moon forest shafts -->
  <g opacity="0.16" filter="url(#ef-blur)">
    <polygon points="620,0 780,0 560,900 320,900" fill="#A7F3D0"/>
    <polygon points="880,0 1040,0 1280,900 1020,900" fill="#FDE68A"/>
  </g>
  <!-- Hero foreground curved ancient trees framing sides -->
  <g fill="#082026">
    <path d="M-20 0 L150 0 Q120 260 155 560 Q175 720 260 800 L-20 820 Z"/>
    <path d="M1620 0 L1445 0 Q1475 260 1440 560 Q1420 720 1335 800 L1620 820 Z"/>
    <ellipse cx="160" cy="40" rx="340" ry="130" fill="#0C383B"/>
    <ellipse cx="1440" cy="45" rx="340" ry="130" fill="#0C383B"/>
  </g>
  <!-- Mossy rolling forest floor -->
  <path d="M0 720 Q410 660 820 715 T1600 680 L1600 900 L0 900 Z" fill="#0B3B35"/>
  <path d="M0 775 Q460 725 940 770 T1600 745 L1600 900 L0 900 Z" fill="#062823"/>
  <!-- Bioluminescent Mushrooms left cluster -->
  <g transform="translate(220, 725)">
    <circle cx="0" cy="-12" r="95" fill="url(#ef-glow-p)"/>
    <path d="M-10 40 Q-4 0 -10 -12 L10 -12 Q6 0 12 40 Z" fill="#FDE68A" opacity="0.88"/>
    <ellipse cx="0" cy="-18" rx="58" ry="30" fill="url(#ef-mush-pink)"/>
    <circle cx="-22" cy="-24" r="6" fill="#FEF3C7"/><circle cx="14" cy="-30" r="7" fill="#FEF3C7"/>
    <circle cx="28" cy="-14" r="4.5" fill="#FEF3C7"/>
    <g transform="translate(76, 18) scale(0.62)">
      <circle cx="0" cy="-12" r="85" fill="url(#ef-glow-c)"/>
      <path d="M-10 40 L-8 -12 L8 -12 L10 40 Z" fill="#CCFBF1"/>
      <ellipse cx="0" cy="-16" rx="52" ry="26" fill="url(#ef-mush-cyan)"/>
    </g>
  </g>
  <!-- Bioluminescent Mushrooms right cluster -->
  <g transform="translate(1375, 725)">
    <circle cx="0" cy="-12" r="100" fill="url(#ef-glow-c)"/>
    <path d="M-11 42 L-9 -14 L9 -14 L11 42 Z" fill="#CCFBF1"/>
    <ellipse cx="0" cy="-20" rx="62" ry="32" fill="url(#ef-mush-cyan)"/>
    <circle cx="-24" cy="-24" r="6.5" fill="#FFFFFF"/><circle cx="18" cy="-28" r="5.5" fill="#FFFFFF"/>
    <g transform="translate(-86, 22) scale(0.58)">
      <circle cx="0" cy="-12" r="85" fill="url(#ef-glow-p)"/>
      <path d="M-10 40 L-8 -12 L8 -12 L10 40 Z" fill="#FEF08A"/>
      <ellipse cx="0" cy="-16" rx="54" ry="27" fill="url(#ef-mush-pink)"/>
    </g>
  </g>
  <!-- Floating golden & mint fireflies -->
  <g>
    <circle cx="380" cy="480" r="18" fill="url(#ef-glow-c)"/><circle cx="380" cy="480" r="4" fill="#FEF9C3"/>
    <circle cx="620" cy="390" r="16" fill="url(#ef-glow-c)"/><circle cx="620" cy="390" r="3.5" fill="#FEF9C3"/>
    <circle cx="840" cy="310" r="22" fill="url(#ef-glow-p)"/><circle cx="840" cy="310" r="4.5" fill="#FFFBEB"/>
    <circle cx="1110" cy="440" r="18" fill="url(#ef-glow-c)"/><circle cx="1110" cy="440" r="4" fill="#FEF9C3"/>
    <circle cx="1230" cy="560" r="20" fill="url(#ef-glow-p)"/><circle cx="1230" cy="560" r="4" fill="#FFFBEB"/>
    <circle cx="490" cy="610" r="15" fill="url(#ef-glow-p)"/><circle cx="490" cy="610" r="3.5" fill="#FEF9C3"/>
  </g>
</svg>
`);

// 4. Cartoon Cosmic Space — colorful 3D planets, ringed gas giant, comets, twinkling stars
const CARTOON_SPACE_SVG = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="cs-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#090724"/>
      <stop offset="45%" stop-color="#1C144A"/>
      <stop offset="80%" stop-color="#311B66"/>
      <stop offset="100%" stop-color="#121A4A"/>
    </linearGradient>
    <radialGradient id="cs-nebula1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#EC4899" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#EC4899" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cs-nebula2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#06B6D4" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#06B6D4" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cs-saturn" cx="35%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#FEF08A"/>
      <stop offset="50%" stop-color="#F59E0B"/>
      <stop offset="100%" stop-color="#9A3412"/>
    </radialGradient>
    <radialGradient id="cs-aqua" cx="35%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#BAE6FD"/>
      <stop offset="52%" stop-color="#0EA5E9"/>
      <stop offset="100%" stop-color="#1E3A8A"/>
    </radialGradient>
    <radialGradient id="cs-pinkp" cx="32%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#FBCFE8"/>
      <stop offset="52%" stop-color="#A855F7"/>
      <stop offset="100%" stop-color="#4C1D95"/>
    </radialGradient>
    <linearGradient id="cs-comet" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#FDE047"/>
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
    </linearGradient>
    <filter id="cs-blur"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect width="1600" height="900" fill="url(#cs-bg)"/>
  <!-- Soft nebula clouds -->
  <g filter="url(#cs-blur)">
    <circle cx="380" cy="240" r="280" fill="url(#cs-nebula1)"/>
    <circle cx="1220" cy="590" r="300" fill="url(#cs-nebula2)"/>
    <circle cx="880" cy="260" r="220" fill="url(#cs-nebula2)" opacity="0.6"/>
  </g>
  <!-- Starfield -->
  <g fill="#FFFFFF">
    <circle cx="110" cy="120" r="2.6"/><circle cx="260" cy="80" r="1.8" opacity="0.7"/>
    <circle cx="480" cy="160" r="2.2"/><circle cx="670" cy="95" r="3" opacity="0.9"/>
    <circle cx="820" cy="180" r="1.6" opacity="0.75"/><circle cx="1010" cy="70" r="2.4"/>
    <circle cx="1160" cy="160" r="1.9" opacity="0.75"/><circle cx="1390" cy="90" r="2.8"/>
    <circle cx="1510" cy="240" r="2"/><circle cx="180" cy="560" r="2.4" opacity="0.8"/>
    <circle cx="590" cy="690" r="2.2" opacity="0.85"/><circle cx="940" cy="760" r="2.8"/>
    <circle cx="1440" cy="780" r="2.2" opacity="0.8"/><circle cx="390" cy="790" r="1.8" opacity="0.7"/>
  </g>
  <!-- Shooting comets -->
  <g transform="translate(960, 195) rotate(-18)">
    <polygon points="0,-6 210,-18 210,18 0,6" fill="url(#cs-comet)" opacity="0.72"/>
    <circle cx="0" cy="0" r="11" fill="#FEF9C3"/>
  </g>
  <g transform="translate(460, 620) rotate(-14) scale(0.7)">
    <polygon points="0,-6 200,-16 200,16 0,6" fill="url(#cs-comet)" opacity="0.6"/>
    <circle cx="0" cy="0" r="11" fill="#BAE6FD"/>
  </g>
  <!-- Saturn-like ringed giant (left) -->
  <g transform="translate(265, 315)">
    <ellipse cx="0" cy="0" rx="185" ry="44" fill="none" stroke="#FDE68A" stroke-width="18" stroke-opacity="0.38" transform="rotate(-16)"/>
    <circle cx="0" cy="0" r="102" fill="url(#cs-saturn)"/>
    <path d="M-92 -28 Q0 -6 92 -28" fill="none" stroke="#FEF3C7" stroke-opacity="0.45" stroke-width="12"/>
    <path d="M-98 22 Q0 42 98 22" fill="none" stroke="#EA580C" stroke-opacity="0.38" stroke-width="10"/>
    <ellipse cx="0" cy="0" rx="185" ry="44" fill="none" stroke="#FDE047" stroke-width="10" stroke-opacity="0.78" stroke-dasharray="290 290" stroke-dashoffset="290" transform="rotate(-16)"/>
  </g>
  <!-- Purple moon planet (bottom right) -->
  <g transform="translate(1335, 650)">
    <circle cx="0" cy="0" r="118" fill="url(#cs-pinkp)"/>
    <circle cx="-38" cy="-34" r="18" fill="#6D28D9" opacity="0.45"/>
    <circle cx="28" cy="24" r="24" fill="#4C1D95" opacity="0.38"/>
    <circle cx="-12" cy="48" r="11" fill="#5B21B6" opacity="0.4"/>
  </g>
  <!-- Aqua ocean planet (top right) -->
  <g transform="translate(1285, 225)">
    <circle cx="0" cy="0" r="64" fill="url(#cs-aqua)"/>
    <path d="M-40 -22 Q-10 -34 14 -12 Q30 4 46 -8" stroke="#A7F3D0" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.65"/>
  </g>
  <!-- Crescent moon (bottom left) -->
  <g transform="translate(220, 725)">
    <circle cx="0" cy="0" r="46" fill="#FEF9C3"/>
    <circle cx="18" cy="-12" r="40" fill="#171447"/>
  </g>
  <!-- Sparkle 4-point cartoon stars -->
  <g fill="#FEF08A">
    <polygon points="620,250 625,268 642,273 625,278 620,296 615,278 598,273 615,268"/>
    <polygon points="1120,390 1124,404 1138,408 1124,412 1120,426 1116,412 1102,408 1116,404"/>
    <polygon points="780,630 784,644 798,648 784,652 780,666 776,652 762,648 776,644"/>
  </g>
</svg>
`);

// 5. Tropical Coral Ocean — sunlit underwater god rays, vibrant coral reef, rising bubbles, sandy floor
const TROPICAL_OCEAN_SVG = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="to-water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#67E8F9"/>
      <stop offset="32%" stop-color="#06B6D4"/>
      <stop offset="72%" stop-color="#0284C7"/>
      <stop offset="100%" stop-color="#0C4A6E"/>
    </linearGradient>
    <linearGradient id="to-ray" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="to-sand" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FDE68A"/>
      <stop offset="100%" stop-color="#D97706"/>
    </linearGradient>
    <linearGradient id="to-coral-pink" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FDA4AF"/>
      <stop offset="100%" stop-color="#E11D48"/>
    </linearGradient>
    <linearGradient id="to-coral-orange" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FDBA74"/>
      <stop offset="100%" stop-color="#EA580C"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#to-water)"/>
  <!-- Sun surface shimmer & god rays -->
  <ellipse cx="800" cy="0" rx="580" ry="70" fill="#ECFEFF" opacity="0.65"/>
  <g>
    <polygon points="480,0 600,0 360,820 140,820" fill="url(#to-ray)"/>
    <polygon points="710,0 850,0 810,820 610,820" fill="url(#to-ray)"/>
    <polygon points="940,0 1070,0 1320,820 1060,820" fill="url(#to-ray)"/>
  </g>
  <!-- Distant playful fish silhouettes -->
  <g fill="#0369A1" opacity="0.28">
    <path d="M460 320 Q495 295 525 320 Q495 345 460 320 Z M520 320 L545 304 L545 336 Z"/>
    <path d="M510 365 Q535 348 558 365 Q535 382 510 365 Z M554 365 L572 354 L572 376 Z"/>
    <path d="M1080 290 Q1040 264 1004 290 Q1040 316 1080 290 Z M1008 290 L982 272 L982 308 Z"/>
  </g>
  <!-- Distant sandy reef hills -->
  <path d="M0 735 Q360 660 760 725 T1600 695 L1600 900 L0 900 Z" fill="#0E7490" opacity="0.5"/>
  <!-- Foreground golden ocean floor -->
  <path d="M0 765 Q420 715 860 768 T1600 740 L1600 900 L0 900 Z" fill="url(#to-sand)"/>
  <!-- Left lush swaying seaweed & pink coral -->
  <g stroke="#10B981" stroke-width="16" stroke-linecap="round" fill="none">
    <path d="M90 830 Q60 720 105 620 Q135 550 95 490"/>
    <path d="M148 845 Q180 735 135 645 Q110 595 142 545"/>
  </g>
  <g fill="url(#to-coral-pink)">
    <path d="M210 835 L210 735 Q195 690 175 700 Q162 708 182 745 L182 835 Z"/>
    <path d="M210 780 Q245 725 270 742 Q280 755 242 798 L242 835 Z"/>
    <path d="M196 735 Q212 670 232 678 Q242 688 220 755 Z"/>
  </g>
  <!-- Right vibrant orange coral & teal kelp -->
  <g stroke="#0D9488" stroke-width="15" stroke-linecap="round" fill="none">
    <path d="M1495 835 Q1520 715 1475 615 Q1445 550 1485 495"/>
    <path d="M1425 845 Q1395 735 1435 655"/>
  </g>
  <g fill="url(#to-coral-orange)">
    <path d="M1320 835 L1320 740 Q1295 690 1270 704 Q1260 718 1295 758 L1295 835 Z"/>
    <path d="M1320 770 Q1355 710 1380 726 Q1388 742 1345 796 L1345 835 Z"/>
    <path d="M1308 730 Q1322 668 1344 676 Q1354 690 1330 750 Z"/>
  </g>
  <!-- Cute rising 3D glossy bubbles -->
  <g>
    <circle cx="240" cy="490" r="24" fill="#FFFFFF" fill-opacity="0.2" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="2.5"/>
    <circle cx="232" cy="482" r="6" fill="#FFFFFF" opacity="0.8"/>
    <circle cx="285" cy="425" r="14" fill="#FFFFFF" fill-opacity="0.18" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="2"/>
    <circle cx="1310" cy="510" r="22" fill="#FFFFFF" fill-opacity="0.2" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="2.5"/>
    <circle cx="1303" cy="503" r="5" fill="#FFFFFF" opacity="0.8"/>
    <circle cx="1260" cy="440" r="13" fill="#FFFFFF" fill-opacity="0.18" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="2"/>
    <circle cx="690" cy="240" r="11" fill="#FFFFFF" fill-opacity="0.18" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="1.8"/>
    <circle cx="940" cy="360" r="16" fill="#FFFFFF" fill-opacity="0.16" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="2"/>
  </g>
</svg>
`);

// 6. Candy Cloud & Rainbow Village — pink cotton clouds, pastel rainbow arc, cozy storybook lollipop hills
const CANDY_CLOUD_SVG = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="cc-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FCE7F3"/>
      <stop offset="48%" stop-color="#FBCFE8"/>
      <stop offset="82%" stop-color="#E0F2FE"/>
      <stop offset="100%" stop-color="#FEF3C7"/>
    </linearGradient>
    <linearGradient id="cc-hill1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F9A8D4"/>
      <stop offset="100%" stop-color="#EC4899"/>
    </linearGradient>
    <linearGradient id="cc-hill2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#A7F3D0"/>
      <stop offset="100%" stop-color="#34D399"/>
    </linearGradient>
    <linearGradient id="cc-cloud" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#FCE7F3"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#cc-sky)"/>
  <!-- Radiant pastel sun -->
  <circle cx="800" cy="490" r="145" fill="#FEF08A" opacity="0.55"/>
  <!-- Giant glossy rainbow arch -->
  <g fill="none" stroke-linecap="round" opacity="0.78">
    <path d="M180 720 A620 520 0 0 1 1420 720" stroke="#FB7185" stroke-width="26"/>
    <path d="M208 720 A592 492 0 0 1 1392 720" stroke="#FDBA74" stroke-width="26"/>
    <path d="M236 720 A564 464 0 0 1 1364 720" stroke="#FDE047" stroke-width="26"/>
    <path d="M264 720 A536 436 0 0 1 1336 720" stroke="#6EE7B7" stroke-width="26"/>
    <path d="M292 720 A508 408 0 0 1 1308 720" stroke="#7DD3FC" stroke-width="26"/>
    <path d="M320 720 A480 380 0 0 1 1280 720" stroke="#C4B5FD" stroke-width="26"/>
  </g>
  <!-- Fluffy 3D pink-white clouds -->
  <g fill="url(#cc-cloud)">
    <g transform="translate(220, 210)">
      <circle cx="0" cy="0" r="46"/><circle cx="52" cy="-22" r="56"/><circle cx="110" cy="-4" r="48"/><circle cx="58" cy="20" r="46"/>
    </g>
    <g transform="translate(1240, 185)">
      <circle cx="0" cy="0" r="48"/><circle cx="56" cy="-26" r="58"/><circle cx="116" cy="-4" r="46"/><circle cx="62" cy="22" r="44"/>
    </g>
    <g transform="translate(760, 125) scale(0.76)">
      <circle cx="0" cy="0" r="46"/><circle cx="52" cy="-22" r="56"/><circle cx="110" cy="-4" r="48"/>
    </g>
  </g>
  <!-- Rolling cotton-candy hills -->
  <path d="M0 675 Q360 555 760 660 T1600 620 L1600 900 L0 900 Z" fill="url(#cc-hill1)" opacity="0.58"/>
  <path d="M0 735 Q450 660 920 740 T1600 695 L1600 900 L0 900 Z" fill="url(#cc-hill2)" opacity="0.72"/>
  <!-- Cute distant candy cottages & lollipops on corners -->
  <g transform="translate(150, 625)">
    <rect x="-5" y="10" width="12" height="115" rx="6" fill="#FFFFFF"/>
    <circle cx="1" cy="0" r="42" fill="#F43F5E"/>
    <path d="M-26 0 A26 26 0 0 1 26 0 A16 16 0 0 1 -6 0" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
  </g>
  <g transform="translate(1435, 620)">
    <rect x="-5" y="10" width="12" height="120" rx="6" fill="#FFFFFF"/>
    <circle cx="1" cy="0" r="44" fill="#0EA5E9"/>
    <path d="M-26 0 A26 26 0 0 1 26 0 A16 16 0 0 1 -6 0" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>
  </g>
  <!-- Bottom fluffy cloud banks -->
  <g fill="#FFFFFF" opacity="0.92">
    <circle cx="110" cy="870" r="88"/><circle cx="265" cy="885" r="76"/><circle cx="1365" cy="885" r="80"/><circle cx="1510" cy="865" r="95"/>
  </g>
</svg>
`);

// 7. Magical Warm Wooden Classroom — sunlit arched window, warm timber paneling, floating sparkles
const MAGIC_CLASSROOM_SVG = encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="mc-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FDF4E3"/>
      <stop offset="58%" stop-color="#F6E2BE"/>
      <stop offset="100%" stop-color="#E4C18A"/>
    </linearGradient>
    <linearGradient id="mc-wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#B46E36"/>
      <stop offset="50%" stop-color="#8C4E22"/>
      <stop offset="100%" stop-color="#5C2E12"/>
    </linearGradient>
    <linearGradient id="mc-sun" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFBEB" stop-opacity="0.72"/>
      <stop offset="55%" stop-color="#FDE68A" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#FDE68A" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="mc-lamp" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFFBEB"/>
      <stop offset="40%" stop-color="#FDE68A" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="mc-win-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#BAE6FD"/>
      <stop offset="100%" stop-color="#FEF3C7"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#mc-wall)"/>
  <!-- Soft sunlit arched window on the left -->
  <g transform="translate(88, 125)">
    <path d="M0 440 L0 120 Q95 0 190 120 L190 440 Z" fill="url(#mc-win-sky)" stroke="#7C3F19" stroke-width="18"/>
    <line x1="95" y1="62" x2="95" y2="440" stroke="#7C3F19" stroke-width="10"/>
    <line x1="0" y1="245" x2="190" y2="245" stroke="#7C3F19" stroke-width="10"/>
  </g>
  <!-- Diagonal warm sunlit ray across the classroom -->
  <polygon points="105,220 270,220 1120,900 460,900" fill="url(#mc-sun)"/>
  <!-- Right bookshelf warm silhouette with colorful books -->
  <g transform="translate(1335, 165)">
    <rect x="0" y="0" width="215" height="465" rx="14" fill="#6E3916"/>
    <rect x="14" y="18" width="187" height="122" rx="6" fill="#4A240C"/>
    <rect x="14" y="160" width="187" height="122" rx="6" fill="#4A240C"/>
    <rect x="14" y="302" width="187" height="145" rx="6" fill="#4A240C"/>
    <!-- Colorful stacked book spines -->
    <g>
      <rect x="24" y="64" width="20" height="76" rx="3" fill="#EF4444"/>
      <rect x="48" y="50" width="24" height="90" rx="3" fill="#3B82F6"/>
      <rect x="76" y="72" width="18" height="68" rx="3" fill="#10B981"/>
      <rect x="98" y="56" width="22" height="84" rx="3" fill="#F59E0B"/>
      <rect x="126" y="66" width="22" height="74" rx="3" fill="#8B5CF6"/>
      <rect x="28" y="206" width="24" height="76" rx="3" fill="#F97316"/>
      <rect x="56" y="192" width="20" height="90" rx="3" fill="#0EA5E9"/>
      <rect x="82" y="210" width="26" height="72" rx="3" fill="#EC4899"/>
      <rect x="114" y="198" width="20" height="84" rx="3" fill="#14B8A6"/>
      <rect x="140" y="208" width="28" height="74" rx="3" fill="#EAB308"/>
    </g>
  </g>
  <!-- Hanging warm fairy pendant lanterns along top -->
  <g>
    <line x1="480" y1="0" x2="480" y2="95" stroke="#5C2E12" stroke-width="4"/>
    <circle cx="480" cy="112" r="95" fill="url(#mc-lamp)"/>
    <circle cx="480" cy="108" r="22" fill="#FFFBEB" stroke="#D97706" stroke-width="4"/>
    <line x1="1120" y1="0" x2="1120" y2="95" stroke="#5C2E12" stroke-width="4"/>
    <circle cx="1120" cy="112" r="95" fill="url(#mc-lamp)"/>
    <circle cx="1120" cy="108" r="22" fill="#FFFBEB" stroke="#D97706" stroke-width="4"/>
  </g>
  <!-- Lower wooden classroom wainscoting & desk ledge -->
  <rect x="0" y="665" width="1600" height="235" fill="url(#mc-wood)"/>
  <line x1="0" y1="665" x2="1600" y2="665" stroke="#FCD34D" stroke-opacity="0.45" stroke-width="6"/>
  <!-- Soft floating golden dust motes (magical classroom feel) -->
  <g fill="#FEF08A" opacity="0.72">
    <circle cx="380" cy="360" r="6"/><circle cx="540" cy="285" r="4"/>
    <circle cx="740" cy="390" r="5"/><circle cx="960" cy="260" r="6.5"/>
    <circle cx="1180" cy="410" r="4.5"/><circle cx="620" cy="540" r="5"/>
  </g>
</svg>
`);

export const MOVIE_CARTOON_BACKGROUNDS: MovieCartoonBackgroundDef[] = [
  {
    id: 'movieParisNight',
    nameAr: 'مدينة ليلية مضاءة وبرج مرتفع',
    nameEn: 'Paris Night City & Tower',
    hintAr: 'أجواء أبطال باريس الدافئة',
    hintEn: 'Warm glowing hero city night',
    isDarkScene: true,
    accent: '#F59E0B',
    svgUrl: PARIS_NIGHT_SVG,
  },
  {
    id: 'movieIcePalace',
    nameAr: 'قصر جليدي وسماء الشفق',
    nameEn: 'Ice Palace & Aurora Sky',
    hintAr: 'أجواء الشتاء والأميرات المتلألئة',
    hintEn: 'Shimmering winter crystal palace',
    isDarkScene: true,
    accent: '#38BDF8',
    svgUrl: ICE_PALACE_SVG,
  },
  {
    id: 'movieEnchantedForest',
    nameAr: 'غابة مسحورة وفطر مضيء',
    nameEn: 'Enchanted Glowing Forest',
    hintAr: 'أجواء الخيال والنجوم والغابة',
    hintEn: 'Bioluminescent fantasy woods',
    isDarkScene: true,
    accent: '#10B981',
    svgUrl: ENCHANTED_FOREST_SVG,
  },
  {
    id: 'movieCartoonSpace',
    nameAr: 'فضاء كرتوني وكواكب ملونة',
    nameEn: 'Cartoon Cosmic Adventure',
    hintAr: 'أجواء المغامرة الفضائية والمذنبات',
    hintEn: 'Colorful planets & shooting comets',
    isDarkScene: true,
    accent: '#A855F7',
    svgUrl: CARTOON_SPACE_SVG,
  },
  {
    id: 'movieTropicalOcean',
    nameAr: 'قاع محيط استوائي وشعب مرجانية',
    nameEn: 'Tropical Coral Ocean',
    hintAr: 'أجواء البحار وأشعة الشمس المائية',
    hintEn: 'Sunlit coral reef & bubbles',
    isDarkScene: false,
    accent: '#06B6D4',
    svgUrl: TROPICAL_OCEAN_SVG,
  },
  {
    id: 'movieCandyCloud',
    nameAr: 'قرية حلوى وسحاب وردي',
    nameEn: 'Candy Cloud & Rainbow',
    hintAr: 'أجواء مرحة وقوس قزح للأطفال',
    hintEn: 'Playful pink clouds & rainbow',
    isDarkScene: false,
    accent: '#EC4899',
    svgUrl: CANDY_CLOUD_SVG,
  },
  {
    id: 'movieMagicClassroom',
    nameAr: 'فصل دراسي سحري خشبي دافئ',
    nameEn: 'Magical Warm Classroom',
    hintAr: 'أجواء تعليمية دافئة بإضاءة ناعمة',
    hintEn: 'Cozy sunlit wooden classroom',
    isDarkScene: false,
    accent: '#D97706',
    svgUrl: MAGIC_CLASSROOM_SVG,
  },
];

export const MOVIE_CARTOON_BG_IDS: KidsThemeId[] = MOVIE_CARTOON_BACKGROUNDS.map((b) => b.id);

export const MOVIE_CARTOON_BG_MAP: Partial<Record<KidsThemeId, MovieCartoonBackgroundDef>> =
  Object.fromEntries(MOVIE_CARTOON_BACKGROUNDS.map((b) => [b.id, b]));

export function isMovieCartoonBg(id: KidsThemeId): boolean {
  return Boolean(MOVIE_CARTOON_BG_MAP[id]);
}

export function loadMovieCartoonBgPrefs(): MovieCartoonBgPrefs {
  try {
    const raw = window.localStorage.getItem(MOVIE_CARTOON_BG_PREFS_KEY);
    if (!raw) return { ...DEFAULT_MOVIE_CARTOON_BG_PREFS };
    const parsed = JSON.parse(raw) as Partial<MovieCartoonBgPrefs>;
    return {
      selectedId:
        typeof parsed.selectedId === 'string' && isMovieCartoonBg(parsed.selectedId as KidsThemeId)
          ? (parsed.selectedId as KidsThemeId)
          : undefined,
      overlayDimmer:
        typeof parsed.overlayDimmer === 'number' && Number.isFinite(parsed.overlayDimmer)
          ? Math.max(0, Math.min(0.85, parsed.overlayDimmer))
          : DEFAULT_MOVIE_CARTOON_BG_PREFS.overlayDimmer,
      dimmerTone:
        parsed.dimmerTone === 'light' || parsed.dimmerTone === 'dark' || parsed.dimmerTone === 'auto'
          ? parsed.dimmerTone
          : 'auto',
      cycleCartoonOnly: Boolean(parsed.cycleCartoonOnly),
    };
  } catch {
    return { ...DEFAULT_MOVIE_CARTOON_BG_PREFS };
  }
}

export function saveMovieCartoonBgPrefs(prefs: MovieCartoonBgPrefs): void {
  try {
    window.localStorage.setItem(MOVIE_CARTOON_BG_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
