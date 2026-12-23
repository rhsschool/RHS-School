// Comprehensive, geographically accurate coastlines, 22 Arab League national polygons,
// strategic waterways/straits, major rivers, mountain ranges, and world nations/continents.
// Used for realistic 3D Globe rendering and Multi-Mode Interactive Relief/Political/Quiz Maps.

export interface GeoLandmass {
  id: string;
  ar: string;
  en: string;
  biome: 'forest' | 'desert' | 'steppe' | 'ice' | 'savanna';
  labelLat: number;
  labelLon: number;
  pts: Array<[number, number]>; // [lat, lon]
}

export interface ArabCountryData {
  id: string;
  ar: string;
  en: string;
  capitalAr: string;
  capitalEn: string;
  lat: number;
  lon: number;
  capitalLat: number;
  capitalLon: number;
  region: 'africa' | 'asia';
  color: string;
  areaAr: string;
  areaEn: string;
  factAr: string;
  factEn: string;
  poly: Array<[number, number]>;
}

export interface GeoWaterway {
  id: string;
  kind: 'strait' | 'canal' | 'sea' | 'ocean';
  ar: string;
  en: string;
  lat: number;
  lon: number;
  factAr: string;
  factEn: string;
  scope: 'arab' | 'world' | 'both';
}

export interface GeoMountainFeature {
  id: string;
  ar: string;
  en: string;
  peaks: Array<[number, number]>;
  scope: 'arab' | 'world';
}

export interface WorldRegionPin {
  id: string;
  kind: 'continent' | 'country';
  ar: string;
  en: string;
  capitalAr: string;
  capitalEn: string;
  lat: number;
  lon: number;
  color: string;
  factAr: string;
  factEn: string;
}

