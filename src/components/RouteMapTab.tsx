import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Car,
  Clock,
  ExternalLink,
  Layers,
  Loader2,
  Navigation,
  Route as RouteIcon,
} from 'lucide-react';
import { ITINERARY_DAYS } from '../data/osakaTripData';
import type {
  DayNumber,
  DayRouteSummary,
  ItineraryStop,
  RouteLegSummary,
} from '../types/travel';

const ROUTE_CACHE_KEY = 'osaka_family_osrm_routes_v1';

type MapTileStyle = 'osm' | 'gsi_pale';

const TILE_LAYERS: Record<
  MapTileStyle,
  { label: string; url: string; attribution: string; maxZoom: number }
> = {
  osm: {
    label: 'OpenStreetMap 기본',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  },
  gsi_pale: {
    label: '일본 국토지리원 파스텔',
    url: 'https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png',
    attribution: '&copy; 国土地理院 (GSI Japan)',
    maxZoom: 18,
  },
};

interface CachedOsrmRoute {
  coordinates: [number, number][]; // [lat, lng]
  summary: DayRouteSummary;
  isExactRoad: boolean;
}

interface RouteMapTabProps {
  selectedDay: DayNumber;
  focusedStopId: string | null;
  onSelectDay: (day: DayNumber) => void;
  onSelectStop: (stopId: string | null) => void;
}

function escapePopupHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function haversineMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function buildFallbackRoute(stops: ItineraryStop[]): CachedOsrmRoute {
  const coordinates: [number, number][] = stops.map((s) => [s.lat, s.lng]);
  const legs: RouteLegSummary[] = [];
  for (let i = 0; i < stops.length - 1; i++) {
    const from = stops[i];
    const to = stops[i + 1];
    // Approximate road factor ~1.25x straight line, avg urban/highway speed ~32 km/h
    const dist = Math.round(haversineMeters(from, to) * 1.25);
    const dur = Math.max(240, Math.round((dist / 1000 / 32) * 3600));
    legs.push({
      fromStopId: from.id,
      toStopId: to.id,
      fromTitle: from.title,
      toTitle: to.title,
      distanceMeters: dist,
      durationSeconds: dur,
    });
  }
  return {
    coordinates,
    summary: {
      totalDistanceMeters: legs.reduce((acc, l) => acc + l.distanceMeters, 0),
      totalDurationSeconds: legs.reduce((acc, l) => acc + l.durationSeconds, 0),
      legs,
    },
    isExactRoad: false,
  };
}

