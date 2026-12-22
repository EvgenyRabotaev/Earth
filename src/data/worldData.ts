import * as topojson from 'topojson-client';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import atlas from 'world-atlas/countries-110m.json';
import worldCountries from 'world-countries';
import type { CountryRecord, FilterMode } from '../types/country';
import { FEATURED_PART_1 } from './featuredPart1';
import { FEATURED_PART_2 } from './featuredPart2';

const FEATURED_MAP = {
  ...FEATURED_PART_1,
  ...FEATURED_PART_2,
};

export interface GlobePolygonFeature extends Feature<Geometry, { name?: string; country: CountryRecord }> {
  id?: string | number;
}

const REGION_RU: Record<string, string> = {
  Europe: 'Европа',
  Asia: 'Азия',
  Americas: 'Америка',
  Africa: 'Африка',
  Oceania: 'Океания',
  Antarctic: 'Антарктика',
};

const REGION_GRADIENTS: Record<string, string> = {
  Europe: 'from-indigo-950 via-slate-900 to-sky-950',
  Asia: 'from-rose-950 via-slate-900 to-amber-950',
  Americas: 'from-cyan-950 via-slate-900 to-emerald-950',
  Africa: 'from-amber-950 via-orange-950 to-slate-950',
  Oceania: 'from-teal-950 via-cyan-950 to-slate-950',
  Antarctic: 'from-sky-950 via-slate-900 to-indigo-950',
};

const LANG_RU: Record<string, string> = {
  English: 'Английский',
  Spanish: 'Испанский',
  French: 'Французский',
  German: 'Немецкий',
  Italian: 'Итальянский',
  Portuguese: 'Португальский',
  Russian: 'Русский',
  Arabic: 'Арабский',
  Chinese: 'Китайский',
  Japanese: 'Японский',
  Korean: 'Корейский',
  Hindi: 'Хинди',
  Turkish: 'Турецкий',
  Polish: 'Польский',
  Ukrainian: 'Украинский',
  Belarusian: 'Белорусский',
  Dutch: 'Нидерландский',
  Swedish: 'Шведский',
  Norwegian: 'Норвежский',
  Finnish: 'Финский',
  Danish: 'Датский',
  Czech: 'Чешский',
  Greek: 'Греческий',
  Thai: 'Тайский',
  Vietnamese: 'Вьетнамский',
  Indonesian: 'Индонезийский',
  Malay: 'Малайский',
  Georgian: 'Грузинский',
  Armenian: 'Армянский',
  Kazakh: 'Казахский',
  Uzbek: 'Узбекский',
  Persian: 'Персидский',
  Hebrew: 'Иврит',
  Swahili: 'Суахили',
  Hungarian: 'Венгерский',
  Romanian: 'Румынский',
  Bulgarian: 'Болгарский',
  Serbian: 'Сербский',
  Croatian: 'Хорватский',
  Lithuanian: 'Литовский',
  Latvian: 'Латышский',
  Estonian: 'Эстонский',
};

// Approximate populations (in millions) for clean display across world countries
const POP_MILLIONS: Record<string, number> = {
  IN: 1440, CN: 1410, US: 340, ID: 280, PK: 245, NG: 229, BR: 212, BD: 173, RU: 144, MX: 130,
  ET: 129, JP: 124, PH: 118, EG: 114, CD: 105, VN: 100, IR: 90, TR: 86, DE: 84, TH: 72,
  GB: 68, TZ: 68, FR: 68, ZA: 61, IT: 59, KE: 56, MM: 54, CO: 52, KR: 52, UG: 49,
  SD: 48, ES: 48, AR: 46, DZ: 46, IQ: 46, AF: 42, CA: 41, PL: 38, MA: 38, SA: 37,
  UA: 37, AO: 37, UZ: 36, YE: 35, PE: 34, MY: 34, GH: 34, MZ: 34, NP: 31, MG: 31,
  VE: 29, CI: 29, CM: 29, NE: 28, AU: 27, KP: 26, TW: 23, BF: 23, ML: 23, SY: 23,
  LK: 22, MW: 21, ZM: 21, KZ: 20, CL: 20, RO: 19, TD: 19, SO: 18, EC: 18, GT: 18,
  SN: 18, NL: 18, KH: 17, ZW: 17, GN: 14, RW: 14, BJ: 14, BI: 13, TN: 12, BO: 12,
  HT: 12, BE: 12, JO: 11, DO: 11, CU: 11, SS: 11, SE: 10.5, CZ: 10.9, GR: 10.4, PT: 10.6,
  AZ: 10.2, HU: 9.6, TJ: 10.3, AE: 10.2, HN: 10.6, IL: 9.9, BY: 9.1, AT: 9.1, PG: 10.3,
  CH: 8.9, TG: 9.1, SL: 8.8, LA: 7.7, BG: 6.4, RS: 6.6, PY: 6.9, LY: 6.9, KG: 7.1,
  TM: 6.5, SV: 6.4, NI: 7.0, DK: 6.0, FI: 5.6, NO: 5.5, SK: 5.4, SG: 6.0, OM: 5.1,
  IE: 5.3, NZ: 5.3, CR: 5.2, PA: 4.5, KW: 4.8, HR: 3.9, GE: 3.7, MN: 3.5, UY: 3.4,
  BA: 3.2, AM: 3.0, JM: 2.8, QA: 2.7, LT: 2.9, AL: 2.8, MD: 2.5, NA: 2.6, BW: 2.7,
  SI: 2.1, LV: 1.9, MK: 1.8, EE: 1.4, CY: 1.3, MU: 1.3, FJ: 0.9, BT: 0.8, ME: 0.6,
  LU: 0.7, MV: 0.5, IS: 0.4, MT: 0.5, SC: 0.1,
};