// High-resolution world continent & major island coastlines
export const WORLD_LANDMASSES: GeoLandmass[] = [
  {
    id: 'africa',
    ar: 'أفريقيا',
    en: 'Africa',
    biome: 'savanna',
    labelLat: 5,
    labelLon: 20,
    pts: [
      [35.8, -5.9], [35.2, -2.5], [36.8, 3.0], [37.2, 10.5], [32.9, 13.0],
      [30.5, 19.0], [32.6, 23.0], [31.2, 30.0], [31.2, 32.4], [27.5, 34.0],
      [22.0, 36.8], [15.5, 39.5], [12.5, 43.3], [11.8, 51.3], [4.5, 48.0],
      [-1.5, 41.5], [-10.5, 40.5], [-19.8, 35.0], [-26.0, 32.9], [-34.0, 25.6],
      [-34.8, 20.0], [-33.9, 18.4], [-26.5, 15.0], [-17.5, 11.8], [-6.0, 12.2],
      [4.0, 9.5], [6.4, 3.4], [4.8, -7.5], [8.5, -13.2], [14.7, -17.5],
      [20.8, -17.0], [27.0, -13.2], [30.4, -9.6], [33.6, -7.6],
    ],
  },
  {
    id: 'madagascar',
    ar: 'مدغشقر',
    en: 'Madagascar',
    biome: 'forest',
    labelLat: -19,
    labelLon: 46.5,
    pts: [[-12.0, 49.3], [-15.5, 50.4], [-25.0, 47.0], [-25.5, 45.0], [-20.0, 44.3], [-15.5, 46.2]],
  },
  {
    id: 'europe',
    ar: 'أوروبا',
    en: 'Europe',
    biome: 'forest',
    labelLat: 49,
    labelLon: 16,
    pts: [
      [36.0, -5.6], [37.0, -9.0], [43.4, -8.5], [43.5, -1.8], [48.4, -4.5],
      [51.0, 2.0], [54.0, 8.5], [57.7, 10.6], [56.0, 12.6], [59.3, 18.0],
      [65.5, 22.0], [70.0, 20.0], [71.1, 25.8], [69.0, 36.0], [66.5, 41.0],
      [68.5, 58.0], [56.0, 58.0], [47.0, 42.0], [44.5, 38.0], [46.4, 30.7],
      [41.2, 29.0], [38.0, 24.0], [36.8, 22.5], [40.5, 19.5], [45.5, 13.8],
      [40.5, 18.0], [38.0, 15.6], [41.9, 12.5], [44.4, 8.9], [43.3, 5.4],
      [41.4, 2.2], [36.7, -2.5],
    ],
  },
  {
    id: 'uk',
    ar: 'بريطانيا',
    en: 'UK',
    biome: 'forest',
    labelLat: 54,
    labelLon: -2,
    pts: [[50.1, -5.5], [51.5, 1.4], [55.8, -2.0], [58.6, -3.1], [57.5, -6.2], [53.4, -4.5]],
  },
  {
    id: 'iceland',
    ar: 'آيسلندا',
    en: 'Iceland',
    biome: 'ice',
    labelLat: 65,
    labelLon: -18,
    pts: [[63.5, -20.0], [65.0, -14.0], [66.5, -18.0], [65.5, -24.0]],
  },
  {
    id: 'asia',
    ar: 'آسيا',
    en: 'Asia',
    biome: 'steppe',
    labelLat: 39,
    labelLon: 92,
    pts: [
      [41.2, 29.0], [41.5, 41.5], [45.0, 48.0], [55.0, 58.0], [68.5, 58.0],
      [73.0, 72.0], [77.5, 104.0], [72.0, 130.0], [68.5, 175.0], [60.0, 165.0],
      [52.0, 141.0], [42.0, 131.0], [35.0, 129.0], [38.5, 121.0], [31.2, 121.5],
      [22.3, 114.2], [20.5, 106.8], [11.0, 109.0], [8.5, 105.0], [13.5, 100.5],
      [2.0, 103.5], [16.5, 96.5], [22.0, 91.5], [16.5, 82.0], [8.1, 77.5],
      [19.0, 72.8], [24.8, 67.0], [25.3, 57.0], [26.2, 56.4], [24.4, 54.4],
      [25.3, 51.5], [29.4, 48.0], [22.5, 59.8], [17.0, 54.1], [12.8, 45.0],
      [12.6, 43.4], [21.5, 39.2], [29.5, 35.0], [31.2, 34.2], [33.9, 35.5],
      [36.8, 35.8], [36.2, 29.5], [38.4, 27.1],
    ],
  },
  {
    id: 'srilanka',
    ar: 'سريلانكا',
    en: 'Sri Lanka',
    biome: 'forest',
    labelLat: 7.5,
    labelLon: 80.7,
    pts: [[9.8, 80.0], [7.8, 81.8], [6.0, 80.5], [7.5, 79.8]],
  },
  {
    id: 'japan',
    ar: 'اليابان',
    en: 'Japan',
    biome: 'forest',
    labelLat: 36.5,
    labelLon: 138,
    pts: [[31.5, 130.5], [34.0, 135.5], [36.0, 140.5], [41.5, 141.5], [45.2, 142.0], [43.0, 145.5], [38.0, 141.0], [33.5, 131.0]],
  },
  {
    id: 'indonesia',
    ar: 'إندونيسيا',
    en: 'Indonesia',
    biome: 'forest',
    labelLat: -2,
    labelLon: 114,
    pts: [[5.5, 95.3], [-5.8, 105.5], [-8.5, 115.0], [-7.5, 114.0], [-1.0, 117.0], [1.5, 109.0]],
  },
  {
    id: 'namerica',
    ar: 'أمريكا الشمالية',
    en: 'N. America',
    biome: 'forest',
    labelLat: 44,
    labelLon: -102,
    pts: [
      [71.3, -156.5], [70.0, -130.0], [70.5, -88.0], [63.0, -78.0], [53.0, -56.0],
      [46.5, -53.0], [44.5, -66.0], [41.5, -70.0], [35.0, -75.5], [25.2, -80.3],
      [29.5, -85.0], [29.0, -95.0], [21.5, -97.0], [21.2, -86.8], [16.0, -86.0],
      [9.0, -79.5], [8.5, -83.5], [14.5, -92.5], [19.0, -104.5], [24.0, -110.0],
      [32.5, -117.1], [37.8, -122.5], [48.5, -124.7], [58.0, -136.5], [60.5, -151.0],
      [55.5, -162.0], [64.5, -166.0],
    ],
  },
  {
    id: 'greenland',
    ar: 'جرينلاند',
    en: 'Greenland',
    biome: 'ice',
    labelLat: 72,
    labelLon: -42,
    pts: [[60.0, -44.0], [65.5, -38.0], [75.0, -20.0], [82.5, -32.0], [78.0, -68.0], [68.0, -53.0]],
  },
  {
    id: 'samerica',
    ar: 'أمريكا الجنوبية',
    en: 'S. America',
    biome: 'forest',
    labelLat: -14,
    labelLon: -58,
    pts: [
      [11.0, -75.0], [12.0, -71.5], [10.5, -62.0], [6.5, -54.0], [0.5, -49.5],
      [-5.5, -35.2], [-13.0, -38.5], [-23.0, -42.0], [-34.5, -53.5], [-42.0, -64.5],
      [-54.8, -68.0], [-52.5, -74.5], [-42.0, -74.0], [-33.0, -71.6], [-18.5, -70.5],
      [-12.0, -77.1], [-4.5, -81.3], [2.0, -79.5], [9.0, -79.5],
    ],
  },
  {
    id: 'australia',
    ar: 'أستراليا',
    en: 'Australia',
    biome: 'desert',
    labelLat: -25,
    labelLon: 134,
    pts: [
      [-12.4, 130.8], [-11.5, 136.5], [-15.5, 136.5], [-11.0, 142.5], [-19.2, 146.8],
      [-27.5, 153.5], [-37.5, 150.0], [-38.5, 144.0], [-35.0, 136.0], [-32.0, 128.0],
      [-34.5, 115.1], [-22.0, 114.0], [-17.5, 122.2],
    ],
  },
  {
    id: 'newzealand',
    ar: 'نيوزيلندا',
    en: 'New Zealand',
    biome: 'forest',
    labelLat: -42,
    labelLon: 172,
    pts: [[-35.0, 173.5], [-38.5, 178.0], [-43.5, 172.8], [-46.5, 168.0], [-41.0, 172.0]],
  },
  {
    id: 'antarctica',
    ar: 'القارة القطبية',
    en: 'Antarctica',
    biome: 'ice',
    labelLat: -81,
    labelLon: 10,
    pts: [
      [-68.0, -180.0], [-72.0, -120.0], [-65.0, -60.0], [-72.0, -15.0],
      [-70.0, 35.0], [-67.5, 95.0], [-71.0, 145.0], [-74.0, 180.0],
      [-89.0, 180.0], [-89.0, -180.0],
    ],
  },
];

