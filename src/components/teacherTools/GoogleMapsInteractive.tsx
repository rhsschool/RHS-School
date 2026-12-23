import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import type { MapMouseEvent } from '@vis.gl/react-google-maps';
import {
  Globe2,
  Layers,
  MapPin,
  Navigation,
  Search,
  Trash2,
  X,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { formatNum, NumeralMode } from '../../utils/numerals';
import { soundEngine } from '../../utils/soundEngine';

export type GoogleMapLayerMode = 'hybrid' | 'roadmap' | 'terrain' | 'satellite';

export interface InteractiveGeoPin {
  id: string;
  lat: number;
  lng: number;
  label: string;
  color: string;
  note?: string;
}

export interface MapQuickRegion {
  id: string;
  ar: string;
  en: string;
  lat: number;
  lng: number;
  zoom: number;
  color: string;
}

export const DEFAULT_QUICK_REGIONS: MapQuickRegion[] = [
  { id: 'world', ar: 'العالم', en: 'World', lat: 24, lng: 18, zoom: 2, color: '#0284C7' },
  { id: 'egypt', ar: 'مصر والنيل', en: 'Egypt & Nile', lat: 26.8, lng: 30.8, zoom: 6, color: '#F59E0B' },
  { id: 'arab', ar: 'الوطن العربي', en: 'Arab World', lat: 25.0, lng: 35.0, zoom: 4, color: '#10B981' },
  { id: 'europe', ar: 'أوروبا', en: 'Europe', lat: 48.8, lng: 10.0, zoom: 4, color: '#38BDF8' },
  { id: 'asia', ar: 'آسيا', en: 'Asia', lat: 34.0, lng: 98.0, zoom: 3, color: '#14B8A6' },
  { id: 'americas', ar: 'الأمريكتان', en: 'Americas', lat: 19.0, lng: -85.0, zoom: 3, color: '#F43F5E' },
  { id: 'australia', ar: 'أستراليا', en: 'Australia', lat: -25.3, lng: 133.8, zoom: 4, color: '#A855F7' },
];

export const DEFAULT_INITIAL_PINS: InteractiveGeoPin[] = [
  { id: 'pin-cairo', lat: 30.0444, lng: 31.2357, label: 'القاهرة / نهر النيل', color: '#EF4444' },
  { id: 'pin-redsea', lat: 27.2579, lng: 33.8116, label: 'البحر الأحمر', color: '#0EA5E9' },
  { id: 'pin-makkah', lat: 21.4225, lng: 39.8262, label: 'مكة المكرمة', color: '#10B981' },
];

const MAPS_ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

const LAYER_OPTIONS: Array<{ id: GoogleMapLayerMode; ar: string; en: string; emoji: string }> = [
  { id: 'hybrid', ar: 'قمر صناعي + أسماء', en: 'Hybrid', emoji: '🛰️' },
  { id: 'roadmap', ar: 'خريطة طرق', en: 'Roadmap', emoji: '🗺️' },
  { id: 'terrain', ar: 'تضاريس', en: 'Terrain', emoji: '⛰️' },
  { id: 'satellite', ar: 'قمر صناعي', en: 'Satellite', emoji: '🌍' },
];

const PIN_COLOR_PALETTE = ['#EF4444', '#0EA5E9', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

interface CameraTarget {
  lat: number;
  lng: number;
  zoom: number;
  nonce: number;
}

/** Smoothly pans & zooms the Google Map whenever a quick-region button or search result is chosen. */
const MapCameraController: React.FC<{ target: CameraTarget | null }> = ({ target }) => {
  const map = useMap();
  const nonce = target?.nonce ?? 0;
  const lat = target?.lat;
  const lng = target?.lng;
  const zoom = target?.zoom;

  useEffect(() => {
    if (!map || !nonce || lat === undefined || lng === undefined || zoom === undefined) return;
    map.panTo({ lat, lng });
    map.setZoom(zoom);
  }, [map, nonce, lat, lng, zoom]);

  return null;
};

interface PlacePredictionLike {
  placeId?: string;
  text?: { text?: string };
  mainText?: { text?: string };
  secondaryText?: { text?: string };
  toPlace: () => {
    location?: { lat: () => number; lng: () => number } | null;
    displayName?: string | null;
    formattedAddress?: string | null;
    fetchFields: (opts: { fields: string[] }) => Promise<unknown>;
  };
}

interface PlaceSuggestionLike {
  placePrediction?: PlacePredictionLike | null;
}

/** Keeps the Google Maps base layer synchronized with the active layer selector. */
const MapTypeController: React.FC<{ layerMode: GoogleMapLayerMode }> = ({ layerMode }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    map.setMapTypeId(layerMode);
  }, [map, layerMode]);

  return null;
};

