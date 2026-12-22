import { useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BedDouble,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  Landmark,
  MapPin,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  Utensils,
  Wallet,
} from 'lucide-react';
import { buildAviasalesUrl, ORIGIN_CITIES } from '../data/worldData';
import type { CountryRecord, CountryTab } from '../types/country';
import { DetailModal, type DetailModalItem } from './DetailModal';

interface CountryFullScreenProps {
  country: CountryRecord;
  initialTab: CountryTab;
  onBackToGlobe: () => void;
}

const TABS: { id: CountryTab; label: string; icon: typeof Compass }[] = [
  { id: 'overview', label: 'Обзор', icon: Compass },
  { id: 'places', label: 'Места и маршруты', icon: MapPin },
  { id: 'tickets', label: 'Билеты и отели', icon: Plane },
  { id: 'culture', label: 'История и культура', icon: Landmark },
  { id: 'guides', label: 'Путеводители', icon: BookOpen },
];

export function CountryFullScreen({
  country,
  initialTab,
  onBackToGlobe,
}: CountryFullScreenProps) {
  const [activeTab, setActiveTab] = useState<CountryTab>(initialTab);
  const [originCode, setOriginCode] = useState<string>('MSQ');
  const [detailItem, setDetailItem] = useState<DetailModalItem | null>(null);

  const d = country.details;
  const flight = d?.flightsByOrigin[originCode] || d?.flightsByOrigin.MSQ;
  const aviasalesUrl = buildAviasalesUrl(country, originCode);

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#050b19]/97 backdrop-blur-2xl animate-fade-scale">
      {/* Sticky Top Bar */}
      <div className="sticky top-0 z-20 flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-slate-950/90 px-4 py-3 backdrop-blur-xl sm:px-6">
        <button
          type="button"
          onClick={onBackToGlobe}
          className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/6 px-3.5 py-2 text-sm font-medium text-slate-100 transition-colors hover:bg-white/12"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>К глобусу</span>
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xl">{country.flag}</span>
          <span className="truncate text-sm font-bold text-white sm:text-base">
            {country.nameRu}
          </span>
        </div>

        <a
          href={aviasalesUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sky-500/20 px-3 py-2 text-xs font-semibold text-sky-300 ring-1 ring-sky-400/30 transition-colors hover:bg-sky-500/30 sm:text-sm"
        >
          <Plane className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Aviasales</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {/* Scrollable Main Area */}
      <div className="earth-scroll flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 pb-16 pt-5 sm:px-6">
          {/* Hero Card */}
          <section
            className={`relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-br ${country.coverGradient} p-6 sm:p-8`}
          >
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 text-white/10"
              viewBox="0 0 200 200"
              fill="none"
            >
              <circle cx="100" cy="100" r="40" stroke="currentColor" strokeWidth="1" />
              <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="1" />
              <circle cx="100" cy="100" r="95" stroke="currentColor" strokeWidth="1" />
            </svg>

            <div className="relative">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/80">
                <span className="rounded-full bg-black/30 px-3 py-1 backdrop-blur-md">
                  {country.regionRu} · Столица: {country.capitalRu}
                </span>
                <span className="rounded-full bg-black/30 px-3 py-1 backdrop-blur-md">
                  Население: {country.populationLabel}
                </span>
                {country.isFeatured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/25 px-3 py-1 text-emerald-200 ring-1 ring-emerald-400/35">
                    <Sparkles className="h-3 w-3" />
                    Подробный гид
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center gap-4">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-black/30 text-4xl backdrop-blur-md ring-1 ring-white/15">
                  {country.flag}
                </span>
                <div>
                  <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                    {country.nameRu}
                  </h1>
                  <p className="mt-1 text-sm text-slate-200/90 sm:text-base">
                    {d ? d.tagline : country.shortDescription}
                  </p>
                </div>
              </div>

              {/* 4 Key Badges */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-2xl bg-black/30 p-3 backdrop-blur-md ring-1 ring-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                    Виза
                  </div>
                  <div className="mt-1 text-xs font-semibold text-white sm:text-sm">
                    {d ? d.visaBadge : country.visaShort}
                  </div>
                </div>
                <div className="rounded-2xl bg-black/30 p-3 backdrop-blur-md ring-1 ring-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
                    <Wallet className="h-3.5 w-3.5 text-amber-300" />
                    Бюджет / день
                  </div>
                  <div className="mt-1 text-xs font-semibold text-white sm:text-sm">
                    {d ? d.dailyBudget : 'Зависит от маршрута'}
                  </div>
                </div>
                <div className="rounded-2xl bg-black/30 p-3 backdrop-blur-md ring-1 ring-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-sky-300" />
                    Лучший сезон
                  </div>
                  <div className="mt-1 text-xs font-semibold text-white sm:text-sm">
                    {d ? d.bestSeason : country.bestSeasonShort}
                  </div>
                </div>
                <div className="rounded-2xl bg-black/30 p-3 backdrop-blur-md ring-1 ring-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
                    <Clock className="h-3.5 w-3.5 text-violet-300" />
                    Время / Валюта
                  </div>
                  <div className="mt-1 text-xs font-semibold text-white sm:text-sm">
                    {d ? d.timeDiff : country.currencyLabel}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5 Tabs Bar */}
          <nav
            aria-label="Разделы страны"
            className="no-scrollbar sticky top-0 z-10 -mx-4 mt-5 flex gap-1.5 overflow-x-auto bg-[#050b19]/92 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:px-0"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                    isActive
                      ? 'border-sky-400/60 bg-sky-500/20 text-white shadow-md shadow-sky-500/15'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.07] hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-sky-300' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Tab Content */}
          <div className="mt-4">
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {d ? (
                  <>
                    <div className="grid gap-5 md:grid-cols-5">
                      <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 md:col-span-3">
                        <h2 className="text-lg font-bold text-white">О стране за минуту</h2>
                        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                          {d.overviewText}
                        </p>

                        <h3 className="mt-5 text-sm font-semibold text-white">Зачем сюда ехать</h3>
                        <ul className="mt-3 space-y-2.5">
                          {d.whyGo.map((reason, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-4 md:col-span-2">
                        <div className="rounded-3xl border border-emerald-400/20 bg-emerald-500/10 p-5">
                          <div className="flex items-center gap-2 text-sm font-bold text-emerald-200">
                            <ShieldCheck className="h-4.5 w-4.5" />
                            Виза и въезд
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-emerald-100/90">
                            {d.visaDetails}
                          </p>
                        </div>

                        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                          <h3 className="text-sm font-bold text-white">Базовые факты</h3>
                          <dl className="mt-3 space-y-2 text-sm">
                            <div className="flex justify-between gap-3">
                              <dt className="text-slate-400">Столица</dt>
                              <dd className="font-medium text-white">{country.capitalRu}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                              <dt className="text-slate-400">Язык</dt>
                              <dd className="font-medium text-white">{country.languageRu}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                              <dt className="text-slate-400">Валюта</dt>
                              <dd className="font-medium text-white">{country.currencyLabel}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                              <dt className="text-slate-400">Население</dt>
                              <dd className="font-medium text-white">{country.populationLabel}</dd>
                            </div>
                          </dl>
                        </div>
                      </div>
                    </div>

                    {/* Seasonality */}
                    <section>
                      <h2 className="mb-3 text-lg font-bold text-white">Когда лучше ехать</h2>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {d.seasons.map((s) => (
                          <div
                            key={s.season}
                            className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-white">{s.season}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  s.rating === 'Идеально'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : s.rating === 'Хорошо'
                                      ? 'bg-sky-500/20 text-sky-300'
                                      : 'bg-amber-500/20 text-amber-300'
                                }`}
                              >
                                {s.rating}
                              </span>
                            </div>
                            <div className="mt-0.5 text-xs text-slate-400">{s.months}</div>
                            <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                              {s.note}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Practical tips */}
                    <section>
                      <h2 className="mb-3 text-lg font-bold text-white">Полезные советы перед поездкой</h2>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {d.practicalTips.map((tip) => (
                          <div
                            key={tip.title}
                            className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                          >
                            <div className="text-sm font-semibold text-sky-300">{tip.title}</div>
                            <p className="mt-1 text-sm leading-relaxed text-slate-300">{tip.text}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  </>
                ) : (
                  <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 space-y-4">
                    <h2 className="text-xl font-bold text-white">Базовый обзор: {country.nameRu}</h2>
                    <p className="text-sm leading-relaxed text-slate-300">{country.shortDescription}</p>
                    <div className="grid gap-3 sm:grid-cols-4">
                      <div className="rounded-2xl bg-white/[0.04] p-3.5">
                        <div className="text-xs text-slate-400">Столица</div>
                        <div className="mt-1 font-semibold text-white">{country.capitalRu}</div>
                      </div>
                      <div className="rounded-2xl bg-white/[0.04] p-3.5">
                        <div className="text-xs text-slate-400">Население</div>
                        <div className="mt-1 font-semibold text-white">{country.populationLabel}</div>
                      </div>
                      <div className="rounded-2xl bg-white/[0.04] p-3.5">
                        <div className="text-xs text-slate-400">Язык</div>
                        <div className="mt-1 font-semibold text-white">{country.languageRu}</div>
                      </div>
                      <div className="rounded-2xl bg-white/[0.04] p-3.5">
                        <div className="text-xs text-slate-400">Валюта</div>
                        <div className="mt-1 font-semibold text-white">{country.currencyLabel}</div>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-sky-400/20 bg-sky-500/10 p-4 text-sm text-sky-100">
                      Подробный гид с местами, историей и путеводителями блогеров по стране «{country.nameRu}» скоро появится. Вы уже можете найти авиабилеты во вкладке «Билеты и отели».
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: PLACES & ROUTES */}
            {activeTab === 'places' && (
              <div className="space-y-5">
                {d ? (
                  <>
                    <div className="rounded-2xl border border-sky-400/25 bg-sky-500/10 p-4 text-sm text-sky-100">
                      <span className="font-semibold text-sky-300">Готовый маршрут: </span>
                      {d.itinerarySummary}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {d.places.map((place) => (
                        <button
                          key={place.id}
                          type="button"
                          onClick={() => setDetailItem({ kind: 'place', data: place })}
                          className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] text-left transition-all hover:-translate-y-0.5 hover:border-sky-400/45 hover:bg-white/[0.06]"
                        >
                          <div
                            className={`relative flex items-center justify-between bg-gradient-to-br ${place.gradient} px-5 py-5`}
                          >
                            <div>
                              <span className="inline-block rounded-full bg-black/30 px-2.5 py-0.5 text-[11px] font-medium text-white/90">
                                {place.type}
                              </span>
                              <h3 className="mt-2 text-xl font-bold text-white group-hover:text-sky-200 transition-colors">
                                {place.name}
                              </h3>
                              <p className="text-xs text-white/75">{place.regionLabel}</p>
                            </div>
                            <span className="text-4xl transition-transform group-hover:scale-110">
                              {place.accentEmoji}
                            </span>
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-5">
                            <p className="text-sm leading-relaxed text-slate-300">
                              {place.shortDesc}
                            </p>
                            <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3 text-xs">
                              <span className="text-slate-400">
                                {place.duration} · {place.estimatedCost}
                              </span>
                              <span className="inline-flex items-center gap-1 font-semibold text-sky-300 group-hover:translate-x-0.5 transition-transform">
                                Открыть детали
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center">
                    <MapPin className="mx-auto h-8 w-8 text-sky-400" />
                    <h3 className="mt-3 text-lg font-bold text-white">Места и маршруты скоро появятся</h3>
                    <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-400">
                      В прототипе подробно заполнены 6 стран: Япония, Канада, Новая Зеландия, Беларусь, Италия и Таиланд.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: TICKETS & HOTELS */}
            {activeTab === 'tickets' && (
              <div className="space-y-6">
                {/* Aviasales Demo Widget */}
                <section className="overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-sky-950/80 via-slate-900/90 to-slate-950 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 px-2.5 py-1 text-xs font-semibold text-sky-300">
                        <Plane className="h-3.5 w-3.5" />
                        Партнёрский поиск · Aviasales (демо)
                      </div>
                      <h2 className="mt-2 text-xl font-bold text-white">
                        Авиабилеты в {country.nameRu}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <label htmlFor="origin-select" className="text-xs text-slate-400">
                        Вылет из:
                      </label>
                      <select
                        id="origin-select"
                        value={originCode}
                        onChange={(e) => setOriginCode(e.target.value)}
                        className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm font-medium text-white focus:border-sky-400 focus:outline-none"
                      >
                        {ORIGIN_CITIES.map((city) => (
                          <option key={city.code} value={city.code}>
                            {city.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {flight ? (
                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                        <div className="text-xs text-slate-400">Маршрут</div>
                        <div className="mt-1 text-base font-bold text-white">
                          {flight.fromCity} → {flight.toCity}
                        </div>
                        <div className="mt-1 text-xs text-slate-300">{flight.stops}</div>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
                        <div className="text-xs text-slate-400">Ориентир цены туда-обратно</div>
                        <div className="mt-1 text-2xl font-extrabold text-emerald-300">
                          от {flight.priceRub.toLocaleString('ru-RU')} ₽
                        </div>
                        <div className="mt-0.5 text-xs text-slate-400">
                          Выгоднее всего лететь: {flight.bestMonth}
                        </div>
                      </div>

                      <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-black/25 p-4">
                        <div>
                          <div className="text-xs text-slate-400">Время в пути</div>
                          <div className="mt-1 text-base font-bold text-white">{flight.duration}</div>
                        </div>
                        <a
                          href={aviasalesUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
                        >
                          <span>Найти на Aviasales</span>
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/10 bg-black/25 p-4 sm:flex-row sm:items-center">
                      <p className="text-sm text-slate-200">
                        Посмотрите актуальные рейсы и календарь низких цен до {country.capitalRu} ({country.nameRu}) на Aviasales.
                      </p>
                      <a
                        href={aviasalesUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400"
                      >
                        <span>Открыть Aviasales</span>
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>
                  )}
                </section>

                {/* Accommodation Tiers */}
                {d && (
                  <section>
                    <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-white">
                      <BedDouble className="h-5 w-5 text-sky-400" />
                      Где остановиться по бюджету
                    </h3>
                    <div className="grid gap-4 md:grid-cols-3">
                      {d.stays.map((stay) => (
                        <div
                          key={stay.tier}
                          className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.03] p-5"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                  stay.tier === 'Эконом'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : stay.tier === 'Комфорт'
                                      ? 'bg-sky-500/20 text-sky-300'
                                      : 'bg-amber-500/20 text-amber-300'
                                }`}
                              >
                                {stay.tier}
                              </span>
                              <span className="text-sm font-bold text-white">{stay.pricePerNight}</span>
                            </div>
                            <div className="mt-3 text-xs font-medium text-sky-300">
                              Лучшие районы: {stay.area}
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-slate-300">
                              {stay.description}
                            </p>
                          </div>
                          <div className="mt-4 border-t border-white/8 pt-3 text-xs text-slate-400">
                            Ориентиры: <span className="text-slate-200">{stay.example}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* TAB 4: HISTORY & CULTURE */}
            {activeTab === 'culture' && (
              <div className="space-y-6">
                {d ? (
                  <>
                    <div className="grid gap-5 md:grid-cols-2">
                      {/* Timeline */}
                      <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                        <h2 className="text-lg font-bold text-white">Краткая хронология</h2>
                        <div className="mt-4 space-y-4 border-l border-sky-500/30 pl-4">
                          {d.history.map((h, idx) => (
                            <div key={idx} className="relative">
                              <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-sky-400 ring-4 ring-slate-950" />
                              <div className="text-xs font-semibold text-sky-300">{h.era}</div>
                              <div className="mt-0.5 text-sm font-bold text-white">{h.title}</div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-300">{h.summary}</p>
                            </div>
                          ))}
                        </div>
                      </section>

                      {/* Etiquette */}
                      <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                        <h2 className="text-lg font-bold text-white">Культура и этикет</h2>
                        <ul className="mt-4 space-y-3">
                          {d.etiquette.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-3 rounded-2xl bg-white/[0.03] p-3.5 text-sm leading-relaxed text-slate-200"
                            >
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-xs font-bold text-sky-300">
                                {idx + 1}
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    </div>

                    {/* Cuisine */}
                    <section>
                      <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-white">
                        <Utensils className="h-5 w-5 text-amber-400" />
                        Что обязательно попробовать
                      </h2>
                      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                        {d.dishes.map((dish) => (
                          <div
                            key={dish.name}
                            className="rounded-3xl border border-white/10 bg-white/[0.03] p-5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-3xl">{dish.emoji}</span>
                              <span className="rounded-full bg-white/8 px-2.5 py-0.5 text-xs font-medium text-amber-200">
                                {dish.priceHint}
                              </span>
                            </div>
                            <h3 className="mt-3 text-base font-bold text-white">{dish.name}</h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                              {dish.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>
                  </>
                ) : (
                  <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center">
                    <Landmark className="mx-auto h-8 w-8 text-sky-400" />
                    <h3 className="mt-3 text-lg font-bold text-white">Раздел истории и культуры в разработке</h3>
                    <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-400">
                      Скоро добавим хронологию, культурные особенности и кухню страны {country.nameRu}.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: BLOGGER GUIDES */}
            {activeTab === 'guides' && (
              <div className="space-y-4">
                {d ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-lg font-bold text-white">
                          Авторские путеводители от тревел-блогеров
                        </h2>
                        <p className="text-sm text-slate-400">
                          Готовые маршруты с точками на карте — нажмите на карточку, чтобы открыть превью содержания.
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      {d.guides.map((guide) => (
                        <button
                          key={guide.id}
                          type="button"
                          onClick={() => setDetailItem({ kind: 'guide', data: guide })}
                          className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] text-left transition-all hover:-translate-y-0.5 hover:border-emerald-400/45 hover:bg-white/[0.06]"
                        >
                          <div className={`bg-gradient-to-br ${guide.gradient} p-5`}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded-full bg-black/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 backdrop-blur-md">
                                {guide.badge}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-black/30 px-2.5 py-0.5 text-xs font-semibold text-white">
                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                {guide.rating.toFixed(1)} ({guide.reviewsCount})
                              </span>
                            </div>

                            <h3 className="mt-3 text-xl font-bold leading-snug text-white group-hover:text-emerald-200 transition-colors">
                              {guide.title}
                            </h3>
                            <p className="mt-1.5 text-xs text-white/80">
                              {guide.authorName} · <span className="text-sky-200">{guide.authorHandle}</span>
                            </p>
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-5">
                            <div>
                              <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                                <span className="rounded-lg bg-white/6 px-2.5 py-1 text-slate-200">
                                  {guide.format}
                                </span>
                                <span className="rounded-lg bg-white/6 px-2.5 py-1 text-slate-200">
                                  {guide.duration}
                                </span>
                              </div>
                              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                                {guide.summary}
                              </p>
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-3.5">
                              <div className="text-lg font-extrabold text-white">
                                {guide.priceRub.toLocaleString('ru-RU')} ₽
                              </div>
                              <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-300 group-hover:translate-x-0.5 transition-transform">
                                Открыть превью
                                <ArrowUpRight className="h-4 w-4" />
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center">
                    <BookOpen className="mx-auto h-8 w-8 text-emerald-400" />
                    <h3 className="mt-3 text-lg font-bold text-white">Витрина путеводителей готовится</h3>
                    <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-400">
                      Авторские гайды блогеров уже доступны для Японии, Канады, Новой Зеландии, Беларуси, Италии и Таиланда.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* LEVEL 3: Detail Modal over Level 2 */}
      {detailItem && (
        <DetailModal
          country={country}
          item={detailItem}
          onClose={() => setDetailItem(null)}
          onGoToTickets={() => setActiveTab('tickets')}
        />
      )}
    </div>
  );
}