// All 22 Arab League Countries with authentic political boundary polygons & capitals
export const ARAB_COUNTRIES: ArabCountryData[] = [
  {
    id: 'eg',
    ar: 'مصر',
    en: 'Egypt',
    capitalAr: 'القاهرة',
    capitalEn: 'Cairo',
    lat: 26.8,
    lon: 30.2,
    capitalLat: 30.04,
    capitalLon: 31.24,
    region: 'africa',
    color: '#F59E0B',
    areaAr: '١,٠١٠,٤٠٨ كم²',
    areaEn: '1,010,408 km²',
    factAr: 'ملتقى أفريقيا وآسيا عبر شبه جزيرة سيناء؛ يمر بها نهر النيل وقناة السويس.',
    factEn: 'Bridges Africa & Asia via Sinai; home to the Nile River & Suez Canal.',
    poly: [
      [31.6, 25.1], [31.5, 30.0], [31.3, 32.3], [31.2, 34.2], [29.5, 34.9],
      [27.8, 34.2], [29.9, 32.5], [27.0, 33.9], [22.0, 36.8], [22.0, 25.0],
    ],
  },
  {
    id: 'ly',
    ar: 'ليبيا',
    en: 'Libya',
    capitalAr: 'طرابلس',
    capitalEn: 'Tripoli',
    lat: 27.0,
    lon: 17.5,
    capitalLat: 32.88,
    capitalLon: 13.19,
    region: 'africa',
    color: '#10B981',
    areaAr: '١,٧٥٩,٥٤٠ كم²',
    areaEn: '1,759,540 km²',
    factAr: 'رابع أكبر دولة في أفريقيا وتتمتع بأطول ساحل مطل على البحر المتوسط في شمال أفريقيا.',
    factEn: 'Has the longest Mediterranean coastline among North African countries.',
    poly: [
      [33.1, 11.5], [32.9, 13.2], [30.4, 19.2], [32.7, 23.0], [31.6, 25.1],
      [22.0, 25.0], [20.0, 24.0], [23.0, 15.0], [24.2, 10.2], [30.2, 9.5],
    ],
  },
  {
    id: 'tn',
    ar: 'تونس',
    en: 'Tunisia',
    capitalAr: 'تونس',
    capitalEn: 'Tunis',
    lat: 34.3,
    lon: 9.6,
    capitalLat: 36.8,
    capitalLon: 10.18,
    region: 'africa',
    color: '#EC4899',
    areaAr: '١٦٣,٦١٠ كم²',
    areaEn: '163,610 km²',
    factAr: 'أقصى نقطة شمالاً في القارة الأفريقية وتشتهر بآثار قرطاج والقيروان.',
    factEn: 'Northernmost African country, famed for Carthage and Kairouan.',
    poly: [
      [37.3, 9.5], [36.8, 10.8], [34.5, 10.5], [33.1, 11.5], [30.2, 9.5], [33.8, 7.6], [37.0, 8.6],
    ],
  },
  {
    id: 'dz',
    ar: 'الجزائر',
    en: 'Algeria',
    capitalAr: 'الجزائر',
    capitalEn: 'Algiers',
    lat: 28.0,
    lon: 2.5,
    capitalLat: 36.75,
    capitalLon: 3.04,
    region: 'africa',
    color: '#34D399',
    areaAr: '٢,٣٨١,٧٤١ كم²',
    areaEn: '2,381,741 km²',
    factAr: 'أكبر دولة عربية وإفريقية من حيث المساحة، تضم جبال أطلس والصحراء الكبرى.',
    factEn: 'Largest country in Africa & the Arab world, spanning Atlas peaks to Sahara.',
    poly: [
      [35.2, -2.2], [36.8, 3.0], [37.0, 8.6], [33.8, 7.6], [30.2, 9.5],
      [24.2, 10.2], [19.0, 4.2], [21.5, -1.5], [27.3, -8.7], [30.0, -5.0],
    ],
  },
  {
    id: 'ma',
    ar: 'المغرب',
    en: 'Morocco',
    capitalAr: 'الرباط',
    capitalEn: 'Rabat',
    lat: 31.8,
    lon: -6.5,
    capitalLat: 34.02,
    capitalLon: -6.84,
    region: 'africa',
    color: '#EF4444',
    areaAr: '٧١٠,٨٥٠ كم²',
    areaEn: '710,850 km²',
    factAr: 'يطل على المحيط الأطلسي والبحر المتوسط ويشرف على مضيق جبل طارق.',
    factEn: 'Borders both the Atlantic Ocean & Mediterranean at the Strait of Gibraltar.',
    poly: [
      [35.8, -5.8], [35.2, -2.2], [30.0, -5.0], [27.3, -8.7], [21.4, -17.0],
      [27.0, -13.2], [30.4, -9.6], [33.6, -7.6],
    ],
  },
  {
    id: 'mr',
    ar: 'موريتانيا',
    en: 'Mauritania',
    capitalAr: 'نواكشوط',
    capitalEn: 'Nouakchott',
    lat: 20.2,
    lon: -10.8,
    capitalLat: 18.08,
    capitalLon: -15.97,
    region: 'africa',
    color: '#A855F7',
    areaAr: '١,٠٣٠,٧٠٠ كم²',
    areaEn: '1,030,700 km²',
    factAr: 'تقع في أقصى غرب الوطن العربي وتشتهر بمدينة شنقيط التاريخية وشواطئ المحيط الأطلسي.',
    factEn: 'Westernmost continental Arab nation on the Atlantic Ocean coast.',
    poly: [
      [27.3, -8.7], [25.0, -4.8], [16.0, -5.5], [14.8, -12.2], [16.1, -16.5], [21.4, -17.0],
    ],
  },
  {
    id: 'sd',
    ar: 'السودان',
    en: 'Sudan',
    capitalAr: 'الخرطوم',
    capitalEn: 'Khartoum',
    lat: 15.8,
    lon: 30.2,
    capitalLat: 15.5,
    capitalLon: 32.56,
    region: 'africa',
    color: '#38BDF8',
    areaAr: '١,٨٨٦,٠٦٨ كم²',
    areaEn: '1,886,068 km²',
    factAr: 'يلتقي فيها النيل الأبيض بالنيل الأزرق عند الخرطوم لتشكيل نهر النيل العظيم.',
    factEn: 'Where White Nile and Blue Nile converge at Khartoum.',
    poly: [
      [22.0, 25.0], [22.0, 36.8], [18.0, 38.5], [14.5, 36.5], [9.8, 34.0],
      [9.5, 24.0], [15.5, 22.0], [20.0, 24.0],
    ],
  },
  {
    id: 'dj',
    ar: 'جيبوتي',
    en: 'Djibouti',
    capitalAr: 'جيبوتي',
    capitalEn: 'Djibouti',
    lat: 11.8,
    lon: 42.5,
    capitalLat: 11.59,
    capitalLon: 43.15,
    region: 'africa',
    color: '#06B6D4',
    areaAr: '٢٣,٢٠٠ كم²',
    areaEn: '23,200 km²',
    factAr: 'تشرف مباشرة على مضيق باب المندب بين البحر الأحمر وخليج عدن.',
    factEn: 'Strategic Red Sea / Bab el-Mandeb gateway at the Horn of Africa.',
    poly: [[12.7, 43.1], [11.5, 43.4], [11.0, 41.8], [12.3, 42.1]],
  },
  {
    id: 'so',
    ar: 'الصومال',
    en: 'Somalia',
    capitalAr: 'مقديشو',
    capitalEn: 'Mogadishu',
    lat: 5.5,
    lon: 46.2,
    capitalLat: 2.05,
    capitalLon: 45.32,
    region: 'africa',
    color: '#0EA5E9',
    areaAr: '٦٣٧,٦٥٧ كم²',
    areaEn: '637,657 km²',
    factAr: 'تقع في القرن الأفريقي ولها أطول ساحل في البر الرئيسي لأفريقيا على المحيط الهندي.',
    factEn: 'Covers the Horn of Africa with mainland Africa’s longest coastline.',
    poly: [
      [11.5, 43.4], [11.9, 51.3], [4.5, 48.0], [-1.5, 41.5], [4.0, 41.8], [9.0, 44.0], [11.0, 42.9],
    ],
  },
  {
    id: 'km',
    ar: 'جزر القمر',
    en: 'Comoros',
    capitalAr: 'موروني',
    capitalEn: 'Moroni',
    lat: -11.7,
    lon: 43.3,
    capitalLat: -11.7,
    capitalLon: 43.25,
    region: 'africa',
    color: '#14B8A6',
    areaAr: '٢,٢٣٥ كم²',
    areaEn: '2,235 km²',
    factAr: 'أرخبيل عربي في المحيط الهندي عند المدخل الشمالي لقناة موزمبيق وتلقب بجزر العطور.',
    factEn: 'Volcanic Arab archipelago in the Indian Ocean known as the Perfume Islands.',
    poly: [[-11.3, 43.2], [-11.4, 44.5], [-12.4, 44.5], [-12.1, 43.2]],
  },
  {
    id: 'sa',
    ar: 'السعودية',
    en: 'Saudi Arabia',
    capitalAr: 'الرياض',
    capitalEn: 'Riyadh',
    lat: 23.8,
    lon: 44.5,
    capitalLat: 24.71,
    capitalLon: 46.67,
    region: 'asia',
    color: '#16A34A',
    areaAr: '٢,١٤٩,٦٩٠ كم²',
    areaEn: '2,149,690 km²',
    factAr: 'تشغل معظم شبه الجزيرة العربية وتحتضن الحرمين الشريفين وتطل على البحر الأحمر والخليج العربي.',
    factEn: 'Occupies most of the Arabian Peninsula; home to Makkah and Madinah.',
    poly: [
      [32.1, 39.2], [29.1, 46.6], [28.5, 48.5], [24.2, 51.6], [22.6, 55.2],
      [18.8, 52.0], [16.9, 43.2], [16.4, 42.8], [21.5, 39.2], [28.0, 34.9], [29.4, 34.9], [31.5, 37.0],
    ],
  },
  {
    id: 'ye',
    ar: 'اليمن',
    en: 'Yemen',
    capitalAr: 'صنعاء',
    capitalEn: 'Sanaa',
    lat: 15.6,
    lon: 47.6,
    capitalLat: 15.37,
    capitalLon: 44.19,
    region: 'asia',
    color: '#DC2626',
    areaAr: '٥٢٧,٩٦٨ كم²',
    areaEn: '527,968 km²',
    factAr: 'يقع جنوب شبه الجزيرة العربية ويشرف على مضيق باب المندب وتشتهر جزيرة سقطرى بنباتاتها الفريدة.',
    factEn: 'Controls the Bab el-Mandeb strait and encompasses unique Socotra Island.',
    poly: [
      [16.4, 42.8], [16.9, 43.2], [18.8, 52.0], [16.6, 53.1], [14.5, 49.1], [12.8, 45.0], [12.6, 43.4],
    ],
  },
  {
    id: 'om',
    ar: 'عُمان',
    en: 'Oman',
    capitalAr: 'مسقط',
    capitalEn: 'Muscat',
    lat: 21.0,
    lon: 56.4,
    capitalLat: 23.59,
    capitalLon: 58.41,
    region: 'asia',
    color: '#F97316',
    areaAr: '٣٠٩,٥٠٠ كم²',
    areaEn: '309,500 km²',
    factAr: 'تطل على بحر العرب وخليج عُمان وتشرف برأس مسندم على مضيق هرمز الاستراتيجي.',
    factEn: 'Borders the Arabian Sea & Gulf of Oman, overlooking the Strait of Hormuz.',
    poly: [
      [26.2, 56.4], [24.2, 56.9], [23.6, 58.6], [22.5, 59.8], [17.0, 54.1],
      [16.6, 53.1], [18.8, 52.0], [22.6, 55.2], [24.8, 55.9],
    ],
  },
  {
    id: 'ae',
    ar: 'الإمارات',
    en: 'UAE',
    capitalAr: 'أبو ظبي',
    capitalEn: 'Abu Dhabi',
    lat: 24.0,
    lon: 54.0,
    capitalLat: 24.45,
    capitalLon: 54.38,
    region: 'asia',
    color: '#EAB308',
    areaAr: '٨٣,٦٠٠ كم²',
    areaEn: '83,600 km²',
    factAr: 'اتحاد من سبع إمارات على الخليج العربي، رائدة في الملاحة والطيران والابتكار.',
    factEn: 'Federation of 7 emirates on the Arabian Gulf, global hub of trade & innovation.',
    poly: [
      [26.0, 56.1], [24.8, 55.9], [22.6, 55.2], [24.1, 51.6], [24.5, 54.4],
    ],
  },
  {
    id: 'qa',
    ar: 'قطر',
    en: 'Qatar',
    capitalAr: 'الدوحة',
    capitalEn: 'Doha',
    lat: 25.3,
    lon: 51.2,
    capitalLat: 25.29,
    capitalLon: 51.53,
    region: 'asia',
    color: '#9333EA',
    areaAr: '١١,٥٨٦ كم²',
    areaEn: '11,586 km²',
    factAr: 'شبه جزيرة في منتصف الساحل الغربي للخليج العربي واشتهرت باستضافة المحافل العالمية.',
    factEn: 'Peninsula jutting into the Arabian Gulf, prominent cultural and sports hub.',
    poly: [[26.1, 51.2], [25.3, 51.6], [24.5, 51.3], [25.0, 50.8]],
  },
  {
    id: 'bh',
    ar: 'البحرين',
    en: 'Bahrain',
    capitalAr: 'المنامة',
    capitalEn: 'Manama',
    lat: 26.2,
    lon: 50.55,
    capitalLat: 26.22,
    capitalLon: 50.58,
    region: 'asia',
    color: '#E11D48',
    areaAr: '٧٨٥ كم²',
    areaEn: '785 km²',
    factAr: 'مملكة أرخبيلية من الجزر الطبيعية في الخليج العربي واشتهرت بالغوص على اللؤلؤ.',
    factEn: 'Archipelago nation in the Arabian Gulf historically famed for pearl diving.',
    poly: [[26.3, 50.4], [26.3, 50.7], [25.8, 50.7], [25.8, 50.4]],
  },
  {
    id: 'kw',
    ar: 'الكويت',
    en: 'Kuwait',
    capitalAr: 'الكويت',
    capitalEn: 'Kuwait City',
    lat: 29.4,
    lon: 47.5,
    capitalLat: 29.38,
    capitalLon: 47.98,
    region: 'asia',
    color: '#0284C7',
    areaAr: '١٧,٨١٨ كم²',
    areaEn: '17,818 km²',
    factAr: 'تقع في الزاوية الشمالية الغربية للخليج العربي وتشتهر بأبراج الكويت والنهضة الثقافية.',
    factEn: 'At the northwestern corner of the Arabian Gulf, home to Kuwait Towers.',
    poly: [[30.1, 47.9], [29.4, 48.2], [28.5, 48.4], [29.1, 46.6]],
  },
  {
    id: 'iq',
    ar: 'العراق',
    en: 'Iraq',
    capitalAr: 'بغداد',
    capitalEn: 'Baghdad',
    lat: 33.2,
    lon: 43.8,
    capitalLat: 33.31,
    capitalLon: 44.36,
    region: 'asia',
    color: '#2563EB',
    areaAr: '٤٣٨,٣١٧ كم²',
    areaEn: '438,317 km²',
    factAr: 'بلاد الرافدين دجلة والفرات ومهد الحضارة السومرية والبابلية وبغداد دار الحكمة.',
    factEn: 'Mesopotamia between Tigris and Euphrates; cradle of early writing and science.',
    poly: [
      [37.3, 42.3], [36.8, 44.8], [34.5, 46.0], [30.1, 48.0], [29.1, 46.6],
      [32.1, 39.2], [34.4, 40.9], [37.0, 41.2],
    ],
  },
  {
    id: 'sy',
    ar: 'سوريا',
    en: 'Syria',
    capitalAr: 'دمشق',
    capitalEn: 'Damascus',
    lat: 35.1,
    lon: 38.6,
    capitalLat: 33.51,
    capitalLon: 36.28,
    region: 'asia',
    color: '#D97706',
    areaAr: '١٨٥,١٨٠ كم²',
    areaEn: '185,180 km²',
    factAr: 'عاصمتها دمشق من أقدم المدن المأهولة في التاريخ، ويمر بشمالها وشرقها نهر الفرات.',
    factEn: 'Damascus is one of the world’s oldest continually inhabited cities.',
    poly: [
      [36.9, 36.0], [37.1, 42.2], [34.4, 40.9], [32.3, 36.8], [33.2, 35.8], [35.8, 35.9],
    ],
  },
  {
    id: 'lb',
    ar: 'لبنان',
    en: 'Lebanon',
    capitalAr: 'بيروت',
    capitalEn: 'Beirut',
    lat: 33.9,
    lon: 35.85,
    capitalLat: 33.89,
    capitalLon: 35.5,
    region: 'asia',
    color: '#F43F5E',
    areaAr: '١٠,٤٥٢ كم²',
    areaEn: '10,452 km²',
    factAr: 'يطل على الساحل الشرقي للمتوسط ويشتهر بغابات شجر الأرز وجبال لبنان.',
    factEn: 'Mediterranean Levant coast famed for its ancient cedar groves and high peaks.',
    poly: [[34.6, 36.0], [33.9, 36.5], [33.1, 35.6], [33.8, 35.4]],
  },
  {
    id: 'jo',
    ar: 'الأردن',
    en: 'Jordan',
    capitalAr: 'عمّان',
    capitalEn: 'Amman',
    lat: 31.1,
    lon: 36.8,
    capitalLat: 31.95,
    capitalLon: 35.93,
    region: 'asia',
    color: '#6366F1',
    areaAr: '٨٩,٣٤٢ كم²',
    areaEn: '89,342 km²',
    factAr: 'يحتضن مدينة البتراء الوردية والبحر الميت (أخفض بقعة على سطح اليابسة).',
    factEn: 'Home to the rose-red city of Petra and the Dead Sea.',
    poly: [
      [32.7, 35.6], [33.4, 38.8], [32.1, 39.2], [31.5, 37.0], [29.4, 34.9], [31.1, 35.4],
    ],
  },
  {
    id: 'ps',
    ar: 'فلسطين',
    en: 'Palestine',
    capitalAr: 'القدس',
    capitalEn: 'Al-Quds',
    lat: 31.85,
    lon: 35.15,
    capitalLat: 31.78,
    capitalLon: 35.23,
    region: 'asia',
    color: '#059669',
    areaAr: '٢٧,٠٢٧ كم²',
    areaEn: '27,027 km²',
    factAr: 'قلب بلاد الشام ومهد الديانات، تضم المسجد الأقصى وقبة الصخرة في القدس الشريف.',
    factEn: 'Heart of the Levant on the eastern Mediterranean; home to Al-Quds.',
    poly: [
      [33.1, 35.1], [32.7, 35.6], [31.1, 35.4], [29.5, 34.9], [31.2, 34.2], [32.5, 34.9],
    ],
  },
];