const VISA_FREE_SET = new Set([
  'BY', 'TH', 'TR', 'GE', 'AM', 'KZ', 'UZ', 'RS', 'ME', 'AE', 'MV', 'ID', 'VN', 'MY',
  'BR', 'AR', 'CL', 'PE', 'MA', 'EG', 'QA', 'OM', 'SC', 'MU', 'LK', 'AZ', 'KG', 'TJ',
  'MN', 'CU', 'DO', 'BA', 'IL', 'CO', 'EC', 'UY', 'BO', 'LA', 'KH', 'PH', 'TN', 'ZA',
]);

const WARM_NOW_SET = new Set([
  'TH', 'VN', 'ID', 'MY', 'LK', 'MV', 'AE', 'OM', 'QA', 'EG', 'MA', 'AU', 'NZ',
  'BR', 'AR', 'CL', 'PE', 'CO', 'MX', 'CU', 'DO', 'CR', 'ZA', 'KE', 'TZ', 'IN',
  'PH', 'SG', 'KH', 'LA', 'SC', 'MU', 'PA', 'EC', 'UY', 'FJ', 'NA', 'BW', 'MG',
]);

const BUDGET_SET = new Set([
  'BY', 'TH', 'VN', 'ID', 'IN', 'LK', 'GE', 'AM', 'UZ', 'KZ', 'KG', 'TR', 'EG',
  'MA', 'KH', 'LA', 'PH', 'NP', 'PE', 'CO', 'BO', 'RS', 'BA', 'AL', 'BG', 'RO',
  'MD', 'TN', 'AZ', 'MN', 'TJ', 'ME', 'MK', 'PL', 'HU', 'MX', 'GT', 'NI',
]);

const NATURE_SET = new Set([
  'CA', 'NZ', 'JP', 'IT', 'BY', 'TH', 'CH', 'NO', 'IS', 'AT', 'CL', 'AR', 'PE',
  'NP', 'GE', 'KG', 'US', 'AU', 'ZA', 'CR', 'MA', 'ID', 'BR', 'KE', 'TZ', 'NA',
  'SE', 'FI', 'SI', 'ME', 'HR', 'PT', 'ES', 'FR', 'GB', 'IE', 'VN', 'CN', 'IN',
  'RU', 'KZ', 'TJ', 'BO', 'EC', 'CO', 'MX', 'BT', 'MN', 'MG', 'SC',
]);

const SPECIAL_TERRITORIES: Record<
  string,
  { id: string; cca2: string; cca3: string; nameRu: string; capitalRu: string; regionRu: string; flag: string; lat: number; lng: number; lang: string; currency: string; pop: string }
> = {
  'N. Cyprus': {
    id: 'NCY',
    cca2: 'CY',
    cca3: 'CYP',
    nameRu: 'Северный Кипр',
    capitalRu: 'Никосия',
    regionRu: 'Европа / Средиземноморье',
    flag: '🇨🇾',
    lat: 35.25,
    lng: 33.6,
    lang: 'Турецкий',
    currency: 'Турецкая лира (₺)',
    pop: '0,38 млн',
  },
  Somaliland: {
    id: 'SOL',
    cca2: 'SO',
    cca3: 'SOM',
    nameRu: 'Сомалиленд',
    capitalRu: 'Харгейса',
    regionRu: 'Африка',
    flag: '🌍',
    lat: 9.56,
    lng: 46.2,
    lang: 'Сомалийский, арабский',
    currency: 'Шиллинг',
    pop: '4,5 млн',
  },
  Kosovo: {
    id: 'XKX',
    cca2: 'XK',
    cca3: 'XKX',
    nameRu: 'Косово',
    capitalRu: 'Приштина',
    regionRu: 'Европа',
    flag: '🇽🇰',
    lat: 42.6,
    lng: 20.9,
    lang: 'Албанский, сербский',
    currency: 'Евро (€)',
    pop: '1,8 млн',
  },
};

