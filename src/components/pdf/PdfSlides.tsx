import React from 'react';
import { PDF_LEGAL_DISCLAIMER } from '../../data/presets';
import { AgencyProfile, RoiInputs, RoiOutputs, SnapshotResult } from '../../types/sitepulse';
import {
  getAccessibleTextColor,
  getAgencyInitials,
  getLogoContainerStyle,
  hexToRgba,
  mixWithWhite,
  normalizeHex,
} from '../../utils/color';
import {
  formatCurrencyUsd,
  formatDecimalUk,
  formatIntegerUk,
} from '../../utils/roi';

export const SLIDE_WIDTH = 1123;
export const SLIDE_HEIGHT = 794;

export interface PdfSlideProps {
  slideNumber: 1 | 2 | 3 | 4 | 5 | 6;
  result: SnapshotResult;
  agency: AgencyProfile;
  roiInputs: RoiInputs;
  roiOutputs: RoiOutputs;
}

const FONT_STACK = "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif";
const MONO_STACK = "'JetBrains Mono', ui-monospace, Menlo, monospace";

function SlideShell({
  slideNumber,
  agency,
  result,
  title,
  subtitle,
  children,
}: {
  slideNumber: number;
  agency: AgencyProfile;
  result: SnapshotResult;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const brand = normalizeHex(agency.brandColor);
  const logoBackdrop = getLogoContainerStyle(brand, agency.logoIsLight);

  return (
    <div
      style={{
        width: `${SLIDE_WIDTH}px`,
        height: `${SLIDE_HEIGHT}px`,
        backgroundColor: '#FFFFFF',
        color: '#0F172A',
        fontFamily: FONT_STACK,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Top thin brand stripe */}
      <div style={{ height: '6px', width: '100%', backgroundColor: brand, flexShrink: 0 }} />

      {/* Header */}
      <div
        style={{
          padding: '22px 48px 14px 48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #E2E8F0',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              height: '34px',
              minWidth: '34px',
              padding: '0 8px',
              borderRadius: '6px',
              border: `1px solid ${logoBackdrop.borderColor}`,
              backgroundColor: logoBackdrop.backgroundColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {agency.logoDataUrl ? (
              <img
                src={agency.logoDataUrl}
                alt={agency.name}
                style={{ maxHeight: '24px', maxWidth: '110px', objectFit: 'contain' }}
              />
            ) : (
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: agency.logoIsLight ? '#FFFFFF' : '#0F172A',
                }}
              >
                {getAgencyInitials(agency.name)}
              </span>
            )}
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A' }}>
              {agency.name || 'Demo Digital Studio'}
            </div>
            <div style={{ fontSize: '11px', color: '#64748B' }}>
              {result.brandName} · {result.domain}
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, color: brand }}>
            Слайд {slideNumber} з 6
          </div>
          <div style={{ fontSize: '10px', color: '#64748B', marginTop: '2px' }}>
            Демо-звіт SitePulse AI · {result.analyzedAt}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div
        style={{
          flex: 1,
          padding: '24px 48px 18px 48px',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        {title && (
          <div style={{ marginBottom: '18px' }}>
            <h2
              style={{
                fontSize: '26px',
                fontWeight: 700,
                color: '#0F172A',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              {title}
            </h2>
            {subtitle && (
              <p style={{ fontSize: '13px', color: '#475569', margin: '5px 0 0 0' }}>
                {subtitle}
              </p>
            )}
          </div>
        )}
        {children}
      </div>

      {/* Footer Legal Disclaimer */}
      <div
        style={{
          padding: '12px 48px 16px 48px',
          borderTop: '1px solid #E2E8F0',
          backgroundColor: '#F8FAFC',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px',
          flexShrink: 0,
        }}
      >
        <p style={{ fontSize: '9.5px', lineHeight: 1.4, color: '#64748B', margin: 0 }}>
          {PDF_LEGAL_DISCLAIMER}
        </p>
        <span
          style={{
            fontSize: '10px',
            fontWeight: 600,
            color: '#475569',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
        >
          {slideNumber} / 6
        </span>
      </div>
    </div>
  );
}

/**
 * Pure hex/rgb-styled A4 landscape PDF slide (1123x794) guaranteed to render
 * cleanly with html2canvas under Tailwind v4 (zero oklch() CSS colors).
 */
export function PdfSlide({
  slideNumber,
  result,
  agency,
  roiInputs,
  roiOutputs,
}: PdfSlideProps) {
  const brand = normalizeHex(agency.brandColor);
  const brandText = getAccessibleTextColor(brand);
  const brandSoft = mixWithWhite(brand, 0.92);
  const brandBorder = hexToRgba(brand, 0.25);
  const logoBackdrop = getLogoContainerStyle(brand, agency.logoIsLight);
  const mentionedCount = result.queries.filter((q) => q.brandMentioned).length;

  // SLIDE 1: Cover
  if (slideNumber === 1) {
    return (
      <div
        style={{
          width: `${SLIDE_WIDTH}px`,
          height: `${SLIDE_HEIGHT}px`,
          backgroundColor: '#FFFFFF',
          color: '#0F172A',
          fontFamily: FONT_STACK,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            flex: 1,
            backgroundColor: brand,
            color: brandText,
            padding: '56px 64px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Top Agency Row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div
                style={{
                  height: '56px',
                  minWidth: '56px',
                  padding: '0 14px',
                  borderRadius: '10px',
                  backgroundColor: logoBackdrop.backgroundColor,
                  border: `1px solid ${logoBackdrop.borderColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {agency.logoDataUrl ? (
                  <img
                    src={agency.logoDataUrl}
                    alt={agency.name}
                    style={{ maxHeight: '38px', maxWidth: '160px', objectFit: 'contain' }}
                  />
                ) : (
                  <span
                    style={{
                      fontSize: '18px',
                      fontWeight: 700,
                      color: agency.logoIsLight ? '#FFFFFF' : '#0F172A',
                    }}
                  >
                    {getAgencyInitials(agency.name)}
                  </span>
                )}
              </div>
              <div>
                <div style={{ fontSize: '20px', fontWeight: 700 }}>{agency.name || 'Demo Digital Studio'}</div>
                <div style={{ fontSize: '13px', opacity: 0.85 }}>White-Label Presale Audit</div>
              </div>
            </div>

            <div
              style={{
                fontSize: '12px',
                fontWeight: 600,
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor:
                  brandText === '#FFFFFF'
                    ? 'rgba(255,255,255,0.16)'
                    : 'rgba(15,23,42,0.12)',
              }}
            >
              Демо-звіт SitePulse AI
            </div>
          </div>

          {/* Center Title Block */}
          <div style={{ maxWidth: '820px' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, opacity: 0.88, marginBottom: '14px' }}>
              AI-Visibility Snapshot &amp; Прогноз ROI
            </div>
            <h1
              style={{
                fontSize: '54px',
                fontWeight: 700,
                lineHeight: 1.08,
                letterSpacing: '-0.03em',
                margin: 0,
              }}
            >
              {result.brandName}
            </h1>
            <p
              style={{
                fontSize: '22px',
                margin: '16px 0 0 0',
                opacity: 0.9,
                fontFamily: MONO_STACK,
              }}
            >
              {result.domain}
            </p>
            <p style={{ fontSize: '17px', margin: '12px 0 0 0', opacity: 0.86 }}>
              {result.nicheCity}
            </p>
          </div>

          {/* Bottom Meta */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              paddingTop: '24px',
              borderTop:
                brandText === '#FFFFFF'
                  ? '1px solid rgba(255,255,255,0.22)'
                  : '1px solid rgba(15,23,42,0.2)',
            }}
          >
            <div style={{ display: 'flex', gap: '48px' }}>
              <div>
                <div style={{ fontSize: '11px', opacity: 0.78 }}>Дата зрізу</div>
                <div style={{ fontSize: '15px', fontWeight: 600, marginTop: '4px' }}>
                  {result.analyzedAt}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', opacity: 0.78 }}>Статус зрізу</div>
                <div style={{ fontSize: '15px', fontWeight: 600, marginTop: '4px' }}>
                  {result.isPartial
                    ? `Partial Success (${result.completedQueries}/${result.totalQueries})`
                    : `Повний (${result.completedQueries}/${result.totalQueries})`}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', opacity: 0.78 }}>Конкуренти</div>
                <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '4px', fontFamily: MONO_STACK }}>
                  {result.competitors.slice(0, 3).join(' · ')}
                </div>
              </div>
            </div>

            <div style={{ fontSize: '12px', fontWeight: 600, opacity: 0.85 }}>
              Слайд 1 / 6
            </div>
          </div>
        </div>

        {/* Cover Footer Disclaimer */}
        <div
          style={{
            padding: '16px 64px',
            backgroundColor: '#F8FAFC',
            borderTop: '1px solid #E2E8F0',
          }}
        >
          <p style={{ fontSize: '10px', lineHeight: 1.45, color: '#64748B', margin: 0 }}>
            {PDF_LEGAL_DISCLAIMER}
          </p>
        </div>
      </div>
    );
  }

  // SLIDE 2: Executive Pitch & UX/SEO Snapshot
  if (slideNumber === 2) {
    return (
      <SlideShell
        slideNumber={2}
        agency={agency}
        result={result}
        title="Executive Pitch та UX/SEO-зріз"
        subtitle={`Стисле резюме поточного стану ${result.domain} на основі ядра SitePulse AI`}
      >
        <div
          style={{
            backgroundColor: brandSoft,
            border: `1px solid ${brandBorder}`,
            borderRadius: '12px',
            padding: '26px 30px',
            marginBottom: '26px',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: 700, color: brand, marginBottom: '10px' }}>
            Головний висновок для керівника
          </div>
          <p style={{ fontSize: '16px', lineHeight: 1.6, color: '#0F172A', margin: 0 }}>
            {result.executivePitch}
          </p>
        </div>

        <div style={{ fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '12px' }}>
          Технічний UX/SEO-зріз (реюз ядра платформи ADR-01)
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '16px',
            marginBottom: '26px',
          }}
        >
          {result.uxSeoSummary.map((m) => {
            const color =
              m.status === 'good' ? '#15803D' : m.status === 'warning' ? '#B45309' : '#B91C1C';
            const bg =
              m.status === 'good' ? '#F0FDF4' : m.status === 'warning' ? '#FFFBEB' : '#FEF2F2';
            const border =
              m.status === 'good' ? '#BBF7D0' : m.status === 'warning' ? '#FDE68A' : '#FECACA';
            const label =
              m.status === 'good' ? 'Норма' : m.status === 'warning' ? 'Покращити' : 'Пріоритет';
            return (
              <div
                key={m.label}
                style={{
                  border: `1px solid ${border}`,
                  backgroundColor: bg,
                  borderRadius: '10px',
                  padding: '18px',
                }}
              >
                <div style={{ fontSize: '12px', color: '#475569' }}>{m.label}</div>
                <div
                  style={{
                    fontSize: '24px',
                    fontWeight: 700,
                    color: '#0F172A',
                    fontFamily: MONO_STACK,
                    marginTop: '6px',
                  }}
                >
                  {m.value}
                </div>
                <div style={{ fontSize: '11px', fontWeight: 700, color, marginTop: '4px' }}>
                  {label}
                </div>
                <p style={{ fontSize: '11.5px', lineHeight: 1.45, color: '#334155', margin: '10px 0 0 0' }}>
                  {m.detail}
                </p>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 'auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '16px',
            borderTop: '1px solid #E2E8F0',
            paddingTop: '18px',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', color: '#64748B' }}>Поточні згадки бренду</div>
            <div style={{ fontSize: '22px', fontWeight: 700, color: '#0F172A', fontFamily: MONO_STACK, marginTop: '4px' }}>
              {mentionedCount} із {result.completedQueries}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748B' }}>Рекомендована Schema.org</div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A', fontFamily: MONO_STACK, marginTop: '8px' }}>
              {result.schemaType}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#64748B' }}>Порівнювані конкуренти</div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#334155', fontFamily: MONO_STACK, marginTop: '8px' }}>
              {result.competitors.join(', ')}
            </div>
          </div>
        </div>
      </SlideShell>
    );
  }

  // SLIDE 3: Robots.txt AI Bots & 5 Queries
  if (slideNumber === 3) {
    return (
      <SlideShell
        slideNumber={3}
        agency={agency}
        result={result}
        title="Доступ AI-ботів у robots.txt та 5 контрольних запитів"
        subtitle={result.robotsIssueSummary}
      >
        {/* 4 AI bots */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          {result.aiBots.map((bot) => {
            const isBlocked = bot.status === 'blocked';
            const isAllowed = bot.status === 'allowed';
            const bg = isBlocked ? '#FEF2F2' : isAllowed ? '#F0FDF4' : '#FFFBEB';
            const border = isBlocked ? '#FECACA' : isAllowed ? '#BBF7D0' : '#FDE68A';
            const color = isBlocked ? '#B91C1C' : isAllowed ? '#15803D' : '#B45309';
            const statusText = isBlocked ? 'Заблоковано' : isAllowed ? 'Дозволено' : 'Обмежено';
            return (
              <div
                key={bot.name}
                style={{
                  border: `1px solid ${border}`,
                  backgroundColor: bg,
                  borderRadius: '8px',
                  padding: '12px 14px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 700, fontFamily: MONO_STACK, color: '#0F172A' }}>
                    {bot.name}
                  </span>
                  <span style={{ fontSize: '10.5px', fontWeight: 700, color }}>{statusText}</span>
                </div>
                <div style={{ fontSize: '10.5px', color: '#475569', fontFamily: MONO_STACK, marginTop: '4px' }}>
                  {bot.operator} · {bot.directive}
                </div>
              </div>
            );
          })}
        </div>

        {/* 5 queries table */}
        <div style={{ border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                <th style={{ padding: '10px 14px', fontSize: '11px', fontWeight: 700, color: '#475569', width: '36px' }}>#</th>
                <th style={{ padding: '10px 14px', fontSize: '11px', fontWeight: 700, color: '#475569' }}>Контрольний запит</th>
                <th style={{ padding: '10px 14px', fontSize: '11px', fontWeight: 700, color: '#475569', width: '140px' }}>Бренд</th>
                <th style={{ padding: '10px 14px', fontSize: '11px', fontWeight: 700, color: '#475569', width: '250px' }}>Конкуренти у відповіді</th>
              </tr>
            </thead>
            <tbody>
              {result.queries.map((q, idx) => {
                const isLast = idx === result.queries.length - 1;
                const statusColor =
                  q.status === 'unavailable'
                    ? '#B45309'
                    : q.brandMentioned
                      ? '#15803D'
                      : '#B91C1C';
                const statusLabel =
                  q.status === 'unavailable'
                    ? 'Немає даних'
                    : q.brandMentioned
                      ? '✓ Згадано'
                      : '✕ Не згадано';
                return (
                  <tr
                    key={q.id}
                    style={{
                      borderBottom: isLast ? 'none' : '1px solid #E2E8F0',
                      backgroundColor: idx % 2 === 1 ? '#FCFDFE' : '#FFFFFF',
                    }}
                  >
                    <td style={{ padding: '12px 14px', fontSize: '12px', fontFamily: MONO_STACK, color: '#64748B', verticalAlign: 'top' }}>
                      {q.id}
                    </td>
                    <td style={{ padding: '12px 14px', verticalAlign: 'top' }}>
                      <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0F172A', lineHeight: 1.35 }}>
                        {q.prompt}
                      </div>
                      <div style={{ fontSize: '10.5px', color: '#64748B', marginTop: '3px', lineHeight: 1.35 }}>
                        {q.intent} · {q.snippet}
                      </div>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: '12px', fontWeight: 700, color: statusColor, verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                      {statusLabel}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: '11px', fontFamily: MONO_STACK, color: '#334155', verticalAlign: 'top' }}>
                      {q.status === 'unavailable'
                        ? 'Тайм-аут провайдера'
                        : q.competitorsInAnswer.join(', ') || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SlideShell>
    );
  }

  // SLIDE 4: Top-3 Gaps
  if (slideNumber === 4) {
    return (
      <SlideShell
        slideNumber={4}
        agency={agency}
        result={result}
        title="Топ-3 ключові прогалини"
        subtitle="Найбільші бар’єри, через які бренд втрачає рекомендації у AI-пошуку та органічній видачі"
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '20px',
            flex: 1,
          }}
        >
          {result.topGaps.map((gap) => {
            const sevLabel =
              gap.severity === 'critical'
                ? 'Критично'
                : gap.severity === 'high'
                  ? 'Високий пріоритет'
                  : 'Середній пріоритет';
            const sevBg =
              gap.severity === 'critical'
                ? '#FEF2F2'
                : gap.severity === 'high'
                  ? '#FFFBEB'
                  : '#F1F5F9';
            const sevColor =
              gap.severity === 'critical'
                ? '#B91C1C'
                : gap.severity === 'high'
                  ? '#B45309'
                  : '#475569';
            return (
              <div
                key={gap.id}
                style={{
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                  borderRadius: '12px',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <span
                      style={{
                        fontSize: '26px',
                        fontWeight: 700,
                        fontFamily: MONO_STACK,
                        color: brand,
                      }}
                    >
                      0{gap.id}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: '6px',
                        backgroundColor: sevBg,
                        color: sevColor,
                      }}
                    >
                      {sevLabel}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontSize: '18px',
                      fontWeight: 700,
                      color: '#0F172A',
                      lineHeight: 1.3,
                      margin: '0 0 18px 0',
                    }}
                  >
                    {gap.title}
                  </h3>

                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', marginBottom: '5px' }}>
                      ДОКАЗ ІЗ ЗРІЗУ
                    </div>
                    <p style={{ fontSize: '13.5px', lineHeight: 1.55, color: '#334155', margin: 0 }}>
                      {gap.evidence}
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    borderTop: '1px solid #CBD5E1',
                    paddingTop: '14px',
                    marginTop: '16px',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 700, color: brand, marginBottom: '5px' }}>
                    ВПЛИВ НА БІЗНЕС
                  </div>
                  <p style={{ fontSize: '13px', lineHeight: 1.5, color: '#0F172A', fontWeight: 500, margin: 0 }}>
                    {gap.businessImpact}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </SlideShell>
    );
  }

  // SLIDE 5: ROI Forecast (Live synced with calculator sliders)
  if (slideNumber === 5) {
    const kpiCards = [
      {
        label: 'Додаткова виручка / міс',
        value: roiOutputs.incrementalRevenue > 0 ? `+${formatCurrencyUsd(roiOutputs.incrementalRevenue)}` : '$0',
        sub: `До ${formatCurrencyUsd(roiOutputs.currentRevenue)} → Після ${formatCurrencyUsd(roiOutputs.projectedRevenue)}`,
        highlight: true,
      },
      {
        label: 'Заявки (До → Після)',
        value: `${formatIntegerUk(roiOutputs.currentLeads)} → ${formatIntegerUk(roiOutputs.projectedLeads)}`,
        sub: `Приріст: +${formatIntegerUk(roiOutputs.incrementalLeads)} заявок / міс`,
        highlight: false,
      },
      {
        label: 'Повернення (ROAS / ROI)',
        value: roiOutputs.roiMultiple === null ? '—' : `${formatDecimalUk(roiOutputs.roiMultiple, 2)}x`,
        sub:
          roiOutputs.roiPercent === null
            ? 'Задайте ретейнер > $0'
            : `ROI: ${roiOutputs.roiPercent > 0 ? '+' : ''}${formatIntegerUk(roiOutputs.roiPercent)}%`,
        highlight: false,
      },
      {
        label: 'Окупність ретейнера',
        value: roiOutputs.paybackDays === null ? '—' : `~${roiOutputs.paybackDays} дн.`,
        sub: `Ретейнер: ${formatCurrencyUsd(roiInputs.agencyRetainer)} / міс`,
        highlight: false,
      },
    ];

    return (
      <SlideShell
        slideNumber={5}
        agency={agency}
        result={result}
        title="Прогноз ROI та окупності ретейнера"
        subtitle="Сценарій розрахований детермінованою моделлю за актуальними параметрами клієнта"
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '16px',
            marginBottom: '26px',
          }}
        >
          {kpiCards.map((c) => (
            <div
              key={c.label}
              style={{
                borderRadius: '12px',
                padding: '20px',
                backgroundColor: c.highlight ? brand : '#F8FAFC',
                color: c.highlight ? brandText : '#0F172A',
                border: c.highlight ? 'none' : '1px solid #E2E8F0',
              }}
            >
              <div style={{ fontSize: '11.5px', opacity: c.highlight ? 0.88 : 0.72 }}>
                {c.label}
              </div>
              <div
                style={{
                  fontSize: '28px',
                  fontWeight: 700,
                  fontFamily: FONT_STACK,
                  fontVariantNumeric: 'tabular-nums',
                  marginTop: '10px',
                  letterSpacing: '-0.025em',
                }}
              >
                {c.value}
              </div>
              <div style={{ fontSize: '11.5px', opacity: c.highlight ? 0.88 : 0.75, marginTop: '8px' }}>
                {c.sub}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', flex: 1 }}>
          {/* Input assumptions */}
          <div
            style={{
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '22px 24px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginBottom: '14px' }}>
              Вхідні параметри моделі
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <tbody>
                {[
                  ['Місячний трафік', `${formatIntegerUk(roiInputs.monthlyTraffic)} візитів`],
                  ['Конверсія в заявку', `${formatDecimalUk(roiInputs.conversionRatePct, 1)}%`],
                  ['Закриття в продаж (Close Rate)', `${formatIntegerUk(roiInputs.closeRatePct)}%`],
                  ['Середній чек', formatCurrencyUsd(roiInputs.averageOrderValue)],
                  ['Очікуваний приріст трафіку', `+${formatIntegerUk(roiInputs.trafficLiftPct)}%`],
                  ['Ретейнер агентства', `${formatCurrencyUsd(roiInputs.agencyRetainer)} / міс`],
                ].map(([label, value], i, arr) => (
                  <tr key={label} style={{ borderBottom: i === arr.length - 1 ? 'none' : '1px solid #F1F5F9' }}>
                    <td style={{ padding: '10px 0', color: '#475569' }}>{label}</td>
                    <td style={{ padding: '10px 0', textAlign: 'right', fontWeight: 700, fontFamily: FONT_STACK, fontVariantNumeric: 'tabular-nums', color: '#0F172A' }}>
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Comparison chart bars */}
          <div
            style={{
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '22px 24px',
              backgroundColor: '#F8FAFC',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', marginBottom: '18px' }}>
                Порівняння щомісячної виручки
              </div>

              {(() => {
                const maxRev = Math.max(roiOutputs.projectedRevenue, roiOutputs.currentRevenue, 1);
                const curWidth = Math.max(4, Math.round((roiOutputs.currentRevenue / maxRev) * 100));
                const projWidth = Math.max(4, Math.round((roiOutputs.projectedRevenue / maxRev) * 100));
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '8px' }}>
                        <span style={{ color: '#475569', fontWeight: 600 }}>Поточний рівень (До)</span>
                        <span style={{ fontFamily: MONO_STACK, fontWeight: 700, color: '#0F172A' }}>
                          {formatCurrencyUsd(roiOutputs.currentRevenue)}
                        </span>
                      </div>
                      <div style={{ height: '24px', width: '100%', backgroundColor: '#E2E8F0', borderRadius: '6px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${curWidth}%`, backgroundColor: '#94A3B8', borderRadius: '6px' }} />
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '8px' }}>
                        <span style={{ color: '#0F172A', fontWeight: 700 }}>Прогноз після впровадження (Після)</span>
                        <span style={{ fontFamily: MONO_STACK, fontWeight: 700, color: brand }}>
                          {formatCurrencyUsd(roiOutputs.projectedRevenue)}
                        </span>
                      </div>
                      <div style={{ height: '24px', width: '100%', backgroundColor: '#E2E8F0', borderRadius: '6px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${projWidth}%`, backgroundColor: brand, borderRadius: '6px' }} />
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div
              style={{
                borderTop: '1px solid #CBD5E1',
                paddingTop: '14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#334155' }}>
                Чистий помісячний ефект (виручка − ретейнер)
              </span>
              <span
                style={{
                  fontSize: '18px',
                  fontWeight: 700,
                  fontFamily: FONT_STACK,
                  fontVariantNumeric: 'tabular-nums',
                  color: roiOutputs.netMonthlyGain >= 0 ? '#15803D' : '#B91C1C',
                }}
              >
                {formatCurrencyUsd(roiOutputs.netMonthlyGain)}
              </span>
            </div>
          </div>
        </div>
      </SlideShell>
    );
  }

  // SLIDE 6: 30-day Action Plan & Summary
  return (
    <SlideShell
      slideNumber={6}
      agency={agency}
      result={result}
      title="План дій на 30 днів та підсумок"
      subtitle="Конкретна послідовність кроків для швидкого закриття технічних і контентних прогалин"
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          marginBottom: '26px',
        }}
      >
        {result.actionPlan.map((step, index) => (
          <div
            key={step.week}
            style={{
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '20px',
              backgroundColor: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '260px',
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-block',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '6px',
                  backgroundColor: brandSoft,
                  color: brand,
                  marginBottom: '14px',
                }}
              >
                {step.week}
              </div>
              <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '6px' }}>
                Крок {index + 1} · {step.owner}
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', lineHeight: 1.35, margin: 0 }}>
                {step.title}
              </h3>
            </div>

            <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: '12px', marginTop: '14px' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#64748B', marginBottom: '4px' }}>
                ОЧІКУВАНИЙ РЕЗУЛЬТАТ
              </div>
              <p style={{ fontSize: '12.5px', lineHeight: 1.45, color: '#334155', margin: 0 }}>
                {step.outcome}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Closing Summary CTA Banner */}
      <div
        style={{
          marginTop: 'auto',
          borderRadius: '12px',
          backgroundColor: brand,
          color: brandText,
          padding: '24px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px',
        }}
      >
        <div style={{ maxWidth: '680px' }}>
          <div style={{ fontSize: '12px', opacity: 0.85, fontWeight: 600 }}>
            Наступний крок із {agency.name || 'Demo Digital Studio'}
          </div>
          <div style={{ fontSize: '20px', fontWeight: 700, marginTop: '6px', lineHeight: 1.3 }}>
            Погодження пріоритетів 1-го тижня та запуск швидких змін для {result.brandName}
          </div>
        </div>

        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: '11px', opacity: 0.8 }}>Модельний приріст</div>
          <div style={{ fontSize: '24px', fontWeight: 700, fontFamily: FONT_STACK, fontVariantNumeric: 'tabular-nums', marginTop: '2px', letterSpacing: '-0.02em' }}>
            +{formatCurrencyUsd(roiOutputs.incrementalRevenue)}/міс
          </div>
        </div>
      </div>
    </SlideShell>
  );
}
