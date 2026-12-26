import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Info,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';
import { ArchitectureModal } from './components/ArchitectureModal';
import { AuditResultsView } from './components/AuditResultsView';
import { OnboardingBanner } from './components/OnboardingBanner';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { PipelineLoader } from './components/PipelineLoader';
import { SidebarPanel } from './components/SidebarPanel';
import {
  CACHE_TTL_MS,
  DEFAULT_AGENCY_PROFILE,
  DEFAULT_ROI_INPUTS,
  DEMO_PRESETS,
  EMPTY_FORM,
  MAX_QUOTA,
} from './data/presets';
import {
  AgencyProfile,
  AuditFormState,
  PipelineNotice,
  PipelineStatus,
  PresetId,
  RoiInputs,
  SnapshotResult,
} from './types/sitepulse';
import { generateSnapshotReport } from './utils/reportGenerator';
import { calculateRoi } from './utils/roi';
import { sanitizeNotes, validateClientUrl } from './utils/security';

const QUOTA_STORAGE_KEY = 'sitepulse_demo_quota_v1';
const CACHE_STORAGE_KEY = 'sitepulse_demo_cache_v1';

type DomainCacheMap = Record<string, number>;

function loadQuota(): number {
  try {
    const raw = window.localStorage.getItem(QUOTA_STORAGE_KEY);
    if (raw === null) return MAX_QUOTA;
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed <= MAX_QUOTA) {
      return parsed;
    }
    return MAX_QUOTA;
  } catch {
    return MAX_QUOTA;
  }
}

