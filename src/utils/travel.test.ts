import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getWinterTravelAdvice,
  translateGoogleWeatherCondition,
  translateWmoWeatherCode,
} from './weather';
import { generatePortableHtml } from './portableHtml';
import {
  computeItineraryBalance,
  GUIDE_SPOTS,
  ITINERARY_DAYS,
  TRIP_OVERVIEW,
} from '../data/osakaTripData';

test('itinerary balance matches ~60% indoor and ~30% famous landmarks', () => {
  const balance = computeItineraryBalance(ITINERARY_DAYS);
  assert.equal(balance.avgIndoorPercent, 60);
  assert.equal(balance.avgLandmarkPercent, 30);
  assert.equal(balance.avgTransitRestPercent, 10);
  assert.ok(balance.landmarkStopCount >= 3);
  assert.ok(balance.indoorStopCount >= 9);

  const allTitles = ITINERARY_DAYS.flatMap((d) => d.stops.map((s) => s.title)).join(' ');
  assert.match(allTitles, /오사카성/);
  assert.match(allTitles, /쿠로몬 시장/);
  assert.match(allTitles, /신세카이/);
  assert.match(allTitles, /소라니와 온천/);
});

test('expanded guide spots cover all requested Osaka food and snack categories', () => {
  assert.ok(GUIDE_SPOTS.length >= 20);
  const allText = GUIDE_SPOTS.map(
    (s) => `${s.name} ${s.highlight} ${s.signatureItems.join(' ')}`
  ).join(' ');

  assert.match(allText, /이치란/);
  assert.match(allText, /츠루동탄/);
  assert.match(allText, /키지/);
  assert.match(allText, /와나카/);
  assert.match(allText, /규카츠 모토무라/);
  assert.match(allText, /다이키수산/);
  assert.match(allText, /딸기모찌/);
  assert.match(allText, /파블로/);
  assert.match(allText, /푸딩/);
});

test('winter travel weather advice adapts to freezing, rain, and mild conditions', () => {
  const cold = getWinterTravelAdvice(4, 2, 10);
  assert.equal(cold.comfortLevel, '추움 · 보온 필수');
  assert.match(cold.clothingTip, /핫팩/);

  const rainy = getWinterTravelAdvice(9, 8, 70);
  assert.match(rainy.headline, /실내 코스/);

  const mild = getWinterTravelAdvice(16, 15, 0);
  assert.equal(mild.comfortLevel, '포근함');

  assert.equal(translateGoogleWeatherCondition('CLEAR'), '맑음');
  assert.equal(translateWmoWeatherCode(61).labelKo, '비');
});

test('portable single HTML export contains updated theme/landmarks and excludes removed birthday/budget content', () => {
  const html = generatePortableHtml(ITINERARY_DAYS, GUIDE_SPOTS);
  assert.match(html, /^<!doctype html>/i);
  assert.match(html, /2027 신년 오사카 9인 가족 여행/);
  assert.match(html, /호텔 한큐 레스파이어 오사카/);
  assert.match(html, /소라니와 온천 오사카 베이 타워/);
  assert.match(html, /오사카성/);
  assert.match(html, /쿠로몬 시장/);
  assert.match(html, /신세카이/);
  assert.match(html, /이치란 라멘/);
  assert.match(html, /딸기모찌/);
  assert.match(html, /강여임 여사 팔순 기념 오사카 가족 여행/);
  assert.match(html, /08:15/);
  assert.match(html, /20:20/);
  assert.match(html, /showDay\(2\)/);
  assert.match(html, /leaflet\.js/);
  assert.match(html, /renderDayOnMap/);
  assert.match(html, /api\.open-meteo\.com/);

  for (const day of ITINERARY_DAYS) {
    for (const stop of day.stops) {
      assert.ok(stop.lat > 34.3 && stop.lat < 34.85, `Invalid lat for ${stop.id}`);
      assert.ok(stop.lng > 135.1 && stop.lng < 135.7, `Invalid lng for ${stop.id}`);
    }
  }

  // Strict exclusion check for removed budget and old birthday terms
  const forbidden = /(장모님|산수연|효도|경비|예산|분담금|80세)/;
  assert.equal(forbidden.test(html), false, 'Portable HTML must not contain removed terms');
  assert.equal(forbidden.test(JSON.stringify(TRIP_OVERVIEW)), false);
  assert.equal(forbidden.test(JSON.stringify(ITINERARY_DAYS)), false);
  assert.equal(forbidden.test(JSON.stringify(GUIDE_SPOTS)), false);
});
