export type Language = 'ar' | 'en';

export interface Translations {
  appName: string;
  teacherName: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  startTeaching: string;
  hideWelcome: string;
  quickTemplates: string;
  blankBoard: string;
  ruledBoard: string;
  gridBoard: string;
  coordBoard: string;
  whatsappLabel: string;
  lightMode: string;
  darkMode: string;
  turboMode: string;
  turboHint: string;
  collapseUI: string;
  expandUI: string;
  shortcuts: string;
  page: string;
  of: string;
  addPage: string;
  duplicatePage: string;
  deletePage: string;
  clearPage: string;
  confirmClear: string;
  undo: string;
  redo: string;
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  saveProject: string;
  loadProject: string;
  exportMenu: string;
  exportPNG: string;
  exportJPG: string;
  exportPDFCurrent: string;
  exportPDFAll: string;
  screenshot: string;
  pasteHint: string;
  // Tools
  select: string;
  hand: string;
  pen: string;
  calligraphy: string;
  brush: string;
  chalk: string;
  highlighter: string;
  spray: string;
  laser: string;
  objectEraser: string;
  pixelEraser: string;
  shapes: string;
  text: string;
  stickyNote: string;
  // Shape types
  line: string;
  dottedLine: string;
  dashedLine: string;
  parallelLines: string;
  arrow: string;
  dottedArrow: string;
  doubleArrow: string;
  curvedLine: string;
  curvedArrow: string;
  polyline: string;
  axes2d: string;
  square: string;
  rectangle: string;
  circle: string;
  ellipse: string;
  triangle: string;
  rightTriangle: string;
  equilateralTriangle: string;
  rhombus: string;
  parallelogram: string;
  trapezoid: string;
  pentagon: string;
  hexagon: string;
  octagon: string;
  star: string;
  heart: string;
  arc: string;
  sector: string;
  curlyBracket: string;
  squareBracket: string;
  callout: string;
  cube3d: string;
  cuboid3d: string;
  sphere3d: string;
  cylinder3d: string;
  cone3d: string;
  pyramid3d: string;
  triangularPyramid3d: string;
  prism3d: string;
  torus3d: string;
  outlined: string;
  filled: string;
  autoShape: string;
  // Properties
  color: string;
  thickness: string;
  opacity: string;
  fontSize: string;
  fontFamily: string;
  textBg: string;
  // Backgrounds
  backgrounds: string;
  bgColor: string;
  layouts: string;
  kidsThemes: string;
  layoutBlank: string;
  layoutGrid: string;
  layoutRuled: string;
  layoutWideRuled: string;
  layoutRuled9: string;
  layoutDouble: string;
  layoutEnglish4Line: string;
  layoutArabicCalligraphy4: string;
  layoutFrenchSeyes: string;
  layoutNarrow: string;
  layoutRightMarginRuled: string;
  layoutDoubleMarginRuled: string;
  layoutSlantCalligraphy: string;
  layoutDotted: string;
  layoutCrossGrid: string;
  layoutEngineeringGrid: string;
  layoutIsometric: string;
  layoutHexagonalGrid: string;
  layoutPolarGrid: string;
  layoutCoordinate: string;
  layoutFirstQuadrant: string;
  layoutMusicStaff: string;
  layoutHandwritingBox: string;
  layoutTianZiGe: string;
  layoutCornell: string;
  layoutTwoColumns: string;
  layoutThreeColumns: string;
  layoutWeeklyPlanner: string;
  layoutStoryboard: string;
  layoutChecklist: string;
  gridSnap: string;
  showGrid: string;
  gridDensity: string;
  gridFine: string;
  gridMedium: string;
  gridCoarse: string;
  themeMorning: string;
  themeChalkboard: string;
  themeParchment: string;
  themeEnglishLibrary: string;
  themeIslamicHeritage: string;
  themeScienceLab: string;
  themePhysicsField: string;
  themeChemistryBench: string;
  themeMathStudio: string;
  themeGeographyAtlas: string;
  themeCodingMatrix: string;
  themeArtsAtelier: string;
  themeSportsHealth: string;
  themeForest: string;
  themeObservatory: string;
  themeSpace: string;
  themeMeadow: string;
  themeOcean: string;
  themeWaterCycle: string;
  themeRainbowStudio: string;
  themeCoralReef: string;
  themeTreehouseCozy: string;
  themeCyberStem: string;
  themeArabesqueGold: string;
  themeCandyWonderland: string;
  themeKidsGreenChalkboard: string;
  themeKidsRainbowWhiteboard: string;
  themeKidsGalaxyChalkboard: string;
  themeKidsCandyWhiteboard: string;
  themeKidsOceanChalkboard: string;
  themeKidsGardenWhiteboard: string;
  themeKidsMintChalkboard: string;
  themeKidsSkyWhiteboard: string;
  themeKidsDoodleNotebook: string;
  themeBg3dMathLab: string;
  themeBg3dCalligraphyDesk: string;
  themeBg3dOrbitalSpace: string;
  themeBg3dConservatory: string;
  themeBg3dOceanHorizon: string;
  themeBg3dMarbleAtlas: string;
  themeBg3dToyboxStudio: string;
  themeBg3dCedarStudy: string;
  // Toolkits
  mathToolkit: string;
  ruler: string;
  protractor: string;
  compass: string;
  setSquare: string;
  calculator: string;
  manipulatives: string;
  base10: string;
  tenFrames: string;
  numberLine: string;
  abacus: string;
  // Presentation & Media
  presentation: string;
  timer: string;
  curtain: string;
  spotlight: string;
  magnifier: string;
  pdfAnnotator: string;
  insertImage: string;
  webcam: string;
  webEmbed: string;
  screenOverlay: string;
  stopScreenOverlay: string;
  screenRecorder: string;
  // Library
  library: string;
  // Gamification & Effects
  effectsAndGames: string;
  soundEffects: string;
  stickers: string;
  games: string;
  spinWheel: string;
  ticTacToe: string;
  memoryMatch: string;
  classRace: string;
  trafficLight: string;
  cursorEffects: string;
  cursorNormal: string;
  cursorLaserDot: string;
  cursorHaloSpotlight: string;
  cursorPointerWand: string;
  cursorRibbon: string;
  cursorNeon: string;
  cursorStars: string;
  cursorRipples: string;
  cursorCat: string;
  cursorOctopus: string;
  cursorTrailingDot: string;
  cursorGlowRings: string;
  cursorButterflies: string;
  cursorBubbles: string;
  cursorMagicDust: string;
  cursorGeoBurst: string;
  cursorMiniCursors: string;
  cursorFireflies: string;
  // Common actions
  close: string;
  insertToBoard: string;
  reset: string;
  cancel: string;
  confirm: string;
  deleteSelected: string;
  duplicateSelected: string;
  groupSelected: string;
  ungroupSelected: string;
  bringFront: string;
  sendBack: string;
  lockElement: string;
  unlockElement: string;
  footerRights: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  ar: {
    appName: 'سبورة RHS school للمدربة رضوى الشافعي',
    teacherName: 'المدربة رضوى الشافعي',
    welcomeTitle: 'مرحباً بكم في سبورة RHS school للمدربة رضوى الشافعي',
    welcomeSubtitle: 'إعداد وتقديم: المدربة رضوى الشافعي — بيئة تعليمية ذكية متكاملة للشرح التفاعلي والهندسة والعلوم والألعاب',
    startTeaching: 'ابدأ الشرح الآن',
    hideWelcome: 'إخفاء الترحيب',
    quickTemplates: 'قوالب بداية سريعة',
    blankBoard: 'سبورة سادة',
    ruledBoard: 'مسطر عادي',
    gridBoard: 'شبكة مربعات',
    coordBoard: 'مستوى إحداثي',
    whatsappLabel: 'تواصل واتساب',
    lightMode: 'الوضع النهاري',
    darkMode: 'الوضع الليلي',
    turboMode: 'تسريع الأداء',
    turboHint: 'تسريع الرسم لمشاركة الشاشة (Zoom / Meet)',
    collapseUI: 'طي الأشرطة',
    expandUI: 'إظهار الأشرطة',
    shortcuts: 'اختصارات لوحة المفاتيح',
    page: 'صفحة',
    of: 'من',
    addPage: 'إضافة صفحة',
    duplicatePage: 'تكرار الصفحة',
    deletePage: 'حذف الصفحة',
    clearPage: 'مسح الصفحة',
    confirmClear: 'هل تريد مسح محتويات هذه الصفحة؟',
    undo: 'تراجع',
    redo: 'إعادة',
    zoomIn: 'تكبير',
    zoomOut: 'تصغير',
    resetView: 'إعادة ضبط المنظور (Home)',
    saveProject: 'حفظ المشروع (.json)',
    loadProject: 'استيراد مشروع (.json)',
    exportMenu: 'تصدير وحفظ',
    exportPNG: 'تصدير الصفحة كصورة PNG',
    exportJPG: 'تصدير الصفحة كصورة JPG',
    exportPDFCurrent: 'تصدير الصفحة كملف PDF',
    exportPDFAll: 'تصدير كل الصفحات PDF',
    screenshot: 'لقطة شاشة سريعة',
    pasteHint: 'يمكنك لصق الصور مباشرة بـ Ctrl+V',
    select: 'تحديد وتحريك',
    hand: 'تحريك الكانفاس',
    pen: 'قلم عادي',
    calligraphy: 'قلم خط عربي مشطوف',
    brush: 'فرشاة ناعمة',
    chalk: 'طباشير واقعي',
    highlighter: 'قلم تحديد شفاف',
    spray: 'بخاخ ألوان',
    laser: 'قلم ليزر سحري',
    objectEraser: 'ممحاة ذكية (حذف العنصر)',
    pixelEraser: 'ممحاة جزئية (أستيكة)',
    shapes: 'الخطوط والأشكال',
    text: 'كتابة نص',
    stickyNote: 'ملاحظة لاصقة',
    line: 'خط مستقيم',
    dottedLine: 'خط منقط',
    dashedLine: 'خط متقطع',
    parallelLines: 'خطان متوازيان',
    arrow: 'سهم أحادي',
    dottedArrow: 'سهم منقط',
    doubleArrow: 'سهم مزدوج',
    curvedLine: 'خط منحني',
    curvedArrow: 'سهم منحني',
    polyline: 'خط منكسر / حر',
    axes2d: 'محاور إحداثيات',
    square: 'مربع',
    rectangle: 'مستطيل',
    circle: 'دائرة',
    ellipse: 'بيضاوي',
    triangle: 'مثلث',
    rightTriangle: 'مثلث قائم',
    equilateralTriangle: 'مثلث متساوي',
    rhombus: 'معين',
    parallelogram: 'متوازي أضلاع',
    trapezoid: 'شبه منحرف',
    pentagon: 'خماسي',
    hexagon: 'سداسي',
    octagon: 'مثمن',
    star: 'نجمة',
    heart: 'قلب',
    arc: 'قوس',
    sector: 'قطاع دائري',
    curlyBracket: 'قوس مجموعة { }',
    squareBracket: 'قوس معقوف [ ]',
    callout: 'فقاعة توضيح',
    cube3d: 'مكعب 3D',
    cuboid3d: 'متوازي مستطيلات 3D',
    sphere3d: 'كرة 3D',
    cylinder3d: 'أسطوانة 3D',
    cone3d: 'مخروط 3D',
    pyramid3d: 'هرم رباعي 3D',
    triangularPyramid3d: 'هرم ثلاثي 3D',
    prism3d: 'منشور ثلاثي 3D',
    torus3d: 'حلقة / توروس 3D',
    outlined: 'مفرغ',
    filled: 'مصمت',
    autoShape: 'تعرف تلقائي على الأشكال',
    color: 'اللون',
    thickness: 'السمك',
    opacity: 'الشفافية',
    fontSize: 'حجم الخط',
    fontFamily: 'نوع الخط',
    textBg: 'خلفية النص',
    backgrounds: 'الخلفيات والشبكات',
    bgColor: 'لون الخلفية',
    layouts: 'تخطيطات الأسطر والشبكات',
    kidsThemes: 'خلفيات تعليمية فائقة الدقة 8K',
    layoutBlank: 'سادة',
    layoutGrid: 'شبكة مربعات',
    layoutRuled: 'مسطر عادي',
    layoutWideRuled: 'مسطر واسع',
    layoutRuled9: 'مسطر 9 أسطر',
    layoutDouble: 'سطرين إنجليزي',
    layoutEnglish4Line: '4 أسطر إنجليزي',
    layoutArabicCalligraphy4: 'خط عربي (4 خطوط)',
    layoutFrenchSeyes: 'تخطيط فرنسي (Séyès)',
    layoutNarrow: 'مسطر ضيق',
    layoutRightMarginRuled: 'مسطر بهامش يمين',
    layoutDoubleMarginRuled: 'مسطر بهامشين',
    layoutSlantCalligraphy: 'خطوط مائلة للخط',
    layoutDotted: 'منقط',
    layoutCrossGrid: 'شبكة علامات (+)',
    layoutEngineeringGrid: 'شبكة هندسية',
    layoutIsometric: 'أيزومتري 3D',
    layoutHexagonalGrid: 'شبكة سداسية',
    layoutPolarGrid: 'شبكة قطبية دائرية',
    layoutCoordinate: 'مستوى إحداثي',
    layoutFirstQuadrant: 'الربع الأول (x, y ≥ 0)',
    layoutMusicStaff: 'مدرج موسيقي',
    layoutHandwritingBox: 'مربعات التأسيس',
    layoutTianZiGe: 'مربعات متقاطعة',
    layoutCornell: 'تخطيط كورنيل للمذاكرة',
    layoutTwoColumns: 'عمودان متساويان',
    layoutThreeColumns: '3 أعمدة',
    layoutWeeklyPlanner: 'جدول أسبوعي',
    layoutStoryboard: 'إطارات قصة مصوّرة',
    layoutChecklist: 'قائمة مهام واختيار',
    gridSnap: 'محاذاة مغناطيسية للشبكة',
    showGrid: 'إظهار الشبكة',
    gridDensity: 'كثافة الشبكة',
    gridFine: 'دقيقة',
    gridMedium: 'متوسطة',
    gridCoarse: 'واسعة',
    themeMorning: 'صباح الفصل',
    themeChalkboard: 'سبورة الفصل 8K',
    themeParchment: 'العربية والخط 8K',
    themeEnglishLibrary: 'الإنجليزي والمكتبة 8K',
    themeIslamicHeritage: 'الدين والقرآن 8K',
    themeScienceLab: 'معمل العلوم 8K',
    themePhysicsField: 'الفيزياء والحركة 8K',
    themeChemistryBench: 'مختبر الكيمياء 8K',
    themeMathStudio: 'مرسم الهندسة 8K',
    themeGeographyAtlas: 'الدراسات والأطلس 8K',
    themeCodingMatrix: 'الحاسب والبرمجة 8K',
    themeArtsAtelier: 'الفنون والموسيقى 8K',
    themeSportsHealth: 'الرياضة والصحة 8K',
    themeForest: 'غابة الحكايات 8K',
    themeObservatory: 'المرصد الفلكي 8K',
    themeSpace: 'رحلة الفضاء',
    themeMeadow: 'الطبيعة والمروج',
    themeOcean: 'أعماق البحار',
    themeWaterCycle: 'الطبيعة والماء 8K',
    themeRainbowStudio: 'مرسم قوس قزح والألوان 8K',
    themeCoralReef: 'الشعاب المرجانية المضيئة 8K',
    themeTreehouseCozy: 'بيت الشجرة والقصص 8K',
    themeCyberStem: 'معمل المستقبل والنيون 8K',
    themeArabesqueGold: 'الزخرفة الذهبية والأندلس 8K',
    themeCandyWonderland: 'عالم الحلوى والأرقام 8K',
    themeKidsGreenChalkboard: 'سبورة الفصل المبهجة للأطفال 8K',
    themeKidsRainbowWhiteboard: 'سبورة قوس قزح البيضاء 8K',
    themeKidsGalaxyChalkboard: 'سبورة الفضاء والنجوم للأطفال 8K',
    themeKidsCandyWhiteboard: 'سبورة الباستيل والماكرون 8K',
    themeKidsOceanChalkboard: 'سبورة المحيط والفقاعات 8K',
    themeKidsGardenWhiteboard: 'سبورة الحديقة والشمس 8K',
    themeKidsMintChalkboard: 'السبورة الخضراء النعناعية',
    themeKidsSkyWhiteboard: 'السبورة السماوية للأطفال',
    themeKidsDoodleNotebook: 'سبورة الدفتر المدرسي',
    themeBg3dMathLab: 'مختبر الهندسة 3D',
    themeBg3dCalligraphyDesk: 'مكتب الخط واللغات 3D',
    themeBg3dOrbitalSpace: 'المرصد الفضائي المداري 3D',
    themeBg3dConservatory: 'المرسم الزجاجي والطبيعة 3D',
    themeBg3dOceanHorizon: 'أفق المحيط الهادئ 3D',
    themeBg3dMarbleAtlas: 'أطلس التاريخ والرخام 3D',
    themeBg3dToyboxStudio: 'استوديو الألعاب والمكعبات 3D',
    themeBg3dCedarStudy: 'قاعة الأرز الهادئة 3D',
    mathToolkit: 'الحقيبة الهندسية والرياضيات',
    ruler: 'مسطرة ذكية',
    protractor: 'منقلة الزوايا',
    compass: 'الفرجار (البرجل)',
    setSquare: 'مثلث قائم الزاوية',
    calculator: 'آلة حاسبة علمية',
    manipulatives: 'مجسمات الرياضيات البصرية',
    base10: 'مكعبات الأساس 10',
    tenFrames: 'الإطارات العشرية',
    numberLine: 'خط الأعداد التفاعلي',
    abacus: 'عدّاد السوروبان',
    presentation: 'أدوات العرض',
    timer: 'المؤقت وساعة الإيقاف',
    curtain: 'ستارة التغطية الذكية',
    spotlight: 'كشاف التركيز',
    magnifier: 'العدسة المكبرة',
    pdfAnnotator: 'عارض والكتابة على PDF',
    insertImage: 'إدراج صورة من الجهاز',
    webcam: 'كاميرا الويب / الوثائق',
    webEmbed: 'تضمين فيديو / موقع',
    screenOverlay: 'عرض سطح المكتب',
    stopScreenOverlay: 'إيقاف العرض',
    screenRecorder: 'استوديو تسجيل الحصة',
    library: 'المكتبة التفاعلية والمواد',
    effectsAndGames: 'التحفيز والألعاب والمؤشر',
    soundEffects: 'المؤثرات الصوتية والبصرية',
    stickers: 'ملصقات تشجيعية',
    games: 'الألعاب الصفية التفاعلية',
    spinWheel: 'العجلة الدوارة للأسماء',
    ticTacToe: 'لعبة إكس أو (X-O)',
    memoryMatch: 'كروت الذاكرة والمطابقة',
    classRace: 'سباق تسلق القمة',
    trafficLight: 'إشارة المرور الصفية',
    cursorEffects: 'تأثيرات مؤشر الماوس',
    cursorNormal: 'طبيعي',
    cursorLaserDot: 'نقطة ليزر',
    cursorHaloSpotlight: 'هالة ضوئية',
    cursorPointerWand: 'مؤشر المعلم',
    cursorRibbon: 'شريط ملون',
    cursorNeon: 'نيون متوهج',
    cursorStars: 'تناثر النجوم',
    cursorRipples: 'دوائر متموجة',
    cursorCat: 'رفيق القطة',
    cursorOctopus: 'رفيق الأخطبوط',
    cursorTrailingDot: 'نقطة متتبعة مغناطيسية',
    cursorGlowRings: 'حلقات نبض متوهجة',
    cursorButterflies: 'فراشات ويراعات محلّقة',
    cursorBubbles: 'فقاعات قزحية عائمة',
    cursorMagicDust: 'غبار السحر المتلألئ',
    cursorGeoBurst: 'أشكال هندسية متناثرة',
    cursorMiniCursors: 'مؤشرات صغيرة ملاحقة',
    cursorFireflies: 'يراعات مضيئة',
    close: 'إغلاق',
    insertToBoard: 'إدراج على السبورة',
    reset: 'إعادة ضبط',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    deleteSelected: 'حذف المحدد',
    duplicateSelected: 'تكرار المحدد',
    groupSelected: 'تجميع العناصر',
    ungroupSelected: 'فك التجميع',
    bringFront: 'إحضار للأمام',
    sendBack: 'إرسال للخلف',
    lockElement: 'قفل العنصر',
    unlockElement: 'فك القفل',
    footerRights: 'سبورة RHS school للمدربة رضوى الشافعي — Tr. Radwa El-Shafe\'y — مجانية ومفتوحة بالكامل للجميع',
  },
  en: {
    appName: "RHS School Whiteboard — Trainer Radwa El-Shafe'y",
    teacherName: "Trainer Radwa El-Shafe'y",
    welcomeTitle: "Welcome to RHS School Whiteboard — Trainer Radwa El-Shafe'y",
    welcomeSubtitle: "By Trainer Radwa El-Shafe'y (رضوى الشافعي) — Complete interactive teaching studio for drawing, geometry, science, and classroom games",
    startTeaching: 'Start Teaching',
    hideWelcome: 'Dismiss',
    quickTemplates: 'Quick Start Layouts',
    blankBoard: 'Blank Canvas',
    ruledBoard: 'Ruled Lines',
    gridBoard: 'Square Grid',
    coordBoard: 'Coordinate Plane',
    whatsappLabel: 'WhatsApp',
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    turboMode: 'Turbo Mode',
    turboHint: 'Optimize rendering for Zoom & Google Meet screen sharing',
    collapseUI: 'Collapse Toolbars',
    expandUI: 'Show Toolbars',
    shortcuts: 'Keyboard Shortcuts',
    page: 'Page',
    of: 'of',
    addPage: 'Add Page',
    duplicatePage: 'Duplicate Page',
    deletePage: 'Delete Page',
    clearPage: 'Clear Page',
    confirmClear: 'Clear all items on this page?',
    undo: 'Undo',
    redo: 'Redo',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    resetView: 'Reset View (Home)',
    saveProject: 'Save Project (.json)',
    loadProject: 'Import Project (.json)',
    exportMenu: 'Export & Save',
    exportPNG: 'Export Page as PNG',
    exportJPG: 'Export Page as JPG',
    exportPDFCurrent: 'Export Page as PDF',
    exportPDFAll: 'Export All Pages as PDF',
    screenshot: 'Quick Screenshot',
    pasteHint: 'Tip: Paste images directly with Ctrl+V',
    select: 'Select & Transform',
    hand: 'Pan Canvas',
    pen: 'Standard Pen',
    calligraphy: 'Arabic Calligraphy Pen',
    brush: 'Soft Brush',
    chalk: 'Realistic Chalk',
    highlighter: 'Highlighter',
    spray: 'Airbrush Spray',
    laser: 'Magic Laser Pen',
    objectEraser: 'Smart Object Eraser',
    pixelEraser: 'Partial Pixel Eraser',
    shapes: 'Lines & Shapes',
    text: 'Text Box',
    stickyNote: 'Sticky Note',
    line: 'Straight Line',
    dottedLine: 'Dotted Line',
    dashedLine: 'Dashed Line',
    parallelLines: 'Parallel Lines',
    arrow: 'Solid Arrow',
    dottedArrow: 'Dotted Arrow',
    doubleArrow: 'Double Arrow',
    curvedLine: 'Curved Line',
    curvedArrow: 'Curved Arrow',
    polyline: 'Zigzag / Multi-Line',
    axes2d: 'Coordinate Axes',
    square: 'Square',
    rectangle: 'Rectangle',
    circle: 'Circle',
    ellipse: 'Ellipse',
    triangle: 'Triangle',
    rightTriangle: 'Right Triangle',
    equilateralTriangle: 'Equilateral △',
    rhombus: 'Rhombus',
    parallelogram: 'Parallelogram',
    trapezoid: 'Trapezoid',
    pentagon: 'Pentagon',
    hexagon: 'Hexagon',
    octagon: 'Octagon',
    star: 'Star',
    heart: 'Heart',
    arc: 'Circular Arc',
    sector: 'Circle Sector',
    curlyBracket: 'Curly Brace { }',
    squareBracket: 'Bracket [ ]',
    callout: 'Speech Callout',
    cube3d: '3D Cube',
    cuboid3d: '3D Cuboid',
    sphere3d: '3D Sphere',
    cylinder3d: '3D Cylinder',
    cone3d: '3D Cone',
    pyramid3d: '3D Square Pyramid',
    triangularPyramid3d: '3D Tri-Pyramid',
    prism3d: '3D Prism',
    torus3d: '3D Torus',
    outlined: 'Outlined',
    filled: 'Filled',
    autoShape: 'Auto-Shape Recognition',
    color: 'Color',
    thickness: 'Thickness',
    opacity: 'Opacity',
    fontSize: 'Font Size',
    fontFamily: 'Font Family',
    textBg: 'Text Highlight',
    backgrounds: 'Backgrounds & Grids',
    bgColor: 'Board Color',
    layouts: 'Grid & Line Layouts',
    kidsThemes: '8K UHD Educational Backgrounds',
    layoutBlank: 'Blank',
    layoutGrid: 'Square Grid',
    layoutRuled: 'Ruled Lines',
    layoutWideRuled: 'Wide Ruled',
    layoutRuled9: '9-Line Ruled',
    layoutDouble: 'English Double Lines',
    layoutEnglish4Line: '4-Line English',
    layoutArabicCalligraphy4: 'Arabic 4-Line Guide',
    layoutFrenchSeyes: 'French Séyès',
    layoutNarrow: 'Narrow Ruled',
    layoutRightMarginRuled: 'Right Margin Ruled',
    layoutDoubleMarginRuled: 'Double Margin Ruled',
    layoutSlantCalligraphy: 'Slant Calligraphy',
    layoutDotted: 'Dotted Grid',
    layoutCrossGrid: 'Crosshair (+) Grid',
    layoutEngineeringGrid: 'Engineering Grid',
    layoutIsometric: 'Isometric 3D',
    layoutHexagonalGrid: 'Hexagonal Grid',
    layoutPolarGrid: 'Polar Radial Grid',
    layoutCoordinate: 'Coordinate Plane',
    layoutFirstQuadrant: 'First Quadrant Grid',
    layoutMusicStaff: 'Music Staff',
    layoutHandwritingBox: 'Starter Boxes',
    layoutTianZiGe: 'Cross-Guide Boxes',
    layoutCornell: 'Cornell Notes',
    layoutTwoColumns: 'Two Columns',
    layoutThreeColumns: 'Three Columns',
    layoutWeeklyPlanner: 'Weekly Planner',
    layoutStoryboard: 'Storyboard Frames',
    layoutChecklist: 'Checklist Lines',
    gridSnap: 'Magnetic Snap',
    showGrid: 'Show Grid',
    gridDensity: 'Density',
    gridFine: 'Fine',
    gridMedium: 'Medium',
    gridCoarse: 'Coarse',
    themeMorning: 'Sunny Classroom',
    themeChalkboard: 'Chalkboard 8K',
    themeParchment: 'Arabic Calligraphy 8K',
    themeEnglishLibrary: 'English Library 8K',
    themeIslamicHeritage: 'Islamic Heritage 8K',
    themeScienceLab: 'STEM Science Lab 8K',
    themePhysicsField: 'Physics & Motion 8K',
    themeChemistryBench: 'Chemistry Lab 8K',
    themeMathStudio: 'Geometry Studio 8K',
    themeGeographyAtlas: 'Geography Atlas 8K',
    themeCodingMatrix: 'CS & Coding 8K',
    themeArtsAtelier: 'Arts & Music 8K',
    themeSportsHealth: 'PE & Health 8K',
    themeForest: 'Storybook Forest 8K',
    themeObservatory: 'Aurora Observatory 8K',
    themeSpace: 'Space Cosmos',
    themeMeadow: 'Nature Meadow',
    themeOcean: 'Ocean Adventure',
    themeWaterCycle: 'Nature Valley 8K',
    themeRainbowStudio: 'Rainbow Craft Studio 8K',
    themeCoralReef: 'Coral Reef Ocean 8K',
    themeTreehouseCozy: 'Cozy Treehouse Library 8K',
    themeCyberStem: 'Cyber STEM Lab 8K',
    themeArabesqueGold: 'Golden Arabesque 8K',
    themeCandyWonderland: 'Candy Math Land 8K',
    themeKidsGreenChalkboard: 'Kids Green Chalkboard 8K',
    themeKidsRainbowWhiteboard: 'Rainbow Kids Whiteboard 8K',
    themeKidsGalaxyChalkboard: 'Galaxy Kids Chalkboard 8K',
    themeKidsCandyWhiteboard: 'Pastel Macaron Whiteboard 8K',
    themeKidsOceanChalkboard: 'Ocean Kids Chalkboard 8K',
    themeKidsGardenWhiteboard: 'Sunny Garden Whiteboard 8K',
    themeKidsMintChalkboard: 'Soft Mint Chalkboard',
    themeKidsSkyWhiteboard: 'Sky Cloud Whiteboard',
    themeKidsDoodleNotebook: 'School Notebook Board',
    themeBg3dMathLab: '3D Math & Geometry Lab',
    themeBg3dCalligraphyDesk: '3D Language & Desk Studio',
    themeBg3dOrbitalSpace: '3D Orbital Space Lab',
    themeBg3dConservatory: '3D Sunlit Conservatory',
    themeBg3dOceanHorizon: '3D Ocean Horizon Desk',
    themeBg3dMarbleAtlas: '3D History & Marble Atlas',
    themeBg3dToyboxStudio: '3D Playful Blocks Studio',
    themeBg3dCedarStudy: '3D Calm Cedar Study',
    mathToolkit: 'Math & Geometry Toolkit',
    ruler: 'Smart Ruler',
    protractor: 'Protractor (180°/360°)',
    compass: 'Geometry Compass',
    setSquare: 'Set Square',
    calculator: 'Scientific Calculator',
    manipulatives: 'K-6 Math Manipulatives',
    base10: 'Base-10 Blocks',
    tenFrames: 'Ten Frames',
    numberLine: 'Interactive Number Line',
    abacus: 'Soroban Abacus',
    presentation: 'Presentation Tools',
    timer: 'Timer & Stopwatch',
    curtain: 'Screen Curtain',
    spotlight: 'Focus Spotlight',
    magnifier: 'Magnifier Lens',
    pdfAnnotator: 'PDF Viewer & Annotator',
    insertImage: 'Insert Image',
    webcam: 'Webcam / Doc Cam',
    webEmbed: 'YouTube / Web Embed',
    screenOverlay: 'Desktop Overlay',
    stopScreenOverlay: 'Stop Overlay',
    screenRecorder: 'Flexible Lesson Recorder',
    library: 'Interactive Library & Subjects',
    effectsAndGames: 'Rewards, Games & Cursor',
    soundEffects: 'Sound & Visual Effects',
    stickers: 'Reward Stickers',
    games: 'Classroom Games',
    spinWheel: 'Name Spinning Wheel',
    ticTacToe: 'Tic-Tac-Toe',
    memoryMatch: 'Memory Match Cards',
    classRace: 'Classroom Summit Race',
    trafficLight: 'Traffic Light',
    cursorEffects: 'Cursor Trails & Pointers',
    cursorNormal: 'Normal',
    cursorLaserDot: 'Laser Dot',
    cursorHaloSpotlight: 'Halo Spotlight',
    cursorPointerWand: 'Teacher Wand',
    cursorRibbon: 'Color Ribbon',
    cursorNeon: 'Neon Glow',
    cursorStars: 'Star Scatter',
    cursorRipples: 'Water Ripples',
    cursorCat: 'Cat Companion',
    cursorOctopus: 'Octopus Companion',
    cursorTrailingDot: 'Magnetic Follower Dot',
    cursorGlowRings: 'Pulse Glow Rings',
    cursorButterflies: 'Fluttering Butterflies',
    cursorBubbles: 'Iridescent Bubbles',
    cursorMagicDust: 'Magic Wand Dust',
    cursorGeoBurst: 'Geometric Burst',
    cursorMiniCursors: 'Mini Follower Cursors',
    cursorFireflies: 'Glowing Fireflies',
    close: 'Close',
    insertToBoard: 'Insert to Board',
    reset: 'Reset',
    cancel: 'Cancel',
    confirm: 'Confirm',
    deleteSelected: 'Delete Selected',
    duplicateSelected: 'Duplicate',
    groupSelected: 'Group',
    ungroupSelected: 'Ungroup',
    bringFront: 'Bring Forward',
    sendBack: 'Send Backward',
    lockElement: 'Lock Item',
    unlockElement: 'Unlock Item',
    footerRights: "RHS School Whiteboard — Trainer Radwa El-Shafe'y (رضوى الشافعي) — 100% Free & Unlocked",
  },
};