interface PinMarkerProps {
  pin: InteractiveGeoPin;
  isSelected: boolean;
  isAr: boolean;
  numeralMode: NumeralMode;
  onSelect: (pinId: string) => void;
  onDelete: (pinId: string) => void;
  onCloseInfo: () => void;
}

const PinMarkerItem: React.FC<PinMarkerProps> = ({
  pin,
  isSelected,
  isAr,
  numeralMode,
  onSelect,
  onDelete,
  onCloseInfo,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: pin.lat, lng: pin.lng }}
        title={pin.label}
        onClick={() => {
          soundEngine.playClick();
          onSelect(pin.id);
        }}
      >
        <Pin
          background={pin.color}
          borderColor="#FFFFFF"
          glyphColor="#FFFFFF"
          scale={isSelected ? 1.25 : 1.0}
        />
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={220} onCloseClick={onCloseInfo}>
          <div dir={isAr ? 'rtl' : 'ltr'} className="p-1 text-slate-900 space-y-1.5 min-w-[140px]">
            <div className="font-extrabold text-xs flex items-center gap-1.5">
              <span
                className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: pin.color }}
              />
              <span>{pin.label}</span>
            </div>
            {pin.note && <div className="text-[11px] text-slate-600">{pin.note}</div>}
            <div className="text-[10px] font-bold text-slate-500 tabular-nums" dir="ltr">
              {formatNum(pin.lat.toFixed(4), numeralMode)}°, {formatNum(pin.lng.toFixed(4), numeralMode)}°
            </div>
            <button
              type="button"
              onClick={() => onDelete(pin.id)}
              className="w-full flex items-center justify-center gap-1 px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-extrabold border border-rose-200 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              {isAr ? 'حذف الدبوس' : 'Remove Pin'}
            </button>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface PlacesSearchBarProps {
  isAr: boolean;
  onSelectPlace: (place: { lat: number; lng: number; name: string; address?: string }) => void;
}

/**
 * Modern Places API (New) autocomplete bar using AutocompleteSuggestion + session token
 * + Place.fetchFields (zero legacy Autocomplete/PlacesService usage).
 */
