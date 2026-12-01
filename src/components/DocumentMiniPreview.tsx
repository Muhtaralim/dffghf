import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import mammoth from 'mammoth';
import { FileSpreadsheet, FileText, Film, Presentation } from 'lucide-react';
import {
  getFileExtensionLabel,
  isPdfType,
  isTextType,
  isVideoType,
  isWordType,
} from '../lib/portfolioStorage';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface DocumentMiniPreviewProps {
  blob?: Blob;
  fileName: string;
  fileType: string;
  title: string;
}

function isZipMagic(bytes: Uint8Array): boolean {
  return bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b;
}

function decodeSnippetFallback(bytes: Uint8Array): string {
  const utf8 = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  const replacementCount = (utf8.match(/\uFFFD/g) || []).length;
  if (replacementCount > 4) {
    try {
      return new TextDecoder('windows-1251', { fatal: false }).decode(bytes);
    } catch {
      return utf8;
    }
  }
  return utf8;
}

function extractReadableSnippetLines(raw: string): string[] {
  return raw
    .split(/\r?\n+/)
    .map((line) => line.replace(/\s{2,}/g, ' ').trim())
    .filter((line) => line.length >= 2)
    .slice(0, 7);
}

function extractLegacyDocSnippet(bytes: Uint8Array): string[] {
  const lines: string[] = [];
  let current = '';
  for (let i = 0; i + 1 < bytes.length && lines.length < 7; i += 2) {
    const code = bytes[i] | (bytes[i + 1] << 8);
    const ok =
      (code >= 0x0020 && code <= 0x007e) ||
      (code >= 0x0400 && code <= 0x04ff) ||
      code === 0x2116;
    if (ok) {
      current += String.fromCharCode(code);
    } else {
      const trimmed = current.trim();
      if (
        trimmed.length >= 6 &&
        /[а-яёәіңғүұқөһa-z]{3,}/i.test(trimmed) &&
        !/^(Root Entry|WordDocument|SummaryInformation|Microsoft Word|CompObj)/i.test(trimmed)
      ) {
        lines.push(trimmed);
      }
      current = '';
    }
  }
  return lines.slice(0, 7);
}

