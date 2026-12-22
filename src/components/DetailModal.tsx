import { useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Lightbulb,
  MapPin,
  Plane,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { buildAviasalesUrl } from '../data/worldData';
import type { CountryRecord, GuideItem, PlaceItem } from '../types/country';

export type DetailModalItem =
  | { kind: 'place'; data: PlaceItem }
  | { kind: 'guide'; data: GuideItem };

interface DetailModalProps {
  country: CountryRecord;
  item: DetailModalItem;
  onClose: () => void;
  onGoToTickets: () => void;
}

export function DetailModal({
  country,
  item,
  onClose,
  onGoToTickets,
}: DetailModalProps) {
  const [demoPurchased, setDemoPurchased] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-slate-950 shadow-2xl shadow-black/80 animate-slide-up sm:rounded-3xl sm:animate-fade-scale"
      >
        {item.kind === 'place' ? (
          <>
            {/* Place Header */}
            <div
              className={`relative shrink-0 bg-gradient-to-br ${item.data.gradient} px-6 pb-5 pt-6`}
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть детали места"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-slate-200 backdrop-blur-md hover:bg-black/55 hover:text-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <div className="flex items-center gap-2 text-xs font-medium text-white/80">
                <span className="rounded-full bg-black/30 px-2.5 py-1 backdrop-blur-md">
                  {item.data.type}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-1 backdrop-blur-md">
                  <MapPin className="h-3 w-3" />
                  {item.data.regionLabel}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <span className="text-4xl">{item.data.accentEmoji}</span>
                <div>
                  <h3 className="text-2xl font-bold text-white sm:text-3xl">
                    {item.data.name}
                  </h3>
                  <p className="text-xs text-white/75">
                    {country.flag} {country.nameRu} · Уровень деталей
                  </p>
                </div>
              </div>
            </div>

            {/* Place Body */}
            <div className="earth-scroll flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Quick metrics */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-sky-400" />
                    Сколько дней
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">
                    {item.data.duration}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                    Когда ехать
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">
                    {item.data.bestTime}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <Coins className="h-3.5 w-3.5 text-amber-400" />
                    Бюджет
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">
                    {item.data.estimatedCost}
                  </div>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                {item.data.fullDesc}
              </p>

              {/* Must Do */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                  <Sparkles className="h-4 w-4 text-sky-400" />
                  Что обязательно сделать
                </h4>
                <ul className="space-y-2.5">
                  {item.data.mustDo.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Insider tip */}
              <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <Lightbulb className="h-4 w-4" />
                  Совет инсайдера
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-amber-100/90">
                  {item.data.insiderTip}
                </p>
              </div>
            </div>

            {/* Place Footer */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-white/10 bg-slate-950 px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10"
              >
                Назад к местам
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToTickets();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400"
              >
                <Plane className="h-4 w-4" />
                Посмотреть билеты в {country.nameRu}
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Guide Header */}
            <div
              className={`relative shrink-0 bg-gradient-to-br ${item.data.gradient} px-6 pb-5 pt-6`}
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть путеводитель"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-slate-200 backdrop-blur-md hover:bg-black/55 hover:text-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                <span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-amber-200 ring-1 ring-amber-300/30">
                  {item.data.badge}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-black/30 px-2.5 py-1 text-white">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {item.data.rating.toFixed(1)} ({item.data.reviewsCount} отзывов)
                </span>
              </div>

              <h3 className="mt-3 pr-8 text-2xl font-bold leading-snug text-white">
                {item.data.title}
              </h3>

              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/80">
                <span className="font-semibold text-white">{item.data.authorName}</span>
                <span>·</span>
                <span className="text-sky-200">{item.data.authorHandle}</span>
                <span>·</span>
                <span>{item.data.format}</span>
              </div>
            </div>

            {/* Guide Body */}
            <div className="earth-scroll flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <p className="text-sm leading-relaxed text-slate-200">
                {item.data.summary}
              </p>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Об авторе
                </div>
                <p className="mt-1 text-sm text-slate-200">{item.data.authorBio}</p>
              </div>

              {/* Chapters preview */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                  <BookOpen className="h-4 w-4 text-sky-400" />
                  Содержание гайда
                </h4>
                <ol className="space-y-2">
                  {item.data.chapters.map((ch, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-[11px] font-semibold text-sky-300">
                        {idx + 1}
                      </span>
                      <span>{ch}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Excerpt */}
              <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Фрагмент из путеводителя
                </div>
                <p className="mt-1.5 text-sm italic leading-relaxed text-emerald-100/95">
                  {item.data.sampleExcerpt}
                </p>
              </div>

              {/* What's included */}
              <div className="flex flex-wrap gap-2">
                {item.data.includes.map((inc, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    {inc}
                  </span>
                ))}
              </div>
            </div>

            {/* Guide Footer */}
            <div className="shrink-0 border-t border-white/10 bg-slate-950 px-6 py-4">
              {demoPurchased ? (
                <div className="flex flex-col gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-3.5 text-sm text-emerald-100 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    <span>
                      Демо-заказ оформлен! В реальной версии здесь откроется оплата и мгновенный доступ к PDF и карте.
                    </span>
                  </div>
                  <a
                    href={buildAviasalesUrl(country)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-xs font-semibold text-sky-300 underline underline-offset-2"
                  >
                    Найти билеты ↗
                  </a>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-400">Стоимость гайда</div>
                    <div className="text-xl font-bold text-white">
                      {item.data.priceRub.toLocaleString('ru-RU')} ₽
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDemoPurchased(true)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:brightness-110"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Купить гайд (демо)
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