// Waterways, Oceans, Seas & Strategic Straits
export const GEO_WATERWAYS: GeoWaterway[] = [
  {
    id: 'gibraltar',
    kind: 'strait',
    ar: 'مضيق جبل طارق',
    en: 'Strait of Gibraltar',
    lat: 35.96,
    lon: -5.58,
    factAr: 'يربط البحر الأبيض المتوسط بالمحيط الأطلسي ويفصل المغرب عن إسبانيا.',
    factEn: 'Connects the Mediterranean Sea to the Atlantic Ocean between Morocco and Spain.',
    scope: 'both',
  },
  {
    id: 'suez',
    kind: 'canal',
    ar: 'قناة السويس',
    en: 'Suez Canal',
    lat: 30.45,
    lon: 32.35,
    factAr: 'أهم ممر ملاحي عالمي بمصر يربط البحر الأحمر بالبحر الأبيض المتوسط مباشرة.',
    factEn: 'Egypt’s vital sea-level waterway linking the Mediterranean and Red Seas.',
    scope: 'both',
  },
  {
    id: 'babelmandeb',
    kind: 'strait',
    ar: 'مضيق باب المندب',
    en: 'Bab el-Mandeb',
    lat: 12.6,
    lon: 43.35,
    factAr: 'ممر استراتيجي يربط البحر الأحمر بخليج عدن وبحر العرب تشرف عليه اليمن وجيبوتي.',
    factEn: 'Strategic strait linking the Red Sea with the Gulf of Aden and Indian Ocean.',
    scope: 'both',
  },
  {
    id: 'hormuz',
    kind: 'strait',
    ar: 'مضيق هرمز',
    en: 'Strait of Hormuz',
    lat: 26.58,
    lon: 56.45,
    factAr: 'يربط الخليج العربي بخليج عُمان وبحر العرب وتطل عليه سلطنة عُمان.',
    factEn: 'Connects the Arabian Gulf with the Gulf of Oman and Arabian Sea.',
    scope: 'both',
  },
  {
    id: 'med',
    kind: 'sea',
    ar: 'البحر الأبيض المتوسط',
    en: 'Mediterranean Sea',
    lat: 35.2,
    lon: 18.0,
    factAr: 'بحر يفصل قارة أوروبا شمالاً عن قارة أفريقيا جنوباً وتطل عليه ٨ دول عربية.',
    factEn: 'Sea separating Southern Europe from North Africa.',
    scope: 'arab',
  },
  {
    id: 'redsea',
    kind: 'sea',
    ar: 'البحر الأحمر',
    en: 'Red Sea',
    lat: 20.8,
    lon: 38.2,
    factAr: 'بحر يفصل الجناح العربي الأفريقي عن الجناح العربي الآسيوي.',
    factEn: 'Inlet of the Indian Ocean separating Africa from the Arabian Peninsula.',
    scope: 'arab',
  },
  {
    id: 'arabgulf',
    kind: 'sea',
    ar: 'الخليج العربي',
    en: 'Arabian Gulf',
    lat: 27.0,
    lon: 51.3,
    factAr: 'مسطح مائي غني بالطاقة واللؤلؤ تطل عليه ٦ دول عربية في شرق شبه الجزيرة.',
    factEn: 'Shallow body of water bordered by GCC states and Iraq.',
    scope: 'arab',
  },
  {
    id: 'atlantic',
    kind: 'ocean',
    ar: 'المحيط الأطلسي',
    en: 'Atlantic Ocean',
    lat: 22,
    lon: -40,
    factAr: 'ثاني أكبر محيطات العالم ويفصل الأمريكتين عن أوروبا وأفريقيا.',
    factEn: 'Second largest ocean separating the Americas from Europe and Africa.',
    scope: 'world',
  },
  {
    id: 'pacific',
    kind: 'ocean',
    ar: 'المحيط الهادئ',
    en: 'Pacific Ocean',
    lat: 6,
    lon: -145,
    factAr: 'أكبر وأعمق محيط على كوكب الأرض ويغطي قرابة ثلث مساحة الكوكب.',
    factEn: 'Earth’s largest and deepest ocean covering roughly a third of the globe.',
    scope: 'world',
  },
  {
    id: 'indian',
    kind: 'ocean',
    ar: 'المحيط الهندي',
    en: 'Indian Ocean',
    lat: -18,
    lon: 76,
    factAr: 'ثالث أكبر المحيطات وتطل عليه الصومال وعُمان واليمن وجزر القمر.',
    factEn: 'Third-largest ocean bounded by Asia, Africa, and Australia.',
    scope: 'world',
  },
  {
    id: 'arctic',
    kind: 'ocean',
    ar: 'المحيط المتجمد الشمالي',
    en: 'Arctic Ocean',
    lat: 82,
    lon: 5,
    factAr: 'أصغر وأبرد محيطات العالم حول القطب الشمالي.',
    factEn: 'Earth’s smallest and coldest ocean around the North Pole.',
    scope: 'world',
  },
];

