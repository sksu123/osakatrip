import {
  ArrowRight,
  Car,
  Cloud,
  CloudFog,
  CloudRain,
  CloudSnow,
  Droplets,
  MapPin,
  PlaneLanding,
  PlaneTakeoff,
  RefreshCw,
  Sun,
  Users,
  Wind,
} from 'lucide-react';
import {
  computeItineraryBalance,
  ITINERARY_DAYS,
  TRIP_ASSETS,
  TRIP_OVERVIEW,
} from '../data/osakaTripData';
import type { ActiveTab, DayNumber, WeatherSnapshot } from '../types/travel';
import { getWinterTravelAdvice } from '../utils/weather';
import { SafeImage } from './SafeImage';

interface OverviewTabProps {
  weather: WeatherSnapshot | null;
  weatherLoading: boolean;
  weatherError: string | null;
  onRefreshWeather: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onFocusDayMap: (day: DayNumber) => void;
}

function WeatherGlyph({ type }: { type: string }) {
  const upper = type.toUpperCase();
  if (upper.includes('SNOW')) return <CloudSnow className="w-7 h-7 text-[#1E3A5F]" aria-hidden="true" />;
  if (upper.includes('RAIN') || upper.includes('SHOWER') || upper.includes('THUNDER')) {
    return <CloudRain className="w-7 h-7 text-[#1E3A5F]" aria-hidden="true" />;
  }
  if (upper.includes('FOG')) return <CloudFog className="w-7 h-7 text-[#5C5952]" aria-hidden="true" />;
  if (upper.includes('CLOUD')) return <Cloud className="w-7 h-7 text-[#5C5952]" aria-hidden="true" />;
  return <Sun className="w-7 h-7 text-[#A8843E]" aria-hidden="true" />;
}

