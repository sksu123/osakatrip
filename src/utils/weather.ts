export interface WinterWeatherAdvice {
  headline: string;
  clothingTip: string;
  itineraryTip: string;
  comfortLevel: '포근함' | '쌀쌀함' | '추움 · 보온 필수';
}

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
  RAIN_PERIODICALLY_HEAVY: '강한 비',
  LIGHT_SNOW_SHOWERS: '약한 눈',
  CHANCE_OF_SNOW_SHOWERS: '눈 가능',
  SCATTERED_SNOW_SHOWERS: '곳곳 눈',
  SNOW_SHOWERS: '눈',
  HEAVY_SNOW_SHOWERS: '강한 눈',
  LIGHT_TO_MODERATE_SNOW: '눈',
  MODERATE_TO_HEAVY_SNOW: '많은 눈',
  SNOW: '눈',
  LIGHT_SNOW: '약한 눈',
  HEAVY_SNOW: '폭설',
  RAIN_AND_SNOW: '진눈깨비',
  THUNDERSTORM: '뇌우',
  FOG: '안개',
};

export function translateGoogleWeatherCondition(type?: string, fallbackText?: string): string {
  if (type && GOOGLE_CONDITION_KO[type]) {
    return GOOGLE_CONDITION_KO[type];
  }
  return fallbackText || '맑음';
}

export function translateWmoWeatherCode(code: number): { type: string; labelKo: string } {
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

export function getWinterTravelAdvice(
  tempC: number,
  feelsLikeC: number,
  precipProb: number
): WinterWeatherAdvice {
  const effectiveTemp = Math.min(tempC, feelsLikeC);

  if (precipProb >= 50) {
    return {
      headline: '비·눈 소식 — 지붕 있는 쿠로몬 시장과 실내 코스 위주로 유연하게 조절하세요',
      clothingTip: '방수 외투·미끄럼 방지 신발·접이식 우산(전용 밴 상시 비치)을 챙겨 주세요.',
      itineraryTip: '오사카성 산책은 천수각 내부 관람 중심으로 줄이고, 소라니와 온천·백화점 실내 시간을 늘리면 쾌적합니다.',
      comfortLevel: effectiveTemp <= 6 ? '추움 · 보온 필수' : '쌀쌀함',
    };
  }

  if (effectiveTemp <= 6) {
    return {
      headline: '겨울 바람이 차가워 오사카성·신세카이 야외 관람 시 방한 준비가 필요합니다',
      clothingTip: '경량 패딩 또는 다운 코트 + 머플러·장갑 + 핫팩을 챙겨 주세요. 실내 쇼핑몰과 식당은 난방이 강하므로 벗기 편한 겹쳐 입기가 좋습니다.',
      itineraryTip: '야외 명소 관람 후 따뜻한 츠루동탄·라멘 식사와 소라니와 온천으로 체온을 녹이는 동선이 제격입니다.',
      comfortLevel: '추움 · 보온 필수',
    };
  }

  if (effectiveTemp <= 13) {
    return {
      headline: '선선하고 청명한 겨울 날씨 — 오사카성 산책과 실내 관광 밸런스에 딱 좋습니다',
      clothingTip: '울 코트나 경량 패딩에 가벼운 목도리를 매치하면 야외 명소와 실내 백화점 모두 편안합니다.',
      itineraryTip: '오전 쿠로몬 시장·신세카이 산책 후 오후 소라니와 온천과 실내 전망대 코스로 여유롭게 즐기세요.',
      comfortLevel: '쌀쌀함',
    };
  }

  return {
    headline: '포근하고 맑은 오사카 날씨 — 도보 명소 관광과 미식 투어에 최상입니다',
    clothingTip: '가벼운 코트나 니트 레이어드로 충분하며 저녁 강바람에만 겉옷을 여며 주세요.',
    itineraryTip: '오사카성 공원 산책과 신세카이·도톤보리 거리 구경을 넉넉히 즐기실 수 있습니다.',
    comfortLevel: '포근함',
  };
}

export function formatKoreanWeekday(isoDate: string): string {
  const parsed = new Date(`${isoDate}T12:00:00+09:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const month = parsed.getMonth() + 1;
  const date = parsed.getDate();
  const weekday = days[parsed.getDay()];
  return `${month}/${date} (${weekday})`;
}
