import type {
  GuideCategory,
  GuideSpot,
  ItineraryDay,
  StopSettingType,
} from '../types/travel';
import { TRIP_OVERVIEW } from '../data/osakaTripData';

export const GITHUB_BRAND_TITLE = '강여임 여사 팔순 기념 오사카 가족 여행';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SETTING_LABELS: Record<StopSettingType, string> = {
  indoor: '실내 코스',
  landmark: '대표 명소',
  hybrid: '실내·야외 복합',
};

const GUIDE_CATEGORY_LABELS: Record<GuideCategory, string> = {
  dining: '인기 맛집',
  snack: '간식 · 디저트',
  onsen: '추천 온천',
  shopping: '유명 쇼핑센터',
};

export function generatePortableHtml(
  days: ItineraryDay[],
  guideSpots: GuideSpot[]
): string {
  const daysPayload = days.map((d) => ({
    day: d.day,
    dateLabel: d.dateLabel,
    weekday: d.weekday,
    theme: d.theme,
    summary: d.summary,
    indoorRatio: d.indoorRatio,
    walkingLevel: d.walkingLevel,
    vehiclePlan: d.vehiclePlan,
    stops: d.stops.map((s) => ({
      id: s.id,
      day: s.day,
      order: s.order,
      time: s.time,
      title: s.title,
      subtitle: s.subtitle,
      area: s.area,
      addressLabel: s.addressLabel,
      settingType: s.settingType,
      settingLabel: SETTING_LABELS[s.settingType],
      indoorComfort: s.indoorComfort,
      description: s.description,
      familyTip: s.familyTip,
      transitNote: s.transitNote,
      mustTry: s.mustTry ?? [],
      shoppingTip: s.shoppingTip ?? '',
      lat: s.lat,
      lng: s.lng,
      placeQuery: s.placeQuery,
    })),
  }));

  const guidePayload = guideSpots.map((g) => ({
    id: g.id,
    category: g.category,
    categoryLabel: GUIDE_CATEGORY_LABELS[g.category],
    name: g.name,
    japaneseName: g.japaneseName,
    area: g.area,
    daySuggested: g.daySuggested,
    placeQuery: g.placeQuery,
    highlight: g.highlight,
    signatureItems: g.signatureItems,
    groupNote: g.groupNote,
    priceGuide: g.priceGuide,
    indoorNote: g.indoorNote,
  }));

  const safeDaysJson = JSON.stringify(daysPayload).replace(/</g, '\\u003c');
  const safeGuideJson = JSON.stringify(guidePayload).replace(/</g, '\\u003c');

  const rosterHtml = TRIP_OVERVIEW.familyRoster
    .map(
      (r) => `
      <div class="list-row">
        <div class="row-top"><strong>${escapeHtml(r.group)}</strong><span class="mono indigo">${r.count}명</span></div>
        <div class="small">${escapeHtml(r.members)}</div>
        <div class="muted xs">${escapeHtml(r.roomNote)}</div>
      </div>`
    )
    .join('');

  const quickDaysHtml = days
    .map(
      (d) => `
      <div class="list-row row-flex">
        <div>
          <div class="mono xs muted">Day ${d.day} · ${escapeHtml(d.dateLabel)} (${escapeHtml(d.weekday)}) · ${escapeHtml(d.indoorRatio)}</div>
          <div class="row-title">${escapeHtml(d.theme)}</div>
          <div class="muted xs">${escapeHtml(d.vehiclePlan)}</div>
        </div>
        <button type="button" class="btn-outline sm-btn" onclick="openDayMap(${d.day})">Day ${d.day} 지도</button>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${escapeHtml(GITHUB_BRAND_TITLE)} | 2027.01.01–01.03</title>
  <meta name="description" content="${escapeHtml(TRIP_OVERVIEW.title)} — 실내 60% · 대표 명소 30% 균형 일정, API 키 없는 실시간 동선 지도, 24곳 맛집·간식·온천 가이드" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Serif+KR:wght@600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    :root {
      --bg: #FAF9F6;
      --surface: #FFFFFF;
      --surface-soft: #F5F3EE;
      --border: #E6E3DC;
      --ink: #1C1B18;
      --muted: #5C5952;
      --indigo: #1E3A5F;
      --indigo-dark: #162C49;
      --crimson: #B33A2E;
      --gold: #A8843E;
    }
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: "Noto Sans KR", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", sans-serif;
      line-height: 1.58;
      word-break: keep-all;
      overflow-wrap: break-word;
      overflow-x: hidden;
    }
    h1, h2, h3, .serif { font-family: "Noto Serif KR", Georgia, serif; margin: 0; }
    .mono { font-family: "IBM Plex Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; }
    .indigo { color: var(--indigo); }
    .crimson { color: var(--crimson); }
    .muted { color: var(--muted); }
    .xs { font-size: 12px; }
    .small { font-size: 13px; color: #3F3D38; }

    /* Sticky Top Header */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 30;
      height: 52px;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      max-width: 1120px;
      height: 100%;
      margin: 0 auto;
      padding: 0 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand {
      border: 0;
      background: transparent;
      padding: 0;
      font-family: "Noto Serif KR", serif;
      font-size: 14px;
      font-weight: 700;
      color: var(--ink);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      cursor: pointer;
      text-align: left;
    }
    .desktop-nav { display: none; gap: 24px; align-items: center; }
    .desktop-nav button {
      border: 0;
      border-bottom: 2px solid transparent;
      background: transparent;
      padding: 6px 2px;
      font-size: 14px;
      font-weight: 500;
      color: var(--muted);
      cursor: pointer;
      white-space: nowrap;
    }
    .desktop-nav button.active {
      color: var(--indigo);
      border-bottom-color: var(--indigo);
      font-weight: 700;
    }

    /* Main Container */
    main {
      max-width: 1120px;
      margin: 0 auto;
      padding: 16px 14px calc(88px + env(safe-area-inset-bottom, 0px));
    }
    .stack { display: flex; flex-direction: column; gap: 16px; }
    .view-panel { display: none; }
    .view-panel.active { display: flex; flex-direction: column; gap: 16px; }

    /* Cards & Grids */
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 18px;
    }
    .hero-card {
      background: linear-gradient(150deg, #1E3A5F 0%, #152842 100%);
      color: #FFFFFF;
      border: 0;
      padding: 22px 18px;
    }
    .hero-kicker { font-size: 12px; color: #E8C991; font-weight: 600; margin-bottom: 8px; }
    .hero-title { font-size: 24px; line-height: 1.3; font-weight: 700; color: #FFFFFF; }
    .hero-sub { font-size: 13px; color: rgba(255,255,255,0.86); margin-top: 8px; }
    .hero-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-top: 18px;
    }

    .btn-primary, .btn-outline, .btn-ghost {
      min-height: 44px;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      text-decoration: none;
      white-space: nowrap;
      border: 1px solid transparent;
    }
    .btn-primary { background: var(--indigo); color: #FFFFFF; }
    .btn-primary:hover { background: var(--indigo-dark); }
    .btn-hero-light {
      min-height: 44px;
      padding: 10px 12px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      background: #FFFFFF;
      color: var(--indigo);
      border: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .btn-hero-outline {
      min-height: 44px;
      padding: 10px 12px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      background: rgba(255,255,255,0.12);
      color: #FFFFFF;
      border: 1px solid rgba(255,255,255,0.32);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .btn-outline { background: var(--bg); color: var(--indigo); border-color: #DDD8CC; }
    .btn-ghost { background: #FFFFFF; color: var(--muted); border-color: var(--border); }
    .sm-btn { min-height: 36px; padding: 6px 12px; font-size: 12px; }

    .kpi-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .kpi {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 13px 12px;
      text-align: left;
      min-width: 0;
    }
    .kpi-val { font-size: 13.5px; font-weight: 700; letter-spacing: -0.02em; margin-top: 4px; color: var(--ink); white-space: nowrap; }

    .two-col { display: grid; grid-template-columns: 1fr; gap: 14px; }
    .three-col { display: grid; grid-template-columns: 1fr; gap: 14px; }

    /* Weather */
    .weather-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    .temp-big { font-size: 32px; font-weight: 700; color: var(--ink); }
    .forecast-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-top: 12px; }
    .forecast-box { background: var(--bg); border: 1px solid #EEECE6; border-radius: 12px; padding: 10px; }
    .advice-box {
      margin-top: 12px;
      background: #F4F6F9;
      border: 1px solid #DCE4EE;
      border-radius: 14px;
      padding: 12px 14px;
    }

    /* Segmented Controls */
    .seg-bar {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 4px;
      padding: 4px;
      background: #EFECE4;
      border-radius: 14px;
    }
    .seg-scroll {
      display: flex;
      gap: 6px;
      padding: 5px;
      background: #EFECE4;
      border-radius: 14px;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
    }
    .seg-btn {
      min-height: 42px;
      padding: 8px 12px;
      border-radius: 11px;
      border: 0;
      background: transparent;
      color: var(--muted);
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .seg-btn.active {
      background: #FFFFFF;
      color: var(--indigo);
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }

    /* List Rows */
    .list-row { padding: 12px 0; border-bottom: 1px solid #EEECE6; }
    .list-row:first-child { padding-top: 2px; }
    .list-row:last-child { border-bottom: 0; padding-bottom: 0; }
    .row-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
    .row-flex { display: flex; flex-direction: column; gap: 10px; }
    .row-title { font-size: 14px; font-weight: 700; margin: 3px 0; }

    /* Itinerary Cards */
    .stop-card {
      background: #FFFFFF;
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .stop-head { display: flex; align-items: flex-start; gap: 12px; }
    .order-badge {
      width: 34px;
      height: 34px;
      border-radius: 11px;
      background: var(--indigo);
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 700;
      flex-shrink: 0;
    }
    .order-badge.landmark { background: var(--crimson); }
    .tip-box {
      background: var(--bg);
      border-radius: 12px;
      padding: 11px 12px;
      font-size: 12.5px;
      color: #3F3D38;
    }
    .food-box {
      background: #FAF6F0;
      border-radius: 12px;
      padding: 11px 12px;
      font-size: 12.5px;
      color: #3F3D38;
    }
    .btn-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }

    /* Interactive Map */
    .map-shell {
      position: relative;
      isolation: isolate;
      z-index: 0;
      width: 100%;
      height: clamp(290px, 44dvh, 480px);
      border-radius: 20px;
      overflow: hidden;
      border: 1px solid var(--border);
      background: #EFECE4;
    }
    #trip-map { width: 100%; height: 100%; }
    .map-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: #FFFFFF;
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 12px 14px;
    }
    .map-stop-item {
      width: 100%;
      text-align: left;
      background: var(--bg);
      border: 1px solid #EEECE6;
      border-radius: 14px;
      padding: 12px;
      cursor: pointer;
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }
    .map-stop-item.selected {
      background: #F4F6F9;
      border-color: var(--indigo);
    }
    .leg-line {
      padding: 5px 0 5px 24px;
      font-size: 11.5px;
      color: var(--muted);
    }
    .leaflet-popup-content-wrapper {
      border-radius: 14px !important;
      border: 1px solid var(--border);
      box-shadow: 0 10px 24px rgba(28,27,24,0.14) !important;
    }
    .leaflet-popup-content { margin: 12px 14px !important; }

    /* Guide Cards */
    .guide-grid { display: grid; grid-template-columns: 1fr; gap: 12px; }
    .save-btn {
      min-width: 42px;
      min-height: 42px;
      border-radius: 11px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--muted);
      font-size: 16px;
      cursor: pointer;
      flex-shrink: 0;
    }
    .save-btn.saved {
      background: var(--crimson);
      border-color: var(--crimson);
      color: #FFFFFF;
    }

    /* Mobile Bottom Tab Bar (64px height -> <= 15% sticky budget) */
    .bottom-nav {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 40;
      background: rgba(255, 255, 255, 0.97);
      backdrop-filter: blur(10px);
      border-top: 1px solid var(--border);
      padding-bottom: env(safe-area-inset-bottom, 0px);
    }
    .bottom-nav-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      height: 62px;
    }
    .bottom-nav button {
      border: 0;
      background: transparent;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      color: #6B665C;
      font-size: 11px;
      font-weight: 500;
      cursor: pointer;
      min-height: 44px;
    }
    .bottom-nav button.active { color: var(--indigo); font-weight: 700; }
    .bottom-nav .nav-ico { font-size: 18px; line-height: 1; }

    @media (min-width: 768px) {
      .topbar { height: 64px; }
      .brand { font-size: 17px; }
      .desktop-nav { display: flex; }
      .bottom-nav { display: none; }
      main { padding: 28px 24px 48px; }
      .hero-card { padding: 32px; }
      .hero-title { font-size: 34px; }
      .hero-actions { display: flex; flex-wrap: wrap; }
      .kpi-grid { grid-template-columns: repeat(4, 1fr); gap: 14px; }
      .kpi-val { font-size: 18px; }
      .two-col { grid-template-columns: 7fr 5fr; gap: 20px; }
      .three-col { grid-template-columns: repeat(3, 1fr); gap: 16px; }
      .forecast-grid { grid-template-columns: repeat(4, 1fr); }
      .row-flex { flex-direction: row; align-items: center; justify-content: space-between; }
      .guide-grid { grid-template-columns: repeat(2, 1fr); gap: 16px; }
      .map-shell { height: 560px; }
      .seg-bar { display: inline-flex; width: auto; }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <button type="button" class="brand" onclick="switchTab('overview')">${escapeHtml(GITHUB_BRAND_TITLE)}</button>
      <nav class="desktop-nav" aria-label="주요 메뉴">
        <button type="button" data-nav="overview" class="active" onclick="switchTab('overview')">홈</button>
        <button type="button" data-nav="itinerary" onclick="switchTab('itinerary')">상세 일정</button>
        <button type="button" data-nav="map" onclick="switchTab('map')">동선 지도</button>
        <button type="button" data-nav="guide" onclick="switchTab('guide')">맛집 · 온천</button>
      </nav>
    </div>
  </header>

  <main>
    <!-- 1. OVERVIEW TAB -->
    <section id="panel-overview" class="view-panel active stack">
      <div class="card hero-card">
        <div class="hero-kicker">2027.01.01 (금) – 01.03 (일) · 총 9인 프라이빗 전세차 투어</div>
        <h1 class="hero-title">${escapeHtml(TRIP_OVERVIEW.title)}<br/>2박 3일 모바일 가이드</h1>
        <div class="hero-sub">호텔 한큐 레스파이어 오사카 2박 · 실내 60% · 대표 명소 30% · 소라니와 온천</div>
        <div class="hero-actions">
          <button type="button" class="btn-hero-light" onclick="switchTab('itinerary')">날짜별 상세 일정 →</button>
          <button type="button" class="btn-hero-outline" onclick="openDayMap(1)">무료 동선 지도 보기</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi">
          <div class="xs muted">출국 · 1월 1일 (금)</div>
          <div class="kpi-val mono">08:15 → 09:55</div>
          <div class="xs muted">청주(CJJ) → 간사이(KIX)</div>
        </div>
        <div class="kpi">
          <div class="xs muted">귀국 · 1월 3일 (일)</div>
          <div class="kpi-val mono">20:20 → 22:15</div>
          <div class="xs muted">간사이(KIX) → 청주(CJJ)</div>
        </div>
        <div class="kpi">
          <div class="xs muted">여행 인원 · 전용 이동</div>
          <div class="kpi-val mono">총 9명 · 10인승 밴</div>
          <div class="xs muted">도어 투 도어 전담 기사님</div>
        </div>
        <button type="button" class="kpi" style="cursor:pointer;" onclick="switchTab('itinerary')">
          <div class="xs muted">일정 구성 밸런스</div>
          <div class="kpi-val mono indigo">실내 60% · 명소 30%</div>
          <div class="xs muted">휴식·이동 10% · 일정 보기 →</div>
        </button>
      </div>

      <div class="two-col">
        <div class="card">
          <div class="weather-top">
            <div>
              <div class="xs muted">실시간 현지 기상 (API 키 불필요)</div>
              <h2 style="font-size:19px;margin-top:2px;">오사카 우메다 현재 날씨</h2>
            </div>
            <button type="button" class="btn-ghost sm-btn" onclick="loadLiveWeather()">새로고침</button>
          </div>
          <div id="weather-body" style="margin-top:12px;" class="small muted">오사카 실시간 날씨를 불러오는 중...</div>
        </div>

        <div class="card">
          <div class="xs muted">항공 및 프라이빗 이동</div>
          <h2 style="font-size:19px;margin-top:2px;margin-bottom:12px;">청주↔간사이 · 10인승 전세 밴</h2>
          <div class="tip-box" style="margin-bottom:8px;">
            <strong class="indigo">출국 · 2027.01.01 (금)</strong><br/>
            <span class="mono" style="font-weight:700;">08:15 청주 → 09:55 간사이</span><br/>
            <span class="muted xs">${escapeHtml(TRIP_OVERVIEW.outboundFlight.checkInTip)}</span>
          </div>
          <div class="tip-box" style="margin-bottom:10px;">
            <strong class="indigo">귀국 · 2027.01.03 (일)</strong><br/>
            <span class="mono" style="font-weight:700;">20:20 간사이 → 22:15 청주</span><br/>
            <span class="muted xs">${escapeHtml(TRIP_OVERVIEW.returnFlight.checkInTip)}</span>
          </div>
          <div class="xs muted">• 9명 전원 개별 좌석 + 대형 캐리어 6~8개 동시 적재<br/>• 오사카성·쿠로몬 시장·신세카이·소라니와 온천 바로 앞 승하차</div>
        </div>
      </div>

      <div class="three-col">
        <div class="card">
          <div class="xs muted">2박 연박 숙소 · 우메다 실내 직결</div>
          <h3 style="font-size:17px;margin:4px 0 6px;">${escapeHtml(TRIP_OVERVIEW.hotel.name)}</h3>
          <div class="small">요도바시 우메다 타워 직결로 추운 저녁에도 외투 없이 쇼핑·식사·마트 이용이 가능합니다. 9층 넓은 정원 뷰 라운지가 가족 집합에 최적입니다.</div>
        </div>
        <div class="card">
          <div class="xs crimson" style="font-weight:600;">Day 1·2 대표 명소 30%</div>
          <h3 style="font-size:17px;margin:4px 0 6px;">오사카성 · 쿠로몬 시장 · 신세카이</h3>
          <div class="small">오사카성 공원 산책, 지붕 아케이드 쿠로몬 시장 먹거리 투어, 츠텐카쿠와 쿠시카츠 거리를 전용 밴으로 편안히 연결합니다.</div>
        </div>
        <div class="card">
          <div class="xs indigo" style="font-weight:600;">Day 2 강력 추천 온천 · 차량 15분</div>
          <h3 style="font-size:17px;margin:4px 0 6px;">소라니와 온천 오사카 베이 타워</h3>
          <div class="small">야외 명소 산책 직후 추위와 피로를 녹이는 간사이 최대 실내 온천입니다. 프라이빗 가족탕(전세탕) 사전 예약을 추천합니다.</div>
        </div>
      </div>

      <div class="two-col">
        <div class="card">
          <div class="row-top" style="margin-bottom:8px;">
            <h2 style="font-size:18px;">날짜별 핵심 동선 요약</h2>
            <button type="button" class="btn-ghost sm-btn" onclick="switchTab('itinerary')">전체 일정 →</button>
          </div>
          ${quickDaysHtml}
        </div>
        <div class="card">
          <h2 style="font-size:18px;margin-bottom:8px;">함께하는 가족 (총 9명)</h2>
          ${rosterHtml}
        </div>
      </div>
    </section>

    <!-- 2. ITINERARY TAB -->
    <section id="panel-itinerary" class="view-panel stack">
      <div>
        <div class="xs muted">실내 60% · 대표 명소 30% 균형 일정</div>
        <h1 style="font-size:24px;margin-top:2px;">2박 3일 오사카 가족 여행 타임라인</h1>
      </div>
      <div class="seg-bar" role="tablist" aria-label="일정 일차 선택">
        <button type="button" class="seg-btn active" data-day-tab="1" onclick="showDay(1)">Day 1 · 01.01</button>
        <button type="button" class="seg-btn" data-day-tab="2" onclick="showDay(2)">Day 2 · 01.02</button>
        <button type="button" class="seg-btn" data-day-tab="3" onclick="showDay(3)">Day 3 · 01.03</button>
      </div>
      <div id="itinerary-content" class="stack"></div>
    </section>

    <!-- 3. MAP TAB (ZERO API KEY) -->
    <section id="panel-map" class="view-panel stack">
      <div>
        <div class="xs muted">API 키 없이 바로 보는 실시간 차량 동선 · OpenStreetMap &amp; OSRM</div>
        <h1 style="font-size:24px;margin-top:2px;">일자별 최적화 차량 동선 지도</h1>
      </div>
      <div class="seg-bar" role="tablist" aria-label="지도 일차 선택">
        <button type="button" class="seg-btn active" data-map-day="1" onclick="selectMapDay(1)">Day 1</button>
        <button type="button" class="seg-btn" data-map-day="2" onclick="selectMapDay(2)">Day 2</button>
        <button type="button" class="seg-btn" data-map-day="3" onclick="selectMapDay(3)">Day 3</button>
      </div>
      <a id="driver-route-link" class="btn-primary" target="_blank" rel="noopener noreferrer" href="#">전세차 기사님용 전체 경로 열기 (Google 지도 앱) ↗</a>

      <div class="two-col">
        <div class="stack" style="gap:10px;">
          <div class="map-shell"><div id="trip-map"></div></div>
          <div class="map-bar">
            <div class="xs">
              <strong id="map-day-label">Day 1 차량 합계</strong> ·
              <span id="map-dist" class="mono" style="font-weight:700;">계산 중...</span> ·
              <span id="map-dur" class="mono indigo" style="font-weight:700;"></span>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn-outline sm-btn" onclick="fitCurrentMap()">전체 보기</button>
              <button type="button" id="tile-toggle-btn" class="btn-outline sm-btn" onclick="toggleTileStyle()">파스텔 지도</button>
            </div>
          </div>
        </div>
        <div class="card">
          <div id="map-stop-list-header" style="margin-bottom:10px;"></div>
          <div id="map-stop-list" class="stack" style="gap:6px;"></div>
        </div>
      </div>
    </section>

    <!-- 4. GUIDE TAB -->
    <section id="panel-guide" class="view-panel stack">
      <div class="row-top" style="flex-wrap:wrap;gap:10px;">
        <div>
          <div class="xs muted">라멘·우동 · 오코노미야키·타코야키 · 규카츠·초밥 · 간식·디저트 · 온천</div>
          <h1 style="font-size:24px;margin-top:2px;">맛집 · 간식 · 쇼핑 · 추천 온천 (${guideSpots.length}곳)</h1>
        </div>
        <button type="button" id="saved-only-btn" class="btn-outline sm-btn" onclick="toggleSavedOnly()">★ 가족 찜 목록 (<span id="saved-count">0</span>)</button>
      </div>
      <div class="seg-scroll" role="tablist" aria-label="가이드 카테고리">
        <button type="button" class="seg-btn active" data-guide-cat="all" onclick="setGuideFilter('all')">전체 ${guideSpots.length}</button>
        <button type="button" class="seg-btn" data-guide-cat="dining" onclick="setGuideFilter('dining')">인기 맛집</button>
        <button type="button" class="seg-btn" data-guide-cat="snack" onclick="setGuideFilter('snack')">간식 · 디저트</button>
        <button type="button" class="seg-btn" data-guide-cat="onsen" onclick="setGuideFilter('onsen')">추천 온천</button>
        <button type="button" class="seg-btn" data-guide-cat="shopping" onclick="setGuideFilter('shopping')">유명 쇼핑</button>
      </div>
      <div id="guide-list" class="guide-grid"></div>
    </section>
  </main>

  <nav class="bottom-nav" aria-label="모바일 하단 메뉴">
    <div class="bottom-nav-grid">
      <button type="button" data-nav="overview" class="active" onclick="switchTab('overview')"><span class="nav-ico">⌂</span><span>홈</span></button>
      <button type="button" data-nav="itinerary" onclick="switchTab('itinerary')"><span class="nav-ico">◷</span><span>일정</span></button>
      <button type="button" data-nav="map" onclick="switchTab('map')"><span class="nav-ico">⌖</span><span>지도</span></button>
      <button type="button" data-nav="guide" onclick="switchTab('guide')"><span class="nav-ico">★</span><span>맛집·온천</span></button>
    </div>
  </nav>

  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var DAYS_DATA = ${safeDaysJson};
    var GUIDE_DATA = ${safeGuideJson};
    var SAVE_KEY = 'osaka_gh_saved_spots_v1';
    var state = {
      tab: 'overview',
      day: 1,
      mapDay: 1,
      focusedStopId: null,
      tileStyle: 'osm',
      guideFilter: 'all',
      savedOnly: false,
      savedIds: ['g-solaniwa', 'g-ichiran', 'g-kiji', 'g-kuromon-mochi', 'g-rikuro']
    };
    try {
      var stored = localStorage.getItem(SAVE_KEY);
      if (stored) state.savedIds = JSON.parse(stored);
    } catch (e) {}

    function esc(s) {
      return String(s || '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function switchTab(tab) {
      state.tab = tab;
      document.querySelectorAll('.view-panel').forEach(function(el) {
        el.classList.toggle('active', el.id === 'panel-' + tab);
      });
      document.querySelectorAll('[data-nav]').forEach(function(btn) {
        btn.classList.toggle('active', btn.getAttribute('data-nav') === tab);
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (tab === 'map') {
        setTimeout(function() {
          ensureMapInit();
          if (leafletMap) leafletMap.invalidateSize(false);
          renderDayOnMap(state.mapDay, state.focusedStopId);
        }, 80);
      }
    }

    /* ===== ITINERARY ===== */
    function showDay(dayNum) {
      state.day = dayNum;
      document.querySelectorAll('[data-day-tab]').forEach(function(b) {
        b.classList.toggle('active', Number(b.getAttribute('data-day-tab')) === dayNum);
      });
      var d = DAYS_DATA.find(function(x) { return x.day === dayNum; }) || DAYS_DATA[0];
      var html = '<div class="card">' +
        '<div class="mono xs muted">' + esc(d.dateLabel) + ' · ' + esc(d.weekday) + ' · ' + esc(d.indoorRatio) + '</div>' +
        '<h2 style="font-size:19px;margin:4px 0 6px;">' + esc(d.theme) + '</h2>' +
        '<div class="small" style="margin-bottom:10px;">' + esc(d.summary) + '</div>' +
        '<div class="xs muted" style="margin-bottom:12px;"><strong>전용 밴 동선:</strong> ' + esc(d.vehiclePlan) + '</div>' +
        '<button type="button" class="btn-primary" style="width:100%;" onclick="openDayMap(' + d.day + ')">Day ' + d.day + ' 동선 지도 보기</button>' +
      '</div>';

      d.stops.forEach(function(s) {
        var mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.placeQuery);
        var cls = s.settingType === 'landmark' ? 'order-badge landmark' : 'order-badge';
        var tone = s.settingType === 'landmark' ? 'crimson' : 'indigo';
        html += '<article class="stop-card">' +
          '<div class="stop-head">' +
            '<div style="text-align:center;">' +
              '<div class="' + cls + ' mono">' + s.order + '</div>' +
              '<div class="mono xs" style="margin-top:4px;font-weight:700;">' + esc(s.time) + '</div>' +
            '</div>' +
            '<div style="min-width:0;flex:1;">' +
              '<div class="xs muted"><span class="' + tone + '" style="font-weight:700;">' + esc(s.settingLabel) + '</span> · ' + esc(s.area) + '</div>' +
              '<h3 style="font-size:17px;margin:3px 0;">' + esc(s.title) + '</h3>' +
              '<div class="xs muted">' + esc(s.indoorComfort) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="small">' + esc(s.description) + '</div>' +
          '<div class="tip-box"><strong class="indigo">9인 가족 관람 · 편의 팁:</strong> ' + esc(s.familyTip) + '</div>' +
          '<div class="tip-box"><strong>차량 이동:</strong> ' + esc(s.transitNote) + '</div>' +
          (s.mustTry.length ? '<div class="food-box"><strong class="crimson">추천 먹거리 · 포인트:</strong> ' + s.mustTry.map(esc).join(' · ') + '</div>' : '') +
          (s.shoppingTip ? '<div class="tip-box"><strong class="indigo">쇼핑 팁:</strong> ' + esc(s.shoppingTip) + '</div>' : '') +
          '<div class="btn-row-2">' +
            '<button type="button" class="btn-outline" onclick="inspectStopOnMap(' + s.day + ', \\'' + s.id + '\\')">지도에서 보기</button>' +
            '<a class="btn-ghost" target="_blank" rel="noopener noreferrer" href="' + mapUrl + '">구글 지도 앱 ↗</a>' +
          '</div>' +
        '</article>';
      });
      document.getElementById('itinerary-content').innerHTML = html;
    }

    /* ===== ZERO-KEY LEAFLET + OSRM MAP ===== */
    var leafletMap = null;
    var tileLayer = null;
    var activeMarkers = {};
    var activeLine = null;
    var routeCache = {};

    function haversineMeters(a, b) {
      var R = 6371000;
      var dLat = (b.lat - a.lat) * Math.PI / 180;
      var dLng = (b.lng - a.lng) * Math.PI / 180;
      var h = Math.sin(dLat/2)*Math.sin(dLat/2) +
              Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLng/2)*Math.sin(dLng/2);
      return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
    }
    function buildFallbackRoute(stops) {
      var coords = stops.map(function(s) { return [s.lat, s.lng]; });
      var legs = [];
      for (var i = 0; i < stops.length - 1; i++) {
        var dist = Math.round(haversineMeters(stops[i], stops[i+1]) * 1.25);
        var dur = Math.max(240, Math.round((dist / 1000 / 32) * 3600));
        legs.push({ dist: dist, dur: dur });
      }
      return {
        coords: coords,
        exact: false,
        legs: legs,
        totalDist: legs.reduce(function(a, b) { return a + b.dist; }, 0),
        totalDur: legs.reduce(function(a, b) { return a + b.dur; }, 0)
      };
    }
    function fmtKm(m) { return (m / 1000).toFixed(1) + ' km'; }
    function fmtMin(s) {
      var m = Math.max(1, Math.round(s / 60));
      if (m < 60) return '약 ' + m + '분';
      var h = Math.floor(m / 60), r = m % 60;
      return r ? ('약 ' + h + '시간 ' + r + '분') : ('약 ' + h + '시간');
    }

    function applyTileLayer() {
      if (!leafletMap || typeof L === 'undefined') return;
      if (tileLayer) leafletMap.removeLayer(tileLayer);
      var url = state.tileStyle === 'osm'
        ? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
        : 'https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png';
      var attr = state.tileStyle === 'osm' ? '&copy; OpenStreetMap contributors' : '&copy; 国土地理院 (GSI Japan)';
      tileLayer = L.tileLayer(url, { attribution: attr, maxZoom: state.tileStyle === 'osm' ? 19 : 18 }).addTo(leafletMap);
      document.getElementById('tile-toggle-btn').textContent = state.tileStyle === 'osm' ? '파스텔 지도' : '기본 지도';
    }

    function toggleTileStyle() {
      state.tileStyle = state.tileStyle === 'osm' ? 'gsi' : 'osm';
      applyTileLayer();
    }

    function ensureMapInit() {
      if (leafletMap || typeof L === 'undefined') return;
      leafletMap = L.map('trip-map', { center: [34.685, 135.5], zoom: 12, zoomControl: true });
      applyTileLayer();
      window.addEventListener('resize', function() {
        if (leafletMap) leafletMap.invalidateSize(false);
      });
    }

    function openDayMap(dayNum) {
      state.mapDay = dayNum;
      state.focusedStopId = null;
      switchTab('map');
    }

    function inspectStopOnMap(dayNum, stopId) {
      state.mapDay = dayNum;
      state.focusedStopId = stopId;
      switchTab('map');
    }

    function selectMapDay(dayNum) {
      state.mapDay = dayNum;
      state.focusedStopId = null;
      renderDayOnMap(dayNum, null);
    }

    function fitCurrentMap() {
      state.focusedStopId = null;
      if (!leafletMap || !activeLine) return;
      leafletMap.closePopup();
      leafletMap.fitBounds(activeLine.getBounds(), { padding: [36, 36], maxZoom: 14 });
      renderMapStopList();
    }

    function focusStop(stopId) {
      state.focusedStopId = stopId;
      var d = DAYS_DATA.find(function(x) { return x.day === state.mapDay; }) || DAYS_DATA[0];
      var s = d.stops.find(function(x) { return x.id === stopId; });
      if (s && leafletMap && activeMarkers[stopId]) {
        leafletMap.panTo([s.lat, s.lng], { animate: true });
        if (leafletMap.getZoom() < 13) leafletMap.setZoom(13);
        activeMarkers[stopId].openPopup();
      }
      renderMapStopList();
    }

    function renderMapStopList() {
      var d = DAYS_DATA.find(function(x) { return x.day === state.mapDay; }) || DAYS_DATA[0];
      var route = routeCache[d.day] || buildFallbackRoute(d.stops);
      document.getElementById('map-day-label').textContent = 'Day ' + d.day + ' 차량 합계';
      document.getElementById('map-dist').textContent = '총 ' + fmtKm(route.totalDist);
      document.getElementById('map-dur').textContent = '예상 ' + fmtMin(route.totalDur);

      var origin = encodeURIComponent(d.stops[0].placeQuery);
      var dest = encodeURIComponent(d.stops[d.stops.length - 1].placeQuery);
      var wps = d.stops.slice(1, -1).map(function(x) { return encodeURIComponent(x.placeQuery); }).join('|');
      document.getElementById('driver-route-link').href =
        'https://www.google.com/maps/dir/?api=1&origin=' + origin + '&destination=' + dest +
        (wps ? '&waypoints=' + wps : '') + '&travelmode=driving';

      document.getElementById('map-stop-list-header').innerHTML =
        '<div class="mono xs muted">' + esc(d.dateLabel) + ' · ' + d.stops.length + '개 경유지 · ' + esc(d.indoorRatio) + '</div>' +
        '<h2 style="font-size:16px;margin-top:3px;">' + esc(d.theme) + '</h2>';

      var html = '';
      d.stops.forEach(function(s, idx) {
        var selected = s.id === state.focusedStopId;
        var cls = s.settingType === 'landmark' ? 'order-badge landmark' : 'order-badge';
        html += '<div>' +
          '<button type="button" class="map-stop-item' + (selected ? ' selected' : '') + '" onclick="focusStop(\\'' + s.id + '\\')">' +
            '<div class="' + cls + ' mono" style="width:28px;height:28px;font-size:12px;">' + s.order + '</div>' +
            '<div style="min-width:0;flex:1;">' +
              '<div class="mono xs muted">' + esc(s.time) + ' · ' + esc(s.area) + '</div>' +
              '<div style="font-size:13.5px;font-weight:700;color:#1C1B18;margin-top:2px;">' + esc(s.title) + '</div>' +
              '<div class="xs muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(s.addressLabel) + '</div>' +
            '</div>' +
          '</button>' +
          (idx < d.stops.length - 1 && route.legs[idx]
            ? '<div class="leg-line mono">↓ 전용 차량 · ' + fmtKm(route.legs[idx].dist) + ' · ' + fmtMin(route.legs[idx].dur) + '</div>'
            : '') +
        '</div>';
      });
      document.getElementById('map-stop-list').innerHTML = html;
    }

    function drawMapGeometry(d, route, focusId) {
      if (!leafletMap || typeof L === 'undefined') return;
      Object.keys(activeMarkers).forEach(function(k) { leafletMap.removeLayer(activeMarkers[k]); });
      activeMarkers = {};
      if (activeLine) { leafletMap.removeLayer(activeLine); activeLine = null; }

      activeLine = L.polyline(route.coords, {
        color: '#1E3A5F',
        weight: 4.5,
        opacity: 0.88,
        dashArray: route.exact ? null : '8 8'
      }).addTo(leafletMap);

      var popupMaxW = window.innerWidth < 480 ? 220 : 265;
      d.stops.forEach(function(s) {
        var bg = s.settingType === 'landmark' ? '#B33A2E' : '#1E3A5F';
        var icon = L.divIcon({
          className: '',
          html: '<div style="width:30px;height:30px;border-radius:9999px;background:' + bg + ';color:#fff;border:2.5px solid #fff;display:flex;align-items:center;justify-content:center;font-family:IBM Plex Mono,monospace;font-size:12px;font-weight:700;box-shadow:0 3px 10px rgba(0,0,0,0.28);">' + s.order + '</div>',
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          popupAnchor: [0, -16]
        });
        var m = L.marker([s.lat, s.lng], { icon: icon }).addTo(leafletMap);
        var gUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.placeQuery);
        m.bindPopup(
          '<div style="font-family:Noto Sans KR,sans-serif;line-height:1.45;">' +
            '<div style="font-size:11px;color:#5C5952;">' + esc(s.time) + ' · Stop ' + s.order + ' · ' + esc(s.settingLabel) + '</div>' +
            '<div style="font-size:13.5px;font-weight:700;margin:2px 0 4px;">' + esc(s.title) + '</div>' +
            '<div style="font-size:11px;color:#5C5952;margin-bottom:6px;">' + esc(s.addressLabel) + '</div>' +
            '<div style="font-size:12px;color:#3F3D38;padding-top:6px;border-top:1px solid #EEECE6;margin-bottom:6px;">' + esc(s.familyTip) + '</div>' +
            '<a target="_blank" rel="noopener noreferrer" href="' + gUrl + '" style="font-size:12px;font-weight:700;color:#1E3A5F;text-decoration:none;">Google 지도 앱 열기 ↗</a>' +
          '</div>',
          { maxWidth: popupMaxW, autoPanPaddingTopLeft: L.point(12, 12), autoPanPaddingBottomRight: L.point(12, 12) }
        );
        m.on('click', function() { state.focusedStopId = s.id; renderMapStopList(); });
        activeMarkers[s.id] = m;
      });

      if (focusId && activeMarkers[focusId]) {
        focusStop(focusId);
      } else {
        var b = activeLine.getBounds();
        d.stops.forEach(function(s) { b.extend([s.lat, s.lng]); });
        leafletMap.fitBounds(b, { padding: [36, 36], maxZoom: 14 });
      }
      renderMapStopList();
    }

    function renderDayOnMap(dayNum, focusId) {
      document.querySelectorAll('[data-map-day]').forEach(function(b) {
        b.classList.toggle('active', Number(b.getAttribute('data-map-day')) === dayNum);
      });
      var d = DAYS_DATA.find(function(x) { return x.day === dayNum; }) || DAYS_DATA[0];
      if (routeCache[d.day]) {
        drawMapGeometry(d, routeCache[d.day], focusId);
        return;
      }
      var fallback = buildFallbackRoute(d.stops);
      drawMapGeometry(d, fallback, focusId);

      var coordStr = d.stops.map(function(s) { return s.lng.toFixed(6) + ',' + s.lat.toFixed(6); }).join(';');
      fetch('https://router.project-osrm.org/route/v1/driving/' + coordStr + '?overview=full&geometries=geojson&steps=false')
        .then(function(r) { return r.json(); })
        .then(function(data) {
          var rt = data && data.routes && data.routes[0];
          if (!rt || !rt.geometry) return;
          var parsed = {
            coords: rt.geometry.coordinates.map(function(c) { return [c[1], c[0]]; }),
            exact: true,
            totalDist: Math.round(rt.distance || 0),
            totalDur: Math.round(rt.duration || 0),
            legs: (rt.legs || []).map(function(l) { return { dist: Math.round(l.distance || 0), dur: Math.round(l.duration || 0) }; })
          };
          routeCache[d.day] = parsed;
          if (state.mapDay === d.day) drawMapGeometry(d, parsed, state.focusedStopId);
        })
        .catch(function() {});
    }

    /* ===== GUIDE ===== */
    function setGuideFilter(cat) {
      state.guideFilter = cat;
      document.querySelectorAll('[data-guide-cat]').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-guide-cat') === cat);
      });
      renderGuide();
    }

    function toggleSavedOnly() {
      state.savedOnly = !state.savedOnly;
      var btn = document.getElementById('saved-only-btn');
      btn.style.background = state.savedOnly ? '#1E3A5F' : '';
      btn.style.color = state.savedOnly ? '#FFFFFF' : '';
      renderGuide();
    }

    function toggleSave(id) {
      var idx = state.savedIds.indexOf(id);
      if (idx >= 0) state.savedIds.splice(idx, 1);
      else state.savedIds.push(id);
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(state.savedIds)); } catch (e) {}
      renderGuide();
    }

    function renderGuide() {
      document.getElementById('saved-count').textContent = String(state.savedIds.length);
      var list = GUIDE_DATA.filter(function(g) {
        if (state.guideFilter !== 'all' && g.category !== state.guideFilter) return false;
        if (state.savedOnly && state.savedIds.indexOf(g.id) < 0) return false;
        return true;
      });
      if (!list.length) {
        document.getElementById('guide-list').innerHTML =
          '<div class="card" style="text-align:center;grid-column:1/-1;"><strong>조건에 맞는 찜한 장소가 없습니다.</strong></div>';
        return;
      }
      document.getElementById('guide-list').innerHTML = list.map(function(g) {
        var isSaved = state.savedIds.indexOf(g.id) >= 0;
        var mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(g.placeQuery);
        return '<article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">' +
          '<div class="stack" style="gap:8px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">' +
              '<div>' +
                '<div class="xs muted"><strong class="indigo">' + esc(g.categoryLabel) + '</strong> · Day ' + g.daySuggested + ' · ' + esc(g.area) + '</div>' +
                '<h3 style="font-size:17px;margin:3px 0 2px;">' + esc(g.name) + '</h3>' +
                '<div class="xs muted">' + esc(g.japaneseName) + '</div>' +
              '</div>' +
              '<button type="button" class="save-btn' + (isSaved ? ' saved' : '') + '" aria-label="찜하기" onclick="toggleSave(\\'' + g.id + '\\')">' + (isSaved ? '★' : '☆') + '</button>' +
            '</div>' +
            '<div class="crimson" style="font-size:13.5px;font-weight:700;">' + esc(g.highlight) + '</div>' +
            '<div class="small"><strong>추천:</strong> ' + g.signatureItems.map(esc).join(' · ') + '</div>' +
            '<div class="tip-box"><strong class="indigo">9인 가족 팁:</strong> ' + esc(g.groupNote) + '</div>' +
          '</div>' +
          '<div style="padding-top:10px;border-top:1px solid #EEECE6;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
            '<div class="xs"><div class="mono" style="font-weight:700;">' + esc(g.priceGuide) + '</div><div class="muted">' + esc(g.indoorNote) + '</div></div>' +
            '<div style="display:flex;gap:6px;">' +
              '<button type="button" class="btn-outline sm-btn" onclick="openDayMap(' + g.daySuggested + ')">Day ' + g.daySuggested + ' 동선</button>' +
              '<a class="btn-ghost sm-btn" target="_blank" rel="noopener noreferrer" href="' + mapUrl + '">지도 ↗</a>' +
            '</div>' +
          '</div>' +
        '</article>';
      }).join('');
    }

    /* ===== LIVE OSAKA WEATHER (OPEN-METEO, ZERO API KEY) ===== */
    function wmoKo(code) {
      if (code === 0) return '맑음';
      if (code === 1) return '대체로 맑음';
      if (code === 2) return '구름 조금';
      if (code === 3) return '흐림';
      if (code === 45 || code === 48) return '안개';
      if (code >= 51 && code <= 67) return '비';
      if (code >= 71 && code <= 77) return '눈';
      if (code >= 80 && code <= 82) return '소나기';
      return '구름 조금';
    }
    function fmtKoDay(iso) {
      var d = new Date(iso + 'T12:00:00+09:00');
      var w = ['일','월','화','수','목','금','토'];
      return (d.getMonth() + 1) + '/' + d.getDate() + ' (' + w[d.getDay()] + ')';
    }
    function loadLiveWeather() {
      var el = document.getElementById('weather-body');
      el.innerHTML = '<div class="small muted">실시간 오사카 날씨를 불러오는 중...</div>';
      fetch('https://api.open-meteo.com/v1/forecast?latitude=34.6937&longitude=135.5023&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTokyo&forecast_days=4')
        .then(function(r) { return r.json(); })
        .then(function(data) {
          var c = data.current || {};
          var temp = Number(c.temperature_2m || 0).toFixed(1);
          var feels = Number(c.apparent_temperature || 0).toFixed(1);
          var cond = wmoKo(Number(c.weather_code || 0));
          var daily = data.daily || {};
          var boxes = (daily.time || []).slice(0, 4).map(function(t, i) {
            return '<div class="forecast-box">' +
              '<div class="xs muted">' + fmtKoDay(t) + '</div>' +
              '<div style="font-size:13px;font-weight:700;margin-top:2px;">' + wmoKo(Number(daily.weather_code[i] || 0)) + '</div>' +
              '<div class="mono xs indigo" style="margin-top:4px;font-weight:600;">' + Math.round(daily.temperature_2m_min[i]) + '° / ' + Math.round(daily.temperature_2m_max[i]) + '°</div>' +
              '<div class="xs muted">강수 ' + Math.round(daily.precipitation_probability_max[i] || 0) + '%</div>' +
            '</div>';
          }).join('');

          var eff = Math.min(Number(temp), Number(feels));
          var tip = eff <= 6
            ? '겨울 바람이 차가워 오사카성·신세카이 야외 관람 시 패딩·머플러·핫팩을 챙기시고, 실내에서는 벗기 편하게 겹쳐 입으세요.'
            : '선선하고 쾌적한 날씨입니다. 오사카성·쿠로몬 시장 산책과 실내 백화점·소라니와 온천을 균형 있게 즐기기 좋습니다.';

          el.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
              '<div><span class="temp-big mono">' + temp + '°C</span> <span style="font-weight:600;color:#5C5952;">' + cond + '</span>' +
              '<div class="xs muted">체감 ' + feels + '°C · 1월 초 오사카 평균 최저 2°C ~ 최고 9°C</div></div>' +
              '<div class="xs muted mono">습도 ' + Math.round(c.relative_humidity_2m || 0) + '% · 풍속 ' + Math.round(c.wind_speed_10m || 0) + 'km/h</div>' +
            '</div>' +
            '<div class="forecast-grid">' + boxes + '</div>' +
            '<div class="advice-box"><div class="xs indigo" style="font-weight:700;">9인 가족 겨울 복장 · 동선 가이드</div><div class="small" style="margin-top:3px;">' + tip + '</div></div>';
        })
        .catch(function() {
          el.innerHTML = '<div class="small muted">오프라인 상태입니다. 1월 초 오사카 평균 기온은 최저 2°C ~ 최고 9°C입니다.</div>';
        });
    }

    showDay(1);
    renderGuide();
    loadLiveWeather();
  </script>
</body>
</html>`;
}
