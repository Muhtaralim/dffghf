import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, ZoomIn, ZoomOut } from 'lucide-react';

interface PowerPointViewerProps {
  blob: Blob;
  fileName: string;
  title: string;
}

export function PowerPointViewer({ blob, title }: PowerPointViewerProps) {
  const [slides, setSlides] = useState<string[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSlides([]);
    setCurrentSlide(0);

    (async () => {
      try {
        const buffer = await blob.arrayBuffer();
        if (cancelled) return;
        const bytes = new Uint8Array(buffer);
        const textDecoder = new TextDecoder('utf-8', { fatal: false });
        const raw = textDecoder.decode(bytes);

        const matches = raw.match(/<a:t[^>]*>(.*?)<\/a:t>/g);
        const extracted: string[] = [];
        if (matches) {
          matches.forEach((m) => {
            const clean = m.replace(/<[^>]+>/g, '').trim();
            if (clean && extracted.length < 200) {
              extracted.push(clean);
            }
          });
        }

        const slideChunks: string[] = [];
        if (extracted.length > 0) {
          for (let i = 0; i < extracted.length; i += 8) {
            slideChunks.push(extracted.slice(i, i + 8).join('\n'));
          }
        }

        if (slideChunks.length === 0) {
          const generalWords = raw
            .replace(/[^\u0020-\u007E\u0400-\u04FF]/g, ' ')
            .split(/\s+/)
            .filter((w) => w.length >= 4);
          for (let i = 0; i < generalWords.length; i += 12) {
            slideChunks.push(generalWords.slice(i, i + 12).join(' '));
          }
        }

        if (!cancelled) {
          if (slideChunks.length === 0) {
            setError('Не удалось извлечь слайды из презентации PowerPoint. Вы можете скачать оригинальный файл.');
          } else {
            setSlides(slideChunks);
          }
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError('Ошибка при чтении файла PowerPoint.');
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [blob]);

  const handlePrev = useCallback(() => {
    setCurrentSlide((s) => Math.max(0, s - 1));
  }, []);

  const handleNext = useCallback(() => {
    setCurrentSlide((s) => Math.min(slides.length - 1, s + 1));
  }, [slides.length]);

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(0.8, Number((z - 0.1).toFixed(1))));
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(1))));
  }, []);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center text-sm text-[#B8C9E2]">
        Загрузка презентации PowerPoint...
      </div>
    );
  }

  if (error || slides.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6">
        <div className="max-w-md text-center py-10 px-6 glass-card rounded-2xl">
          <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-[#E9BD68]/15 border border-[#E9BD68]/30 text-[#E9BD68] flex items-center justify-center">
            <FileText className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="text-sm font-bold text-[#F4F7FF]">{title}</p>
          <p className="text-xs text-[#B8C9E2] mt-2 leading-relaxed">
            {error || 'Презентация доступна для скачивания в исходном качестве.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col min-h-0 bg-[#020614]">
      {/* Control bar */}
      <div className="shrink-0 py-2.5 px-4 border-b border-[#00D9FF]/18 bg-[#0A2040]/95 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentSlide === 0}
            onClick={handlePrev}
            className="px-3 py-1.5 rounded-lg bg-[#3478F6] text-white text-xs font-semibold disabled:opacity-30 inline-flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Назад</span>
          </button>
          <span className="font-mono-num text-xs text-[#FFE3A1] font-bold px-2">
            Слайд {currentSlide + 1} из {slides.length}
          </span>
          <button
            type="button"
            disabled={currentSlide >= slides.length - 1}
            onClick={handleNext}
            className="px-3 py-1.5 rounded-lg bg-[#3478F6] text-white text-xs font-semibold disabled:opacity-30 inline-flex items-center gap-1"
          >
            <span>Вперед</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={zoom <= 0.8}
            onClick={handleZoomOut}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white hover:bg-white/10"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="font-mono-num text-xs text-[#B8C9E2] w-12 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            disabled={zoom >= 1.4}
            onClick={handleZoomIn}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-white hover:bg-white/10"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Slide Stage */}
      <div className="flex-1 min-h-0 w-full overflow-auto p-4 sm:p-10 flex items-center justify-center bg-[#051630]">
        <div
          className="relative w-full max-w-4xl aspect-[16/9] rounded-2xl glass-card-gold p-8 sm:p-12 flex flex-col justify-between shadow-2xl border border-[#E9BD68]/40"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
        >
          <div className="flex items-center justify-between text-xs font-mono-num text-[#E9BD68] border-b border-[#E9BD68]/20 pb-3">
            <span>{title}</span>
            <span>
              {currentSlide + 1} / {slides.length}
            </span>
          </div>

          <div className="my-auto py-6">
            <p className="text-base sm:text-xl font-display font-medium text-[#F4F7FF] leading-relaxed whitespace-pre-line text-center">
              {slides[currentSlide]}
            </p>
          </div>

          <div className="pt-3 border-t border-[#E9BD68]/20 flex items-center justify-between text-[11px] text-[#B8C9E2]">
            <span>Microsoft PowerPoint Презентация</span>
            <span>Иманбекова Назипа Бекболатовна</span>
          </div>
        </div>
      </div>
    </div>
  );
}
