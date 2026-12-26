import { RoiInputs, RoiOutputs } from '../types/sitepulse';

function safeFiniteNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

/**
 * Deterministic ROI calculator with consistent rounding across Before/After/Delta
 * and strict protection against division by zero, NaN, and Infinity.
 */
export function calculateRoi(inputs: RoiInputs): RoiOutputs {
  const traffic = safeFiniteNonNegative(inputs.monthlyTraffic);
  const convPct = safeFiniteNonNegative(inputs.conversionRatePct);
  const closePct = safeFiniteNonNegative(inputs.closeRatePct);
  const aov = safeFiniteNonNegative(inputs.averageOrderValue);
  const liftPct = safeFiniteNonNegative(inputs.trafficLiftPct);
  const retainer = safeFiniteNonNegative(inputs.agencyRetainer);

  const projectedTraffic = traffic * (1 + liftPct / 100);

  // Round leads first so displayed delta always equals projected - current
  const currentLeads = Math.round((traffic * convPct) / 100);
  const projectedLeads = Math.round((projectedTraffic * convPct) / 100);
  const incrementalLeads = Math.max(0, projectedLeads - currentLeads);

  // Use consistent deal & revenue figures derived from rounded leads
  const currentDealsRaw = (currentLeads * closePct) / 100;
  const projectedDealsRaw = (projectedLeads * closePct) / 100;
  const currentDeals = Math.round(currentDealsRaw * 10) / 10;
  const projectedDeals = Math.round(projectedDealsRaw * 10) / 10;
  const incrementalDeals = Math.round((projectedDeals - currentDeals) * 10) / 10;

  const currentRevenue = Math.round(currentDealsRaw * aov);
  const projectedRevenue = Math.round(projectedDealsRaw * aov);
  const incrementalRevenue = Math.max(0, projectedRevenue - currentRevenue);

  const netMonthlyGain = incrementalRevenue - retainer;

  const roiMultiple =
    retainer > 0 && Number.isFinite(incrementalRevenue / retainer)
      ? Math.round((incrementalRevenue / retainer) * 100) / 100
      : null;

  const roiPercent =
    retainer > 0 && Number.isFinite((netMonthlyGain / retainer) * 100)
      ? Math.round((netMonthlyGain / retainer) * 100)
      : null;

  const paybackDays =
    incrementalRevenue > 0 && retainer > 0
      ? Math.max(1, Math.round((retainer / incrementalRevenue) * 30))
      : null;

  return {
    currentLeads,
    projectedLeads,
    incrementalLeads,
    currentDeals,
    projectedDeals,
    incrementalDeals,
    currentRevenue,
    projectedRevenue,
    incrementalRevenue,
    netMonthlyGain,
    roiMultiple,
    roiPercent,
    paybackDays,
    isBreakEven: retainer > 0 && incrementalRevenue >= retainer,
  };
}

export function formatCurrencyUsd(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  const sign = value < 0 ? '−' : '';
  return `${sign}$${Math.abs(Math.round(value)).toLocaleString('uk-UA')}`;
}

export function formatIntegerUk(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return Math.round(value).toLocaleString('uk-UA');
}

export function formatDecimalUk(value: number | null, decimals = 1): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return value.toLocaleString('uk-UA', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