function saveQuota(value: number): void {
  try {
    window.localStorage.setItem(QUOTA_STORAGE_KEY, String(value));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function loadDomainCache(): DomainCacheMap {
  try {
    const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as DomainCacheMap;
    if (!parsed || typeof parsed !== 'object') return {};
    const now = Date.now();
    const fresh: DomainCacheMap = {};
    for (const [domain, ts] of Object.entries(parsed)) {
      if (typeof ts === 'number' && now - ts < CACHE_TTL_MS) {
        fresh[domain] = ts;
      }
    }
    return fresh;
  } catch {
    return {};
  }
}

function saveDomainCache(cache: DomainCacheMap): void {
  try {
    window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export default function App() {
  const [bannerCollapsed, setBannerCollapsed] = useState(false);
  const [archModalOpen, setArchModalOpen] = useState(false);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);

  // Preserved across "Очистити форму / Новий аудит"
  const [agency, setAgency] = useState<AgencyProfile>(DEFAULT_AGENCY_PROFILE);
  const [quotaRemaining, setQuotaRemaining] = useState<number>(() => loadQuota());
  const [domainCache, setDomainCache] = useState<DomainCacheMap>(() => loadDomainCache());

  // Form & audit state
  const [activePreset, setActivePreset] = useState<PresetId | null>(null);
  const [form, setForm] = useState<AuditFormState>(EMPTY_FORM);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Pipeline state
  const [pipelineStatus, setPipelineStatus] = useState<PipelineStatus>('idle');
  const [pipelineStep, setPipelineStep] = useState<1 | 2 | 3>(1);
  const [loadingDomain, setLoadingDomain] = useState<string>('');
  const [snapshotResult, setSnapshotResult] = useState<SnapshotResult | null>(null);
  const [notice, setNotice] = useState<PipelineNotice | null>(null);

  // ROI calculator state
  const [roiInputs, setRoiInputs] = useState<RoiInputs>(DEFAULT_ROI_INPUTS);

  // Toast state
  const [scriptCopied, setScriptCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Refs for cancellation & stale-response protection
  const activeRequestIdRef = useRef<number>(0);
  const currentStepRef = useRef<1 | 2 | 3>(1);
  const quotaChargedForRequestRef = useRef<boolean>(false);
  const timersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const resultsTopRef = useRef<HTMLDivElement | null>(null);

  const sanitizedNotes = useMemo(() => sanitizeNotes(form.notes), [form.notes]);
  const roiOutputs = useMemo(() => calculateRoi(roiInputs), [roiInputs]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearTimers]);

  const updateQuota = useCallback((updater: (prev: number) => number) => {
    setQuotaRemaining((prev) => {
      const next = Math.max(0, Math.min(MAX_QUOTA, updater(prev)));
      saveQuota(next);
      return next;
    });
  }, []);

  const handleSelectPreset = (presetId: PresetId) => {
    const preset = DEMO_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);
    setForm({
      ...preset.form,
      competitors: [...preset.form.competitors] as [string, string, string],
    });
    setUrlError(null);
    setFormError(null);
    setNotice(null);
  };

  const handleFormChange = (next: AuditFormState) => {
    setForm(next);
    if (urlError && next.url !== form.url) {
      setUrlError(null);
    }
    if (formError) {
      setFormError(null);
    }
    if (activePreset) {
      const preset = DEMO_PRESETS.find((p) => p.id === activePreset);
      if (preset && next.url.trim() !== preset.form.url) {
        setActivePreset(null);
      }
    }
  };

  const handleLaunchAudit = () => {
    if (pipelineStatus === 'loading') return;

    setUrlError(null);
    setFormError(null);
    setNotice(null);

    const urlValidation = validateClientUrl(form.url);
    if (!urlValidation.valid) {
      setUrlError(urlValidation.error || 'Некоректний URL сайту.');
      return;
    }

    if (!form.brandName.trim()) {
      setFormError('Вкажіть назву бренду клієнта (обов’язкове поле).');
      return;
    }

    if (!form.nicheCity.trim()) {
      setFormError('Вкажіть нішу та місто клієнта (обов’язкове поле).');
      return;
    }

    if (quotaRemaining <= 0) {
      setFormError('Демо-ліміт вичерпано. Скиньте локальну квоту, щоб продовжити.');
      return;
    }

    // Reserve quota atomically for this run
    const requestId = activeRequestIdRef.current + 1;
    activeRequestIdRef.current = requestId;
    currentStepRef.current = 1;
    quotaChargedForRequestRef.current = true;

    const existingCacheTs = domainCache[urlValidation.domain];
    const isCacheHit =
      typeof existingCacheTs === 'number' && Date.now() - existingCacheTs < CACHE_TTL_MS;

    const promptCheck = sanitizeNotes(form.notes);

    updateQuota((prev) => prev - 1);
    setSnapshotResult(null);
    setLoadingDomain(urlValidation.domain);
    setPipelineStep(1);
    setPipelineStatus('loading');
    resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    clearTimers();

    // Step 1 -> Step 2 (900ms)
    const t1 = window.setTimeout(() => {
      if (activeRequestIdRef.current !== requestId) return;
      currentStepRef.current = 2;
      setPipelineStep(2);
    }, 900);

    // Step 2 -> Step 3 (1850ms)
    const t2 = window.setTimeout(() => {
      if (activeRequestIdRef.current !== requestId) return;
      currentStepRef.current = 3;
      setPipelineStep(3);
    }, 1850);

    // Finish (2700ms)
    const t3 = window.setTimeout(() => {
      if (activeRequestIdRef.current !== requestId) return;

      const generated = generateSnapshotReport({
        requestId,
        normalizedUrl: urlValidation.normalizedUrl,
        domain: urlValidation.domain,
        form,
        cacheHit: isCacheHit,
        promptInjectionFiltered: promptCheck.injectionDetected,
      });

      // Record domain in 24h local objective cache
      setDomainCache((prev) => {
        const next = { ...prev, [urlValidation.domain]: Date.now() };
        saveDomainCache(next);
        return next;
      });

      setSnapshotResult(generated);
      setRoiInputs(generated.suggestedRoiDefaults);
      setPipelineStatus('success');
      quotaChargedForRequestRef.current = false;
      clearTimers();
      resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

      if (isCacheHit) {
        setNotice({
          type: 'info',
          message: '24h кеш об’єктивного шару (Search COGS: $0) — використано збережений зріз домену.',
        });
      } else if (generated.isPartial) {
        setNotice({
          type: 'warning',
          message: 'Partial Success: отримано 4 із 5 контрольних запитів AI-Visibility.',
        });
      }
    }, 2700);

    timersRef.current = [t1, t2, t3];
  };

  const handleCancelAudit = () => {
    const stepAtCancel = currentStepRef.current;
    // Increment requestId so any in-flight callback is permanently ignored
    activeRequestIdRef.current += 1;
    clearTimers();
    setPipelineStatus('idle');
    setSnapshotResult(null);
    setLoadingDomain('');

    if (stepAtCancel === 1 && quotaChargedForRequestRef.current) {
      updateQuota((prev) => prev + 1);
      quotaChargedForRequestRef.current = false;
      setNotice({
        type: 'success',
        message: 'Скасовано до етапу AI-запитів: кредит повернено',
      });
    } else {
      quotaChargedForRequestRef.current = false;
      setNotice({
        type: 'info',
        message: 'Генерацію скасовано: екран очищено, застарілий результат проігноровано.',
      });
    }
  };

  const handleResetAll = () => {
    activeRequestIdRef.current += 1;
    clearTimers();
    quotaChargedForRequestRef.current = false;
    setPipelineStatus('idle');
    setActivePreset(null);
    setForm({
      ...EMPTY_FORM,
      competitors: ['', '', ''],
    });
    setSnapshotResult(null);
    setUrlError(null);
    setFormError(null);
    setNotice(null);
    setRoiInputs(DEFAULT_ROI_INPUTS);
    setPdfModalOpen(false);
    // Agency profile (name, logo, brandColor) and quotaRemaining are intentionally preserved!
    showToast('Форму й звіт очищено. Профіль агентства та квоту збережено.');
  };

  const handleResetQuota = () => {
    updateQuota(() => MAX_QUOTA);
    showToast(`Локальну квоту скинуто до ${MAX_QUOTA} / ${MAX_QUOTA}`);
  };

  const handleResetRoiToCaseDefaults = () => {
    if (snapshotResult) {
      setRoiInputs(snapshotResult.suggestedRoiDefaults);
    } else {
      setRoiInputs(DEFAULT_ROI_INPUTS);
    }
  };

  const handleCopySalesScript = async () => {
    if (!snapshotResult) return;
    const text = [
      `Sales Talk Track — ${snapshotResult.brandName} (${snapshotResult.domain})`,
      '',
      `1. Хук для старту дзвінка:\n${snapshotResult.salesTalkTrack.hook}`,
      '',
      `2. Відповідь на заперечення:\n${snapshotResult.salesTalkTrack.objectionHandling}`,
      '',
      `3. М’який CTA:\n${snapshotResult.salesTalkTrack.softCta}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setScriptCopied(true);
    showToast('Скрипт дзвінка скопійовано в буфер обміну');
    window.setTimeout(() => setScriptCopied(false), 2000);
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F6F8FA] text-[#0F172A]"
      style={{ '--sp-brand': agency.brandColor } as React.CSSProperties}
    >
      {/* Top Bar Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
              style={{ backgroundColor: agency.brandColor }}
              aria-hidden="true"
            >
              SP
            </span>
            <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              SitePulse AI
            </span>
            <span className="hidden md:inline text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="hidden md:inline text-sm text-slate-500 truncate">
              Presale Pitch &amp; AI-Visibility Studio
            </span>
          </div>

          <button
            type="button"
            onClick={() => setArchModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Layers className="w-4 h-4 shrink-0 text-slate-600" aria-hidden="true" />
            <span>Про архітектуру MVP</span>
          </button>
        </div>
      </header>

      {/* Collapsible Welcome Onboarding Banner */}
      <OnboardingBanner
        collapsed={bannerCollapsed}
        onToggleCollapse={() => setBannerCollapsed((prev) => !prev)}
      />

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* Left Panel */}
          <div className="w-full lg:w-[390px] xl:w-[410px] shrink-0">
            <SidebarPanel
              agency={agency}
              onUpdateAgency={setAgency}
              form={form}
              onUpdateForm={handleFormChange}
              activePreset={activePreset}
              onSelectPreset={handleSelectPreset}
              urlError={urlError}
              formError={formError}
              injectionDetected={sanitizedNotes.injectionDetected}
              quotaRemaining={quotaRemaining}
              onResetQuota={handleResetQuota}
              isLoading={pipelineStatus === 'loading'}
              onSubmit={handleLaunchAudit}
              onResetAll={handleResetAll}
            />
          </div>

          {/* Right Panel */}
          <div ref={resultsTopRef} className="flex-1 w-full min-w-0 space-y-4 scroll-mt-20">
            {notice && (
              <div
                role="status"
                className={`rounded-xl border px-4 py-3 flex items-start justify-between gap-3 text-xs sm:text-sm ${
                  notice.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : notice.type === 'warning'
                      ? 'border-amber-200 bg-amber-50 text-amber-900'
                      : 'border-sky-200 bg-sky-50 text-sky-900'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {notice.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <span>{notice.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  className="p-0.5 rounded hover:bg-black/5 shrink-0"
                  aria-label="Закрити сповіщення"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {pipelineStatus === 'loading' ? (
              <PipelineLoader
                currentStep={pipelineStep}
                domain={loadingDomain}
                brandColor={agency.brandColor}
                onCancel={handleCancelAudit}
              />
            ) : snapshotResult ? (
              <AuditResultsView
                result={snapshotResult}
                brandColor={agency.brandColor}
                roiInputs={roiInputs}
                roiOutputs={roiOutputs}
                onRoiChange={setRoiInputs}
                onResetRoi={handleResetRoiToCaseDefaults}
                onOpenPdfPreview={() => setPdfModalOpen(true)}
                onCopyScript={handleCopySalesScript}
                scriptCopied={scriptCopied}
              />
            ) : (
              /* Empty State */
              <section className="bg-white rounded-xl border border-slate-200 p-8 sm:p-12 lg:p-16 text-center flex flex-col items-center justify-center min-h-[460px]">
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 mb-5">
                  <Compass className="w-6 h-6" aria-hidden="true" />
                </div>
                <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 max-w-lg text-balance">
                  Кабінет агентства готовий до першого аудиту
                </h1>
                <p className="text-sm text-slate-600 mt-3 max-w-md leading-relaxed">
                  Оберіть готовий демо-кейс ліворуч або введіть дані сайту, щоб сформувати AI-Visibility Snapshot.
                </p>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
                  {DEMO_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      <span>{preset.buttonLabel}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      {/* Architecture MVP Modal */}
      <ArchitectureModal
        open={archModalOpen}
        onClose={() => setArchModalOpen(false)}
        quotaRemaining={quotaRemaining}
        onResetQuota={handleResetQuota}
      />

      {/* 6-Slide PDF Preview & Export Modal */}
      {snapshotResult && (
        <PdfPreviewModal
          open={pdfModalOpen}
          onClose={() => setPdfModalOpen(false)}
          result={snapshotResult}
          agency={agency}
          roiInputs={roiInputs}
          roiOutputs={roiOutputs}
          onDownloadSuccess={() =>
            showToast('6-слайдовий White-Label PDF завантажено (0 списань квоти)')
          }
        />
      )}

      {/* Toast confirmation */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-lg text-xs font-medium flex items-center gap-2 max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
