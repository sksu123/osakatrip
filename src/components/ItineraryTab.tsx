import {
  Car,
  Compass,
  ExternalLink,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Utensils,
} from 'lucide-react';
import { ITINERARY_DAYS } from '../data/osakaTripData';
import type { DayNumber, ItineraryStop, StopSettingType } from '../types/travel';

interface ItineraryTabProps {
  selectedDay: DayNumber;
  onSelectDay: (day: DayNumber) => void;
  onInspectStopOnMap: (day: DayNumber, stopId: string) => void;
}

const CATEGORY_LABEL: Record<ItineraryStop['category'], string> = {
  airport: '공항 · 출입국',
  hotel: '숙소 · 휴식',
  dining: '미식 · 식사',
  sightseeing: '관광 · 명소',
  onsen: '프리미엄 온천',
  shopping: '쇼핑',
};

const SETTING_LABEL: Record<StopSettingType, { text: string; toneClass: string }> = {
  indoor: { text: '실내 코스', toneClass: 'text-[#1E3A5F]' },
  landmark: { text: '대표 명소', toneClass: 'text-[#B33A2E]' },
  hybrid: { text: '실내·야외 복합', toneClass: 'text-[#A8843E]' },
};

export function ItineraryTab({
  selectedDay,
  onSelectDay,
  onInspectStopOnMap,
}: ItineraryTabProps) {
  const currentDay =
    ITINERARY_DAYS.find((d) => d.day === selectedDay) ?? ITINERARY_DAYS[0];

  return (
    <div className="space-y-8 pb-6">
      {/* Header & Day Segmented Control */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#5C5952]">날짜별 상세 일정 · 실내 60% · 대표 명소 30% 밸런스</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1B18] mt-1">
            2박 3일 오사카 가족 여행 타임라인
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="여행 일차 선택"
          className="grid grid-cols-3 sm:inline-flex items-center p-1 bg-[#EFECE4] rounded-2xl w-full sm:w-auto self-start lg:self-auto"
        >
          {ITINERARY_DAYS.map((d) => {
            const active = d.day === selectedDay;
            return (
              <button
                key={d.day}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectDay(d.day)}
                className={`min-h-[44px] px-2.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                  active
                    ? 'bg-white text-[#1E3A5F] shadow-sm'
                    : 'text-[#5C5952] hover:text-[#1C1B18]'
                }`}
              >
                Day {d.day} · {d.dateLabel.slice(5)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Summary Banner */}
      <section className="bg-white border border-[#E6E3DC] rounded-3xl p-6 sm:p-7 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs text-[#5C5952] font-mono tabular-nums">
              {currentDay.dateLabel} · {currentDay.weekday} · {currentDay.indoorRatio} ·{' '}
              {currentDay.walkingLevel}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1C1B18]">
              {currentDay.theme}
            </h2>
            <p className="text-sm text-[#5C5952] leading-relaxed max-w-3xl">
              {currentDay.summary}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onInspectStopOnMap(currentDay.day, currentDay.stops[0].id)}
            className="min-h-[46px] px-5 py-2.5 bg-[#1E3A5F] hover:bg-[#162C49] text-white text-sm font-medium rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-center"
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>Day {currentDay.day} 동선 지도 보기</span>
          </button>
        </div>

        <div className="pt-4 border-t border-[#EEECE6] flex items-center gap-2 text-xs text-[#4A4842]">
          <Car className="w-4 h-4 text-[#1E3A5F] shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-[#1C1B18]">전용 밴 동선:</strong>{' '}
            {currentDay.vehiclePlan}
          </span>
        </div>
      </section>

      {/* Stop Cards Timeline */}
      <ol className="space-y-5">
        {currentDay.stops.map((stop) => {
          const settingMeta = SETTING_LABEL[stop.settingType];
          const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            stop.placeQuery
          )}`;

          return (
            <li
              key={stop.id}
              className="bg-white border border-[#E6E3DC] rounded-3xl p-5 sm:p-7 transition-colors"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                {/* Left Time & Sequence */}
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center shrink-0">
                    <span
                      className={`w-10 h-10 rounded-2xl text-white font-mono tabular-nums text-sm font-semibold flex items-center justify-center ${
                        stop.settingType === 'landmark' ? 'bg-[#B33A2E]' : 'bg-[#1E3A5F]'
                      }`}
                    >
                      {stop.order}
                    </span>
                    <span className="mt-1.5 font-mono tabular-nums text-xs font-semibold text-[#1C1B18]">
                      {stop.time}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C5952]">
                      <span className={`font-semibold ${settingMeta.toneClass}`}>
                        {settingMeta.text}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#1C1B18]">
                        {CATEGORY_LABEL[stop.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{stop.area}</span>
                      <span aria-hidden="true">·</span>
                      <span>{stop.indoorComfort}</span>
                    </div>

                    <h3 className="font-editorial text-lg sm:text-xl font-bold text-[#1C1B18]">
                      {stop.title}
                    </h3>
                    <p className="text-xs text-[#6B665C]">{stop.subtitle}</p>
                    <p className="text-sm text-[#3F3D38] leading-relaxed pt-1">
                      {stop.description}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:flex-col items-stretch gap-2 shrink-0 pt-1 lg:pt-0">
                  <button
                    type="button"
                    onClick={() => onInspectStopOnMap(stop.day, stop.id)}
                    aria-label={`${stop.title} 지도에서 위치 보기`}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FAF9F6] hover:bg-[#EFECE4] border border-[#DDD8CC] text-xs font-semibold text-[#1E3A5F] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>지도에서 보기</span>
                  </button>
                  <a
                    href={mapsSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${stop.title} 구글 지도 앱에서 길찾기`}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-[#FAF9F6] border border-[#E6E3DC] text-xs font-medium text-[#5C5952] hover:text-[#1C1B18] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>구글 지도 열기</span>
                  </a>
                </div>
              </div>

              {/* Detail Grid: Family Tip, Transit, Food/Shopping */}
              <div className="mt-5 pt-5 border-t border-[#EEECE6] pl-0 sm:pl-14 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#FAF9F6] p-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F]">
                    <Compass className="w-4 h-4" aria-hidden="true" />
                    <span>9인 가족 관람 · 편의 팁</span>
                  </div>
                  <p className="text-xs text-[#3F3D38] leading-relaxed">
                    {stop.familyTip}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FAF9F6] p-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1B18]">
                    <ShieldCheck className="w-4 h-4 text-[#5A6B5C]" aria-hidden="true" />
                    <span>전용 차량 이동 · 접근 안내</span>
                  </div>
                  <p className="text-xs text-[#3F3D38] leading-relaxed">
                    {stop.transitNote}
                  </p>
                </div>

                {stop.mustTry && stop.mustTry.length > 0 && (
                  <div className="rounded-2xl bg-[#FAF6F0] p-4 space-y-1 md:col-span-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B33A2E]">
                      <Utensils className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>이 장소에서 꼭 즐겨야 할 추천 먹거리 & 포인트</span>
                    </div>
                    <p className="text-xs text-[#3F3D38] leading-relaxed">
                      {stop.mustTry.join(' · ')}
                    </p>
                  </div>
                )}

                {stop.shoppingTip && (
                  <div className="rounded-2xl bg-[#F4F6F9] p-4 space-y-1 md:col-span-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F]">
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>쇼핑 팁</span>
                    </div>
                    <p className="text-xs text-[#3F3D38] leading-relaxed">
                      {stop.shoppingTip}
                    </p>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