function formatPopulation(cca2: string, area: number): string {
  const m = POP_MILLIONS[cca2];
  if (m !== undefined) {
    if (m >= 1000) return `${(m / 1000).toFixed(2).replace('.', ',')} млрд`;
    if (m >= 10) return `${Math.round(m)} млн`;
    return `${m.toFixed(1).replace('.', ',')} млн`;
  }
  if (area > 0) {
    return `${Math.round(area).toLocaleString('ru-RU')} км²`;
  }
  return 'Небольшая территория';
}

function translateLanguages(langs?: Record<string, string>): string {
  if (!langs) return 'Местный';
  const values = Object.values(langs).slice(0, 2);
  if (values.length === 0) return 'Местный';
  return values.map((l) => LANG_RU[l] || l).join(', ');
}

function formatCurrency(currencies?: Record<string, { name: string; symbol?: string }>): string {
  if (!currencies) return 'Местная валюта';
  const entries = Object.entries(currencies);
  if (entries.length === 0) return 'Местная валюта';
  const [code, info] = entries[0];
  return info.symbol ? `${code} (${info.symbol})` : code;
}

function buildTags(cca2: string, isFeatured: boolean): Exclude<FilterMode, 'all'>[] {
  const tags: Exclude<FilterMode, 'all'>[] = [];
  if (isFeatured) tags.push('featured');
  if (VISA_FREE_SET.has(cca2)) tags.push('visa_free');
  if (WARM_NOW_SET.has(cca2)) tags.push('warm_now');
  if (BUDGET_SET.has(cca2)) tags.push('budget');
  if (NATURE_SET.has(cca2)) tags.push('nature');
  return tags;
}

const byCcn3 = new Map<string, (typeof worldCountries)[number]>();
for (const c of worldCountries) {
  if (c.ccn3) {
    byCcn3.set(String(c.ccn3).padStart(3, '0'), c);
  }
}

const rawGeo = topojson.feature(
  atlas as unknown as Parameters<typeof topojson.feature>[0],
  (atlas as unknown as { objects: { countries: Parameters<typeof topojson.feature>[1] } }).objects.countries
) as unknown as FeatureCollection<Geometry, { name?: string }>;

const featuresList: GlobePolygonFeature[] = [];
const countriesById = new Map<string, CountryRecord>();
const countriesList: CountryRecord[] = [];

for (const feat of rawGeo.features) {
  const rawName = feat.properties?.name || 'Неизвестная территория';
  const paddedId = feat.id !== undefined && feat.id !== null ? String(feat.id).padStart(3, '0') : '';
  const wc = paddedId ? byCcn3.get(paddedId) : undefined;
  const special = !wc ? SPECIAL_TERRITORIES[rawName] : undefined;

  let record: CountryRecord;

  if (wc) {
    const cca2 = wc.cca2;
    const featured = FEATURED_MAP[cca2];
    const isFeatured = Boolean(featured);
    const regionEn = wc.region || 'World';
    const regionRu = REGION_RU[regionEn] || regionEn;
    const nameRu = featured?.nameRu || wc.translations?.rus?.common || wc.name.common;
    const nameEn = wc.name.common;
    const capitalRu = featured?.capitalRu || wc.capital?.[0] || 'Нет данных';
    const populationLabel = featured?.populationLabel || formatPopulation(cca2, wc.area || 0);
    const languageRu = featured?.languageRu || translateLanguages(wc.languages);
    const currencyLabel = featured?.currencyLabel || formatCurrency(wc.currencies);
    const tags = buildTags(cca2, isFeatured);
    const visaShort = featured?.visaShort || (VISA_FREE_SET.has(cca2) ? 'Без визы / упрощённо' : 'Нужна виза');
    const bestSeasonShort = featured?.bestSeasonShort || (WARM_NOW_SET.has(cca2) ? 'Ноябрь – апрель' : 'Май – сентябрь');

    record = {
      id: paddedId,
      cca2,
      cca3: wc.cca3,
      nameRu,
      nameEn,
      flag: wc.flag || '🌍',
      regionRu,
      subregionRu: wc.subregion || regionRu,
      capitalRu,
      populationLabel,
      languageRu,
      currencyLabel,
      bestSeasonShort,
      visaShort,
      shortDescription:
        featured?.shortDescription ||
        `${nameRu} — государство в регионе «${regionRu}» со столицей ${capitalRu}. Здесь говорят на языке: ${languageRu.toLowerCase()}, а местная валюта — ${currencyLabel}.`,
      lat: featured?.lat ?? wc.latlng?.[0] ?? 0,
      lng: featured?.lng ?? wc.latlng?.[1] ?? 0,
      areaKm2: wc.area || 0,
      tags,
      isFeatured,
      coverGradient: featured?.details.coverGradient || REGION_GRADIENTS[regionEn] || 'from-slate-800 via-slate-900 to-slate-950',
      details: featured?.details,
    };
  } else if (special) {
    record = {
      id: special.id,
      cca2: special.cca2,
      cca3: special.cca3,
      nameRu: special.nameRu,
      nameEn: rawName,
      flag: special.flag,
      regionRu: special.regionRu,
      subregionRu: special.regionRu,
      capitalRu: special.capitalRu,
      populationLabel: special.pop,
      languageRu: special.lang,
      currencyLabel: special.currency,
      bestSeasonShort: 'Май – октябрь',
      visaShort: 'Уточняйте правила',
      shortDescription: `${special.nameRu} — территория в регионе «${special.regionRu}», главный город — ${special.capitalRu}.`,
      lat: special.lat,
      lng: special.lng,
      areaKm2: 0,
      tags: [],
      isFeatured: false,
      coverGradient: 'from-slate-800 via-indigo-950 to-slate-950',
    };
  } else {
    record = {
      id: `UNK-${rawName}`,
      cca2: 'XX',
      cca3: 'XXX',
      nameRu: rawName,
      nameEn: rawName,
      flag: '🌍',
      regionRu: 'Мир',
      subregionRu: 'Мир',
      capitalRu: 'Уточняется',
      populationLabel: 'Уточняется',
      languageRu: 'Местный',
      currencyLabel: 'Местная валюта',
      bestSeasonShort: 'Круглый год',
      visaShort: 'Уточняйте правила',
      shortDescription: `${rawName} — территория на карте мира. Подробный путеводитель готовится к выходу.`,
      lat: 0,
      lng: 0,
      areaKm2: 0,
      tags: [],
      isFeatured: false,
      coverGradient: 'from-slate-800 via-slate-900 to-slate-950',
    };
  }

  const enrichedFeature: GlobePolygonFeature = {
    ...feat,
    properties: {
      ...feat.properties,
      country: record,
    },
  };

  featuresList.push(enrichedFeature);
  if (!countriesById.has(record.id)) {
    countriesById.set(record.id, record);
    countriesList.push(record);
  }
}

