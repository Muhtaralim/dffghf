import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import mammoth from 'mammoth';
import { FileText, Maximize, MoveHorizontal, ZoomIn, ZoomOut } from 'lucide-react';

interface WordDocumentViewerProps {
  blob: Blob;
  fileName: string;
  title: string;
}

type ParsedWordContent =
  | { kind: 'html'; html: string }
  | { kind: 'paragraphs'; paragraphs: string[] };

function isZipMagic(bytes: Uint8Array): boolean {
  return bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b;
}

function isOle2Magic(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 8 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0
  );
}

function decodeTextWithFallback(bytes: Uint8Array): string {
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

function decodeRtfToParagraphs(rtfRaw: string): string[] {
  let skipDepth = 0;
  const skipDestinations = new Set([
    'fonttbl',
    'colortbl',
    'stylesheet',
    'info',
    'pict',
    'object',
    'header',
    'footer',
    'headerl',
    'headerr',
    'headerf',
    'footerl',
    'footerr',
    'footerf',
    'fldinst',
    'xmlnstbl',
    'rsidtbl',
    'generator',
    'listtable',
    'listoverridetable',
  ]);

  let out = '';
  let depth = 0;
  let i = 0;

  while (i < rtfRaw.length) {
    const ch = rtfRaw[i];

    if (ch === '{') {
      depth += 1;
      if (skipDepth === 0) {
        const rest = rtfRaw.slice(i + 1, i + 32);
        const destMatch = rest.match(/^(?:\\\*\\|\\)([a-zA-Z]+)/);
        if (destMatch && skipDestinations.has(destMatch[1])) {
          skipDepth = depth;
        }
      }
      i += 1;
      continue;
    }

    if (ch === '}') {
      if (skipDepth === depth) {
        skipDepth = 0;
      }
      depth = Math.max(0, depth - 1);
      i += 1;
      continue;
    }

    if (skipDepth > 0) {
      i += 1;
      continue;
    }

    if (ch === '\\') {
      const next = rtfRaw[i + 1];
      if (!next) break;
      if (next === '\\' || next === '{' || next === '}') {
        out += next;
        i += 2;
        continue;
      }
      if (next === "'") {
        const hex = rtfRaw.slice(i + 2, i + 4);
        const code = parseInt(hex, 16);
        if (!Number.isNaN(code)) {
          try {
            out += new TextDecoder('windows-1251').decode(new Uint8Array([code]));
          } catch {
            out += String.fromCharCode(code);
          }
          i += 4;
          continue;
        }
      }
      const ctrlMatch = rtfRaw.slice(i + 1).match(/^([a-zA-Z]+)(-?\d+)? ?/);
      if (ctrlMatch) {
        const word = ctrlMatch[1];
        const param = ctrlMatch[2];
        if (word === 'par' || word === 'line') {
          out += '\n';
        } else if (word === 'tab') {
          out += '  ';
        } else if (word === 'u' && param) {
          const code = parseInt(param, 10);
          out += String.fromCharCode(code < 0 ? code + 65536 : code);
          i += 1 + ctrlMatch[0].length;
          // Skip fallback char after \uN if present
          if (rtfRaw[i] === '?') i += 1;
          continue;
        }
        i += 1 + ctrlMatch[0].length;
        continue;
      }
      i += 2;
      continue;
    }

    if (ch !== '\r' && ch !== '\n') {
      out += ch;
    }
    i += 1;
  }

  return out
    .split(/\n+/)
    .map((line) => line.replace(/\s{2,}/g, ' ').trim())
    .filter(Boolean);
}

function extractLegacyDocParagraphs(bytes: Uint8Array): string[] {
  // Scan UTF-16LE text runs (common for Cyrillic & Latin text in Word 97-2003 OLE2 streams)
  const utf16Chunks: string[] = [];
  let current = '';
  for (let i = 0; i + 1 < bytes.length; i += 2) {
    const code = bytes[i] | (bytes[i + 1] << 8);
    const isReadable =
      (code >= 0x0020 && code <= 0x007e) ||
      (code >= 0x0400 && code <= 0x04ff) || // Cyrillic + Kazakh extensions
      code === 0x00ab ||
      code === 0x00bb ||
      code === 0x2013 ||
      code === 0x2014 ||
      code === 0x2116; // №

    if (isReadable) {
      current += String.fromCharCode(code);
    } else if (code === 0x000d || code === 0x000a || code === 0x0007) {
      if (current.trim().length >= 3) {
        utf16Chunks.push(current.trim());
      }
      current = '';
    } else {
      if (current.trim().length >= 8 && /[а-яёәіңғүұқөһa-z]{3,}/i.test(current)) {
        utf16Chunks.push(current.trim());
      }
      current = '';
    }
  }
  if (current.trim().length >= 4) {
    utf16Chunks.push(current.trim());
  }

  // Filter OLE metadata artifacts
  const cleaned = utf16Chunks.filter(
    (line) =>
      !/^(Root Entry|WordDocument|1Table|0Table|SummaryInformation|DocumentSummaryInformation|CompObj|Microsoft Word)/i.test(
        line
      ) && /[а-яёәіңғүұқөһa-z0-9]{2,}/i.test(line)
  );

  if (cleaned.length >= 2) {
    return cleaned;
  }

  // Fallback to CP1251 single-byte extraction for older ANSI .doc files
  const cp1251 = decodeTextWithFallback(bytes);
  return cp1251
    .split(/[\r\n\u0000-\u0008\u000b-\u001f]+/)
    .map((s) => s.replace(/\s{2,}/g, ' ').trim())
    .filter((s) => s.length >= 6 && /[а-яёәіңғүұқөһa-z]{3,}/i.test(s))
    .slice(0, 400);
}

function renderSanitizedDomNode(node: ChildNode, key: string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const el = node as Element;
  const tag = el.tagName.toLowerCase();
  const children = Array.from(el.childNodes).map((child, i) =>
    renderSanitizedDomNode(child, `${key}-${i}`)
  );

  switch (tag) {
    case 'h1':
      return (
        <h1 key={key} className="font-display text-2xl sm:text-3xl font-bold text-[#0B1238] mt-5 mb-3 leading-snug">
          {children}
        </h1>
      );
    case 'h2':
      return (
        <h2 key={key} className="font-display text-xl sm:text-2xl font-bold text-[#0B1238] mt-5 mb-2.5 leading-snug">
          {children}
        </h2>
      );
    case 'h3':
      return (
        <h3 key={key} className="font-display text-lg font-bold text-[#0B1238] mt-4 mb-2 leading-snug">
          {children}
        </h3>
      );
    case 'h4':
    case 'h5':
    case 'h6':
      return (
        <h4 key={key} className="text-base font-bold text-[#0B1238] mt-3.5 mb-1.5 leading-snug">
          {children}
        </h4>
      );
    case 'p':
      return (
        <p key={key} className="text-[15px] text-[#1A2342] leading-relaxed mb-3">
          {children}
        </p>
      );
    case 'br':
      return <br key={key} />;
    case 'hr':
      return <hr key={key} className="my-5 border-[#DCE3F2]" />;
    case 'strong':
    case 'b':
      return (
        <strong key={key} className="font-bold text-[#0B1238]">
          {children}
        </strong>
      );
    case 'em':
    case 'i':
      return (
        <em key={key} className="italic">
          {children}
        </em>
      );
    case 'u':
      return (
        <span key={key} className="underline underline-offset-2">
          {children}
        </span>
      );
    case 's':
    case 'del':
      return (
        <del key={key} className="line-through text-[#586384]">
          {children}
        </del>
      );
    case 'sup':
      return <sup key={key}>{children}</sup>;
    case 'sub':
      return <sub key={key}>{children}</sub>;
    case 'blockquote':
      return (
        <blockquote
          key={key}
          className="my-4 px-4 py-3 rounded-xl bg-[#F6F8FC] border border-[#DCE3F2] text-[#232D54] italic"
        >
          {children}
        </blockquote>
      );
    case 'ul':
      return (
        <ul key={key} className="list-disc pl-6 mb-3.5 space-y-1.5 text-[15px] text-[#1A2342]">
          {children}
        </ul>
      );
    case 'ol':
      return (
        <ol key={key} className="list-decimal pl-6 mb-3.5 space-y-1.5 text-[15px] text-[#1A2342]">
          {children}
        </ol>
      );
    case 'li':
      return (
        <li key={key} className="leading-relaxed">
          {children}
        </li>
      );
    case 'table':
      return (
        <div key={key} className="my-6 overflow-x-auto rounded-xl border border-[#D4DCEE] shadow-2xs">
          <table className="w-full border-collapse text-left text-xs sm:text-sm text-[#1A2342]">
            {children}
          </table>
        </div>
      );
    case 'caption':
      return (
        <caption key={key} className="px-4 py-2 text-xs font-semibold text-[#586384] text-left bg-[#F8FAFE]">
          {children}
        </caption>
      );
    case 'colgroup':
    case 'col':
      return null;
    case 'thead':
      return (
        <thead key={key} className="bg-[#EEF2FA] text-[#0B1238] font-bold border-b border-[#D4DCEE]">
          {children}
        </thead>
      );
    case 'tbody':
      return (
        <tbody key={key} className="divide-y divide-[#E5EAF5]">
          {children}
        </tbody>
      );
    case 'tfoot':
      return (
        <tfoot key={key} className="bg-[#F8FAFE] border-t border-[#D4DCEE] font-semibold">
          {children}
        </tfoot>
      );
    case 'tr':
      return (
        <tr key={key} className="divide-x divide-[#E5EAF5] even:bg-[#FAFBFD]">
          {children}
        </tr>
      );
    case 'th':
      return (
        <th key={key} className="px-3.5 py-2.5 font-bold text-[#0B1238] bg-[#EEF2FA] align-top">
          {children}
        </th>
      );
    case 'td':
      return (
        <td key={key} className="px-3.5 py-2.5 align-top leading-relaxed">
          {children}
        </td>
      );
    case 'img': {
      const src = el.getAttribute('src') || '';
      if (!src.startsWith('data:image/')) return null;
      return (
        <img
          key={key}
          src={src}
          alt={el.getAttribute('alt') || 'Иллюстрация из документа'}
          className="max-w-full h-auto my-4 rounded-lg border border-[#E3E8F4] mx-auto"
        />
      );
    }
    case 'a': {
      const href = el.getAttribute('href') || '';
      if (!/^https?:\/\//i.test(href)) {
        return <span key={key}>{children}</span>;
      }
      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#1E40C8] underline hover:text-[#0B1238]"
        >
          {children}
        </a>
      );
    }
    case 'div':
    case 'section':
    case 'article':
    case 'span':
    case 'body':
    default:
      return <span key={key}>{children}</span>;
  }
}