function loadRouteCache(): Record<string, CachedOsrmRoute> {
  try {
    const raw = sessionStorage.getItem(ROUTE_CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, CachedOsrmRoute>;
  } catch {
    return {};
  }
}

function saveRouteCache(cache: Record<string, CachedOsrmRoute>) {
  try {
    sessionStorage.setItem(ROUTE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage errors
  }
}

function formatDurationKo(seconds: number): string {
  const mins = Math.max(1, Math.round(seconds / 60));
  if (mins < 60) return `약 ${mins}분`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `약 ${hrs}시간 ${rem}분` : `약 ${hrs}시간`;
}

function formatDistanceKm(meters: number): string {
  return `${(meters / 1000).toFixed(1)} km`;
}

function createNumberedMarkerIcon(
  order: number,
  isSelected: boolean,
  isLandmark: boolean
): L.DivIcon {
  const bg = isSelected ? '#B33A2E' : isLandmark ? '#A84A2E' : '#1E3A5F';
  const size = isSelected ? 36 : 30;
  const fontSize = isSelected ? 14 : 12;
  const ring = isSelected ? '0 0 0 4px rgba(179,58,46,0.25), 0 4px 12px rgba(0,0,0,0.28)' : '0 3px 10px rgba(0,0,0,0.25)';

  return L.divIcon({
    className: 'osaka-pin-wrapper',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:#FFFFFF;border:2.5px solid #FFFFFF;display:flex;align-items:center;justify-content:center;font-family:'IBM Plex Mono',monospace;font-size:${fontSize}px;font-weight:700;box-shadow:${ring};transition:transform 150ms ease;">${order}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2 - 4],
  });
}

function createPopupHtml(stop: ItineraryStop): string {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    stop.placeQuery
  )}`;
  const settingLabel =
    stop.settingType === 'landmark'
      ? '대표 명소'
      : stop.settingType === 'hybrid'
      ? '실내·야외 복합'
      : '실내 코스';

  return `
    <div style="min-width:210px;max-width:265px;font-family:'Noto Sans KR',sans-serif;color:#1C1B18;line-height:1.45;">
      <div style="font-size:11px;font-family:'IBM Plex Mono',monospace;color:#5C5952;margin-bottom:3px;">
        ${escapePopupHtml(stop.time)} · Stop ${stop.order} · ${settingLabel}
      </div>
      <div style="font-size:14px;font-weight:700;margin-bottom:4px;color:#1C1B18;">
        ${escapePopupHtml(stop.title)}
      </div>
      <div style="font-size:11px;color:#5C5952;margin-bottom:8px;">
        ${escapePopupHtml(stop.addressLabel)}
      </div>
      <div style="font-size:12px;color:#3F3D38;padding-top:7px;border-top:1px solid #EEECE6;margin-bottom:8px;">
        ${escapePopupHtml(stop.familyTip)}
      </div>
      <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;color:#1E3A5F;text-decoration:none;">
        Google 지도 앱에서 열기 ↗
      </a>
    </div>
  `;
}

export function RouteMapTab({
  selectedDay,
  focusedStopId,
  onSelectDay,
  onSelectStop,
}: RouteMapTabProps) {
  const [tileStyle, setTileStyle] = useState<MapTileStyle>('osm');
  const [routeCache, setRouteCache] = useState<Record<string, CachedOsrmRoute>>(
    () => loadRouteCache()
  );
  const [routingLoading, setRoutingLoading] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});

  const currentDay =
    ITINERARY_DAYS.find((d) => d.day === selectedDay) ?? ITINERARY_DAYS[0];
  const dayKey = `day-${currentDay.day}`;

  const activeRoute = useMemo<CachedOsrmRoute>(() => {
    return routeCache[dayKey] ?? buildFallbackRoute(currentDay.stops);
  }, [routeCache, dayKey, currentDay.stops]);

  // 1. Initialize Leaflet Map once (100% API-key-free)
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const map = L.map(container, {
      center: [34.685, 135.5],
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    map.on('click', () => {
      onSelectStop(null);
    });

    mapInstanceRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      routeLayerRef.current = null;
      markersRef.current = {};
    };
  }, [onSelectStop]);

  // 2. Switch tile layer cleanly (CARTO Voyager / OSM)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const cfg = TILE_LAYERS[tileStyle];
    const layer = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    });
    layer.addTo(map);
    tileLayerRef.current = layer;
  }, [tileStyle]);

  // 3. Fetch real driving route geometry via public OSRM (no API key)
  useEffect(() => {
    if (routeCache[dayKey]?.isExactRoad) return;

    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5500);

    async function fetchOsrmRoute() {
      setRoutingLoading(true);
      try {
        const coordString = currentDay.stops
          .map((s) => `${s.lng.toFixed(6)},${s.lat.toFixed(6)}`)
          .join(';');
        const url = `https://router.project-osrm.org/route/v1/driving/${coordString}?overview=full&geometries=geojson&steps=false`;
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
        const data = (await res.json()) as any;
        const route = data?.routes?.[0];
        if (!route?.geometry?.coordinates || cancelled) return;

        const coordinates: [number, number][] = route.geometry.coordinates.map(
          (pt: [number, number]) => [pt[1], pt[0]]
        );
        const rawLegs: any[] = Array.isArray(route.legs) ? route.legs : [];
        const legs: RouteLegSummary[] = rawLegs.map((leg, idx) => {
          const from = currentDay.stops[idx];
          const to = currentDay.stops[idx + 1];
          return {
            fromStopId: from?.id ?? `from-${idx}`,
            toStopId: to?.id ?? `to-${idx}`,
            fromTitle: from?.title ?? `지점 ${idx + 1}`,
            toTitle: to?.title ?? `지점 ${idx + 2}`,
            distanceMeters: Math.round(Number(leg.distance ?? 0)),
            durationSeconds: Math.round(Number(leg.duration ?? 0)),
          };
        });

        const parsed: CachedOsrmRoute = {
          coordinates,
          summary: {
            totalDistanceMeters: Math.round(Number(route.distance ?? 0)),
            totalDurationSeconds: Math.round(Number(route.duration ?? 0)),
            legs,
          },
          isExactRoad: true,
        };

        setRouteCache((prev) => {
          const next = { ...prev, [dayKey]: parsed };
          saveRouteCache(next);
          return next;
        });
      } catch {
        // Gracefully keep Haversine fallback route — never show an error screen
      } finally {
        window.clearTimeout(timeoutId);
        if (!cancelled) setRoutingLoading(false);
      }
    }

    fetchOsrmRoute();

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [currentDay.stops, dayKey, routeCache]);

  // 4. Render markers & driving polyline whenever day or route changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing markers & polyline
    Object.values(markersRef.current).forEach((m) => map.removeLayer(m));
    markersRef.current = {};
    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    // Draw driving polyline
    const polyline = L.polyline(activeRoute.coordinates, {
      color: '#1E3A5F',
      weight: 4.5,
      opacity: 0.88,
      dashArray: activeRoute.isExactRoad ? undefined : '8 8',
      lineJoin: 'round',
    }).addTo(map);
    routeLayerRef.current = polyline;

    // Add numbered markers
    currentDay.stops.forEach((stop) => {
      const isSelected = stop.id === focusedStopId;
      const marker = L.marker([stop.lat, stop.lng], {
        icon: createNumberedMarkerIcon(
          stop.order,
          isSelected,
          stop.settingType === 'landmark'
        ),
        zIndexOffset: isSelected ? 600 : stop.order * 10,
      }).addTo(map);

      const popupMaxWidth =
        typeof window !== 'undefined' && window.innerWidth < 480 ? 220 : 265;
      marker.bindPopup(createPopupHtml(stop), {
        maxWidth: popupMaxWidth,
        closeButton: true,
        autoPanPaddingTopLeft: L.point(14, 14),
        autoPanPaddingBottomRight: L.point(14, 14),
      });

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        onSelectStop(stop.id);
      });

      markersRef.current[stop.id] = marker;
    });

    // Fit map bounds cleanly to all day stops + route
    const bounds = polyline.getBounds();
    currentDay.stops.forEach((s) => bounds.extend([s.lat, s.lng]));
    if (bounds.isValid() && !focusedStopId) {
      map.fitBounds(bounds, { padding: [46, 46], maxZoom: 14 });
    }
  }, [currentDay.stops, activeRoute, onSelectStop]);

  // 5. Update marker highlight & pan/open popup when focusedStopId changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    currentDay.stops.forEach((stop) => {
      const marker = markersRef.current[stop.id];
      if (!marker) return;
      const isSelected = stop.id === focusedStopId;
      marker.setIcon(
        createNumberedMarkerIcon(
          stop.order,
          isSelected,
          stop.settingType === 'landmark'
        )
      );
      marker.setZIndexOffset(isSelected ? 600 : stop.order * 10);
    });

    if (focusedStopId) {
      const targetStop = currentDay.stops.find((s) => s.id === focusedStopId);
      const targetMarker = markersRef.current[focusedStopId];
      if (targetStop && targetMarker) {
        map.panTo([targetStop.lat, targetStop.lng], { animate: true });
        if (map.getZoom() < 13) {
          map.setZoom(13);
        }
        targetMarker.openPopup();
      }
    } else {
      map.closePopup();
    }
  }, [focusedStopId, currentDay.stops]);

  const handleResetOverview = useCallback(() => {
    onSelectStop(null);
    const map = mapInstanceRef.current;
    const poly = routeLayerRef.current;
    if (map && poly) {
      const bounds = poly.getBounds();
      currentDay.stops.forEach((s) => bounds.extend([s.lat, s.lng]));
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [46, 46], maxZoom: 14 });
      }
    }
  }, [currentDay.stops, onSelectStop]);

  // Zero-key Google Maps multi-stop driving URL for the private van driver
  const driverDirectionsUrl = useMemo(() => {
    const stops = currentDay.stops;
    const origin = encodeURIComponent(stops[0].placeQuery);
    const destination = encodeURIComponent(stops[stops.length - 1].placeQuery);
    const waypoints = stops
      .slice(1, -1)
      .map((s) => encodeURIComponent(s.placeQuery))
      .join('|');
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${
      waypoints ? `&waypoints=${waypoints}` : ''
    }&travelmode=driving`;
  }, [currentDay]);

  return (
    <div className="space-y-4 sm:space-y-6 pb-6">
      {/* Header & Day Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
        <div>
          <p className="text-[11px] sm:text-xs text-[#5C5952]">
            API 키 없이 바로 보는 실시간 차량 동선 지도 · OpenStreetMap &amp; OSRM 도로 경로
          </p>
          <h1 className="text-xl sm:text-3xl font-bold text-[#1C1B18] mt-0.5 sm:mt-1">
            일자별 최적화 차량 동선 지도
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
          <div
            role="tablist"
            aria-label="지도 일차 선택"
            className="grid grid-cols-3 sm:inline-flex items-center p-1 bg-[#EFECE4] rounded-2xl"
          >
            {ITINERARY_DAYS.map((d) => {
              const active = d.day === selectedDay;
              return (
                <button
                  key={d.day}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onSelectDay(d.day);
                    onSelectStop(null);
                  }}
                  className={`min-h-[42px] sm:min-h-[44px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer text-center ${
                    active
                      ? 'bg-white text-[#1E3A5F] shadow-sm'
                      : 'text-[#5C5952] hover:text-[#1C1B18]'
                  }`}
                >
                  Day {d.day}
                </button>
              );
            })}
          </div>

          <a
            href={driverDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1E3A5F] hover:bg-[#162C49] text-white text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            <span>전세차 기사님용 전체 경로 열기</span>
          </a>
        </div>
      </div>

      {/* Main Split Grid: Interactive Map (Left 7 cols) + Ordered Stop List (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Interactive Map Container */}
        <div className="lg:col-span-7 space-y-3">
          <div className="w-full h-[320px] sm:h-[460px] lg:h-[600px] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E6E3DC] bg-[#EFECE4] relative isolate z-0">
            <div
              ref={mapContainerRef}
              aria-label={`Day ${currentDay.day} 오사카 차량 동선 인터랙티브 지도`}
              className="w-full h-full"
            />

            {routingLoading && (
              <div className="absolute bottom-3 left-3 z-[450] bg-white/95 backdrop-blur-sm border border-[#E6E3DC] rounded-xl px-3.5 py-2 text-xs font-medium text-[#1E3A5F] inline-flex items-center gap-2 shadow-sm">
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>실제 도로 주행 경로 계산 중...</span>
              </div>
            )}
          </div>

          {/* Route Summary & Map Controls Strip */}
          <div className="bg-white border border-[#E6E3DC] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C5952]">
              <span className="inline-flex items-center gap-1.5">
                <Car className="w-4 h-4 text-[#1E3A5F]" aria-hidden="true" />
                <strong className="text-[#1C1B18] font-semibold">
                  Day {currentDay.day} 차량 합계
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#1C1B18] font-semibold">
                <RouteIcon className="w-3.5 h-3.5 text-[#1E3A5F]" aria-hidden="true" />
                총 {formatDistanceKm(activeRoute.summary.totalDistanceMeters)}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#1E3A5F] font-semibold">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                예상 {formatDurationKo(activeRoute.summary.totalDurationSeconds)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetOverview}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FAF9F6] hover:bg-[#EFECE4] border border-[#DDD8CC] text-xs font-semibold text-[#1C1B18] cursor-pointer whitespace-nowrap"
              >
                전체 보기
              </button>
              <button
                type="button"
                onClick={() =>
                  setTileStyle((prev) => (prev === 'osm' ? 'gsi_pale' : 'osm'))
                }
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FAF9F6] hover:bg-[#EFECE4] border border-[#DDD8CC] text-xs font-semibold text-[#1E3A5F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tileStyle === 'osm' ? '파스텔 지도' : '기본 지도'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Ordered Stop List & Leg Durations */}
        <aside className="lg:col-span-5 bg-white border border-[#E6E3DC] rounded-3xl p-5 sm:p-6 space-y-4">
          <div>
            <p className="text-xs text-[#5C5952] font-mono tabular-nums">
              {currentDay.dateLabel} · {currentDay.stops.length}개 경유지 · {currentDay.indoorRatio}
            </p>
            <h2 className="text-lg font-bold text-[#1C1B18] mt-0.5">
              {currentDay.theme}
            </h2>
          </div>

          <ol className="space-y-3">
            {currentDay.stops.map((stop, idx) => {
              const isSelected = stop.id === focusedStopId;
              const isLandmark = stop.settingType === 'landmark';
              const leg = activeRoute.summary.legs[idx];
              const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                stop.placeQuery
              )}`;

              return (
                <li key={stop.id} className="space-y-2">
                  <div
                    className={`w-full rounded-2xl border transition-colors ${
                      isSelected
                        ? 'bg-[#F4F6F9] border-[#1E3A5F]'
                        : 'bg-[#FAF9F6] hover:bg-[#F3F1EB] border-[#EEECE6]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectStop(stop.id)}
                      className="w-full text-left p-4 cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`w-7 h-7 rounded-xl font-mono tabular-nums text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 text-white ${
                            isSelected
                              ? 'bg-[#B33A2E]'
                              : isLandmark
                              ? 'bg-[#A84A2E]'
                              : 'bg-[#1E3A5F]'
                          }`}
                        >
                          {stop.order}
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono tabular-nums text-xs text-[#5C5952]">
                              {stop.time} · {stop.area}
                            </span>
                            <span
                              className={`text-[11px] font-semibold ${
                                isLandmark ? 'text-[#B33A2E]' : 'text-[#1E3A5F]'
                              }`}
                            >
                              {isLandmark
                                ? '대표 명소'
                                : stop.settingType === 'hybrid'
                                ? '복합'
                                : '실내'}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-[#1C1B18]">
                            {stop.title}
                          </p>
                          <p className="text-[11px] text-[#5C5952] truncate">
                            {stop.addressLabel}
                          </p>
                        </div>
                      </div>
                    </button>

                    {isSelected && (
                      <div className="px-4 pb-3.5 pt-0 pl-14 flex items-center justify-between gap-2">
                        <a
                          href={mapsSearchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A5F] hover:underline"
                        >
                          <span>Google 지도 앱으로 길찾기</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Driving Leg Connector */}
                  {idx < currentDay.stops.length - 1 && (
                    <div className="pl-7 flex items-center gap-2 text-[11px] text-[#5C5952] font-mono tabular-nums">
                      <span aria-hidden="true">↓</span>
                      {leg ? (
                        <span>
                          전용 차량 이동 · {formatDistanceKm(leg.distanceMeters)} ·{' '}
                          {formatDurationKo(leg.durationSeconds)}
                        </span>
                      ) : (
                        <span>전용 차량 이동 · {stop.transitNote}</span>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </div>
  );
}
