import { useRef, useState } from 'react';
import {
  AlertTriangle,
  Play,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BRAND_COLOR_PRESETS,
  DEMO_PRESETS,
  FIELD_LIMITS,
  MAX_QUOTA,
} from '../data/presets';
import { AgencyProfile, AuditFormState, PresetId } from '../types/sitepulse';
import {
  getAccessibleTextColor,
  getAgencyInitials,
  getContrastRatio,
  getLogoContainerStyle,
  normalizeHex,
} from '../utils/color';
import { validateLogoFile } from '../utils/security';

interface SidebarPanelProps {
  agency: AgencyProfile;
  onUpdateAgency: (next: AgencyProfile) => void;
  form: AuditFormState;
  onUpdateForm: (next: AuditFormState) => void;
  activePreset: PresetId | null;
  onSelectPreset: (presetId: PresetId) => void;
  urlError: string | null;
  formError: string | null;
  injectionDetected: boolean;
  quotaRemaining: number;
  onResetQuota: () => void;
  isLoading: boolean;
  onSubmit: () => void;
  onResetAll: () => void;
}

/**
 * Estimates whether an uploaded PNG/WebP logo is predominantly light
 * using an offscreen canvas sample so we can render an adaptive dark backdrop.
 */
function detectIsLightLogo(dataUrl: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxSide = 64;
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(false);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let weightedLum = 0;
        let opaquePixels = 0;
        for (let i = 0; i < data.length; i += 4) {
          const alpha = data[i + 3];
          if (alpha > 40) {
            const lum = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
            weightedLum += lum;
            opaquePixels += 1;
          }
        }
        if (opaquePixels === 0) {
          resolve(false);
          return;
        }
        resolve(weightedLum / opaquePixels > 0.72);
      } catch {
        resolve(false);
      }
    };
    img.onerror = () => resolve(false);
    img.src = dataUrl;
  });
}

