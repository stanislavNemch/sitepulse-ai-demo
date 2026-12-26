import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileDown,
  Lock,
  ShieldCheck,
  Database,
  XCircle,
  Clock,
} from 'lucide-react';
import { RoiInputs, RoiOutputs, SnapshotResult } from '../types/sitepulse';
import { getAccessibleTextColor } from '../utils/color';
import { RoiCalculator } from './RoiCalculator';

interface AuditResultsViewProps {
  result: SnapshotResult;
  brandColor: string;
  roiInputs: RoiInputs;
  roiOutputs: RoiOutputs;
  onRoiChange: (next: RoiInputs) => void;
  onResetRoi: () => void;
  onOpenPdfPreview: () => void;
  onCopyScript: () => void;
  scriptCopied: boolean;
}

export function AuditResultsView({
  result,
  brandColor,
  roiInputs,
  roiOutputs,
  onRoiChange,
  onResetRoi,
  onOpenPdfPreview,
  onCopyScript,
  scriptCopied,
}: AuditResultsViewProps) {
  const brandTextColor = getAccessibleTextColor(brandColor);
  const mentionedCount = result.queries.filter((q) => q.brandMentioned).length;

  return (
    <div className="space-y-6">
      {/* Header bar + PDF CTA */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
              <span className="font-mono font-semibold text-slate-900">{result.domain}</span>
              <span aria-hidden="true">·</span>
              <span>{result.nicheCity}</span>
              <span aria-hidden="true">·</span>
              <span>Зріз від {result.analyzedAt}</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
              {result.brandName}
            </h2>

            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
              {result.isPartial ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-md">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Partial Success: {result.completedQueries} із {result.totalQueries} запитів
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Успішно: {result.completedQueries} із {result.totalQueries} запитів
                  </span>
                </span>
              )}

              {result.cacheHit && (
                <span className="inline-flex items-center gap-1.5 font-medium text-sky-900 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-md">
                  <Database className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>24h кеш об’єктивного шару (Search COGS: $0)</span>
                </span>
              )}

              {result.promptInjectionFiltered && (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Захист від Prompt Injection активний: сторонні команди відфільтровано</span>
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPdfPreview}
            style={{ backgroundColor: brandColor, color: brandTextColor }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
          >
            <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Попередній перегляд і експорт PDF (6 слайдів)</span>
          </button>
        </div>
      </section>

      {/* Section A Label: Client-Facing Block */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
            A. Клієнтський блок (потрапляє у 6-слайдовий PDF)
          </h3>
          <span className="text-xs text-slate-500 tabular-nums">
            Згадок бренду: <strong className="text-slate-900">{mentionedCount} / {result.completedQueries}</strong>
          </span>
        </div>

        {/* Executive Pitch + UX/SEO core */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div>
            <h4 className="text-base font-semibold text-slate-900">
              Executive Pitch
            </h4>
            <p className="text-sm text-slate-700 leading-relaxed mt-2">
              {result.executivePitch}
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              UX/SEO-зріз ядра SitePulse AI
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {result.uxSeoSummary.map((metric) => {
                const statusColor =
                  metric.status === 'good'
                    ? 'text-emerald-700'
                    : metric.status === 'warning'
                      ? 'text-amber-700'
                      : 'text-red-700';
                const statusLabel =
                  metric.status === 'good'
                    ? 'Норма'
                    : metric.status === 'warning'
                      ? 'Потрібне покращення'
                      : 'Пріоритет';
                return (
                  <div
                    key={metric.label}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-1"
                  >
                    <div className="text-xs text-slate-500">{metric.label}</div>
                    <div className="text-base font-bold font-mono text-slate-900 tabular-nums">
                      {metric.value}
                    </div>
                    <div className={`text-[11px] font-semibold ${statusColor}`}>
                      {statusLabel}
                    </div>
                    <p className="text-[11px] text-slate-600 leading-snug pt-0.5">
                      {metric.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Robots.txt AI Bots + 5 Queries */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-3">
              <h4 className="text-base font-semibold text-slate-900">
                Доступ AI-ботів у robots.txt
              </h4>
              <span className="text-xs text-slate-500">
                4 основні краулери генеративного пошуку
              </span>
            </div>
            <p className="text-xs text-slate-600 mb-3">{result.robotsIssueSummary}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {result.aiBots.map((bot) => {
                const isAllowed = bot.status === 'allowed';
                const isBlocked = bot.status === 'blocked';
                return (
                  <div
                    key={bot.name}
                    className={`rounded-lg border p-3.5 space-y-1.5 ${
                      isBlocked
                        ? 'border-red-200 bg-red-50/60'
                        : isAllowed
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-amber-200 bg-amber-50/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                      <span className="font-mono text-xs font-semibold text-slate-900">
                        {bot.name}
                      </span>
                      <span
                        className={`text-[11px] font-semibold whitespace-nowrap ${
                          isBlocked
                            ? 'text-red-700'
                            : isAllowed
                              ? 'text-emerald-700'
                              : 'text-amber-800'
                        }`}
                      >
                        {isBlocked ? 'Заблоковано' : isAllowed ? 'Дозволено' : 'Обмежено'}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-slate-700">
                      {bot.operator} · {bot.directive}
                    </div>
                    <p className="text-[11px] text-slate-600 leading-snug">
                      {bot.note}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5 AI-Visibility Queries Table */}
          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-base font-semibold text-slate-900 mb-3">
              Контрольні запити AI-Visibility ({result.completedQueries} / {result.totalQueries})
            </h4>

            <div className="overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                    <th className="py-2.5 pr-3 w-8">#</th>
                    <th className="py-2.5 pr-4">Запит користувача</th>
                    <th className="py-2.5 pr-4 w-36">Бренд</th>
                    <th className="py-2.5">Конкуренти у відповіді</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {result.queries.map((q) => (
                    <tr key={q.id} className="align-top hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 pr-3 font-mono text-slate-500 tabular-nums">
                        {q.id}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-medium text-slate-900 leading-snug">
                          {q.prompt}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1 leading-snug">
                          {q.intent} · {q.snippet}
                        </div>
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        {q.status === 'unavailable' ? (
                          <span className="inline-flex items-center gap-1 text-amber-800 font-medium">
                            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Немає даних</span>
                          </span>
                        ) : q.brandMentioned ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Згадано</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-700 font-medium">
                            <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Не згадано</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 font-mono text-[11px] text-slate-700">
                        {q.status === 'unavailable'
                          ? 'Тайм-аут запиту'
                          : q.competitorsInAnswer.length > 0
                            ? q.competitorsInAnswer.join(', ')
                            : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Top 3 Gaps */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <h4 className="text-base font-semibold text-slate-900">
            Топ-3 ключові прогалини
          </h4>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {result.topGaps.map((gap) => {
              const severityLabel =
                gap.severity === 'critical'
                  ? 'Критично'
                  : gap.severity === 'high'
                    ? 'Високий пріоритет'
                    : 'Середній пріоритет';
              const severityColor =
                gap.severity === 'critical'
                  ? 'text-red-700'
                  : gap.severity === 'high'
                    ? 'text-amber-800'
                    : 'text-slate-600';
              return (
                <div
                  key={gap.id}
                  className="rounded-lg border border-slate-200 p-4 flex flex-col gap-2.5 bg-slate-50/50"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-semibold text-slate-500">
                      Прогалина 0{gap.id}
                    </span>
                    <span className={`font-semibold ${severityColor}`}>
                      {severityLabel}
                    </span>
                  </div>
                  <h5 className="text-sm font-semibold text-slate-900 leading-snug">
                    {gap.title}
                  </h5>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <strong className="font-semibold text-slate-800">Доказ: </strong>
                    {gap.evidence}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed mt-auto pt-2 border-t border-slate-200/80">
                    <strong className="font-semibold text-slate-800">Бізнес-вплив: </strong>
                    {gap.businessImpact}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 30-day Action Plan */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-base font-semibold text-slate-900">
              План дій на 30 днів
            </h4>
            <span className="text-xs text-slate-500">
              Покрокова дорожня карта впровадження
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {result.actionPlan.map((step) => (
              <div
                key={step.week}
                className="rounded-lg border border-slate-200 p-4 space-y-2 bg-white"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className="font-semibold"
                    style={{ color: brandColor }}
                  >
                    {step.week}
                  </span>
                  <span className="text-slate-500">{step.owner}</span>
                </div>
                <h5 className="text-sm font-semibold text-slate-900 leading-snug">
                  {step.title}
                </h5>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {step.outcome}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ROI Calculator */}
        <RoiCalculator
          inputs={roiInputs}
          outputs={roiOutputs}
          brandColor={brandColor}
          onChange={onRoiChange}
          onResetDefaults={onResetRoi}
        />
      </div>

      {/* Section B: Internal Agency Block (NOT in PDF) */}
      <section
        aria-labelledby="sales-talk-track-heading"
        className="rounded-xl border border-amber-300 bg-amber-50/70 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-amber-200">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-950 bg-amber-200/80 px-2.5 py-1 rounded-md">
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Тільки для менеджера — НЕ потрапляє в клієнтський PDF</span>
            </div>
            <h3
              id="sales-talk-track-heading"
              className="text-base font-semibold text-slate-900 pt-1"
            >
              Sales Talk Track для дзвінка з клієнтом
            </h3>
          </div>

          <button
            type="button"
            onClick={onCopyScript}
            className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {scriptCopied ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Скопійовано!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Скопіювати скрипт</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-amber-200 p-4 space-y-2">
            <div className="text-xs font-semibold text-amber-900">
              1. Хук для старту дзвінка
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {result.salesTalkTrack.hook}
            </p>
          </div>

          <div className="bg-white rounded-lg border border-amber-200 p-4 space-y-2">
            <div className="text-xs font-semibold text-amber-900">
              2. Відповідь на заперечення «навіщо GEO»
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {result.salesTalkTrack.objectionHandling}
            </p>
          </div>

          <div className="bg-white rounded-lg border border-amber-200 p-4 space-y-2">
            <div className="text-xs font-semibold text-amber-900">
              3. М’який CTA
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {result.salesTalkTrack.softCta}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
