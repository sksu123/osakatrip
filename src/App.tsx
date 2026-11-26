import { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays,
  Compass,
  Download,
  Home,
  Map as MapIcon,
} from 'lucide-react';
import { GuideTab } from './components/GuideTab';
import { ItineraryTab } from './components/ItineraryTab';
import { OverviewTab } from './components/OverviewTab';
import { RouteMapTab } from './components/RouteMapTab';
import { GUIDE_SPOTS, ITINERARY_DAYS } from './data/osakaTripData';
import type { ActiveTab, DayNumber, WeatherSnapshot } from './types/travel';
import { generatePortableHtml } from './utils/portableHtml';

const STORAGE_KEYS = {
  savedSpots: 'osaka_family2027_saved_spots_v2',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const NAV_ITEMS: { id: ActiveTab; label: string; shortLabel: string; icon: typeof Home }[] = [
  { id: 'overview', label: '홈', shortLabel: '홈', icon: Home },
  { id: 'itinerary', label: '상세 일정', shortLabel: '일정', icon: CalendarDays },
  { id: 'map', label: '동선 지도', shortLabel: '지도', icon: MapIcon },
  { id: 'guide', label: '맛집 · 온천', shortLabel: '맛집·온천', icon: Compass },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedDay, setSelectedDay] = useState<DayNumber>(1);
  const [focusedStopId, setFocusedStopId] = useState<string | null>(null);

  const [savedSpotIds, setSavedSpotIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.savedSpots, [
      'g-solaniwa',
      'g-ichiran',
      'g-kiji',
      'g-kuromon-mochi',
      'g-rikuro',
    ])
  );

  // Live Osaka Weather State
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.savedSpots, JSON.stringify(savedSpotIds));
    } catch {
      // Ignore storage write errors
    }
  }, [savedSpotIds]);

  const fetchWeather = useCallback(async () => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const res = await fetch('/api/weather');
      const data = await res.json();
      if (!res.ok) {
        setWeatherError(
          data?.error || '실시간 날씨 정보를 불러오지 못했습니다.'
        );
        return;
      }
      setWeather(data as WeatherSnapshot);
    } catch {
      setWeatherError('실시간 오사카 날씨를 불러오는 중 연결 오류가 발생했습니다.');
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  const handleNavigateTab = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleFocusDayMap = useCallback((day: DayNumber) => {
    setSelectedDay(day);
    setFocusedStopId(null);
    setActiveTab('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleInspectStopOnMap = useCallback((day: DayNumber, stopId: string) => {
    setSelectedDay(day);
    setFocusedStopId(stopId);
    setActiveTab('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleSaveSpot = useCallback((spotId: string) => {
    setSavedSpotIds((prev) =>
      prev.includes(spotId)
        ? prev.filter((id) => id !== spotId)
        : [...prev, spotId]
    );
  }, []);

  const handleExportHtml = useCallback(() => {
    const htmlContent = generatePortableHtml(ITINERARY_DAYS, GUIDE_SPOTS);
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'index.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice('GitHub Pages 및 모바일 단독 실행용 index.html 파일이 저장되었습니다.');
    window.setTimeout(() => setExportNotice(null), 4500);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1B18]">
      {/* Top Bar Contract (3 zones on desktop, compact 52px on mobile) */}
      <header className="sticky top-0 z-30 h-[52px] md:h-16 bg-white/95 backdrop-blur-md border-b border-[#E6E3DC]">
        <div className="max-w-7xl mx-auto h-full px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 md:gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => handleNavigateTab('overview')}
            className="font-editorial text-[13px] sm:text-base md:text-lg font-bold tracking-tight text-[#1C1B18] whitespace-nowrap min-w-0 truncate cursor-pointer"
          >
            강여임 여사 팔순 기념 오사카 가족 여행
          </button>

          {/* Zone 2: 4 clean single-line text nav links (Desktop) */}
          <nav
            aria-label="주요 메뉴"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#1E3A5F] border-[#1E3A5F] font-semibold'
                      : 'text-[#5C5952] border-transparent hover:text-[#1C1B18]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportHtml}
              className="min-h-[36px] md:min-h-[42px] px-2.5 sm:px-3.5 md:px-4 py-1.5 rounded-xl bg-[#1E3A5F] hover:bg-[#162C49] text-white text-[11px] sm:text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>index.html 저장</span>
            </button>
          </div>
        </div>
      </header>

      {/* Export confirmation bar */}
      {exportNotice && (
        <div
          role="status"
          className="bg-[#EEF3F8] border-b border-[#D2DFEC] text-[#1E3A5F] px-4 py-2 text-xs text-center font-medium"
        >
          {exportNotice}
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-8 pb-24 md:pb-12">
        {activeTab === 'overview' && (
          <OverviewTab
            weather={weather}
            weatherLoading={weatherLoading}
            weatherError={weatherError}
            onRefreshWeather={fetchWeather}
            onNavigateTab={handleNavigateTab}
            onFocusDayMap={handleFocusDayMap}
          />
        )}

        {activeTab === 'itinerary' && (
          <ItineraryTab
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            onInspectStopOnMap={handleInspectStopOnMap}
          />
        )}

        {activeTab === 'map' && (
          <RouteMapTab
            selectedDay={selectedDay}
            focusedStopId={focusedStopId}
            onSelectDay={setSelectedDay}
            onSelectStop={setFocusedStopId}
          />
        )}

        {activeTab === 'guide' && (
          <GuideTab
            savedSpotIds={savedSpotIds}
            onToggleSaveSpot={handleToggleSaveSpot}
            onJumpToDayMap={handleFocusDayMap}
          />
        )}
      </main>

      {/* Quiet Footer (Desktop) */}
      <footer className="hidden md:block border-t border-[#E6E3DC] bg-white/70">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6 flex items-center justify-between text-xs text-[#5C5952]">
          <p>2027 신년 오사카 9인 가족 여행 · 2027.01.01 – 2027.01.03</p>
          <p>호텔 한큐 레스파이어 오사카 · 실내 60% · 대표 명소 30% 프라이빗 투어</p>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation (4 tabs, 64px height -> total sticky 116px <= 15% cap) */}
      <nav
        aria-label="모바일 하단 메뉴"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6E3DC] pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigateTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  active ? 'text-[#1E3A5F] font-semibold' : 'text-[#6B665C]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`}
                  aria-hidden="true"
                />
                <span className="text-[11px] leading-none whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
