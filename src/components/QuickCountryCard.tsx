import {
  ArrowRight,
  Building2,
  Calendar,
  Coins,
  Languages,
  Plane,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { buildAviasalesUrl } from '../data/worldData';
import type { CountryRecord, CountryTab } from '../types/country';

interface QuickCountryCardProps {
  country: CountryRecord;
  onClose: () => void;
  onOpenFull: (initialTab?: CountryTab) => void;
}

export function QuickCountryCard({
  country,
  onClose,
  onOpenFull,
}: QuickCountryCardProps) {
  const aviasalesUrl = buildAviasalesUrl(country);

  return (
    <aside
      aria-label={`Краткая карточка: ${country.nameRu}`}
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex max-h-[76vh] flex-col overflow-hidden rounded-t-3xl border-t border-white/15 bg-slate-950/88 backdrop-blur-2xl shadow-2xl shadow-black/70 animate-slide-up md:inset-x-auto md:bottom-5 md:right-5 md:top-28 md:max-h-none md:w-[392px] md:rounded-3xl md:border md:animate-slide-right"
    >
      {/* Mobile drag handle indicator */}
      <div className="flex justify-center pt-2.5 pb-1 md:hidden">
        <div className="h-1 w-10 rounded-full bg-white/25" />
      </div>

      {/* Cover banner (CSS gradient + subtle topographic SVG — never breaks) */}
      <div
        className={`relative shrink-0 overflow-hidden bg-gradient-to-br ${country.coverGradient} px-5 pb-4 pt-4 md:pt-5`}
      >
        {/* Subtle decorative contour rings */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 text-white/10"
          viewBox="0 0 200 200"
          fill="none"
        >
          <circle cx="100" cy="100" r="35" stroke="currentColor" strokeWidth="1" />
          <circle cx="100" cy="100" r="60" stroke="currentColor" strokeWidth="1" />
          <circle cx="100" cy="100" r="85" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black/30 text-3xl backdrop-blur-md ring-1 ring-white/15">
              {country.flag}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-black/30 px-2 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur-md">
                  {country.regionRu}
                </span>
                {country.isFeatured ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/25 px-2 py-0.5 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-400/30">
                    <Sparkles className="h-3 w-3" />
                    Подробный гид
                  </span>
                ) : (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-slate-300">
                    Базовая карточка
                  </span>
                )}
              </div>
              <h2 className="mt-1 truncate text-xl font-bold tracking-tight text-white sm:text-2xl">
                {country.nameRu}
              </h2>
              <p className="truncate text-xs text-slate-300/80">{country.nameEn}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть карточку"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/30 text-slate-200 backdrop-blur-md transition-colors hover:bg-black/50 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="earth-scroll flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <p className="text-sm leading-relaxed text-slate-200">
          {country.shortDescription}
        </p>

        {/* 5 key metrics grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-white/8 bg-white/[0.04] p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Building2 className="h-3.5 w-3.5 text-sky-400" />
              Столица
            </div>
            <div className="mt-0.5 truncate text-sm font-semibold text-white">
              {country.capitalRu}
            </div>
          </div>

          <div className="rounded-2xl border border-white/8 bg-white/[0.04] p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Users className="h-3.5 w-3.5 text-emerald-400" />
              Население
            </div>
            <div className="mt-0.5 truncate text-sm font-semibold text-white">
              {country.populationLabel}
            </div>
          </div>

          <div className="rounded-2xl border border-white/8 bg-white/[0.04] p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Languages className="h-3.5 w-3.5 text-violet-400" />
              Язык
            </div>
            <div className="mt-0.5 truncate text-sm font-semibold text-white">
              {country.languageRu}
            </div>
          </div>

          <div className="rounded-2xl border border-white/8 bg-white/[0.04] p-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Coins className="h-3.5 w-3.5 text-amber-400" />
              Валюта
            </div>
            <div className="mt-0.5 truncate text-sm font-semibold text-white">
              {country.currencyLabel}
            </div>
          </div>

          <div className="col-span-2 flex items-center justify-between gap-2 rounded-2xl border border-white/8 bg-white/[0.04] px-3 py-2.5">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Calendar className="h-3.5 w-3.5 text-cyan-400" />
                Лучший сезон
              </div>
              <div className="mt-0.5 text-sm font-semibold text-white">
                {country.bestSeasonShort}
              </div>
            </div>
            <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-sky-200">
              {country.visaShort}
            </span>
          </div>
        </div>

        {!country.isFeatured && (
          <div className="rounded-2xl border border-sky-400/20 bg-sky-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-sky-100/90">
            Подробный гид по стране <span className="font-semibold">{country.nameRu}</span> скоро появится. Уже сейчас доступны базовые факты и поиск авиабилетов.
          </div>
        )}
      </div>

      {/* Sticky action buttons */}
      <div className="shrink-0 border-t border-white/10 bg-slate-950/90 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenFull('overview')}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/25 transition-all hover:brightness-110 active:scale-[0.99]"
          >
            <span>Подробнее о стране</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          {country.isFeatured ? (
            <button
              type="button"
              onClick={() => onOpenFull('tickets')}
              className="flex shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/8 px-3.5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              <Plane className="h-4 w-4 text-sky-300" />
              <span>Билеты</span>
            </button>
          ) : (
            <a
              href={aviasalesUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex shrink-0 items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/8 px-3.5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15"
            >
              <Plane className="h-4 w-4 text-sky-300" />
              <span>Авиабилеты</span>
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}
