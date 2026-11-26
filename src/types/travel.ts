export type ActiveTab = 'overview' | 'itinerary' | 'map' | 'guide';

export type DayNumber = 1 | 2 | 3;

export type StopCategory =
  | 'airport'
  | 'hotel'
  | 'dining'
  | 'sightseeing'
  | 'onsen'
  | 'shopping';

export type StopSettingType = 'indoor' | 'landmark' | 'hybrid';

export interface ItineraryStop {
  id: string;
  day: DayNumber;
  order: number;
  time: string;
  title: string;
  subtitle: string;
  placeQuery: string;
  lat: number;
  lng: number;
  addressLabel: string;
  area: string;
  category: StopCategory;
  settingType: StopSettingType;
  indoorComfort: string;
  transitNote: string;
  familyTip: string;
  description: string;
  mustTry?: string[];
  shoppingTip?: string;
}

export interface ItineraryDay {
  day: DayNumber;
  dateLabel: string;
  weekday: string;
  theme: string;
  summary: string;
  indoorRatio: string;
  indoorPercent: number;
  landmarkPercent: number;
  walkingLevel: string;
  vehiclePlan: string;
  stops: ItineraryStop[];
}

export type GuideCategory = 'dining' | 'snack' | 'shopping' | 'onsen';

export interface GuideSpot {
  id: string;
  category: GuideCategory;
  name: string;
  japaneseName: string;
  area: string;
  daySuggested: DayNumber;
  placeQuery: string;
  highlight: string;
  signatureItems: string[];
  groupNote: string;
  priceGuide: string;
  indoorNote: string;
}

export interface WeatherForecastDay {
  date: string;
  dayLabel: string;
  conditionType: string;
  conditionLabelKo: string;
  maxTempC: number;
  minTempC: number;
  precipProb: number;
}

export interface WeatherSnapshot {
  source: 'google_weather' | 'open_meteo';
  locationName: string;
  observedAt: string;
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  windKph: number;
  precipProb: number;
  conditionType: string;
  conditionLabelKo: string;
  isDaytime: boolean;
  forecast: WeatherForecastDay[];
}

export interface ResolvedPlaceData {
  stopId: string;
  placeId?: string;
  displayName: string;
  formattedAddress?: string;
  location: { lat: number; lng: number };
  rating?: number;
  userRatingCount?: number;
  googleMapsURI?: string;
}

export interface RouteLegSummary {
  fromStopId: string;
  toStopId: string;
  fromTitle: string;
  toTitle: string;
  distanceMeters: number;
  durationSeconds: number;
}

export interface DayRouteSummary {
  totalDistanceMeters: number;
  totalDurationSeconds: number;
  legs: RouteLegSummary[];
}