const PlacesSearchBar: React.FC<PlacesSearchBarProps> = ({ isAr, onSelectPlace }) => {
  const placesLib = useMapsLibrary('places');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<PlaceSuggestionLike[]>([]);

  const sessionTokenRef = useRef<unknown>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const onSelectPlaceRef = useRef(onSelectPlace);
  onSelectPlaceRef.current = onSelectPlace;

  const trimmed = query.trim();
  const langCode = isAr ? 'ar' : 'en';

  useEffect(() => {
    if (!placesLib) return;
    if (trimmed.length < 2) {
      lastFetchedKeyRef.current = null;
      setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      setErrorMsg(null);
      setIsLoading(false);
      return;
    }

    const requestKey = `${trimmed}::${langCode}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    let completed = false;

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      lastFetchedKeyRef.current = requestKey;

      const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new AutocompleteSessionToken();
      }

      setIsLoading(true);
      setErrorMsg(null);

      AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input: trimmed,
        language: langCode,
        sessionToken: sessionTokenRef.current as never,
      })
        .then((res: { suggestions?: PlaceSuggestionLike[] }) => {
          if (cancelled) return;
          completed = true;
          setSuggestions(res.suggestions ?? []);
          setIsLoading(false);
          setOpen(true);
        })
        .catch(() => {
          if (cancelled) return;
          // Latch lastFetchedKeyRef on errors to prevent retry loops.
          completed = true;
          setSuggestions([]);
          setIsLoading(false);
          setErrorMsg(isAr ? 'تعذّر جلب اقتراحات البحث الآن' : 'Search suggestions unavailable');
        });
    }, 320);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (!completed && lastFetchedKeyRef.current === requestKey) {
        lastFetchedKeyRef.current = null;
        setIsLoading(false);
      }
    };
  }, [placesLib, trimmed, langCode, isAr]);

  const handlePickSuggestion = async (suggestion: PlaceSuggestionLike) => {
    const prediction = suggestion.placePrediction;
    if (!prediction) return;
    try {
      setIsLoading(true);
      const place = prediction.toPlace();
      await place.fetchFields({ fields: ['location', 'displayName', 'formattedAddress'] });
      sessionTokenRef.current = null;
      lastFetchedKeyRef.current = null;
      setOpen(false);
      setSuggestions([]);
      const label = place.displayName || prediction.text?.text || trimmed;
      setQuery(label);
      if (place.location) {
        onSelectPlaceRef.current({
          lat: place.location.lat(),
          lng: place.location.lng(),
          name: label,
          address: place.formattedAddress || undefined,
        });
      }
    } catch {
      setErrorMsg(isAr ? 'تعذّر تحميل تفاصيل المكان' : 'Could not load place details');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex-1 min-w-[160px]" onPointerDown={(e) => e.stopPropagation()}>
      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm focus-within:border-sky-500">
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 text-sky-600 animate-spin shrink-0" />
        ) : (
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        )}
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (suggestions.length > 0) setOpen(true);
          }}
          placeholder={isAr ? 'ابحث عن دولة، مدينة، معلم أو شارع...' : 'Search country, city, landmark...'}
          className="w-full bg-transparent outline-none text-xs font-bold text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSuggestions([]);
              setOpen(false);
              setErrorMsg(null);
            }}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            aria-label={isAr ? 'مسح البحث' : 'Clear search'}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && (suggestions.length > 0 || errorMsg) && (
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          className="absolute left-0 right-0 top-full mt-1 z-40 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden max-h-48 overflow-y-auto"
        >
          {errorMsg && (
            <div className="px-3 py-2 text-[11px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50">
              {errorMsg}
            </div>
          )}
          {suggestions.map((s, idx) => {
            const mainText = s.placePrediction?.mainText?.text || s.placePrediction?.text?.text || '';
            const secondary = s.placePrediction?.secondaryText?.text || '';
            return (
              <button
                key={`${s.placePrediction?.placeId || idx}`}
                type="button"
                onClick={() => void handlePickSuggestion(s)}
                className="w-full text-start px-3 py-2 hover:bg-sky-50 dark:hover:bg-slate-800 border-b last:border-b-0 border-slate-100 dark:border-slate-800 flex items-start gap-2 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                    {mainText}
                  </div>
                  {secondary && (
                    <div className="text-[10px] font-semibold text-slate-500 truncate">{secondary}</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export interface GoogleMapsInteractiveProps {
  language: 'ar' | 'en';
  numeralMode: NumeralMode;
  defaultCenter?: { lat: number; lng: number };
  defaultZoom?: number;
  defaultLayer?: GoogleMapLayerMode;
  heightClass?: string;
  showSearch?: boolean;
  showPinComposer?: boolean;
  showRegions?: boolean;
  initialPins?: InteractiveGeoPin[];
  onFallbackRequested?: () => void;
}

export const GoogleMapsInteractive: React.FC<GoogleMapsInteractiveProps> = ({
  language,
  numeralMode,
  defaultCenter = { lat: 26.8, lng: 30.8 },
  defaultZoom = 4,
  defaultLayer = 'hybrid',
  heightClass = 'h-[300px]',
  showSearch = true,
  showPinComposer = true,
  showRegions = true,
  initialPins,
  onFallbackRequested,
}) => {
  const isAr = language === 'ar';
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';

  const [quotaHit, setQuotaHit] = useState(false);
  const [layerMode, setLayerMode] = useState<GoogleMapLayerMode>(defaultLayer);
  const [cameraTarget, setCameraTarget] = useState<CameraTarget | null>(null);
  const [activeRegionId, setActiveRegionId] = useState<string>('egypt');
  const [pinMode, setPinMode] = useState(false);
  const [pinLabelInput, setPinLabelInput] = useState(isAr ? 'موقع تعليمي' : 'Lesson Pin');
  const [pins, setPins] = useState<InteractiveGeoPin[]>(
    () =>
      initialPins ?? [
        {
          id: 'pin-cairo',
          lat: 30.0444,
          lng: 31.2357,
          label: isAr ? 'القاهرة / نهر النيل' : 'Cairo / Nile River',
          color: '#EF4444',
        },
        {
          id: 'pin-redsea',
          lat: 27.2579,
          lng: 33.8116,
          label: isAr ? 'البحر الأحمر' : 'Red Sea',
          color: '#0EA5E9',
        },
        {
          id: 'pin-makkah',
          lat: 21.4225,
          lng: 39.8262,
          label: isAr ? 'مكة المكرمة' : 'Makkah',
          color: '#10B981',
        },
      ]
  );
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [lastCoord, setLastCoord] = useState<{ lat: number; lng: number }>(defaultCenter);

  useEffect(() => {
    const onQuota = () => setQuotaHit(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const flyTo = useCallback((lat: number, lng: number, zoom: number, regionId = '') => {
    soundEngine.playClick();
    setActiveRegionId(regionId);
    setLastCoord({ lat, lng });
    setCameraTarget({ lat, lng, zoom, nonce: Date.now() });
  }, []);

  const handleMapClick = useCallback(
    (ev: MapMouseEvent) => {
      const ll = ev.detail?.latLng;
      if (!ll) return;
      setLastCoord({ lat: ll.lat, lng: ll.lng });
      if (!pinMode) {
        setSelectedPinId(null);
        return;
      }
      soundEngine.playClick();
      const newPin: InteractiveGeoPin = {
        id: `pin-${Date.now()}`,
        lat: ll.lat,
        lng: ll.lng,
        label:
          pinLabelInput.trim() ||
          `${ll.lat.toFixed(2)}, ${ll.lng.toFixed(2)}`,
        color: PIN_COLOR_PALETTE[pins.length % PIN_COLOR_PALETTE.length],
      };
      setPins((prev) => [...prev, newPin]);
      setSelectedPinId(newPin.id);
    },
    [pinMode, pinLabelInput, pins.length]
  );

  const handleSearchPlace = useCallback(
    (place: { lat: number; lng: number; name: string; address?: string }) => {
      const id = `search-${Date.now()}`;
      setPins((prev) => [
        ...prev,
        {
          id,
          lat: place.lat,
          lng: place.lng,
          label: place.name,
          note: place.address,
          color: '#0284C7',
        },
      ]);
      setSelectedPinId(id);
      flyTo(place.lat, place.lng, 11, '');
    },
    [flyTo]
  );

  const handleDeletePin = useCallback((pinId: string) => {
    soundEngine.playClick();
    setPins((prev) => prev.filter((p) => p.id !== pinId));
    setSelectedPinId((prev) => (prev === pinId ? null : prev));
  }, []);

  if (!apiKey || quotaHit) {
    return (
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className={`${heightClass} rounded-2xl border border-amber-300 dark:border-amber-700 bg-gradient-to-br from-sky-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/30 flex flex-col items-center justify-center p-5 text-center gap-2.5`}
      >
        <Globe2 className="w-10 h-10 text-sky-600" />
        <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
          {quotaHit
            ? isAr
              ? 'تم بلوغ الحد المؤقت لخرائط Google في هذا العرض'
              : 'Temporary Google Maps quota reached'
            : isAr
            ? 'مفتاح خرائط Google غير مهيأ حالياً'
            : 'Google Maps API key is not configured'}
        </div>
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 max-w-sm">
          {isAr
            ? 'يمكنك التبديل إلى الكرة الأرضية ثلاثية الأبعاد عالية الدقة لمتابعة الشرح بدون انقطاع.'
            : 'Switch to the high-detail 3D Globe view to continue your lesson seamlessly.'}
        </p>
        {onFallbackRequested && (
          <button
            type="button"
            onClick={onFallbackRequested}
            className="px-3.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold cursor-pointer"
          >
            {isAr ? 'فتح الكرة الأرضية 3D' : 'Open 3D Globe'}
          </button>
        )}
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['places', 'marker']}
      language={isAr ? 'ar' : 'en'}
      region="EG"
    >
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="space-y-2 text-slate-800 dark:text-slate-100"
        onPointerDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
      >
        {/* Top Row: Places Search + Layer Switcher */}
        <div className="flex flex-wrap items-center gap-1.5">
          {showSearch && <PlacesSearchBar isAr={isAr} onSelectPlace={handleSearchPlace} />}

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <Layers className="w-3.5 h-3.5 text-slate-500 ms-1.5 shrink-0" />
            {LAYER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setLayerMode(opt.id);
                }}
                title={isAr ? opt.ar : opt.en}
                className={`px-2 py-1 rounded-lg text-[10px] font-extrabold transition cursor-pointer whitespace-nowrap ${
                  layerMode === opt.id
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700'
                }`}
              >
                {opt.emoji} {isAr ? opt.ar : opt.en}
              </button>
            ))}
          </div>
        </div>

        {/* Pin Composer Bar */}
        {showPinComposer && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPinMode((v) => !v);
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl font-extrabold border transition cursor-pointer ${
                pinMode
                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-emerald-50'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              {pinMode
                ? isAr
                  ? 'وضع الدبوس مفعّل (انقر على الخريطة)'
                  : 'Pin Mode ON (Click Map)'
                : isAr
                ? 'إضافة دبوس'
                : 'Add Pin'}
            </button>
            <input
              type="text"
              value={pinLabelInput}
              onChange={(e) => setPinLabelInput(e.target.value)}
              placeholder={isAr ? 'اسم الدبوس...' : 'Pin label...'}
              className="flex-1 min-w-[120px] px-2.5 py-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
            />
            <button
              type="button"
              onClick={() => flyTo(defaultCenter.lat, defaultCenter.lng, defaultZoom, 'egypt')}
              title={isAr ? 'إعادة ضبط المنظر' : 'Reset view'}
              className="px-2 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 border border-slate-300 dark:border-slate-700 font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPins([]);
                setSelectedPinId(null);
              }}
              className="px-2.5 py-1 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 font-extrabold cursor-pointer"
            >
              {isAr ? 'مسح' : 'Clear'}
            </button>
          </div>
        )}

        {/* Interactive Google Map Container with explicit height */}
        <div
          className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border-2 ${
            pinMode ? 'border-emerald-500' : 'border-sky-300 dark:border-sky-700'
          } shadow-inner bg-slate-200 dark:bg-slate-900`}
        >
          <GoogleMap
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={MAPS_ATTRIBUTION_IDS}
            defaultCenter={defaultCenter}
            defaultZoom={defaultZoom}
            mapTypeId={layerMode}
            gestureHandling="greedy"
            mapTypeControl={false}
            zoomControl={true}
            streetViewControl={true}
            fullscreenControl={true}
            scaleControl={true}
            rotateControl={true}
            onClick={handleMapClick}
            className="w-full h-full"
          >
            <MapCameraController target={cameraTarget} />
            <MapTypeController layerMode={layerMode} />

            {pins.map((pin) => (
              <PinMarkerItem
                key={pin.id}
                pin={pin}
                isSelected={selectedPinId === pin.id}
                isAr={isAr}
                numeralMode={numeralMode}
                onSelect={setSelectedPinId}
                onDelete={handleDeletePin}
                onCloseInfo={() => setSelectedPinId(null)}
              />
            ))}
          </GoogleMap>

          {/* Compact coordinate badge */}
          <div
            dir="ltr"
            className="pointer-events-none absolute bottom-2 left-2 px-2 py-0.5 rounded-lg bg-slate-950/75 text-white text-[10px] font-bold tabular-nums flex items-center gap-1 shadow"
          >
            <Navigation className="w-2.5 h-2.5 text-sky-400" />
            <span>
              {formatNum(lastCoord.lat.toFixed(3), numeralMode)}°,{' '}
              {formatNum(lastCoord.lng.toFixed(3), numeralMode)}°
            </span>
          </div>
        </div>

        {/* Quick Region Jump Buttons */}
        {showRegions && (
          <div className="flex flex-wrap items-center gap-1.5">
            {DEFAULT_QUICK_REGIONS.map((region) => (
              <button
                key={region.id}
                type="button"
                onClick={() => flyTo(region.lat, region.lng, region.zoom, region.id)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                  activeRegionId === region.id
                    ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                }`}
              >
                📍 {isAr ? region.ar : region.en}
              </button>
            ))}
          </div>
        )}

        {/* Active Pins Summary Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
          <span>
            {isAr
              ? `عدد الدبابيس: ${formatNum(pins.length, numeralMode)} · يمكنك التكبير حتى مستوى الشوارع أو سحب أيقونة التجول الافتراضي`
              : `Pins: ${pins.length} · Zoom to street level or drag Street View Pegman`}
          </span>
          {pins.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {pins.slice(-5).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedPinId(p.id);
                    flyTo(p.lat, p.lng, 8, '');
                  }}
                  className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-100 text-[10px] font-bold border border-slate-200 dark:border-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{ backgroundColor: p.color }}
                  />
                  {p.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </APIProvider>
  );
};