export function DocumentMiniPreview({
  blob,
  fileName,
  fileType,
  title,
}: DocumentMiniPreviewProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [inView, setInView] = useState(false);
  const [pdfReady, setPdfReady] = useState(false);
  const [pdfFailed, setPdfFailed] = useState(false);
  const [wordLines, setWordLines] = useState<string[] | null>(null);

  const isPdf = isPdfType(fileType, fileName);
  const isWordOrText = isWordType(fileType, fileName) || isTextType(fileType, fileName);
  const isVideo = isVideoType(fileType, fileName);
  const extLabel = getFileExtensionLabel(fileName);

  // Defer parsing/canvas rendering until card enters viewport
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '160px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Render crisp first-page PDF thumbnail onto miniature canvas
  useEffect(() => {
    if (!inView || !isPdf || !blob) return;

    let cancelled = false;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
    let renderTask: pdfjsLib.RenderTask | null = null;

    setPdfReady(false);
    setPdfFailed(false);

    (async () => {
      try {
        const buffer = await blob.arrayBuffer();
        if (cancelled) return;
        loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
        const doc = await loadingTask.promise;
        if (cancelled) {
          void loadingTask.destroy();
          return;
        }
        const page = await doc.getPage(1);
        if (cancelled || !canvasRef.current) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const targetWidth = 340;
        const scale = Math.max(0.25, Math.min(1.6, targetWidth / baseViewport.width));
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        renderTask = page.render({ canvasContext: ctx, viewport, canvas });
        await renderTask.promise;
        if (!cancelled) {
          setPdfReady(true);
        }
      } catch {
        if (!cancelled) {
          setPdfFailed(true);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (renderTask) {
        try {
          renderTask.cancel();
        } catch {
          // ignore
        }
      }
      if (loadingTask) {
        void loadingTask.destroy();
      }
    };
  }, [inView, isPdf, blob]);

  // Extract opening text snippet for Word / RTF / plain text paper preview
  useEffect(() => {
    if (!inView || !isWordOrText || !blob) return;
    let cancelled = false;

    (async () => {
      try {
        const buffer = await blob.arrayBuffer();
        if (cancelled) return;
        const bytes = new Uint8Array(buffer);

        if (isZipMagic(bytes) || /\.docx$/i.test(fileName)) {
          try {
            const res = await mammoth.extractRawText({ arrayBuffer: buffer });
            if (!cancelled) {
              const lines = extractReadableSnippetLines(res.value);
              setWordLines(lines);
              return;
            }
          } catch {
            // Fall through to legacy/text fallback
          }
        }

        const headAscii = new TextDecoder('ascii', { fatal: false }).decode(bytes.slice(0, 64));
        if (headAscii.trimStart().startsWith('{\\rtf') || /\.rtf$/i.test(fileName)) {
          const decoded = decodeSnippetFallback(bytes)
            .replace(/\\[a-zA-Z]+-?\d*\s?/g, ' ')
            .replace(/[{}]/g, ' ');
          if (!cancelled) {
            setWordLines(extractReadableSnippetLines(decoded));
          }
          return;
        }

        if (/\.doc$/i.test(fileName)) {
          const legacyLines = extractLegacyDocSnippet(bytes);
          if (!cancelled) {
            setWordLines(legacyLines);
          }
          return;
        }

        const text = decodeSnippetFallback(bytes);
        if (!cancelled) {
          setWordLines(extractReadableSnippetLines(text));
        }
      } catch {
        if (!cancelled) {
          setWordLines([]);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [inView, isWordOrText, blob, fileName]);

  // PDF Miniature Sheet Stage
  if (isPdf) {
    return (
      <div
        ref={hostRef}
        className="w-full h-full flex items-center justify-center p-3.5 sm:p-4 bg-[#051630]"
      >
        <div className="relative h-full aspect-[210/297] max-w-full bg-white rounded-md border border-[#00D9FF]/25 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.65)] overflow-hidden flex items-center justify-center">
          <canvas
            ref={canvasRef}
            className={`w-full h-full object-contain transition-opacity duration-200 ${
              pdfReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {!pdfReady && (
            <div className="absolute inset-0 p-3.5 flex flex-col justify-between bg-white text-left">
              <div className="space-y-1.5">
                <div className="h-[2px] w-8 bg-[#E9BD68]" />
                <div className="text-[10px] font-mono-num font-bold text-[#1E40C8]">
                  {pdfFailed ? 'PDF' : 'PDF · ...'}
                </div>
                <div className="text-[11px] font-bold text-[#0B1238] leading-snug line-clamp-3">
                  {title}
                </div>
              </div>
              <div className="space-y-1.5 opacity-45">
                <div className="h-1.5 w-full rounded-full bg-[#DCE3F2]" />
                <div className="h-1.5 w-5/6 rounded-full bg-[#DCE3F2]" />
                <div className="h-1.5 w-4/6 rounded-full bg-[#DCE3F2]" />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Word / Text Miniature A4 Paper Sheet Stage
  if (isWordOrText) {
    const snippetLines = wordLines || [];
    return (
      <div
        ref={hostRef}
        className="w-full h-full flex items-center justify-center p-3.5 sm:p-4 bg-[#051630]"
      >
        <div className="relative h-full w-[86%] max-w-[270px] bg-white rounded-md border border-[#00D9FF]/25 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.65)] overflow-hidden p-3.5 sm:p-4 flex flex-col justify-between text-left">
          <div className="space-y-1.5 min-h-0 overflow-hidden">
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#E8EDF7]">
              <span className="font-mono-num text-[10px] font-bold text-[#1E40C8]">
                {extLabel}
              </span>
              <span className="h-[2px] w-6 bg-[#E9BD68]" aria-hidden="true" />
            </div>

            <div className="text-[11px] font-bold text-[#0B1238] leading-snug line-clamp-2 pt-0.5">
              {title}
            </div>

            {snippetLines.length > 0 ? (
              <div className="space-y-1 pt-0.5 text-[9.5px] leading-[1.35] text-[#49557A] overflow-hidden">
                {snippetLines.slice(0, 5).map((line, i) => (
                  <p key={i} className="line-clamp-2">
                    {line}
                  </p>
                ))}
              </div>
            ) : (
              <div className="space-y-1.5 pt-2 opacity-45">
                <div className="h-1.5 w-full rounded-full bg-[#DCE3F2]" />
                <div className="h-1.5 w-11/12 rounded-full bg-[#DCE3F2]" />
                <div className="h-1.5 w-4/5 rounded-full bg-[#DCE3F2]" />
                <div className="h-1.5 w-5/6 rounded-full bg-[#DCE3F2]" />
              </div>
            )}
          </div>

          <div className="pt-1.5 border-t border-[#F2F5FB] flex items-center justify-between text-[9px] font-mono-num text-[#7B86A6]">
            <span>Лист A4</span>
            <FileText className="w-3 h-3 text-[#1E40C8]" aria-hidden="true" />
          </div>
        </div>
      </div>
    );
  }

  // Presentation / Spreadsheet / Video clean dark-glass folio frame
  const isPres = /\.(ppt|pptx|odp)$/i.test(fileName);
  const isSheet = /\.(xls|xlsx|csv|ods)$/i.test(fileName);
  const Icon = isVideo ? Film : isPres ? Presentation : isSheet ? FileSpreadsheet : FileText;

  return (
    <div
      ref={hostRef}
      className="w-full h-full flex items-center justify-center p-4 bg-[#051630]"
    >
      <div className="w-[84%] max-w-[260px] h-[88%] rounded-xl bg-[#0B2244] border border-[#00D9FF]/24 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.65)] p-4 flex flex-col items-center justify-center text-center gap-2">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center ${
            isPres
              ? 'bg-[#E9BD68]/15 text-[#FFE3A1] border border-[#E9BD68]/45'
              : 'bg-[#00D9FF]/12 text-[#00D9FF] border border-[#00D9FF]/30'
          }`}
        >
          <Icon className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
        </div>
        <span className="font-mono-num text-[11px] font-bold text-[#00D9FF]">{extLabel}</span>
        <span className="text-[11px] font-semibold text-[#F4F7FF] line-clamp-2 leading-snug">
          {title}
        </span>
      </div>
    </div>
  );
}