export function SidebarPanel({
  agency,
  onUpdateAgency,
  form,
  onUpdateForm,
  activePreset,
  onSelectPreset,
  urlError,
  formError,
  injectionDetected,
  quotaRemaining,
  onResetQuota,
  isLoading,
  onSubmit,
  onResetAll,
}: SidebarPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  const brandTextColor = getAccessibleTextColor(agency.brandColor);
  const contrastRatio = getContrastRatio(agency.brandColor, brandTextColor);
  const logoBackdrop = getLogoContainerStyle(agency.brandColor, agency.logoIsLight);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so selecting the same file again still triggers onChange
    e.target.value = '';
    if (!file) return;

    const validation = validateLogoFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });

    if (!validation.valid) {
      setLogoError(validation.error || 'Недопустимий файл логотипа.');
      return;
    }

    setLogoError(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (!result) return;
      const isLight = await detectIsLightLogo(result);
      onUpdateAgency({
        ...agency,
        logoDataUrl: result,
        logoFileName: file.name,
        logoIsLight: isLight,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCompetitorChange = (index: 0 | 1 | 2, value: string) => {
    const nextCompetitors: [string, string, string] = [...form.competitors] as [
      string,
      string,
      string,
    ];
    nextCompetitors[index] = value.slice(0, FIELD_LIMITS.competitor);
    onUpdateForm({ ...form, competitors: nextCompetitors });
  };

  return (
    <aside
      aria-label="Налаштування White-Label та параметри аудиту"
      className="space-y-4"
    >
      {/* White-Label Profile Block */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Профіль агентства (White-Label)
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Для PDF-звіту
          </span>
        </div>

        {/* Agency Name */}
        <div className="space-y-1.5">
          <label
            htmlFor="agency-name"
            className="block text-xs font-medium text-slate-700"
          >
            Назва агентства
          </label>
          <input
            id="agency-name"
            type="text"
            value={agency.name}
            maxLength={60}
            onChange={(e) => onUpdateAgency({ ...agency, name: e.target.value })}
            placeholder="Demo Digital Studio"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-500 transition-colors"
          />
        </div>

        {/* Logo Upload */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">
              Логотип (PNG / WebP до 2 МБ)
            </span>
            {agency.logoDataUrl && (
              <button
                type="button"
                onClick={() => {
                  onUpdateAgency({
                    ...agency,
                    logoDataUrl: null,
                    logoFileName: null,
                    logoIsLight: false,
                  });
                  setLogoError(null);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-red-700 hover:text-red-800"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" />
                <span>Прибрати</span>
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            id="agency-logo-input"
            type="file"
            accept=".png,.webp,.svg,image/png,image/webp,image/svg+xml"
            onChange={handleFileChange}
            className="sr-only"
          />

          <div className="flex items-center gap-3">
            <div
              className="w-20 h-12 rounded-lg border flex items-center justify-center p-1.5 shrink-0 overflow-hidden"
              style={{
                backgroundColor: logoBackdrop.backgroundColor,
                borderColor: logoBackdrop.borderColor,
              }}
              title={logoBackdrop.label}
            >
              {agency.logoDataUrl ? (
                <img
                  src={agency.logoDataUrl}
                  alt="Прев’ю логотипа агентства"
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <span
                  className="text-xs font-bold tracking-tight truncate px-1"
                  style={{ color: agency.logoIsLight ? '#FFFFFF' : '#0F172A' }}
                >
                  {getAgencyInitials(agency.name)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-dashed border-slate-300 rounded-lg transition-colors"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {agency.logoFileName ? agency.logoFileName : 'Завантажити логотип'}
              </span>
            </button>
          </div>

          {agency.logoDataUrl && (
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>{logoBackdrop.label}</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateAgency({ ...agency, logoIsLight: !agency.logoIsLight })
                }
                className="text-slate-700 underline underline-offset-2 hover:text-slate-900"
              >
                {agency.logoIsLight ? 'Зробити світлою' : 'Темна підкладка'}
              </button>
            </div>
          )}

          {logoError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 leading-snug"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
              <span>{logoError}</span>
            </div>
          )}
        </div>

        {/* Brand Color Picker */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="brand-color-picker"
              className="text-xs font-medium text-slate-700"
            >
              Бренд-колір
            </label>
            <span className="text-[11px] text-slate-500 font-mono tabular-nums">
              {agency.brandColor} · контраст {contrastRatio.toFixed(1)}:1
            </span>
          </div>

          <div className="flex items-center gap-2">
            {BRAND_COLOR_PRESETS.map((preset) => {
              const selected = agency.brandColor.toUpperCase() === preset.hex.toUpperCase();
              return (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => onUpdateAgency({ ...agency, brandColor: preset.hex })}
                  aria-label={`Обрати колір ${preset.name}`}
                  title={preset.name}
                  className={`w-7 h-7 rounded-lg transition-transform ${
                    selected
                      ? 'ring-2 ring-offset-2 ring-slate-900 scale-105'
                      : 'hover:scale-105 border border-slate-300'
                  }`}
                  style={{ backgroundColor: preset.hex }}
                />
              );
            })}

            <label
              htmlFor="brand-color-picker"
              className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 cursor-pointer"
            >
              <span>Свій</span>
              <input
                id="brand-color-picker"
                type="color"
                value={agency.brandColor}
                onChange={(e) =>
                  onUpdateAgency({
                    ...agency,
                    brandColor: normalizeHex(e.target.value, agency.brandColor),
                  })
                }
                className="w-7 h-7 rounded border border-slate-300 bg-white p-0.5 cursor-pointer"
              />
            </label>
          </div>

          <div
            className="rounded-lg px-3 py-1.5 text-[11px] font-medium flex items-center justify-between"
            style={{ backgroundColor: agency.brandColor, color: brandTextColor }}
          >
            <span className="truncate">{agency.name || 'Demo Digital Studio'}</span>
            <span className="opacity-90 whitespace-nowrap shrink-0 ml-2">
              {brandTextColor === '#FFFFFF' ? 'Світлий текст' : 'Темний текст'}
            </span>
          </div>
        </div>
      </section>

      {/* Preset Selector */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">
            Оберіть готовий демо-кейс (1 клік)
          </h2>
          <p className="text-[11px] text-slate-500 leading-snug">
            Усі компанії та домени .example є вигаданими демонстраційними прикладами
          </p>
        </div>
        <div className="space-y-2">
          {DEMO_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={isLoading}
                onClick={() => onSelectPreset(preset.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-2 disabled:opacity-60 ${
                  isActive
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900'
                }`}
              >
                <span className="text-xs font-semibold truncate">
                  {preset.buttonLabel}
                </span>
                <span
                  className={`font-mono text-[11px] shrink-0 ${
                    isActive ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {preset.sectorTag}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Audit Form */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Дані сайту клієнта
          </h2>
          <span
            className={`text-xs font-medium tabular-nums whitespace-nowrap ${
              quotaRemaining === 0 ? 'text-red-700' : 'text-slate-600'
            }`}
          >
            Залишилось: <strong className="text-slate-900">{quotaRemaining} / {MAX_QUOTA}</strong>
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
          className="space-y-3.5"
          noValidate
        >
          {/* Client URL */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="client-url" className="text-xs font-medium text-slate-700">
                URL клієнта <span className="text-red-600">*</span>
              </label>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                {form.url.length} / {FIELD_LIMITS.url}
              </span>
            </div>
            <input
              id="client-url"
              type="text"
              value={form.url}
              maxLength={FIELD_LIMITS.url}
              disabled={isLoading}
              onChange={(e) => onUpdateForm({ ...form, url: e.target.value })}
              placeholder="https://example.ua"
              className={`w-full px-3 py-2 text-sm font-mono rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 transition-colors disabled:bg-slate-50 ${
                urlError
                  ? 'border-red-400 focus:ring-red-200 focus:border-red-500'
                  : 'border-slate-300 focus:ring-slate-900/15 focus:border-slate-500'
              }`}
            />
            {urlError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 leading-snug mt-1"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
                <span>{urlError}</span>
              </div>
            )}
          </div>

          {/* Brand Name */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="client-brand" className="text-xs font-medium text-slate-700">
                Назва бренду <span className="text-red-600">*</span>
              </label>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                {form.brandName.length} / {FIELD_LIMITS.brandName}
              </span>
            </div>
            <input
              id="client-brand"
              type="text"
              value={form.brandName}
              maxLength={FIELD_LIMITS.brandName}
              disabled={isLoading}
              onChange={(e) => onUpdateForm({ ...form, brandName: e.target.value })}
              placeholder="Наприклад, МедКлініка Опора"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-500 transition-colors disabled:bg-slate-50"
            />
          </div>

          {/* Niche / City */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="client-niche" className="text-xs font-medium text-slate-700">
                Ніша / Місто <span className="text-red-600">*</span>
              </label>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                {form.nicheCity.length} / {FIELD_LIMITS.nicheCity}
              </span>
            </div>
            <input
              id="client-niche"
              type="text"
              value={form.nicheCity}
              maxLength={FIELD_LIMITS.nicheCity}
              disabled={isLoading}
              onChange={(e) => onUpdateForm({ ...form, nicheCity: e.target.value })}
              placeholder="Центр ортопедії та МРТ, Київ"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-500 transition-colors disabled:bg-slate-50"
            />
          </div>

          {/* 3 Competitors vertically */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              Конкуренти (3 домени)
            </span>
            <div className="space-y-2">
              {([0, 1, 2] as const).map((idx) => (
                <div key={idx}>
                  <label htmlFor={`competitor-${idx}`} className="sr-only">
                    Конкурент {idx + 1}
                  </label>
                  <input
                    id={`competitor-${idx}`}
                    type="text"
                    value={form.competitors[idx]}
                    maxLength={FIELD_LIMITS.competitor}
                    disabled={isLoading}
                    onChange={(e) => handleCompetitorChange(idx, e.target.value)}
                    placeholder={`Конкурент ${idx + 1} (наприклад, leader.ua)`}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-500 transition-colors disabled:bg-slate-50"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Traffic */}
          <div className="space-y-1">
            <label htmlFor="client-traffic" className="block text-xs font-medium text-slate-700">
              Орієнтовний місячний трафік (візитів/міс)
            </label>
            <input
              id="client-traffic"
              type="number"
              min={0}
              max={10000000}
              step={100}
              value={form.monthlyTraffic}
              disabled={isLoading}
              onChange={(e) => onUpdateForm({ ...form, monthlyTraffic: e.target.value })}
              placeholder="8500"
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-500 transition-colors disabled:bg-slate-50"
            />
          </div>

          {/* Manager Notes */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="manager-notes" className="text-xs font-medium text-slate-700">
                Нотатки менеджера
              </label>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                {form.notes.length} / {FIELD_LIMITS.notes}
              </span>
            </div>
            <textarea
              id="manager-notes"
              rows={3}
              value={form.notes}
              maxLength={FIELD_LIMITS.notes}
              disabled={isLoading}
              onChange={(e) => onUpdateForm({ ...form, notes: e.target.value })}
              placeholder="Пріоритети клієнта, послуги з найвищою маржею або фокус дзвінка..."
              className="w-full px-3 py-2 text-xs leading-relaxed rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-500 transition-colors resize-y disabled:bg-slate-50"
            />
            {injectionDetected && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800 leading-snug"
              >
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" aria-hidden="true" />
                <span>Захист від Prompt Injection активний: сторонні команди відфільтровано</span>
              </div>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 leading-snug"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          {quotaRemaining === 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 space-y-2">
              <p className="text-xs text-amber-900">
                Демо-ліміт 25/25 вичерпано. Скиньте локальну квоту, щоб продовжити тестування.
              </p>
              <button
                type="button"
                onClick={onResetQuota}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-950"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Скинути квоту до 25 / 25</span>
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="pt-1 space-y-2">
            <button
              type="submit"
              disabled={isLoading || quotaRemaining <= 0}
              style={
                !isLoading && quotaRemaining > 0
                  ? { backgroundColor: agency.brandColor, color: brandTextColor }
                  : undefined
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg shadow-sm transition-opacity hover:opacity-95 disabled:opacity-50 disabled:bg-slate-300 disabled:text-slate-600"
            >
              <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Згенерувати AI-Visibility Snapshot</span>
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={onResetAll}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Очистити форму / Новий аудит</span>
            </button>
          </div>
        </form>
      </section>
    </aside>
  );
}
