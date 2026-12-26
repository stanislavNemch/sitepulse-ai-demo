import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Loader2, X } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { AgencyProfile, RoiInputs, RoiOutputs, SnapshotResult } from '../types/sitepulse';
import { getAccessibleTextColor } from '../utils/color';
import { PdfSlide, SLIDE_HEIGHT, SLIDE_WIDTH } from './pdf/PdfSlides';

interface PdfPreviewModalProps {
  open: boolean;
  onClose: () => void;
  result: SnapshotResult;
  agency: AgencyProfile;
  roiInputs: RoiInputs;
  roiOutputs: RoiOutputs;
  onDownloadSuccess: () => void;
}

const SLIDE_TITLES: Record<1 | 2 | 3 | 4 | 5 | 6, string> = {
  1: 'Титульний слайд',
  2: 'Executive Pitch та UX/SEO',
  3: 'AI-боти та 5 запитів',
  4: 'Топ-3 прогалини',
  5: 'Прогноз ROI',
  6: 'План на 30 днів',
};

export function PdfPreviewModal({
  open,
  onClose,
  result,
  agency,
  roiInputs,
  roiOutputs,
  onDownloadSuccess,
}: PdfPreviewModalProps) {
  const [activeSlide, setActiveSlide] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<string>('');
  const [exportError, setExportError] = useState<string | null>(null);
  const [previewScale, setPreviewScale] = useState(0.72);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const offscreenRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!open) return;
    setExportError(null);
    const updateScale = () => {
      const container = stageContainerRef.current;
      if (!container) return;
      const availableW = container.clientWidth - 24;
      const availableH = container.clientHeight - 24;
      const nextScale = Math.min(availableW / SLIDE_WIDTH, availableH / SLIDE_HEIGHT, 0.92);
      setPreviewScale(Math.max(0.24, nextScale));
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (stageContainerRef.current) ro.observe(stageContainerRef.current);
    window.addEventListener('resize', updateScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !exporting) onClose();
      if (e.key === 'ArrowRight') {
        setActiveSlide((prev) => (prev < 6 ? ((prev + 1) as 1 | 2 | 3 | 4 | 5 | 6) : prev));
      }
      if (e.key === 'ArrowLeft') {
        setActiveSlide((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4 | 5 | 6) : prev));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, exporting, onClose]);

  if (!open) return null;

  const brandTextColor = getAccessibleTextColor(agency.brandColor);

  const handleDownloadPdf = async () => {
    setExporting(true);
    setExportError(null);

    try {
      // Ensure fonts (including Cyrillic Inter) are loaded before rasterizing
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      const pageW = pdf.internal.pageSize.getWidth(); // 297
      const pageH = pdf.internal.pageSize.getHeight(); // 210

      for (let num = 1; num <= 6; num += 1) {
        setExportProgress(`Слайд ${num}/6...`);
        await new Promise((resolve) => window.setTimeout(resolve, 16));
        const node = offscreenRefs.current[num];
        if (!node) {
          throw new Error(`Не знайдено контейнер слайду ${num}.`);
        }

        const canvas = await html2canvas(node, {
          scale: 2,
          useCORS: true,
          allowTaint: false,
          backgroundColor: '#FFFFFF',
          width: SLIDE_WIDTH,
          height: SLIDE_HEIGHT,
          windowWidth: SLIDE_WIDTH,
          windowHeight: SLIDE_HEIGHT,
          scrollX: 0,
          scrollY: 0,
          logging: false,
          onclone: (clonedDoc) => {
            // Tailwind v4 stylesheets declare oklch() tokens that html2canvas 1.4.x cannot parse.
            // Because PdfSlide uses 100% inline hex/rgb styles, drop non-font stylesheets in the clone.
            const styles = Array.from(clonedDoc.querySelectorAll('style'));
            styles.forEach((styleEl) => {
              if (styleEl.textContent && styleEl.textContent.includes('oklch')) {
                styleEl.remove();
              }
            });
            const links = Array.from(clonedDoc.querySelectorAll('link[rel="stylesheet"]'));
            links.forEach((linkEl) => {
              const href = linkEl.getAttribute('href') || '';
              if (!href.includes('fonts.googleapis.com')) {
                linkEl.remove();
              }
            });
            const offscreen = clonedDoc.getElementById('pdf-offscreen-root');
            if (offscreen) {
              offscreen.style.left = '0';
              offscreen.style.top = '0';
              offscreen.style.position = 'static';
            }
            clonedDoc.body.style.backgroundColor = '#FFFFFF';
            clonedDoc.body.style.color = '#0F172A';
            clonedDoc.body.style.margin = '0';
            clonedDoc.body.style.padding = '0';
          },
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.94);
        if (num > 1) pdf.addPage('a4', 'landscape');
        pdf.addImage(imgData, 'JPEG', 0, 0, pageW, pageH, undefined, 'FAST');
      }

      const safeDomain = result.domain.replace(/[^a-z0-9.-]/gi, '-').toLowerCase();
      pdf.save(`sitepulse-pitch-${safeDomain}.pdf`);
      onDownloadSuccess();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Невідома помилка експорту';
      setExportError(
        `Не вдалося сформувати PDF (${message}). Спробуйте ще раз або оновіть сторінку.`,
      );
    } finally {
      setExporting(false);
      setExportProgress('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-preview-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !exporting) onClose();
      }}
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-[1260px] h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2
              id="pdf-preview-modal-title"
              className="text-base sm:text-lg font-semibold text-slate-900 truncate"
            >
              Попередній перегляд PDF (6 слайдів A4 landscape)
            </h2>
            <p className="text-xs text-slate-500">
              {result.brandName} · White-Label брендинг · Sales Talk Track виключено · 0 списань квоти
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={exporting}
              onClick={handleDownloadPdf}
              style={{ backgroundColor: agency.brandColor, color: brandTextColor }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg shadow-sm hover:opacity-95 transition-opacity disabled:opacity-60 whitespace-nowrap"
            >
              {exporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>{exportProgress || 'Генерація PDF...'}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Завантажити PDF-файл</span>
                </>
              )}
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors disabled:opacity-50"
              aria-label="Закрити попередній перегляд PDF"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {exportError && (
          <div
            role="alert"
            className="mx-4 sm:mx-6 mt-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 shrink-0"
          >
            {exportError}
          </div>
        )}

        {/* Slide Stage */}
        <div
          ref={stageContainerRef}
          className="flex-1 bg-slate-100 flex items-center justify-center overflow-hidden relative p-3"
        >
          <div
            className="shadow-xl border border-slate-300 bg-white"
            style={{
              width: `${SLIDE_WIDTH * previewScale}px`,
              height: `${SLIDE_HEIGHT * previewScale}px`,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${SLIDE_WIDTH}px`,
                height: `${SLIDE_HEIGHT}px`,
                transform: `scale(${previewScale})`,
                transformOrigin: 'top left',
              }}
            >
              <PdfSlide
                slideNumber={activeSlide}
                result={result}
                agency={agency}
                roiInputs={roiInputs}
                roiOutputs={roiOutputs}
              />
            </div>
          </div>

          {/* Floating Prev / Next buttons */}
          <button
            type="button"
            onClick={() =>
              setActiveSlide((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4 | 5 | 6) : prev))
            }
            disabled={activeSlide === 1}
            aria-label="Попередній слайд"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-slate-300 shadow-md flex items-center justify-center text-slate-700 hover:bg-white disabled:opacity-35 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveSlide((prev) => (prev < 6 ? ((prev + 1) as 1 | 2 | 3 | 4 | 5 | 6) : prev))
            }
            disabled={activeSlide === 6}
            aria-label="Наступний слайд"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-slate-300 shadow-md flex items-center justify-center text-slate-700 hover:bg-white disabled:opacity-35 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Slide Switcher Bar */}
        <div className="px-4 sm:px-6 py-3 border-t border-slate-200 bg-white flex items-center gap-2 overflow-x-auto shrink-0">
          {([1, 2, 3, 4, 5, 6] as const).map((num) => {
            const isSelected = activeSlide === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => setActiveSlide(num)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span className="font-mono mr-1.5">{num}.</span>
                <span>{SLIDE_TITLES[num]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Offscreen fixed A4 landscape containers for crisp html2canvas capture */}
      <div
        id="pdf-offscreen-root"
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-20000px',
          top: 0,
          pointerEvents: 'none',
          opacity: 1,
          zIndex: -1,
        }}
      >
        {([1, 2, 3, 4, 5, 6] as const).map((num) => (
          <div
            key={num}
            ref={(el) => {
              offscreenRefs.current[num] = el;
            }}
            style={{ width: `${SLIDE_WIDTH}px`, height: `${SLIDE_HEIGHT}px` }}
          >
            <PdfSlide
              slideNumber={num}
              result={result}
              agency={agency}
              roiInputs={roiInputs}
              roiOutputs={roiOutputs}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