// Major Mountain Ranges
export const GEO_MOUNTAINS: GeoMountainFeature[] = [
  {
    id: 'atlas',
    ar: 'جبال أطلس',
    en: 'Atlas Mountains',
    peaks: [[31.5, -7.2], [33.5, -4.5], [34.8, -1.0], [36.0, 4.5], [35.6, 8.2]],
    scope: 'arab',
  },
  {
    id: 'hijaz',
    ar: 'جبال الحجاز وعسير',
    en: 'Hijaz & Asir Mountains',
    peaks: [[27.0, 36.8], [24.2, 38.6], [21.0, 40.6], [18.2, 42.5], [15.5, 44.0]],
    scope: 'arab',
  },
  {
    id: 'hajar',
    ar: 'جبال الحجر',
    en: 'Al Hajar Mountains',
    peaks: [[24.2, 56.2], [23.1, 57.5], [22.6, 58.9]],
    scope: 'arab',
  },
  {
    id: 'himalayas',
    ar: 'جبال الهيمالايا (إفرست)',
    en: 'Himalayas (Everest)',
    peaks: [[32.0, 77.0], [29.0, 82.0], [27.9, 86.9], [28.0, 92.0]],
    scope: 'world',
  },
  {
    id: 'alps',
    ar: 'جبال الألب',
    en: 'The Alps',
    peaks: [[45.5, 6.8], [46.5, 9.0], [47.0, 12.5]],
    scope: 'world',
  },
  {
    id: 'andes',
    ar: 'جبال الأنديز',
    en: 'Andes Mountains',
    peaks: [[2.0, -76.5], [-10.0, -76.5], [-20.0, -68.0], [-33.0, -70.0], [-45.0, -72.0]],
    scope: 'world',
  },
  {
    id: 'rockies',
    ar: 'جبال روكي',
    en: 'Rocky Mountains',
    peaks: [[54.0, -120.0], [47.0, -113.0], [40.0, -106.0], [35.0, -106.0]],
    scope: 'world',
  },
];

