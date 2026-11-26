import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const OSAKA_LAT = 34.6937;
const OSAKA_LNG = 135.5023;
const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

const GOOGLE_CONDITION_KO: Record<string, string> = {
  CLEAR: '맑음',
  MOSTLY_CLEAR: '대체로 맑음',
  PARTLY_CLOUDY: '구름 조금',
  MOSTLY_CLOUDY: '대체로 흐림',
  CLOUDY: '흐림',
  WINDY: '바람 강함',
  WIND_AND_RAIN: '비바람',
  LIGHT_RAIN_SHOWERS: '약한 소나기',
  CHANCE_OF_SHOWERS: '소나기 가능',
  SCATTERED_SHOWERS: '곳곳 소나기',
  RAIN_SHOWERS: '소나기',
  HEAVY_RAIN_SHOWERS: '강한 소나기',
  LIGHT_TO_MODERATE_RAIN: '약한 비',
  MODERATE_TO_HEAVY_RAIN: '비',
  RAIN: '비',
  LIGHT_RAIN: '약한 비',
  HEAVY_RAIN: '폭우',
  LIGHT_SNOW_SHOWERS: '약한 눈',
  SNOW_SHOWERS: '눈',
  SNOW: '눈',
  RAIN_AND_SNOW: '진눈깨비',
  THUNDERSTORM: '뇌우',
  FOG: '안개',
};

function mapWmoCode(code: number): { type: string; labelKo: string } {
  if (code === 0) return { type: 'CLEAR', labelKo: '맑음' };
  if (code === 1) return { type: 'MOSTLY_CLEAR', labelKo: '대체로 맑음' };
  if (code === 2) return { type: 'PARTLY_CLOUDY', labelKo: '구름 조금' };
  if (code === 3) return { type: 'CLOUDY', labelKo: '흐림' };
  if (code === 45 || code === 48) return { type: 'FOG', labelKo: '안개' };
  if (code >= 51 && code <= 57) return { type: 'LIGHT_RAIN', labelKo: '이슬비' };
  if (code >= 61 && code <= 67) return { type: 'RAIN', labelKo: '비' };
  if (code >= 71 && code <= 77) return { type: 'SNOW', labelKo: '눈' };
  if (code >= 80 && code <= 82) return { type: 'RAIN_SHOWERS', labelKo: '소나기' };
  if (code >= 85 && code <= 86) return { type: 'SNOW_SHOWERS', labelKo: '눈 소나기' };
  if (code >= 95) return { type: 'THUNDERSTORM', labelKo: '뇌우' };
  return { type: 'PARTLY_CLOUDY', labelKo: '구름 조금' };
}

