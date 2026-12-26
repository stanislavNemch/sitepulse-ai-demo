import { useEffect } from 'react';
import { X, RotateCcw, ShieldCheck, Layers, Database, Cpu } from 'lucide-react';
import { ARCHITECTURE_ECONOMICS, MAX_QUOTA } from '../data/presets';

interface ArchitectureModalProps {
  open: boolean;
  onClose: () => void;
  quotaRemaining: number;
  onResetQuota: () => void;
}

export function ArchitectureModal({
  open,
  onClose,
  quotaRemaining,
  onResetQuota,
}: ArchitectureModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="architecture-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="architecture-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              Архітектура MVP та unit-економіка
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Як SitePulse AI працює у продакшні та що змодельовано у цьому демо
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Закрити вікно про архітектуру"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Unit Economics */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Модель монетизації та unit-економіка
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {ARCHITECTURE_ECONOMICS.map((item) => (
                <div
                  key={item.label}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-3"
                >
                  <div className="text-[11px] text-slate-500">{item.label}</div>
                  <div className="text-sm font-semibold text-slate-900 mt-1 tabular-nums">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Architecture Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Database className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
                <span>24h кеш об’єктивного шару</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Результати обходу <code className="font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">robots.txt</code>,
                Schema.org і базових AI-відповідей кешуються на 24 години для кожного домену, що знижує Search COGS повторних запитів до $0.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Layers className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
                <span>Реюз UX/SEO ядра (ADR-01)</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Presale-модуль перевикористовує існуюче ядро технічного аудиту SitePulse AI (LCP, мобільна версія, SSR/SPA, структуровані дані), не дублюючи скрапери.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Cpu className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
                <span>Асинхронна черга audit_jobs</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                У продакшні кожен звіт обробляється воркерами через чергу <code className="font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">audit_jobs</code>.
                При скасуванні до етапу LLM-запитів кредит автоматично повертається.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>Захист від SSRF, XSS і Prompt Injection</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Блокування приватних/метаданих IP, повна заборона завантаження SVG-логотипів і жорстка санітизація користувацьких нотаток перед передачею у промпт.
              </p>
            </div>
          </div>

          {/* Demo disclaimer */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-700 leading-relaxed">
            <strong className="font-semibold text-slate-900">Про це публічне демо: </strong>
            усі API-запити, AI-моделювання, 24h кеш об’єктивного шару, квота та білінг повністю змодельовані
            локально у вашому браузері. Жодні ключі доступу чи зовнішні платні сервіси не використовуються —
            експорт 6-слайдового White-Label PDF відбувається миттєво на стороні клієнта.
          </div>

          {/* Local quota reset control */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-xs text-slate-600">
              Локальна демо-квота зараз:{' '}
              <strong className="font-semibold text-slate-900 tabular-nums">
                {quotaRemaining} / {MAX_QUOTA}
              </strong>{' '}
              звітів (експорт PDF не списує квоту).
            </div>
            <button
              type="button"
              onClick={onResetQuota}
              disabled={quotaRemaining === MAX_QUOTA}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Скинути ліміт до {MAX_QUOTA} / {MAX_QUOTA}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
