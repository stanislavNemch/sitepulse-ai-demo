export type PresetId = 'medline' | 'kava' | 'lexguard';

export interface AgencyProfile {
  name: string;
  brandColor: string;
  logoDataUrl: string | null;
  logoFileName: string | null;
  logoIsLight: boolean;
}

export interface AuditFormState {
  url: string;
  brandName: string;
  nicheCity: string;
  competitors: [string, string, string];
  monthlyTraffic: string;
  notes: string;
}

export type BotAccessStatus = 'allowed' | 'blocked' | 'restricted';

export interface AiBotStatus {
  name: 'GPTBot' | 'ClaudeBot' | 'PerplexityBot' | 'Google-Extended';
  operator: string;
  status: BotAccessStatus;
  directive: string;
  note: string;
}

export type QueryOutcomeStatus = 'mentioned' | 'absent' | 'unavailable';

export interface AiVisibilityQuery {
  id: number;
  prompt: string;
  intent: string;
  brandMentioned: boolean;
  status: QueryOutcomeStatus;
  competitorsInAnswer: string[];
  snippet: string;
}

export interface UxSeoMetric {
  label: string;
  value: string;
  status: 'good' | 'warning' | 'critical';
  detail: string;
}

export interface VisibilityGap {
  id: number;
  title: string;
  severity: 'critical' | 'high' | 'medium';
  evidence: string;
  businessImpact: string;
}

export interface ActionPlanStep {
  week: string;
  title: string;
  owner: string;
  outcome: string;
}

export interface SalesTalkTrack {
  hook: string;
  objectionHandling: string;
  softCta: string;
}

export interface SnapshotResult {
  requestId: number;
  domain: string;
  url: string;
  brandName: string;
  nicheCity: string;
  competitors: string[];
  analyzedAt: string;
  schemaType: string;
  isPartial: boolean;
  completedQueries: number;
  totalQueries: number;
  cacheHit: boolean;
  promptInjectionFiltered: boolean;
  executivePitch: string;
  uxSeoSummary: UxSeoMetric[];
  robotsIssueSummary: string;
  aiBots: AiBotStatus[];
  queries: AiVisibilityQuery[];
  topGaps: VisibilityGap[];
  actionPlan: ActionPlanStep[];
  salesTalkTrack: SalesTalkTrack;
  suggestedRoiDefaults: RoiInputs;
  presetId: PresetId | 'custom';
}

export interface RoiInputs {
  monthlyTraffic: number;
  conversionRatePct: number;
  closeRatePct: number;
  averageOrderValue: number;
  trafficLiftPct: number;
  agencyRetainer: number;
}

export interface RoiOutputs {
  currentLeads: number;
  projectedLeads: number;
  incrementalLeads: number;
  currentDeals: number;
  projectedDeals: number;
  incrementalDeals: number;
  currentRevenue: number;
  projectedRevenue: number;
  incrementalRevenue: number;
  netMonthlyGain: number;
  roiMultiple: number | null;
  roiPercent: number | null;
  paybackDays: number | null;
  isBreakEven: boolean;
}

export interface DemoPreset {
  id: PresetId;
  buttonLabel: string;
  sectorTag: string;
  form: AuditFormState;
  roiDefaults: RoiInputs;
}

export type PipelineStatus = 'idle' | 'loading' | 'success';

export interface PipelineNotice {
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
}