// Detailed World Regions + Notable Nations for Interactive World Map
export const WORLD_REGION_PINS: WorldRegionPin[] = [
  { id: 'na', kind: 'continent', ar: 'أمريكا الشمالية', en: 'North America', capitalAr: 'جبال روكي والبحيرات العظمى', capitalEn: 'Rockies & Great Lakes', lat: 46, lon: -102, color: '#10B981', factAr: 'ثالث أكبر قارات العالم وتحدها المحيطات الثلاثة.', factEn: 'Third largest continent, bordered by three oceans.' },
  { id: 'us', kind: 'country', ar: 'الولايات المتحدة', en: 'United States', capitalAr: 'واشنطن', capitalEn: 'Washington, D.C.', lat: 38.9, lon: -97.0, color: '#2563EB', factAr: 'تمتد بين المحيط الأطلسي والمحيط الهادئ ويمر بها نهر المسيسيبي.', factEn: 'Spans from the Atlantic to the Pacific, crossed by the Mississippi.' },
  { id: 'sa', kind: 'continent', ar: 'أمريكا الجنوبية', en: 'South America', capitalAr: 'غابات الأمازون والأنديز', capitalEn: 'Amazon & Andes', lat: -14, lon: -58, color: '#059669', factAr: 'تضم أطول سلسلة جبال (الأنديز) وأكبر غابة مطيرة في العالم.', factEn: 'Home to the Andes Mountains and the Amazon Rainforest.' },
  { id: 'br', kind: 'country', ar: 'البرازيل', en: 'Brazil', capitalAr: 'برازيليا', capitalEn: 'Brasília', lat: -10.0, lon: -50.0, color: '#16A34A', factAr: 'أكبر دول أمريكا الجنوبية وتضم معظم حوض نهر الأمازون.', factEn: 'Largest South American nation, embracing most of the Amazon basin.' },
  { id: 'eu', kind: 'continent', ar: 'أوروبا', en: 'Europe', capitalAr: 'جبال الألب ونهر الدانوب', capitalEn: 'Alps & Danube', lat: 50, lon: 14, color: '#0EA5E9', factAr: 'تتميز بكثرة خلجانها وجزرها وتنوع مناخها المعتدل.', factEn: 'Peninsula of peninsulas bordered by Arctic, Atlantic & Med.' },
  { id: 'uk', kind: 'country', ar: 'المملكة المتحدة', en: 'United Kingdom', capitalAr: 'لندن', capitalEn: 'London', lat: 53.5, lon: -2.0, color: '#DC2626', factAr: 'يمر عبر مرصد جرينتش فيها خط الطول الرئيسي (٠°).', factEn: 'Greenwich in London defines 0° Prime Meridian.' },
  { id: 'fr', kind: 'country', ar: 'فرنسا', en: 'France', capitalAr: 'باريس', capitalEn: 'Paris', lat: 46.8, lon: 2.3, color: '#3B82F6', factAr: 'تطل على المحيط الأطلسي والبحر المتوسط ويمر بها نهر السين.', factEn: 'Borders Atlantic & Mediterranean; capital Paris sits on the Seine.' },
  { id: 'af', kind: 'continent', ar: 'أفريقيا', en: 'Africa', capitalAr: 'نهر النيل والصحراء الكبرى', capitalEn: 'Nile & Sahara', lat: 5, lon: 20, color: '#F59E0B', factAr: 'قارة تضم ٥٤ دولة ويمر بوسطها خط الاستواء وأطول أنهار العالم.', factEn: '54 nations crossed by the Equator and the Nile River.' },
  { id: 'egw', kind: 'country', ar: 'مصر', en: 'Egypt', capitalAr: 'القاهرة', capitalEn: 'Cairo', lat: 27.5, lon: 30.8, color: '#D97706', factAr: 'قلب الوطن العربي وموطن الحضارة الفرعونية وقناة السويس.', factEn: 'Crossroads of Africa & Asia, home to Pyramids and Suez Canal.' },
  { id: 'saw', kind: 'country', ar: 'السعودية', en: 'Saudi Arabia', capitalAr: 'الرياض', capitalEn: 'Riyadh', lat: 24.0, lon: 45.0, color: '#15803D', factAr: 'قلب العالم الإسلامي وأكبر دول شبه الجزيرة العربية.', factEn: 'Heart of the Arabian Peninsula with Makkah and Madinah.' },
  { id: 'as', kind: 'continent', ar: 'آسيا', en: 'Asia', capitalAr: 'جبال الهيمالايا وإفرست', capitalEn: 'Himalayas & Everest', lat: 46, lon: 92, color: '#EAB308', factAr: 'أكبر قارات العالم مساحة وسكاناً وتضم أعلى قمة جبلية بالعالم.', factEn: 'Largest and most populous continent with Mount Everest.' },
  { id: 'cn', kind: 'country', ar: 'الصين', en: 'China', capitalAr: 'بكين', capitalEn: 'Beijing', lat: 35.0, lon: 105.0, color: '#EF4444', factAr: 'تشتهر بسور الصين العظيم ونهر اليانغتسي أطول أنهار آسيا.', factEn: 'Home to the Great Wall and the Yangtze River.' },
  { id: 'in', kind: 'country', ar: 'الهند', en: 'India', capitalAr: 'نيودلهي', capitalEn: 'New Delhi', lat: 21.0, lon: 78.5, color: '#F97316', factAr: 'شبه قارة في جنوب آسيا تطل على المحيط الهندي وتحدها جبال الهيمالايا.', factEn: 'South Asian peninsula flanked by the Himalayas and Indian Ocean.' },
  { id: 'jp', kind: 'country', ar: 'اليابان', en: 'Japan', capitalAr: 'طوكيو', capitalEn: 'Tokyo', lat: 36.2, lon: 138.2, color: '#E11D48', factAr: 'دولة أرخبيلية شرق آسيا تلقب بأرض الشمس المشرقة وجبل فوجي.', factEn: 'Island archipelago in East Asia known as Land of the Rising Sun.' },
  { id: 'au', kind: 'continent', ar: 'أستراليا', en: 'Australia', capitalAr: 'كانبرا والحاجز المرجاني', capitalEn: 'Canberra & Great Reef', lat: -25, lon: 134, color: '#F97316', factAr: 'أصغر القارات وتحيط بها المياه من كل الجهات وتشتهر بالحيوانات الفريدة.', factEn: 'Smallest continent surrounded by ocean, home to Great Barrier Reef.' },
  { id: 'aq', kind: 'continent', ar: 'أنتاركتيكا', en: 'Antarctica', capitalAr: 'القارة المتجمدة الجنوبية', capitalEn: 'South Pole Ice Sheet', lat: -80, lon: 15, color: '#38BDF8', factAr: 'قارة جليدية حول القطب الجنوبي وتختزن نحو ٧٠٪ من المياه العذبة بالأرض.', factEn: 'Frozen southernmost continent holding ~70% of Earth’s fresh water.' },
];

