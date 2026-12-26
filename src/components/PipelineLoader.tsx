import { Check, Loader2, X } from 'lucide-react';
import { PIPELINE_STEPS } from '../data/presets';

interface PipelineLoaderProps {
  currentStep: 1 | 2 | 3;
  domain: string;
  brandColor: string;
  onCancel: () => void;
}

export function PipelineLoader({
  currentStep,
  domain,
  brandColor,
  onCancel,
}: PipelineLoaderProps) {
  const progressPercent = currentStep === 1 ? 30 : currentStep === 2 ? 66 : 94;

  return (
    <section
      aria-live="polite"
      aria-label="Виконання локального аналізу"
      className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10"
    >
      <div className="max-w-xl mx-auto space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Локальна симуляція пайплайну · {domain}
            </p>
            <h2 className="text-xl font-semibold text-slate-900 mt-1">
              Готуємо AI-Visibility Snapshot
            </h2>
          </div>
          <Loader2
            className="w-5 h-5 animate-spin shrink-0 mt-1"
            style={{ color: brandColor }}
            aria-hidden="true"
          />
        </div>

        {/* Progress track */}
        <div className="space-y-2">
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${progressPercent}%`,
                backgroundColor: brandColor,
              }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <span>Крок {currentStep} з 3</span>
            <span>{progressPercent}%</span>
          </div>
        </div>

        {/* Step list */}
        <ol className="space-y-3">
          {PIPELINE_STEPS.map((item) => {
            const isDone = item.step < currentStep;
            const isActive = item.step === currentStep;
            return (
              <li
                key={item.step}
                className={`flex items-start gap-3 p-3.5 rounded-lg border transition-colors ${
                  isActive
                    ? 'border-slate-300 bg-slate-50'
                    : isDone
                      ? 'border-emerald-200 bg-emerald-50/50'
                      : 'border-slate-100 bg-white opacity-60'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5 ${
                    isDone
                      ? 'bg-emerald-600 text-white'
                      : isActive
                        ? 'text-white'
                        : 'bg-slate-200 text-slate-600'
                  }`}
                  style={isActive ? { backgroundColor: brandColor } : undefined}
                >
                  {isDone ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    item.step
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    {item.detail}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            {currentStep === 1
              ? 'Скасування на 1-му кроці повертає кредит квоти.'
              : 'Скасування на кроці 2–3 очищає екран і відкидає застарілий результат.'}
          </p>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Скасувати</span>
          </button>
        </div>
      </div>
    </section>
  );
}