// Sort featured first, then alphabetically in Russian
countriesList.sort((a, b) => {
  if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
  return a.nameRu.localeCompare(b.nameRu, 'ru');
});

export const GLOBE_FEATURES = featuresList;
export const ALL_COUNTRIES = countriesList;
export const FEATURED_COUNTRIES = countriesList.filter((c) => c.isFeatured);

export const FILTER_OPTIONS: {
  id: FilterMode;
  label: string;
  shortLabel: string;
  accent: string;
  polygonHighlight: string;
}[] = [
  { id: 'all', label: 'Все страны', shortLabel: 'Все', accent: '#38bdf8', polygonHighlight: 'rgba(56, 189, 248, 0.55)' },
  { id: 'featured', label: 'Подробные гиды', shortLabel: 'Гиды (6)', accent: '#34d399', polygonHighlight: 'rgba(16, 185, 129, 0.72)' },
  { id: 'visa_free', label: 'Без визы', shortLabel: 'Без визы', accent: '#22d3ee', polygonHighlight: 'rgba(34, 211, 238, 0.68)' },
  { id: 'warm_now', label: 'Тепло сейчас', shortLabel: 'Тепло', accent: '#fbbf24', polygonHighlight: 'rgba(251, 191, 36, 0.68)' },
  { id: 'budget', label: 'Бюджетно', shortLabel: 'Бюджетно', accent: '#a78bfa', polygonHighlight: 'rgba(167, 139, 250, 0.68)' },
  { id: 'nature', label: 'Природа и горы', shortLabel: 'Природа', accent: '#4ade80', polygonHighlight: 'rgba(74, 222, 128, 0.66)' },
];

export const ORIGIN_CITIES = [
  { code: 'MSQ', label: 'Минск (MSQ)' },
  { code: 'MOW', label: 'Москва (MOW)' },
  { code: 'WAW', label: 'Варшава (WAW)' },
  { code: 'VNO', label: 'Вильнюс (VNO)' },
  { code: 'LED', label: 'Санкт-Петербург (LED)' },
];

export function matchesFilter(country: CountryRecord, filter: FilterMode): boolean {
  if (filter === 'all') return true;
  return country.tags.includes(filter);
}

export function buildAviasalesUrl(country: CountryRecord, originCode = 'MSQ'): string {
  const dest = country.details?.destinationIata;
  if (dest && dest !== originCode) {
    return `https://www.aviasales.ru/search/${originCode}1505${dest}1`;
  }
  return `https://www.aviasales.ru/?destination=${encodeURIComponent(country.nameRu)}`;
}
