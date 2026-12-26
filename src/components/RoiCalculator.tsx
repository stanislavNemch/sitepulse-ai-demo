import { RoiInputs, RoiOutputs } from '../types/sitepulse';
import {
  formatCurrencyUsd,
  formatDecimalUk,
  formatIntegerUk,
} from '../utils/roi';

interface RoiCalculatorProps {
  inputs: RoiInputs;
  outputs: RoiOutputs;
  brandColor: string;
  onChange: (next: RoiInputs) => void;
  onResetDefaults: () => void;
}

export function RoiCalculator({
  inputs,
  outputs,
  brandColor,
  onChange,
  onResetDefaults,
}: RoiCalculatorProps) {
  const updateField = <K extends keyof RoiInputs>(key: K, value: number) => {
    const safe = Number.isFinite(value) && value >= 0 ? value : 0;
    onChange({ ...inputs, [key]: safe });
  };

  const handleRetainerInput = (raw: string) => {
    if (raw.trim() === '') {
      updateField('agencyRetainer', 0);
      return;
    }
    const parsed = Number(raw.replace(/[^\d.]/g, ''));
    updateField('agencyRetainer', Number.isFinite(parsed) ? parsed : 0);
  };

  return (
    <section
      aria-labelledby="roi-calculator-heading"
      className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h3 id="roi-calculator-heading" className="text-base font-semibold text-slate-900">
            Інтерактивний ROI-калькулятор
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            100% детерміновані формули — зміни миттєво оновлюють слайд 5 у PDF
          </p>
        </div>
        <button
          type="button"
          onClick={onResetDefaults}
          className="self-start sm:self-center text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-2 whitespace-nowrap shrink-0"
        >
          Скинути значення кейсу
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="xl:col-span-7 space-y-4">
          {/* 1. Monthly Traffic */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="roi-traffic" className="font-medium text-slate-700">
                Місячний трафік (візитів)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatIntegerUk(inputs.monthlyTraffic)}
              </span>
            </div>
            <input
              id="roi-traffic"
              type="range"
              min={0}
              max={100000}
              step={500}
              value={Math.min(inputs.monthlyTraffic, 100000)}
              onChange={(e) => updateField('monthlyTraffic', Number(e.target.value))}
              className="sp-slider"
            />
          </div>

          {/* 2. Conversion Rate */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="roi-cr" className="font-medium text-slate-700">
                Поточна конверсія в заявку (%)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatDecimalUk(inputs.conversionRatePct, 1)}%
              </span>
            </div>
            <input
              id="roi-cr"
              type="range"
              min={0}
              max={10}
              step={0.1}
              value={inputs.conversionRatePct}
              onChange={(e) => updateField('conversionRatePct', Number(e.target.value))}
              className="sp-slider"
            />
          </div>

          {/* 3. Close Rate */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="roi-close" className="font-medium text-slate-700">
                Закриття заявок у продаж (Close Rate, %)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatIntegerUk(inputs.closeRatePct)}%
              </span>
            </div>
            <input
              id="roi-close"
              type="range"
              min={0}
              max={100}
              step={1}
              value={inputs.closeRatePct}
              onChange={(e) => updateField('closeRatePct', Number(e.target.value))}
              className="sp-slider"
            />
          </div>

          {/* 4. Average Order Value */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="roi-aov" className="font-medium text-slate-700">
                Середній чек ($)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatCurrencyUsd(inputs.averageOrderValue)}
              </span>
            </div>
            <input
              id="roi-aov"
              type="range"
              min={0}
              max={10000}
              step={5}
              value={Math.min(inputs.averageOrderValue, 10000)}
              onChange={(e) => updateField('averageOrderValue', Number(e.target.value))}
              className="sp-slider"
            />
          </div>

          {/* 5. Expected Traffic Lift */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <label htmlFor="roi-lift" className="font-medium text-slate-700">
                Очікуваний приріст трафіку (%)
              </label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                +{formatIntegerUk(inputs.trafficLiftPct)}%
              </span>
            </div>
            <input
              id="roi-lift"
              type="range"
              min={0}
              max={150}
              step={5}
              value={inputs.trafficLiftPct}
              onChange={(e) => updateField('trafficLiftPct', Number(e.target.value))}
              className="sp-slider"
            />
          </div>

          {/* Editable Retainer Field */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-t border-slate-100">
            <label htmlFor="roi-retainer" className="text-xs font-medium text-slate-700">
              Ретейнер агентства ($/міс)
            </label>
            <div className="relative w-full sm:w-44">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400 font-mono">
                $
              </span>
              <input
                id="roi-retainer"
                type="number"
                min={0}
                max={100000}
                step={100}
                value={inputs.agencyRetainer}
                onChange={(e) => handleRetainerInput(e.target.value)}
                className="w-full pl-7 pr-3 py-1.5 text-sm font-mono font-semibold tabular-nums rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15"
              />
            </div>
          </div>
        </div>

        {/* Summary Output Column */}
        <div className="xl:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <div>
              <div className="text-[11px] font-medium text-slate-500">
                Прогноз додаткової виручки / міс
              </div>
              <div
                className="text-2xl sm:text-3xl font-bold font-mono tabular-nums mt-0.5"
                style={{ color: brandColor }}
              >
                {outputs.incrementalRevenue > 0
                  ? `+${formatCurrencyUsd(outputs.incrementalRevenue)}`
                  : '$0'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200">
              <div>
                <div className="text-[11px] text-slate-500">Заявки (До → Після)</div>
                <div className="text-sm font-semibold font-mono text-slate-900 tabular-nums mt-0.5">
                  {formatIntegerUk(outputs.currentLeads)} → {formatIntegerUk(outputs.projectedLeads)}
                </div>
                <div className="text-[11px] text-emerald-700 font-medium tabular-nums">
                  +{formatIntegerUk(outputs.incrementalLeads)} заявок
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-500">Угоди (До → Після)</div>
                <div className="text-sm font-semibold font-mono text-slate-900 tabular-nums mt-0.5">
                  {formatDecimalUk(outputs.currentDeals, 1)} → {formatDecimalUk(outputs.projectedDeals, 1)}
                </div>
                <div className="text-[11px] text-emerald-700 font-medium tabular-nums">
                  +{formatDecimalUk(outputs.incrementalDeals, 1)} продажів
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200">
              <div>
                <div className="text-[11px] text-slate-500">Повернення (ROAS / ROI)</div>
                <div className="text-sm font-semibold font-mono text-slate-900 tabular-nums mt-0.5">
                  {outputs.roiMultiple === null ? '—' : `${formatDecimalUk(outputs.roiMultiple, 2)}x`}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  {outputs.roiPercent === null
                    ? '—'
                    : `ROI: ${outputs.roiPercent > 0 ? '+' : ''}${formatIntegerUk(outputs.roiPercent)}%`}
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-500">Окупність ретейнера</div>
                <div className="text-sm font-semibold font-mono text-slate-900 tabular-nums mt-0.5">
                  {outputs.paybackDays === null ? '—' : `~${outputs.paybackDays} дн.`}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  Чистий ефект: {formatCurrencyUsd(outputs.netMonthlyGain)}
                </div>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed pt-3 border-t border-slate-200">
            Оцінка має модельний характер і базується на введених припущеннях щодо трафіку, конверсії, Close Rate та середнього чека. Не є гарантією комерційного результату.
          </p>
        </div>
      </div>
    </section>
  );
}
