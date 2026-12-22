export type FilterMode =
  | 'all'
  | 'featured'
  | 'visa_free'
  | 'warm_now'
  | 'budget'
  | 'nature';

export type CountryTab =
  | 'overview'
  | 'places'
  | 'tickets'
  | 'culture'
  | 'guides';

export interface SeasonInfo {
  season: string;
  months: string;
  rating: 'Идеально' | 'Хорошо' | 'Низкий сезон';
  note: string;
}

export interface PlaceItem {
  id: string;
  name: string;
  type: string;
  regionLabel: string;
  duration: string;
  bestTime: string;
  estimatedCost: string;
  gradient: string;
  accentEmoji: string;
  shortDesc: string;
  fullDesc: string;
  mustDo: string[];
  insiderTip: string;
}

export interface FlightOption {
  fromCode: string;
  fromCity: string;
  toCity: string;
  toCode: string;
  priceRub: number;
  duration: string;
  stops: string;
  bestMonth: string;
}

export interface StayTier {
  tier: 'Эконом' | 'Комфорт' | 'Бутик';
  pricePerNight: string;
  area: string;
  description: string;
  example: string;
}

export interface HistoryMilestone {
  era: string;
  title: string;
  summary: string;
}

export interface DishItem {
  name: string;
  description: string;
  priceHint: string;
  emoji: string;
}

export interface GuideItem {
  id: string;
  title: string;
  authorName: string;
  authorHandle: string;
  authorBio: string;
  format: string;
  duration: string;
  rating: number;
  reviewsCount: number;
  priceRub: number;
  gradient: string;
  badge: string;
  summary: string;
  chapters: string[];
  sampleExcerpt: string;
  includes: string[];
}

export interface CountryDetails {
  tagline: string;
  visaBadge: string;
  dailyBudget: string;
  bestSeason: string;
  timeDiff: string;
  coverGradient: string;
  accentColor: string;
  whyGo: string[];
  overviewText: string;
  visaDetails: string;
  practicalTips: { title: string; text: string }[];
  seasons: SeasonInfo[];
  places: PlaceItem[];
  itinerarySummary: string;
  destinationIata: string;
  destinationCityRu: string;
  flightsByOrigin: Record<string, FlightOption>;
  stays: StayTier[];
  history: HistoryMilestone[];
  etiquette: string[];
  dishes: DishItem[];
  guides: GuideItem[];
}

export interface CountryRecord {
  id: string; // normalized 3-digit numeric id or fallback key
  cca2: string;
  cca3: string;
  nameRu: string;
  nameEn: string;
  flag: string;
  regionRu: string;
  subregionRu: string;
  capitalRu: string;
  populationLabel: string;
  languageRu: string;
  currencyLabel: string;
  bestSeasonShort: string;
  visaShort: string;
  shortDescription: string;
  lat: number;
  lng: number;
  areaKm2: number;
  tags: Exclude<FilterMode, 'all'>[];
  isFeatured: boolean;
  coverGradient: string;
  details?: CountryDetails;
}
