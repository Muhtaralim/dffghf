import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Eye,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import { PORTFOLIO_SECTIONS } from '../data/portfolioData';
import { BUILTIN_MEDIA_ITEMS } from '../data/sectionContentData';
import { AppLang, SECTION_COPY_KK, UI_TEXT } from '../lib/i18n';
import { getDisplayDocumentMeta } from '../lib/formatUploadedFile';
import {
  formatFileSize,
  isImageType,
  UploadedDocumentRecord,
} from '../lib/portfolioStorage';
import { DocumentMiniPreview } from './DocumentMiniPreview';
import { DocumentViewerModal, ViewerDocumentItem } from './DocumentViewerModal';

interface AwardsGalleryPageProps {
  documents: UploadedDocumentRecord[];
  lang: AppLang;
  onGoContents: () => void;
  onOpenSection: (sectionId: number) => void;
}

type GalleryCategory = 'all' | 'awards' | 'certs' | 'students';

interface GalleryItem extends ViewerDocumentItem {
  sectionId: number;
  isBuiltIn?: boolean;
}

function GalleryThumb({ doc }: { doc: GalleryItem }) {
  const url = useMemo(() => {
    if (doc.previewUrl) return doc.previewUrl;
    if (doc.blob) return URL.createObjectURL(doc.blob);
    return '';
  }, [doc.previewUrl, doc.blob]);

  useEffect(() => {
    const isBlobUrl = Boolean(doc.blob && !doc.previewUrl && url);
    return () => {
      if (isBlobUrl && url) URL.revokeObjectURL(url);
    };
  }, [doc.blob, doc.previewUrl, url]);

  return (
    <img
      src={url}
      alt={doc.title}
      loading="lazy"
      className="w-full h-full object-contain p-2.5 transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export function AwardsGalleryPage({
  documents,
  lang,
  onGoContents,
  onOpenSection,
}: AwardsGalleryPageProps) {
  const t = UI_TEXT[lang];
  const [category, setCategory] = useState<GalleryCategory>('all');
  const [search, setSearch] = useState('');
  const [viewerDocId, setViewerDocId] = useState<string | null>(null);

  const allGalleryDocs = useMemo<GalleryItem[]>(() => {
    const builtIn: GalleryItem[] = BUILTIN_MEDIA_ITEMS.map((item) => ({
      id: item.id,
      sectionId: item.sectionId,
      title: item.title,
      description: item.description,
      dateLabel: item.dateLabel,
      fileName: item.fileName,
      fileType: item.fileName.endsWith('.jpg') ? 'image/jpeg' : 'image/png',
      previewUrl: item.src,
      isBuiltIn: true,
    }));
    const uploaded: GalleryItem[] = documents.map((d) => {
      const meta = getDisplayDocumentMeta(d, lang);
      return {
        ...d,
        title: meta.displayTitle,
        description: meta.folderLabel
          ? meta.displayDescription
            ? `${meta.folderLabel} · ${meta.displayDescription}`
            : meta.folderLabel
          : meta.displayDescription || meta.roleLabel,
        dateLabel: meta.displayDate,
        isBuiltIn: false,
      };
    });
    return [...builtIn, ...uploaded];
  }, [documents, lang]);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allGalleryDocs.filter((doc) => {
      if (category === 'awards' && doc.sectionId !== 2 && doc.sectionId !== 13) return false;
      if (category === 'certs' && doc.sectionId !== 4) return false;
      if (category === 'students' && doc.sectionId !== 9 && doc.sectionId !== 11) return false;

      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.description.toLowerCase().includes(q) ||
        doc.dateLabel.toLowerCase().includes(q) ||
        doc.fileName.toLowerCase().includes(q)
      );
    });
  }, [allGalleryDocs, category, search]);

  const counts = useMemo(
    () => ({
      all: allGalleryDocs.length,
      awards: allGalleryDocs.filter((d) => d.sectionId === 2 || d.sectionId === 13).length,
      certs: allGalleryDocs.filter((d) => d.sectionId === 4).length,
      students: allGalleryDocs.filter((d) => d.sectionId === 9 || d.sectionId === 11).length,
    }),
    [allGalleryDocs]
  );

  const getSectionLabel = (id: number) => {
    if (lang === 'kk' && SECTION_COPY_KK[id]) return SECTION_COPY_KK[id].shortTitle;
    return PORTFOLIO_SECTIONS.find((s) => s.id === id)?.shortTitle || `#${id}`;
  };

  return (
    <section
      aria-labelledby="awards-gallery-heading"
      className="relative min-h-[calc(100dvh-4rem)] py-6 sm:py-12"
    >
      <div className="relative max-w-6xl mx-auto px-4 sm:px-8 space-y-7">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoContents}
            aria-label={`Вернуться к странице: ${t.navContents}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-tech-glass text-xs sm:text-sm font-semibold min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4 text-[#00D9FF]" aria-hidden="true" />
            <span>{t.navContents}</span>
          </button>

          <div className="font-mono-num text-xs font-semibold text-[#B8C9E2]">
            {filteredDocs.length} / {allGalleryDocs.length} {t.filesWord}
          </div>
        </div>

        {/* Hero Banner */}
        <div className="rounded-[24px] sm:rounded-[28px] bg-imperial-banner border border-[#E9BD68]/35 text-[#F4F7FF] px-5 sm:px-10 py-7 sm:py-10 relative overflow-hidden shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)]">
          {/* Glowing Trophy & Laurel SVG Motif (Ref 2 inspiration) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 120"
            fill="none"
            className="pointer-events-none hidden md:block absolute right-6 top-1/2 -translate-y-1/2 w-44 h-28 opacity-40"
          >
            <defs>
              <linearGradient id="trophyLaurelGrad" x1="20" y1="10" x2="160" y2="110" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFE3A1" />
                <stop offset="55%" stopColor="#E9BD68" />
                <stop offset="100%" stopColor="#00D9FF" />
              </linearGradient>
            </defs>
            <path
              d="M70 28 H110 V52 C110 66 101 76 90 76 C79 76 70 66 70 52 V28 Z"
              stroke="url(#trophyLaurelGrad)"
              strokeWidth="1.7"
              fill="rgba(233,189,104,0.12)"
            />
            <path d="M70 34 H56 C56 48 61 54 70 55 M110 34 H124 C124 48 119 54 110 55" stroke="#E9BD68" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M90 76 V92 M74 92 H106" stroke="#FFE3A1" strokeWidth="1.7" strokeLinecap="round" />
            {/* Laurel arcs */}
            <path d="M48 94 C34 74 34 46 50 24" stroke="#E9BD68" strokeOpacity="0.65" strokeWidth="1.4" strokeDasharray="4 4" strokeLinecap="round" />
            <path d="M132 94 C146 74 146 46 130 24" stroke="#00D9FF" strokeOpacity="0.65" strokeWidth="1.4" strokeDasharray="4 4" strokeLinecap="round" />
            <circle cx="90" cy="48" r="5" stroke="#FFE3A1" strokeWidth="1.4" />
          </svg>

          <div className="relative flex items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E9BD68]/16 border border-[#E9BD68]/50 text-[#E9BD68] flex items-center justify-center shrink-0 shadow-[0_0_26px_rgba(233,189,104,0.28)]">
              <Trophy className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="max-w-2xl">
              <h1
                id="awards-gallery-heading"
                className="font-display text-2xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-[#F4F7FF] via-[#F4F7FF] to-[#FFE3A1] bg-clip-text text-transparent"
              >
                {t.awardsTitle}
              </h1>
              <p className="text-xs sm:text-sm text-[#B8C9E2] mt-1.5 leading-relaxed">
                {t.awardsSubtitle}
              </p>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-[#E9BD68] via-[#00D9FF]/60 to-transparent"
          />
        </div>

        {/* Filter Bar & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-2xl glass-panel">
          <div
            role="group"
            aria-label="Категории витрины"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#031126]/75 border border-[#00D9FF]/18 max-w-full overflow-x-auto no-scrollbar"
          >
            {(
              [
                ['all', t.awardsAll, counts.all],
                ['awards', t.awardsOnlyAwards, counts.awards],
                ['certs', t.awardsOnlyCertificates, counts.certs],
                ['students', t.awardsOnlyStudents, counts.students],
              ] as const
            ).map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                aria-pressed={category === key}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap min-h-[34px] border ${
                  category === key
                    ? 'bg-gradient-to-r from-[#3478F6]/90 to-[#00B8E6]/90 border-[#E9BD68]/55 text-[#F4F7FF] shadow-[0_0_18px_rgba(0,217,255,0.3)]'
                    : 'border-transparent text-[#B8C9E2] hover:text-[#F4F7FF]'
                }`}
              >
                {label} <span className="font-mono-num opacity-85 ml-1">{count}</span>
              </button>
            ))}
          </div>

          <div className="relative md:w-72">
            <Search
              className="w-4 h-4 text-[#00D9FF]/80 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl bg-[#031126]/70 focus:bg-[#071D3B] border border-[#00D9FF]/22 text-[#F4F7FF] placeholder:text-[#B8C9E2]/60 focus:outline-none focus:border-[#00D9FF]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Очистить"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-[#B8C9E2] hover:text-[#F4F7FF]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Gallery Grid or Clean Empty State */}
        {filteredDocs.length === 0 ? (
          <div className="py-16 px-6 text-center rounded-2xl glass-panel space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E9BD68]/15 border border-[#E9BD68]/35 text-[#E9BD68] flex items-center justify-center">
              <Award className="w-7 h-7" aria-hidden="true" />
            </div>
            <p className="text-sm text-[#B8C9E2] max-w-md mx-auto leading-relaxed">
              {t.awardsEmpty}
            </p>
            <button
              type="button"
              onClick={() => onOpenSection(2)}
              aria-label={`Перейти в раздел 2: ${getSectionLabel(2)}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-tech-primary text-xs sm:text-sm font-semibold"
            >
              <span>{getSectionLabel(2)}</span>
              <ArrowUpRight className="w-4 h-4 text-[#FFE3A1]" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDocs.map((doc, idx) => {
              const isImg = isImageType(doc.fileType, doc.fileName);
              const isGoldFrame = doc.sectionId === 2 || doc.sectionId === 9 || doc.sectionId === 13;
              return (
                <motion.article
                  key={doc.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.25) }}
                  className={`relative rounded-2xl transition-all duration-200 overflow-hidden flex flex-col group hover:-translate-y-0.5 ${
                    isGoldFrame
                      ? 'glass-card-gold hover:border-[#E9BD68]/85 hover:shadow-[0_18px_42px_-14px_rgba(233,189,104,0.28)]'
                      : 'glass-card hover:border-[#00D9FF]/60 hover:shadow-[0_18px_42px_-14px_rgba(0,217,255,0.24)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-[1.5px] bg-gradient-to-r ${
                      isGoldFrame
                        ? 'from-[#E9BD68]/85 via-[#FFE3A1]/40 to-transparent'
                        : 'from-[#00D9FF]/80 via-[#8957F5]/35 to-transparent'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setViewerDocId(doc.id)}
                    aria-label={`Открыть документ: ${doc.title}`}
                    className="relative aspect-[4/3] w-full bg-[#051630] border-b border-[#00D9FF]/15 overflow-hidden flex items-center justify-center text-left"
                  >
                    {isImg ? (
                      <GalleryThumb doc={doc} />
                    ) : (
                      <DocumentMiniPreview
                        blob={doc.blob}
                        fileName={doc.fileName}
                        fileType={doc.fileType}
                        title={doc.title}
                      />
                    )}
                    <div className="absolute inset-0 bg-[#031126]/0 group-hover:bg-[#031126]/45 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-all inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#071D3B]/95 border border-[#00D9FF]/45 text-[#F4F7FF] text-xs font-semibold shadow-lg">
                        <Eye className="w-3.5 h-3.5 text-[#00D9FF]" aria-hidden="true" />
                        <span>{t.open}</span>
                      </span>
                    </div>
                  </button>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenSection(doc.sectionId)}
                        aria-label={`Перейти в раздел ${doc.sectionId}: ${getSectionLabel(doc.sectionId)}`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00D9FF] hover:text-[#FFE3A1] hover:underline mb-1"
                      >
                        <span className="font-mono-num text-[#E9BD68]">
                          {String(doc.sectionId).padStart(2, '0')}
                        </span>
                        <span>· {getSectionLabel(doc.sectionId)}</span>
                      </button>
                      <h2 className="text-sm font-bold text-[#F4F7FF] leading-snug line-clamp-2">
                        {doc.title}
                      </h2>
                      {doc.description && (
                        <p className="text-xs text-[#B8C9E2] mt-1 line-clamp-2 leading-relaxed">
                          {doc.description}
                        </p>
                      )}
                    </div>
                    <div className="text-[11px] font-mono-num text-[#B8C9E2]/80 flex items-center justify-between pt-2 border-t border-[#00D9FF]/12">
                      <span>{doc.dateLabel || '2026'}</span>
                      <span>
                        {typeof doc.fileSize === 'number' && doc.fileSize > 0
                          ? formatFileSize(doc.fileSize)
                          : 'Портфолио'}
                      </span>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      <DocumentViewerModal
        documents={filteredDocs}
        activeDocId={viewerDocId}
        onClose={() => setViewerDocId(null)}
        onNavigate={(id) => setViewerDocId(id)}
      />
    </section>
  );
}