// Surrounding context polygons for Arab World map (Southern Europe / Turkey / Iran / Central Africa)
export const MED_NORTH_COAST: Array<[number, number]> = [
  [36.0, -9.5], [40.0, -9.5], [40.0, 61.5], [25.3, 61.5], [27.0, 56.5],
  [34.0, 47.0], [37.5, 44.0], [36.8, 35.8], [36.2, 29.5], [38.4, 27.1],
  [41.0, 29.0], [40.6, 22.9], [38.0, 23.7], [42.5, 18.5], [44.8, 13.8],
  [40.5, 18.0], [38.0, 15.6], [41.9, 12.5], [44.4, 8.9], [43.3, 5.4],
  [41.4, 2.2], [36.7, -2.5], [36.0, -5.6],
];

export const AFRICA_SOUTH_CONTEXT: Array<[number, number]> = [
  [16.0, -18.0], [16.0, -5.5], [19.0, 4.2], [15.5, 22.0], [9.5, 24.0],
  [9.8, 34.0], [14.5, 36.5], [12.3, 42.1], [9.0, 44.0], [4.0, 41.8],
  [-1.5, 41.5], [-4.0, 45.0], [-4.0, -18.0],
];

// Major Arab & World Rivers
export const NILE_RIVER_COORDS: Array<[number, number]> = [
  [4.0, 31.6], [9.5, 31.5], [13.2, 32.7], [15.6, 32.5], [17.7, 34.0], [19.6, 30.4],
  [22.0, 31.3], [24.1, 32.9], [25.7, 32.6], [27.2, 31.2], [29.9, 31.2],
  [31.4, 30.4],
];

