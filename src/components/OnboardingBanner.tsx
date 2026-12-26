import { ChevronDown, ChevronUp, Info } from 'lucide-react';

interface OnboardingBannerProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function OnboardingBanner({ collapsed, onToggleCollapse }: OnboardingBannerProps) {
  if (collapsed) {
    return (
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-600 min-w-0">
            <Info className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-slate-900 whitespace-nowrap shrink-0">
              Інтерактивне демо (без реальних API-викликів)
            </span>
            <span className="hidden sm:inline text-slate-400" aria-hidden="true">·</span>
            <span className="hidden sm:inline truncate">
              Локальна симуляція SitePulse AI — швидко перевірте кейс, ROI і 6-слайдовий PDF
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleCollapse}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0 py-1 px-2 rounded-md hover:bg-slate-100 transition-colors"
            aria-expanded="false"
          >
            <span>Як протестувати</span>
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Огляд інтерактивного демо"
      className="bg-white border-b border-slate-200"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className="font-semibold text-slate-900">
                Інтерактивне демо (без реальних API-викликів)
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">·</span>
              <span className="text-slate-500">Публічне портфоліо-середовище</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              SitePulse AI допомагає digital-агентствам готувати продавальні аудити за ≤ 60 секунд у продакшні:
              платформа формує брендований 6-слайдовий White-Label PDF-пітч, перевірку доступності для AI-краулерів
              та детермінований розрахунок ROI під конкретний сайт клієнта.
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="self-start lg:self-center inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 py-1.5 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            aria-expanded="true"
          >
            <span>Згорнути</span>
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <ol className="mt-3.5 pt-3.5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-700">
          <li className="flex items-start gap-2.5">
            <span className="font-mono font-semibold text-slate-900 bg-slate-100 w-5 h-5 rounded-md flex items-center justify-center shrink-0">
              1
            </span>
            <span>
              <strong className="font-semibold text-slate-900">Оберіть готовий кейс</strong> або введіть власний домен, бренд і конкурентів
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="font-mono font-semibold text-slate-900 bg-slate-100 w-5 h-5 rounded-md flex items-center justify-center shrink-0">
              2
            </span>
            <span>
              <strong className="font-semibold text-slate-900">Підкрутіть повзунки ROI</strong> для миттєвого перерахунку заявок і окупності
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="font-mono font-semibold text-slate-900 bg-slate-100 w-5 h-5 rounded-md flex items-center justify-center shrink-0">
              3
            </span>
            <span>
              <strong className="font-semibold text-slate-900">Завантажте 6-слайдовий PDF</strong> із логотипом і бренд-кольором вашого агентства
            </span>
          </li>
        </ol>
      </div>
    </section>
  );
}
