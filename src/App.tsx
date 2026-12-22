import { useCallback, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { EarthGlobe } from './components/EarthGlobe';
import { TopHud } from './components/TopHud';
import { QuickCountryCard } from './components/QuickCountryCard';
import { CountryFullScreen } from './components/CountryFullScreen';
import { FEATURED_COUNTRIES } from './data/worldData';
import type { CountryRecord, CountryTab, FilterMode } from './types/country';

export default function App() {
  const [selectedCountry, setSelectedCountry] = useState<CountryRecord | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterMode>('all');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [fullScreenTab, setFullScreenTab] = useState<CountryTab | null>(null);

  const handleSelectCountry = useCallback((country: CountryRecord) => {
    setSelectedCountry(country);
    setFullScreenTab(null);
  }, []);

  const handleUserInteract = useCallback(() => {
    setAutoRotate(false);
  }, []);

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#040814]">
      {/* Full-screen Interactive 3D Globe */}
      <EarthGlobe
        selectedCountry={selectedCountry}
        activeFilter={activeFilter}
        autoRotate={autoRotate}
        onSelectCountry={handleSelectCountry}
        onUserInteract={handleUserInteract}
      />

      {/* Floating Search + Filter Chips HUD */}
      <TopHud
        activeFilter={activeFilter}
        onChangeFilter={setActiveFilter}
        onSelectCountry={handleSelectCountry}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((v) => !v)}
      />

      {/* Bottom Quick-Jump Featured Bar (visible when no card is open on mobile, always subtle on desktop left) */}
      <div
        className={`pointer-events-none fixed inset-x-0 bottom-4 z-10 px-3 sm:px-5 transition-opacity duration-200 ${
          selectedCountry ? 'hidden md:block md:right-[420px]' : 'block'
        }`}
      >
        <div className="pointer-events-auto inline-flex max-w-full flex-col gap-2 rounded-3xl border border-white/10 bg-slate-950/75 p-3 backdrop-blur-xl shadow-2xl shadow-black/40">
          <div className="flex items-center gap-1.5 px-1 text-[11px] font-medium text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>Кликните по любой стране на глобусе или выберите подробный гид:</span>
          </div>
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {FEATURED_COUNTRIES.map((c) => {
              const isSelected = selectedCountry?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectCountry(c)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                    isSelected
                      ? 'border-sky-400/70 bg-sky-500/25 text-white'
                      : 'border-white/10 bg-white/[0.05] text-slate-200 hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-white'
                  }`}
                >
                  <span>{c.flag}</span>
                  <span>{c.nameRu}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* LEVEL 1: Quick Country Card (3-second glance) */}
      {selectedCountry && !fullScreenTab && (
        <QuickCountryCard
          country={selectedCountry}
          onClose={() => setSelectedCountry(null)}
          onOpenFull={(tab = 'overview') => setFullScreenTab(tab)}
        />
      )}

      {/* LEVEL 2 (+ LEVEL 3 inside): Full Country Screen with 5 Tabs */}
      {selectedCountry && fullScreenTab && (
        <CountryFullScreen
          country={selectedCountry}
          initialTab={fullScreenTab}
          onBackToGlobe={() => setFullScreenTab(null)}
        />
      )}
    </main>
  );
}