export const BLUE_NILE_COORDS: Array<[number, number]> = [
  [11.6, 37.3], [13.5, 33.8], [15.6, 32.5],
];

export const NILE_DAMIETTA_COORDS: Array<[number, number]> = [
  [30.1, 31.1], [31.5, 31.8],
];

export const TIGRIS_RIVER_COORDS: Array<[number, number]> = [
  [37.4, 41.4], [36.3, 43.1], [34.6, 43.7], [33.3, 44.4], [31.8, 46.8], [30.1, 48.3],
];

export const EUPHRATES_RIVER_COORDS: Array<[number, number]> = [
  [36.9, 38.0], [35.9, 39.0], [34.5, 40.9], [33.4, 43.8], [31.2, 46.2], [31.0, 47.4],
];

export const AMAZON_RIVER_COORDS: Array<[number, number]> = [
  [-4.5, -77.5], [-3.8, -70.0], [-3.1, -60.0], [-1.8, -53.0], [0.0, -49.8],
];

export const MISSISSIPPI_RIVER_COORDS: Array<[number, number]> = [
  [47.2, -95.2], [41.5, -90.5], [35.1, -90.0], [29.2, -89.2],
];

export const YANGTZE_RIVER_COORDS: Array<[number, number]> = [
  [33.5, 92.0], [29.5, 106.5], [30.6, 114.3], [31.3, 121.5],
];

// Geographic Equirectangular Projection helpers
export function projectArabXY(lat: number, lon: number, w = 600, h = 320): [number, number] {
  const minLon = -18;
  const maxLon = 61;
  const minLat = -2.5;
  const maxLat = 39;
  const x = ((lon - minLon) / (maxLon - minLon)) * w;
  const y = ((maxLat - lat) / (maxLat - minLat)) * h;
  return [x, y];
}

export function projectWorldXY(lat: number, lon: number, w = 600, h = 320): [number, number] {
  const x = ((lon + 180) / 360) * w;
  const y = ((90 - lat) / 180) * h;
  return [x, y];
}