export function WordDocumentViewer({ blob, fileName, title }: WordDocumentViewerProps) {
  const [content, setContent] = useState<ParsedWordContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pageMode, setPageMode] = useState<'a4' | 'wide'>('a4');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setContent(null);
    setZoom(1);

    (async () => {
      try {
        const buffer = await blob.arrayBuffer();
        if (cancelled) return;
        const bytes = new Uint8Array(buffer);

        // 1. Standard OOXML .docx (or .docx saved as .doc)
        if (isZipMagic(bytes) || /\.docx$/i.test(fileName)) {
          try {
            const result = await mammoth.convertToHtml({ arrayBuffer: buffer });
            if (cancelled) return;
            const cleanHtml = DOMPurify.sanitize(result.value, {
              USE_PROFILES: { html: true },
              ADD_DATA_URI_TAGS: ['img'],
            });
            setContent({ kind: 'html', html: cleanHtml });
            setLoading(false);
            return;
          } catch {
            if (!/\.docx$/i.test(fileName)) {
              // Continue to text/RTF/OLE2 fallbacks
            } else {
              throw new Error('docx_parse_failed');
            }
          }
        }

        // 2. RTF document
        const headAscii = new TextDecoder('ascii', { fatal: false }).decode(bytes.slice(0, 64));
        if (headAscii.trimStart().startsWith('{\\rtf') || /\.rtf$/i.test(fileName)) {
          const rtfText = decodeTextWithFallback(bytes);
          const paragraphs = decodeRtfToParagraphs(rtfText);
          if (!cancelled) {
            setContent({ kind: 'paragraphs', paragraphs });
            setLoading(false);
          }
          return;
        }

        // 3. HTML exported as .doc by MS Word / WPS
        if (/<\s*(html|!doctype|w:worddocument)/i.test(headAscii)) {
          const rawHtml = decodeTextWithFallback(bytes);
          const cleanHtml = DOMPurify.sanitize(rawHtml, {
            USE_PROFILES: { html: true },
            ADD_DATA_URI_TAGS: ['img'],
          });
          if (!cancelled) {
            setContent({ kind: 'html', html: cleanHtml });
            setLoading(false);
          }
          return;
        }

        // 4. Legacy binary Word .doc (OLE2)
        if (isOle2Magic(bytes) || /\.doc$/i.test(fileName)) {
          const paragraphs = extractLegacyDocParagraphs(bytes);
          if (!cancelled) {
            if (paragraphs.length === 0) {
              setError('Не удалось извлечь текст из устаревшего бинарного файла .DOC.');
            } else {
              setContent({ kind: 'paragraphs', paragraphs });
            }
            setLoading(false);
          }
          return;
        }

        // 5. Plain text / Markdown / CSV
        const decoded = decodeTextWithFallback(bytes);
        const paragraphs = decoded
          .split(/\r?\n/)
          .map((line) => line.trimEnd())
          .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''));
        if (!cancelled) {
          setContent({ kind: 'paragraphs', paragraphs });
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError('Не удалось открыть документ Word на сайте.');
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [blob, fileName]);

  const handleZoomOut = useCallback(() => {
    setZoom((z) => Math.max(0.7, +(z - 0.1).toFixed(2)));
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)));
  }, []);

  const renderedHtmlNodes = useMemo(() => {
    if (!content || content.kind !== 'html') return null;
    const parser = new DOMParser();
    const doc = parser.parseFromString(content.html, 'text/html');
    return Array.from(doc.body.childNodes).map((node, i) => renderSanitizedDomNode(node, `wd-${i}`));
  }, [content]);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center text-sm text-[#B8C9E2]">
        Открываем документ Word на сайте...
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6">
        <div className="max-w-md text-center py-10 px-6 glass-card rounded-2xl">
          <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-[#00D9FF]/12 border border-[#00D9FF]/28 text-[#00D9FF] flex items-center justify-center">
            <FileText className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="text-sm font-bold text-[#F4F7FF]">{title}</p>
          <p className="text-xs text-[#B8C9E2] mt-2 leading-relaxed">{error}</p>
        </div>
      </div>
    );
  }

  const baseWidthPx = pageMode === 'a4' ? 820 : 1080;

  return (
    <div className="w-full h-full flex flex-col min-h-0">
      {/* Compact Top Control Bar */}
      <div className="shrink-0 py-2 px-4 border-b border-[#00D9FF]/18 bg-[#0A2040]/95 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        <button
          type="button"
          disabled={zoom <= 0.72}
          onClick={handleZoomOut}
          aria-label="Уменьшить масштаб"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#F4F7FF] hover:bg-[#102B4D] disabled:opacity-35"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="font-mono-num text-xs text-[#B8C9E2] w-12 text-center select-none">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          disabled={zoom >= 1.48}
          onClick={handleZoomIn}
          aria-label="Увеличить масштаб"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[#F4F7FF] hover:bg-[#102B4D] disabled:opacity-35"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <span className="w-px h-5 bg-[#00D9FF]/18 mx-0.5 hidden sm:inline-block" aria-hidden="true" />

        <button
          type="button"
          onClick={() => {
            setPageMode('a4');
            setZoom(1);
          }}
          aria-pressed={pageMode === 'a4'}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            pageMode === 'a4'
              ? 'bg-[#3478F6] text-white'
              : 'bg-[#102B4D] text-[#B8C9E2] hover:bg-[#173862] hover:text-[#F4F7FF]'
          }`}
        >
          <Maximize className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Лист A4</span>
        </button>

        <button
          type="button"
          onClick={() => setPageMode('wide')}
          aria-pressed={pageMode === 'wide'}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            pageMode === 'wide'
              ? 'bg-[#3478F6] text-white'
              : 'bg-[#102B4D] text-[#B8C9E2] hover:bg-[#173862] hover:text-[#F4F7FF]'
          }`}
        >
          <MoveHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>По ширине</span>
        </button>
      </div>

      {/* Scrollable A4 Paper Stage */}
      <div className="flex-1 min-h-0 w-full overflow-auto bg-[#051630] p-3 sm:p-8">
        <div
          className="relative mx-auto bg-white rounded-xl shadow-[0_28px_70px_-20px_rgba(0,0,0,0.75)] border border-[#00D9FF]/22 overflow-hidden transition-all duration-150"
          style={{
            maxWidth: `${Math.round(baseWidthPx * zoom)}px`,
            fontSize: `${Math.round(15 * zoom)}px`,
          }}
        >
          <div
            aria-hidden="true"
            className="h-[3px] w-full bg-gradient-to-r from-[#00D9FF] via-[#E9BD68] to-[#8957F5]"
          />

          <div className="px-5 py-7 sm:px-14 sm:py-12">
            <div className="pb-5 mb-7 border-b border-[#E3E8F4]">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-[#586384]">
                <span className="w-5 h-[1.5px] bg-[#D9A404]" aria-hidden="true" />
                <span>Документ портфолио</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1238] mt-1.5 leading-snug">
                {title}
              </h3>
            </div>

            {content?.kind === 'html' ? (
              <div className="min-w-0 break-words leading-relaxed">
                {renderedHtmlNodes && renderedHtmlNodes.length > 0 ? (
                  renderedHtmlNodes
                ) : (
                  <p className="text-sm text-[#586384]">Документ не содержит текстовых данных.</p>
                )}
              </div>
            ) : (
              <div className="space-y-3.5 min-w-0 break-words">
                {content?.paragraphs.map((p, idx) =>
                  p ? (
                    <p key={idx} className="text-[15px] text-[#1A2342] leading-[1.7]">
                      {p}
                    </p>
                  ) : (
                    <div key={idx} className="h-2.5" />
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