function formatDayLabel(isoDate: string): string {
  const parsed = new Date(`${isoDate}T12:00:00+09:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  return `${parsed.getMonth() + 1}/${parsed.getDate()} (${weekdays[parsed.getDay()]})`;
}

async function fetchGoogleWeather(apiKey: string) {
  const currentUrl = new URL(
    'https://weather.googleapis.com/v1/currentConditions:lookup'
  );
  currentUrl.searchParams.set('key', apiKey);
  currentUrl.searchParams.set('location.latitude', String(OSAKA_LAT));
  currentUrl.searchParams.set('location.longitude', String(OSAKA_LNG));
  currentUrl.searchParams.set('unitsSystem', 'METRIC');

  const forecastUrl = new URL(
    'https://weather.googleapis.com/v1/forecast/days:lookup'
  );
  forecastUrl.searchParams.set('key', apiKey);
  forecastUrl.searchParams.set('location.latitude', String(OSAKA_LAT));
  forecastUrl.searchParams.set('location.longitude', String(OSAKA_LNG));
  forecastUrl.searchParams.set('days', '4');
  forecastUrl.searchParams.set('unitsSystem', 'METRIC');

  const headers = {
    'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID,
  };

  const [currentRes, forecastRes] = await Promise.all([
    fetch(currentUrl.toString(), { method: 'GET', headers }),
    fetch(forecastUrl.toString(), { method: 'GET', headers }),
  ]);

  if (currentRes.status === 429 || forecastRes.status === 429) {
    return { quotaExceeded: true as const };
  }

  const currentJson = (await currentRes.json().catch(() => null)) as any;
  const forecastJson = (await forecastRes.json().catch(() => null)) as any;

  if (
    currentJson?.error?.status === 'RESOURCE_EXHAUSTED' ||
    forecastJson?.error?.status === 'RESOURCE_EXHAUSTED'
  ) {
    return { quotaExceeded: true as const };
  }

  if (!currentRes.ok || !currentJson?.temperature) {
    return null;
  }

  const condType: string = currentJson.weatherCondition?.type || 'PARTLY_CLOUDY';
  const condKo =
    GOOGLE_CONDITION_KO[condType] ||
    currentJson.weatherCondition?.description?.text ||
    '맑음';

  const forecastDays = Array.isArray(forecastJson?.forecastDays)
    ? forecastJson.forecastDays.slice(0, 4).map((d: any) => {
        const y = d.displayDate?.year;
        const m = String(d.displayDate?.month ?? 1).padStart(2, '0');
        const day = String(d.displayDate?.day ?? 1).padStart(2, '0');
        const isoDate = `${y}-${m}-${day}`;
        const fType: string =
          d.daytimeForecast?.weatherCondition?.type || 'PARTLY_CLOUDY';
        return {
          date: isoDate,
          dayLabel: formatDayLabel(isoDate),
          conditionType: fType,
          conditionLabelKo:
            GOOGLE_CONDITION_KO[fType] ||
            d.daytimeForecast?.weatherCondition?.description?.text ||
            '맑음',
          maxTempC: Math.round((d.maxTemperature?.degrees ?? 10) * 10) / 10,
          minTempC: Math.round((d.minTemperature?.degrees ?? 2) * 10) / 10,
          precipProb: d.daytimeForecast?.precipitation?.probability?.percent ?? 0,
        };
      })
    : [];

  return {
    quotaExceeded: false as const,
    snapshot: {
      source: 'google_weather' as const,
      locationName: '오사카 우메다 (Osaka)',
      observedAt: currentJson.currentTime || new Date().toISOString(),
      temperatureC: Math.round((currentJson.temperature?.degrees ?? 8) * 10) / 10,
      feelsLikeC:
        Math.round(
          (currentJson.feelsLikeTemperature?.degrees ??
            currentJson.temperature?.degrees ??
            7) * 10
        ) / 10,
      humidity: currentJson.relativeHumidity ?? 50,
      windKph: Math.round(currentJson.wind?.speed?.value ?? 6),
      precipProb: currentJson.precipitation?.probability?.percent ?? 0,
      conditionType: condType,
      conditionLabelKo: condKo,
      isDaytime: Boolean(currentJson.isDaytime ?? true),
      forecast: forecastDays,
    },
  };
}

async function fetchOpenMeteoWeather() {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(OSAKA_LAT));
  url.searchParams.set('longitude', String(OSAKA_LNG));
  url.searchParams.set(
    'current',
    'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m'
  );
  url.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
  );
  url.searchParams.set('timezone', 'Asia/Tokyo');
  url.searchParams.set('forecast_days', '4');

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`Open-Meteo HTTP ${res.status}`);
  }
  const data = (await res.json()) as any;
  const current = data.current || {};
  const mapped = mapWmoCode(Number(current.weather_code ?? 0));

  const dates: string[] = data.daily?.time || [];
  const forecast = dates.slice(0, 4).map((dateStr, idx) => {
    const dayCond = mapWmoCode(Number(data.daily?.weather_code?.[idx] ?? 0));
    return {
      date: dateStr,
      dayLabel: formatDayLabel(dateStr),
      conditionType: dayCond.type,
      conditionLabelKo: dayCond.labelKo,
      maxTempC: Math.round(Number(data.daily?.temperature_2m_max?.[idx] ?? 10) * 10) / 10,
      minTempC: Math.round(Number(data.daily?.temperature_2m_min?.[idx] ?? 2) * 10) / 10,
      precipProb: Number(data.daily?.precipitation_probability_max?.[idx] ?? 0),
    };
  });

  return {
    source: 'open_meteo' as const,
    locationName: '오사카 우메다 (Osaka)',
    observedAt: current.time || new Date().toISOString(),
    temperatureC: Math.round(Number(current.temperature_2m ?? 8) * 10) / 10,
    feelsLikeC: Math.round(Number(current.apparent_temperature ?? 7) * 10) / 10,
    humidity: Math.round(Number(current.relative_humidity_2m ?? 50)),
    windKph: Math.round(Number(current.wind_speed_10m ?? 6)),
    precipProb: forecast[0]?.precipProb ?? 0,
    conditionType: mapped.type,
    conditionLabelKo: mapped.labelKo,
    isDaytime: Boolean(current.is_day ?? 1),
    forecast,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/weather', async (_req, res) => {
    try {
      const liveSnapshot = await fetchOpenMeteoWeather();
      res.json(liveSnapshot);
    } catch (err) {
      console.error('Weather lookup error:', err);
      res.status(502).json({
        error: '실시간 오사카 날씨 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Osaka Travel Concierge server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