export function OverviewTab({
  weather,
  weatherLoading,
  weatherError,
  onRefreshWeather,
  onNavigateTab,
  onFocusDayMap,
}: OverviewTabProps) {
  const advice = weather
    ? getWinterTravelAdvice(
        weather.temperatureC,
        weather.feelsLikeC,
        weather.precipProb
      )
    : null;

  const balance = computeItineraryBalance(ITINERARY_DAYS);

  return (
    <div className="space-y-10 pb-6">
      {/* Hero Section: Balanced 2-Column Editorial Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-[#E6E3DC] rounded-3xl p-6 sm:p-8 lg:p-10">
          <div className="space-y-4">
            <p className="text-xs sm:text-sm font-medium text-[#B33A2E] tracking-wide">
              2027.01.01 – 01.03 · 총 9인 프라이빗 전세차 투어
            </p>
            <h1 className="text-[1.68rem] sm:text-4xl lg:text-[2.65rem] font-bold text-[#1C1B18] leading-[1.26] tracking-tight">
              2027 신년 오사카
              <br />
              9인 가족 여행{' '}
              <span className="whitespace-nowrap">2박 3일</span>
            </h1>
          </div>

          <div className="mt-7 pt-6 border-t border-[#EEECE6] flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('itinerary')}
              className="min-h-[46px] px-6 py-2.5 bg-[#1E3A5F] hover:bg-[#162C49] text-white text-sm font-medium rounded-xl transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>날짜별 상세 일정 보기</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onFocusDayMap(1)}
              className="min-h-[46px] px-5 py-2.5 bg-[#FAF9F6] hover:bg-[#EFECE4] text-[#1C1B18] border border-[#DDD8CC] text-sm font-medium rounded-xl transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-[#1E3A5F]" aria-hidden="true" />
              <span>실시간 동선 지도 보기</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-3xl overflow-hidden border border-[#E6E3DC] min-h-[260px] lg:min-h-0">
          <SafeImage
            src={TRIP_ASSETS.heroOsaka}
            alt="겨울 저녁 노을이 비치는 오사카 우메다 도심과 강변 전경"
            fallbackTitle="오사카 우메다 겨울 전경"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-6 text-white">
            <p className="text-xs text-white/85 font-mono tabular-nums">
              {TRIP_OVERVIEW.dateRange}
            </p>
            <p className="font-editorial text-xl font-semibold mt-1">
              호텔 한큐 레스파이어 오사카 · 2박 연박
            </p>
            <p className="text-xs text-white/80 mt-1">
              오사카성 · 쿠로몬 시장 · 신세카이 · 소라니와 온천 포함
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Key Summary Strip */}
      <section aria-label="여행 핵심 요약" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-[#E6E3DC] rounded-2xl p-4 sm:p-5">
          <p className="text-[11px] sm:text-xs text-[#5C5952]">출국 · 1월 1일 (금)</p>
          <p className="mt-1.5 sm:mt-2 font-mono tabular-nums text-[15px] sm:text-xl font-semibold text-[#1C1B18] whitespace-nowrap">
            08:15 → 09:55
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#5C5952]">청주(CJJ) → 간사이(KIX)</p>
        </div>

        <div className="bg-white border border-[#E6E3DC] rounded-2xl p-4 sm:p-5">
          <p className="text-[11px] sm:text-xs text-[#5C5952]">귀국 · 1월 3일 (일)</p>
          <p className="mt-1.5 sm:mt-2 font-mono tabular-nums text-[15px] sm:text-xl font-semibold text-[#1C1B18] whitespace-nowrap">
            20:20 → 22:15
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#5C5952]">간사이(KIX) → 청주(CJJ)</p>
        </div>

        <div className="bg-white border border-[#E6E3DC] rounded-2xl p-4 sm:p-5">
          <p className="text-[11px] sm:text-xs text-[#5C5952]">여행 인원 · 전용 이동</p>
          <p className="mt-1.5 sm:mt-2 font-mono tabular-nums text-[15px] sm:text-xl font-semibold text-[#1C1B18] whitespace-nowrap">
            총 9명 · 10인승 밴
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#5C5952]">도어 투 도어 전담 기사님</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('itinerary')}
          className="text-left bg-white hover:bg-[#FAF9F6] border border-[#E6E3DC] rounded-2xl p-4 sm:p-5 transition-colors cursor-pointer"
        >
          <p className="text-[11px] sm:text-xs text-[#5C5952]">일정 구성 밸런스</p>
          <p className="mt-1.5 sm:mt-2 font-mono tabular-nums text-[15px] sm:text-xl font-semibold text-[#1E3A5F] whitespace-nowrap">
            실내 {balance.avgIndoorPercent}% · 명소 {balance.avgLandmarkPercent}%
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#5C5952]">
            휴식·이동 {balance.avgTransitRestPercent}% · 상세 일정 →
          </p>
        </button>
      </section>

      {/* Live Osaka Weather + Flight & Vehicle Details */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Weather Widget */}
        <div className="lg:col-span-7 bg-white border border-[#E6E3DC] rounded-3xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#5C5952]">실시간 현지 기상 정보</p>
                <h2 className="text-xl sm:text-2xl font-bold text-[#1C1B18] mt-1">
                  오사카 우메다 현재 날씨
                </h2>
              </div>
              <button
                type="button"
                onClick={onRefreshWeather}
                disabled={weatherLoading}
                aria-label="오사카 날씨 새로고침"
                className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-[#E6E3DC] text-[#5C5952] hover:text-[#1C1B18] hover:bg-[#FAF9F6] transition-colors inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${weatherLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>새로고침</span>
              </button>
            </div>

            {weatherLoading && !weather ? (
              <div className="py-10 text-sm text-[#5C5952]">
                오사카 실시간 날씨 데이터를 불러오는 중입니다...
              </div>
            ) : weatherError && !weather ? (
              <div className="py-8 text-sm text-[#B33A2E]">
                {weatherError}
              </div>
            ) : weather ? (
              <div className="mt-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-6 pb-6 border-b border-[#EEECE6]">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#FAF9F6] border border-[#EEECE6] flex items-center justify-center shrink-0">
                      <WeatherGlyph type={weather.conditionType} />
                    </div>
                    <div>
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono tabular-nums text-4xl font-semibold text-[#1C1B18]">
                          {weather.temperatureC.toFixed(1)}°C
                        </span>
                        <span className="text-sm font-medium text-[#5C5952]">
                          {weather.conditionLabelKo}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C5952] mt-1 tabular-nums">
                        체감 {weather.feelsLikeC.toFixed(1)}°C · 1월 초 오사카 평균 기온은 최저 2°C ~ 최고 9°C입니다
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-xs text-[#5C5952]">
                    <div>
                      <div className="flex items-center gap-1 text-[#5C5952]">
                        <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>습도</span>
                      </div>
                      <p className="font-mono tabular-nums text-sm font-semibold text-[#1C1B18] mt-0.5">
                        {weather.humidity}%
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-[#5C5952]">
                        <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>풍속</span>
                      </div>
                      <p className="font-mono tabular-nums text-sm font-semibold text-[#1C1B18] mt-0.5">
                        {weather.windKph} km/h
                      </p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-[#5C5952]">
                        <CloudRain className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>강수확률</span>
                      </div>
                      <p className="font-mono tabular-nums text-sm font-semibold text-[#1C1B18] mt-0.5">
                        {weather.precipProb}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* 4-Day Forecast Strip */}
                {weather.forecast.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {weather.forecast.map((day) => (
                      <div
                        key={day.date}
                        className="rounded-2xl bg-[#FAF9F6] border border-[#EEECE6] p-3.5"
                      >
                        <p className="text-xs font-medium text-[#5C5952]">
                          {day.dayLabel}
                        </p>
                        <p className="text-sm font-semibold text-[#1C1B18] mt-1">
                          {day.conditionLabelKo}
                        </p>
                        <p className="font-mono tabular-nums text-xs text-[#1E3A5F] mt-1.5">
                          {Math.round(day.minTempC)}° / {Math.round(day.maxTempC)}°
                        </p>
                        <p className="text-[11px] text-[#5C5952] mt-0.5 tabular-nums">
                          강수 {day.precipProb}%
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Winter Clothing & Itinerary Advice */}
                {advice && (
                  <div className="rounded-2xl bg-[#F4F6F9] border border-[#DCE4EE] p-4 space-y-1.5">
                    <p className="text-xs font-semibold text-[#1E3A5F]">
                      9인 가족 겨울 복장 · 동선 가이드 · {advice.comfortLevel}
                    </p>
                    <p className="text-sm font-medium text-[#1C1B18]">
                      {advice.headline}
                    </p>
                    <p className="text-xs text-[#4A4842] leading-relaxed">
                      {advice.clothingTip} {advice.itineraryTip}
                    </p>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>

        {/* Flight & Private Van Card */}
        <div className="lg:col-span-5 bg-white border border-[#E6E3DC] rounded-3xl p-6 sm:p-7 space-y-6">
          <div>
            <p className="text-xs text-[#5C5952]">항공 및 프라이빗 이동</p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1C1B18] mt-1">
              청주↔간사이 항공 · 9인 전세차
            </h2>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#EEECE6]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1E3A5F]">
                <PlaneTakeoff className="w-4 h-4" aria-hidden="true" />
                <span>출국 · {TRIP_OVERVIEW.outboundFlight.date}</span>
              </div>
              <p className="mt-1.5 font-mono tabular-nums text-base font-semibold text-[#1C1B18]">
                {TRIP_OVERVIEW.outboundFlight.departureTime} 청주 →{' '}
                {TRIP_OVERVIEW.outboundFlight.arrivalTime} 간사이
              </p>
              <p className="mt-1 text-xs text-[#5C5952] leading-relaxed">
                {TRIP_OVERVIEW.outboundFlight.checkInTip}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#EEECE6]">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1E3A5F]">
                <PlaneLanding className="w-4 h-4" aria-hidden="true" />
                <span>귀국 · {TRIP_OVERVIEW.returnFlight.date}</span>
              </div>
              <p className="mt-1.5 font-mono tabular-nums text-base font-semibold text-[#1C1B18]">
                {TRIP_OVERVIEW.returnFlight.departureTime} 간사이 →{' '}
                {TRIP_OVERVIEW.returnFlight.arrivalTime} 청주
              </p>
              <p className="mt-1 text-xs text-[#5C5952] leading-relaxed">
                {TRIP_OVERVIEW.returnFlight.checkInTip}
              </p>
            </div>

            <div className="pt-2 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1B18]">
                <Car className="w-4 h-4 text-[#1E3A5F]" aria-hidden="true" />
                <span>{TRIP_OVERVIEW.privateVehicle.model}</span>
              </div>
              <ul className="space-y-1.5 text-xs text-[#5C5952] leading-relaxed">
                {TRIP_OVERVIEW.privateVehicle.benefits.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Signature Highlights: Hotel Hankyu Respire + Solaniwa Onsen + Iconic Landmarks & Food */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs text-[#5C5952]">오사카 9인 가족 여행 3대 핵심 포인트</p>
            <h2 className="text-2xl font-bold text-[#1C1B18] mt-1">
              숙소 · 대표 명소 투어 · 프라이빗 온천
            </h2>
          </div>
          <p className="text-xs text-[#5C5952] max-w-md">
            {TRIP_OVERVIEW.newYearNotice}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Hotel Card */}
          <article className="bg-white border border-[#E6E3DC] rounded-3xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <SafeImage
                src={TRIP_ASSETS.hotelRespire}
                alt="호텔 한큐 레스파이어 오사카 일본 정원이 보이는 모던 라운지"
                fallbackTitle="호텔 한큐 레스파이어 오사카"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-xs text-[#5C5952]">2박 연박 숙소 · 우메다 실내 직결</p>
                <h3 className="font-editorial text-lg font-bold text-[#1C1B18] mt-1">
                  {TRIP_OVERVIEW.hotel.name}
                </h3>
                <p className="text-xs text-[#5C5952] mt-2 leading-relaxed">
                  요도바시 우메다 타워 직결로 추운 1월 저녁에도 외투 없이 쇼핑과 식사가 가능합니다. 9층 정원 뷰 라운지가 넓어 9명 가족 집합에 안성맞춤입니다.
                </p>
              </div>
              <p className="text-xs text-[#1E3A5F] font-medium pt-3 border-t border-[#EEECE6]">
                {TRIP_OVERVIEW.hotel.roomPlan}
              </p>
            </div>
          </article>

          {/* Iconic Landmarks Card */}
          <article className="bg-white border border-[#E6E3DC] rounded-3xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <SafeImage
                src={TRIP_ASSETS.osakaCastle}
                alt="맑은 겨울 하늘 아래 웅장한 오사카성 천수각과 해자 전경"
                fallbackTitle="오사카성 · 쿠로몬 · 신세카이"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-xs text-[#A8843E] font-medium">Day 1·2 대표 명소 30% · 먹거리 투어</p>
                <h3 className="font-editorial text-lg font-bold text-[#1C1B18] mt-1">
                  오사카성 · 쿠로몬 시장 · 신세카이
                </h3>
                <p className="text-xs text-[#5C5952] mt-2 leading-relaxed">
                  오사카성 공원 산책, 지붕 아케이드로 쾌적한 쿠로몬 시장 딸기모찌·해산물 투어, 츠텐카쿠와 쿠시카츠 거리까지 오사카의 진짜 매력을 전용 밴으로 편하게 둘러봅니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onFocusDayMap(2)}
                className="text-left text-xs text-[#1E3A5F] font-semibold pt-3 border-t border-[#EEECE6] hover:underline cursor-pointer"
              >
                2일차 명소·온천 동선 지도 확인 →
              </button>
            </div>
          </article>

          {/* Onsen Card */}
          <article className="bg-white border border-[#E6E3DC] rounded-3xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <SafeImage
                src={TRIP_ASSETS.solaniwaOnsen}
                alt="소라니와 온천 프라이빗 실내 전세탕의 따뜻한 수증기와 편백나무 인테리어"
                fallbackTitle="소라니와 온천 프라이빗 가족탕"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-xs text-[#B33A2E] font-medium">Day 2 강력 추천 온천 · 차량 15분</p>
                <h3 className="font-editorial text-lg font-bold text-[#1C1B18] mt-1">
                  소라니와 온천 오사카 베이 타워
                </h3>
                <p className="text-xs text-[#5C5952] mt-2 leading-relaxed">
                  쿠로몬 시장·신세카이 산책 직후 추위와 피로를 한 번에 녹이는 최신식 실내 천연 온천입니다. <strong>프라이빗 가족탕(전세탕)</strong>과 넓은 휴게 라운지를 갖췄습니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('guide')}
                className="text-left text-xs text-[#1E3A5F] font-semibold pt-3 border-t border-[#EEECE6] hover:underline cursor-pointer"
              >
                24곳 맛집·간식·온천 가이드 보기 →
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* 3-Day Quick Glance & 9-Person Family Roster */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E6E3DC] rounded-3xl p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#5C5952]">한눈에 보는 2박 3일</p>
              <h2 className="text-xl font-bold text-[#1C1B18] mt-0.5">
                날짜별 핵심 동선 요약
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('itinerary')}
              className="text-xs font-semibold text-[#1E3A5F] hover:underline cursor-pointer"
            >
              전체 일정 →
            </button>
          </div>
          <div className="divide-y divide-[#EEECE6]">
            {ITINERARY_DAYS.map((day) => (
              <div
                key={day.day}
                className="py-4 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#5C5952] font-mono tabular-nums">
                    Day {day.day} · {day.dateLabel} ({day.weekday}) · {day.indoorRatio}
                  </p>
                  <p className="text-sm font-semibold text-[#1C1B18]">{day.theme}</p>
                  <p className="text-xs text-[#5C5952]">{day.vehiclePlan}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onFocusDayMap(day.day)}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#E6E3DC] hover:bg-[#FAF9F6] text-xs font-medium text-[#1E3A5F] whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                >
                  Day {day.day} 지도
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E6E3DC] rounded-3xl p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#1E3A5F]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#1C1B18]">
              함께하는 가족 (총 9명)
            </h2>
          </div>
          <div className="divide-y divide-[#EEECE6]">
            {TRIP_OVERVIEW.familyRoster.map((row) => (
              <div key={row.group} className="py-3.5 first:pt-1 last:pb-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1C1B18]">{row.group}</p>
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#1E3A5F]">
                    {row.count}명
                  </span>
                </div>
                <p className="text-xs text-[#4A4842] mt-1">{row.members}</p>
                <p className="text-xs text-[#5C5952] mt-0.5">{row.roomNote}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
