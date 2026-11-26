import { useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { GUIDE_SPOTS } from '../data/osakaTripData';
import type { DayNumber, GuideCategory } from '../types/travel';

interface GuideTabProps {
  savedSpotIds: string[];
  onToggleSaveSpot: (spotId: string) => void;
  onJumpToDayMap: (day: DayNumber) => void;
}

type FilterOption = 'all' | GuideCategory;

const FILTER_OPTIONS: { value: FilterOption; label: string }[] = [
  { value: 'all', label: '전체 보기' },
  { value: 'dining', label: '인기 맛집' },
  { value: 'snack', label: '간식 · 디저트' },
  { value: 'onsen', label: '추천 온천' },
  { value: 'shopping', label: '유명 쇼핑센터' },
];

const CATEGORY_TEXT: Record<GuideCategory, string> = {
  onsen: '프리미엄 온천',
  dining: '인기 맛집',
  snack: '간식 · 디저트',
  shopping: '쇼핑센터',
};

export function GuideTab({
  savedSpotIds,
  onToggleSaveSpot,
  onJumpToDayMap,
}: GuideTabProps) {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [onlySaved, setOnlySaved] = useState(false);

  const visibleSpots = GUIDE_SPOTS.filter((spot) => {
    if (filter !== 'all' && spot.category !== filter) return false;
    if (onlySaved && !savedSpotIds.includes(spot.id)) return false;
    return true;
  });

  const countFor = (opt: FilterOption) =>
    opt === 'all'
      ? GUIDE_SPOTS.length
      : GUIDE_SPOTS.filter((s) => s.category === opt).length;

  return (
    <div className="space-y-7 pb-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#5C5952]">
            라멘·우동 · 오코노미야키·타코야키 · 규카츠·회전초밥 · 길거리 간식·디저트 · 온천 엄선
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1B18] mt-1">
            맛집 · 간식 · 쇼핑 · 추천 온천 ({GUIDE_SPOTS.length}곳)
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setOnlySaved((prev) => !prev)}
          aria-pressed={onlySaved}
          className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer transition-colors ${
            onlySaved
              ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
              : 'bg-white text-[#1C1B18] border-[#E6E3DC] hover:bg-[#FAF9F6]'
          }`}
        >
          <Bookmark
            className={`w-4 h-4 ${onlySaved ? 'fill-white' : ''}`}
            aria-hidden="true"
          />
          <span className="tabular-nums">
            가족 찜 목록 ({savedSpotIds.length})
          </span>
        </button>
      </div>

      {/* Category Filter Segmented Bar */}
      <div
        role="tablist"
        aria-label="가이드 카테고리 필터"
        className="flex items-center gap-1.5 p-1.5 bg-[#EFECE4] rounded-2xl overflow-x-auto sm:flex-wrap"
      >
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(opt.value)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-[#1E3A5F] shadow-sm'
                  : 'text-[#5C5952] hover:text-[#1C1B18]'
              }`}
            >
              <span>{opt.label}</span>
              <span className="ml-1 font-mono tabular-nums text-[11px] opacity-75">
                {countFor(opt.value)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Empty Saved State */}
      {visibleSpots.length === 0 ? (
        <div className="bg-white border border-[#E6E3DC] rounded-3xl p-10 text-center space-y-3">
          <Sparkles className="w-6 h-6 text-[#A8843E] mx-auto" aria-hidden="true" />
          <p className="text-base font-semibold text-[#1C1B18]">
            조건에 맞는 찜한 장소가 없습니다
          </p>
          <p className="text-xs text-[#5C5952]">
            각 장소 카드 오른쪽 위의 찜하기 버튼을 눌러 가족들이 꼭 가고 싶은 곳을 체크해 두세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setOnlySaved(false);
              setFilter('all');
            }}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#1E3A5F] text-white text-xs font-semibold cursor-pointer"
          >
            전체 추천 목록 보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleSpots.map((spot) => {
            const isSaved = savedSpotIds.includes(spot.id);
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              spot.placeQuery
            )}`;

            return (
              <article
                key={spot.id}
                className="bg-white border border-[#E6E3DC] rounded-3xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-[#5C5952]">
                        <span className="font-semibold text-[#1E3A5F]">
                          {CATEGORY_TEXT[spot.category]}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>Day {spot.daySuggested} 동선</span>
                        <span aria-hidden="true"> · </span>
                        <span>{spot.area}</span>
                      </p>
                      <h2 className="font-editorial text-xl font-bold text-[#1C1B18]">
                        {spot.name}
                      </h2>
                      <p className="text-xs text-[#6B665C]">{spot.japaneseName}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSaveSpot(spot.id)}
                      aria-label={
                        isSaved
                          ? `${spot.name} 찜 목록에서 제거`
                          : `${spot.name} 찜 목록에 저장`
                      }
                      aria-pressed={isSaved}
                      className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-[#B33A2E] text-white border-[#B33A2E]'
                          : 'bg-[#FAF9F6] text-[#5C5952] border-[#E6E3DC] hover:text-[#1C1B18]'
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <p className="text-sm font-semibold text-[#B33A2E]">
                    {spot.highlight}
                  </p>

                  <div className="text-xs text-[#3F3D38] space-y-1.5">
                    <p>
                      <strong className="font-semibold text-[#1C1B18]">
                        대표 메뉴 · 추천 포인트:
                      </strong>{' '}
                      {spot.signatureItems.join(' · ')}
                    </p>
                    <p className="leading-relaxed bg-[#FAF9F6] p-3.5 rounded-2xl">
                      <strong className="font-semibold text-[#1E3A5F]">
                        9인 가족 이용 팁:
                      </strong>{' '}
                      {spot.groupNote}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#EEECE6] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#5C5952] space-y-0.5">
                    <p className="font-mono tabular-nums text-[#1C1B18] font-medium">
                      {spot.priceGuide}
                    </p>
                    <p>{spot.indoorNote}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onJumpToDayMap(spot.daySuggested)}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF9F6] hover:bg-[#EFECE4] border border-[#DDD8CC] text-xs font-semibold text-[#1E3A5F] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Day {spot.daySuggested} 동선</span>
                    </button>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${spot.name} 구글 지도 열기`}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#FAF9F6] border border-[#E6E3DC] text-xs font-medium text-[#5C5952] hover:text-[#1C1B18] inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>지도</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
