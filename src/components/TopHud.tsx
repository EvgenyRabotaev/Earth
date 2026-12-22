import { useMemo, useRef, useState } from 'react';
import {
  Compass,
  Globe2,
  Mountain,
  Pause,
  Play,
  Search,
  Sparkles,
  Sun,
  Ticket,
  Wallet,
  X,
} from 'lucide-react';
import {
  ALL_COUNTRIES,
  FILTER_OPTIONS,
  matchesFilter,
} from '../data/worldData';
import type { CountryRecord, FilterMode } from '../types/country';

interface TopHudProps {
  activeFilter: FilterMode;
  onChangeFilter: (f: FilterMode) => void;
  onSelectCountry: (country: CountryRecord) => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
}

const FILTER_ICONS: Record<FilterMode, typeof Globe2> = {
  all: Globe2,
  featured: Sparkles,
  visa_free: Ticket,
  warm_now: Sun,
  budget: Wallet,
  nature: Mountain,
};

export function TopHud({
  activeFilter,
  onChangeFilter,
  onSelectCountry,
  autoRotate,
  onToggleAutoRotate,
}: TopHudProps) {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return ALL_COUNTRIES.slice(0, 8);
    }
    return ALL_COUNTRIES.filter(
      (c) =>
        c.nameRu.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.capitalRu.toLowerCase().includes(q) ||
        c.regionRu.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [query]);

  const filterCounts = useMemo(() => {
    const counts: Record<FilterMode, number> = {
      all: ALL_COUNTRIES.length,
      featured: 0,
      visa_free: 0,
      warm_now: 0,
      budget: 0,
      nature: 0,
    };
    for (const c of ALL_COUNTRIES) {
      for (const f of FILTER_OPTIONS) {
        if (f.id !== 'all' && matchesFilter(c, f.id)) {
          counts[f.id]++;
        }
      }
    }
    return counts;
  }, []);

  const handlePick = (country: CountryRecord) => {
    onSelectCountry(country);
    setQuery('');
    setSearchFocused(false);
    inputRef.current?.blur();
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-2.5 p-3 sm:p-5">
      {/* Row 1: Brand + Search + Rotate toggle */}
      <div className="flex items-center justify-between gap-2.5">
        {/* Brand */}
        <div className="pointer-events-auto flex shrink-0 items-center gap-2.5 rounded-2xl border border-white/10 bg-slate-950/75 px-3 py-2 backdrop-blur-xl shadow-lg shadow-black/30">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-emerald-400 text-slate-950 shadow-inner">
            <Compass className="h-4.5 w-4.5 stroke-[2.3]" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-white sm:text-base">Earth</span>
              <span className="rounded-md bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                3D
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-400 sm:block">Путеводитель по планете</p>
          </div>
        </div>

        {/* Search input */}
        <div className="pointer-events-auto relative flex-1 max-w-md">
          <div
            className={`flex items-center gap-2 rounded-2xl border bg-slate-950/80 px-3.5 py-2.5 backdrop-blur-xl transition-all shadow-lg shadow-black/30 ${
              searchFocused
                ? 'border-sky-400/60 ring-2 ring-sky-400/20'
                : 'border-white/10 hover:border-white/20'
            }`}
          >
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск страны (Япония, Italy, Токио...)"
              className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="rounded-full p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Очистить поиск"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {searchFocused && (
            <div className="earth-scroll absolute left-0 right-0 top-full mt-2 max-h-80 overflow-y-auto rounded-2xl border border-white/12 bg-slate-950/95 p-1.5 backdrop-blur-2xl shadow-2xl shadow-black/60">
              {!query.trim() && (
                <div className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Популярные с подробным гидом
                </div>
              )}
              {searchResults.length === 0 ? (
                <div className="px-3 py-4 text-center text-sm text-slate-400">
                  Страна не найдена. Попробуйте другое название.
                </div>
              ) : (
                searchResults.map((country) => (
                  <button
                    key={country.id}
                    type="button"
                    onMouseDown={() => handlePick(country)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/10"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-lg shrink-0">{country.flag}</span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-white">
                          {country.nameRu}
                        </div>
                        <div className="truncate text-xs text-slate-400">
                          {country.regionRu} · {country.capitalRu}
                        </div>
                      </div>
                    </div>
                    {country.isFeatured && (
                      <span className="shrink-0 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Гид
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Auto-rotate toggle */}
        <button
          type="button"
          onClick={onToggleAutoRotate}
          title={autoRotate ? 'Остановить вращение' : 'Включить вращение'}
          className="pointer-events-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-slate-950/75 text-slate-300 backdrop-blur-xl transition-colors hover:border-white/25 hover:text-white shadow-lg shadow-black/30"
          aria-label={autoRotate ? 'Остановить вращение' : 'Включить вращение'}
        >
          {autoRotate ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
      </div>

      {/* Row 2: Filter chips */}
      <div className="pointer-events-auto no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:gap-2">
        {FILTER_OPTIONS.map((f) => {
          const Icon = FILTER_ICONS[f.id];
          const isActive = activeFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => onChangeFilter(f.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-xl transition-all sm:text-[13px] ${
                isActive
                  ? 'border-sky-400/70 bg-sky-500/25 text-white shadow-md shadow-sky-500/15'
                  : 'border-white/10 bg-slate-950/70 text-slate-300 hover:border-white/25 hover:bg-slate-900/80 hover:text-white'
              }`}
            >
              <Icon
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: isActive ? f.accent : undefined }}
              />
              <span>{f.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  isActive ? 'bg-white/15 text-sky-100' : 'bg-white/8 text-slate-400'
                }`}
              >
                {filterCounts[f.id]}
              </span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
