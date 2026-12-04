import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Cloud,
  CloudUpload,
  FileText,
  HeartHandshake,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Palette,
  Printer,
  QrCode,
  Search,
  StickyNote,
  Trophy,
  Unlock,
  X,
} from 'lucide-react';
import { CuratorProfileData, PORTFOLIO_SECTIONS } from '../data/portfolioData';
import { BUILTIN_MEDIA_ITEMS } from '../data/sectionContentData';
import type { SaveSyncState } from '../App';
import { AppLang, SECTION_COPY_KK, UI_TEXT } from '../lib/i18n';
import { getDisplayDocumentMeta } from '../lib/formatUploadedFile';
import {
  getFileExtensionLabel,
  SectionNoteRecord,
  UploadedDocumentRecord,
} from '../lib/portfolioStorage';
import { useFocusTrap } from '../lib/useFocusTrap';

export type AppPage = 'cover' | 'contents' | 'section' | 'awards' | 'reviews';

interface HeaderProps {
  profile: CuratorProfileData;
  page: AppPage;
  activeSectionId: number;
  countsBySection: Record<number, number>;
  documents: UploadedDocumentRecord[];
  notes: SectionNoteRecord[];
  saveSync: SaveSyncState;
  isEditMode: boolean;
  lang: AppLang;
  cloudUserEmail: string | null;
  isCloudAdmin: boolean;
  cloudBusy: boolean;
  onChangeLang: (next: AppLang) => void;
  onGoCover: () => void;
  onGoContents: () => void;
  onGoAwards: () => void;
  onGoReviews: () => void;
  onOpenSection: (id: number) => void;
  onOpenDocumentInSection: (sectionId: number, docId: string) => void;
  onRequestEditMode: () => void;
  onExitEditMode: () => void;
  onOpenQr: () => void;
  onOpenFullPrint: () => void;
  designEditorOpen: boolean;
  onToggleDesignEditor: () => void;
  onSignInCloud: () => Promise<void>;
  onSignOutCloud: () => Promise<void>;
  onPublishCloud: () => Promise<void>;
}

export function Header({
  profile,
  page,
  activeSectionId,
  countsBySection,
  documents,
  notes,
  saveSync,
  isEditMode,
  lang,
  cloudUserEmail,
  isCloudAdmin,
  cloudBusy,
  onChangeLang,
  onGoCover,
  onGoContents,
  onGoAwards,
  onGoReviews,
  onOpenSection,
  onOpenDocumentInSection,
  onRequestEditMode,
  onExitEditMode,
  onOpenQr,
  onOpenFullPrint,
  designEditorOpen,
  onToggleDesignEditor,
  onSignInCloud,
  onSignOutCloud,
  onPublishCloud,
}: HeaderProps) {
  const t = UI_TEXT[lang];
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const drawerRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useFocusTrap(drawerRef, drawerOpen);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  const normalizedQuery = query.trim().toLowerCase();

  const getSectionTitle = (id: number, fallback: string) =>
    lang === 'kk' && SECTION_COPY_KK[id] ? SECTION_COPY_KK[id].title : fallback;

  const getSectionShortTitle = (id: number, fallback: string) =>
    lang === 'kk' && SECTION_COPY_KK[id] ? SECTION_COPY_KK[id].shortTitle : fallback;

  const filteredSections = useMemo(() => {
    if (!normalizedQuery) return PORTFOLIO_SECTIONS;
    return PORTFOLIO_SECTIONS.filter((s) => {
      const kk = SECTION_COPY_KK[s.id];
      return (
        s.title.toLowerCase().includes(normalizedQuery) ||
        s.shortTitle.toLowerCase().includes(normalizedQuery) ||
        (kk && kk.title.toLowerCase().includes(normalizedQuery)) ||
        (kk && kk.shortTitle.toLowerCase().includes(normalizedQuery)) ||
        String(s.id).includes(normalizedQuery)
      );
    });
  }, [normalizedQuery]);

  const matchedDocuments = useMemo(() => {
    if (!normalizedQuery) return [];
    const builtInMatches = BUILTIN_MEDIA_ITEMS.filter(
      (m) =>
        m.title.toLowerCase().includes(normalizedQuery) ||
        m.description.toLowerCase().includes(normalizedQuery) ||
        (m.issuer && m.issuer.toLowerCase().includes(normalizedQuery)) ||
        m.dateLabel.toLowerCase().includes(normalizedQuery)
    ).map((m) => ({
      id: m.id,
      sectionId: m.sectionId,
      title: m.title,
      fileName: m.fileName,
    }));

    const uploadedMatches = documents
      .filter((d) => d.sectionId >= 1 && d.sectionId <= PORTFOLIO_SECTIONS.length)
      .map((d) => ({ doc: d, meta: getDisplayDocumentMeta(d, lang) }))
      .filter(
        ({ doc, meta }) =>
          meta.displayTitle.toLowerCase().includes(normalizedQuery) ||
          doc.title.toLowerCase().includes(normalizedQuery) ||
          doc.fileName.toLowerCase().includes(normalizedQuery) ||
          doc.description.toLowerCase().includes(normalizedQuery) ||
          meta.displayDate.toLowerCase().includes(normalizedQuery)
      )
      .map(({ doc, meta }) => ({
        id: doc.id,
        sectionId: doc.sectionId,
        title: meta.displayTitle,
        fileName: doc.fileName,
      }));

    return [...builtInMatches, ...uploadedMatches].slice(0, 8);
  }, [documents, lang, normalizedQuery]);

  const builtInCountBySection = useMemo(() => {
    const map: Record<number, number> = {};
    BUILTIN_MEDIA_ITEMS.forEach((m) => {
      map[m.sectionId] = (map[m.sectionId] || 0) + 1;
    });
    return map;
  }, []);

  const matchedNotes = useMemo(() => {
    if (!normalizedQuery) return [];
    return notes
      .filter(
        (n) =>
          n.sectionId >= 1 &&
          n.sectionId <= PORTFOLIO_SECTIONS.length &&
          (n.title.toLowerCase().includes(normalizedQuery) ||
            n.content.toLowerCase().includes(normalizedQuery))
      )
      .slice(0, 5);
  }, [notes, normalizedQuery]);

  const handleDrawerSelect = (id: number) => {
    setDrawerOpen(false);
    setQuery('');
    onOpenSection(id);
  };

  const handleOpenMatchedDoc = (doc: { id: string; sectionId: number }) => {
    setDrawerOpen(false);
    setQuery('');
    onOpenDocumentInSection(doc.sectionId, doc.id);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#040D24]/82 backdrop-blur-xl border-b border-white/15 shadow-[0_8px_36px_rgba(2,6,20,0.6)] no-print">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px]"
          style={{
            background:
              'linear-gradient(to right, var(--design-accent-primary, #22D3EE), var(--design-accent-secondary, #8B5CF6), var(--design-accent-primary, #22D3EE))',
            opacity: 0.7,
          }}
        />
        <div className="max-w-7xl mx-auto px-3.5 sm:px-8 h-14 flex items-center justify-between gap-2 sm:gap-6">
          {/* Zone 1: Custom Glowing Laptop + Graduation Cap Brand Emblem -> Page 1 */}
          <button
            type="button"
            onClick={onGoCover}
            aria-label={`${t.brand} — ${t.navHome}`}
            className="inline-flex items-center gap-2.5 text-left text-[#F8FAFF] hover:text-[#22D3EE] transition-colors whitespace-nowrap shrink-0 group"
          >
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#0F2A5C] to-[#071636] border border-[#22D3EE]/45 group-hover:border-[#A855F7]/75 flex items-center justify-center shadow-[0_0_18px_rgba(34,211,238,0.28)] transition-colors shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                {/* Laptop frame */}
                <rect
                  x="6"
                  y="7"
                  width="24"
                  height="17"
                  rx="2.5"
                  stroke="#22D3EE"
                  strokeWidth="1.6"
                  fill="rgba(37,99,235,0.22)"
                />
                {/* Laptop base */}
                <path
                  d="M3.5 27.5 H32.5 L30.2 24.5 H5.8 Z"
                  stroke="#38BDF8"
                  strokeWidth="1.35"
                  fill="rgba(34,211,238,0.16)"
                  strokeLinejoin="round"
                />
                {/* Graduation cap inside screen */}
                <path
                  d="M11.5 14.5 L18 11.2 L24.5 14.5 L18 17.8 L11.5 14.5Z"
                  stroke="#E0F2FE"
                  strokeWidth="1.45"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 16V19.6C14 20.5 15.8 21.3 18 21.3C20.2 21.3 22 20.5 22 19.6V16"
                  stroke="#C084FC"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="font-display text-[15px] sm:text-[17px] font-bold tracking-tight">
              {t.brand}
            </span>
          </button>

          {/* Zone 2: Clean single-line navigation with glowing cyan oval contour on active tab */}
          <nav
            aria-label="Основная навигация"
            className="hidden md:flex items-center gap-2 lg:gap-4 text-sm font-medium text-[#C7DAFA]"
          >
            {[
              { id: 'cover' as const, label: t.navHome, onClick: onGoCover },
              { id: 'contents' as const, label: t.navContents, onClick: onGoContents },
              { id: 'reviews' as const, label: t.navReviews, onClick: onGoReviews },
            ].map((item) => {
              const isActive = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  aria-label={`Перейти на страницу: ${item.label}`}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-4 py-1.5 rounded-full transition-all duration-200 whitespace-nowrap shrink-0 border ${
                    isActive
                      ? 'text-[#FFFFFF] font-semibold bg-[#0C2B5E]/85 border-[#22D3EE]/90 shadow-[0_0_24px_-2px_rgba(34,211,238,0.62),inset_0_0_14px_rgba(34,211,238,0.28)]'
                      : 'border-transparent hover:text-[#FFFFFF] hover:bg-[#122D61]/55 hover:border-[#38BDF8]/35'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Glass Language Toggle (Violet-Blue Active Pill) + Search + All Sections Drawer */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Язык интерфейса"
              className="inline-flex items-center p-0.5 rounded-full bg-[#071636]/95 border border-[#8B5CF6]/42 shadow-[0_0_16px_-6px_rgba(139,92,246,0.45),inset_0_1px_4px_rgba(0,0,0,0.45)] shrink-0"
            >
              <button
                type="button"
                onClick={() => onChangeLang('ru')}
                aria-label="Переключить интерфейс на русский язык"
                aria-pressed={lang === 'ru'}
                className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-bold transition-all min-h-[30px] ${
                  lang === 'ru'
                    ? 'bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#A855F7] text-[#FFFFFF] shadow-[0_0_16px_rgba(168,85,247,0.55)]'
                    : 'text-[#C7DAFA] hover:text-[#FFFFFF]'
                }`}
              >
                RU
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('kk')}
                aria-label="Интерфейсті қазақ тіліне ауыстыру"
                aria-pressed={lang === 'kk'}
                className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-bold transition-all min-h-[30px] ${
                  lang === 'kk'
                    ? 'bg-gradient-to-r from-[#06B6D4] via-[#3B82F6] to-[#8B5CF6] text-[#FFFFFF] shadow-[0_0_16px_rgba(34,211,238,0.5)]'
                    : 'text-[#C7DAFA] hover:text-[#FFFFFF]'
                }`}
              >
                ҚАЗ
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleDesignEditor}
              aria-label={lang === 'kk' ? 'Дизайн редакторын ашу' : 'Открыть редактор дизайна сайта'}
              aria-pressed={designEditorOpen}
              title={lang === 'kk' ? 'Дизайн редакторы' : 'Редактор страниц и дизайна'}
              style={
                designEditorOpen
                  ? {
                      borderColor: 'var(--design-accent-primary, #22D3EE)',
                      boxShadow:
                        '0 0 20px -4px rgba(var(--design-primary-rgb), 0.7)',
                    }
                  : undefined
              }
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold transition-all min-h-[36px] shrink-0 whitespace-nowrap ${
                designEditorOpen
                  ? 'bg-[#0C2B5E]/90 text-[#FFFFFF] border'
                  : 'btn-tech-glass text-[#E0F2FE] hover:text-[#FFFFFF]'
              }`}
            >
              <Palette
                className="w-4 h-4 shrink-0"
                style={{ color: 'var(--design-accent-primary, #22D3EE)' }}
                aria-hidden="true"
              />
              <span className="hidden lg:inline">{lang === 'kk' ? 'Дизайн' : 'Дизайн'}</span>
            </button>

            {isEditMode ? (
              <button
                type="button"
                onClick={onExitEditMode}
                aria-label={lang === 'kk' ? 'Өңдеуді аяқтау' : 'Завершить редактирование'}
                title={lang === 'kk' ? 'Өңдеуді аяқтау' : 'Завершить режим редактирования'}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 transition-all min-h-[36px] shrink-0 whitespace-nowrap"
              >
                <Unlock className="w-4 h-4 shrink-0 text-emerald-300" aria-hidden="true" />
                <span className="hidden lg:inline">{lang === 'kk' ? 'Аяқтау' : 'Завершить'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onRequestEditMode}
                aria-label={lang === 'kk' ? 'Өңдеу режимін қосу' : 'Включить режим редактирования'}
                title={lang === 'kk' ? 'Өңдеу режимі' : 'Режим редактирования портфолио'}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold btn-tech-glass text-[#E0F2FE] hover:text-[#FFFFFF] transition-all min-h-[36px] shrink-0 whitespace-nowrap"
              >
                <Lock className="w-4 h-4 shrink-0 text-[#E9BD68]" aria-hidden="true" />
                <span className="hidden lg:inline">{lang === 'kk' ? 'Редакциялау' : 'Редактировать'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setDrawerOpen(true);
                window.setTimeout(() => searchInputRef.current?.focus(), 140);
              }}
              aria-label="Поиск по портфолио"
              title="Поиск по портфолио"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full btn-tech-glass text-[#C7DAFA] hover:text-[#22D3EE] shrink-0"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Открыть меню навигации: ${t.drawerTitle}`}
              className="relative inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold btn-tech-glass rounded-full whitespace-nowrap shrink-0 min-h-[36px]"
              aria-expanded={drawerOpen}
              aria-controls="sections-drawer"
            >
              <Menu className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.allSectionsBtn}</span>
              {isEditMode && (
                <span
                  aria-label={t.editModeActive}
                  title={t.editModeActive}
                  className="inline-flex items-center shrink-0"
                >
                  <Unlock className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Sleek Top-Bar Storage & Cloud Sync Progress Rail */}
        <div
          role="progressbar"
          aria-label="Синхронизация данных"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={saveSync.progress}
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-[#102B4D]/80 overflow-hidden transition-opacity duration-300 ${
            saveSync.status === 'saving' ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div
            className="h-full w-full bg-gradient-to-r from-[#3478F6] via-[#00D9FF] to-[#E9BD68] origin-left transition-transform duration-200 ease-out"
            style={{ transform: `scaleX(${Math.max(0, Math.min(1, saveSync.progress / 100))})` }}
          />
        </div>
      </header>

      {/* Slide-over Quick Section Jump & Global Portfolio Search Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div id="sections-drawer" className="fixed inset-0 z-50 flex justify-end no-print">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-[#010917]/75 backdrop-blur-xs"
            />
            <motion.aside
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="sections-drawer-title"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-md bg-[#071D3B]/96 backdrop-blur-2xl h-dvh shadow-[0_0_60px_rgba(0,0,0,0.7)] flex flex-col border-l border-[#00D9FF]/22 text-[#F4F7FF]"
            >
              <div className="px-5 sm:px-6 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 sm:pb-5 bg-imperial-banner border-b border-[#00D9FF]/20 flex items-center justify-between gap-4 shrink-0">
                <div className="min-w-0">
                  <h2
                    id="sections-drawer-title"
                    className="font-display text-lg sm:text-xl font-bold text-[#F4F7FF]"
                  >
                    {t.drawerTitle}
                  </h2>
                  <p className="text-xs text-[#B8C9E2] mt-1 truncate">
                    {profile.fullName} · {profile.groupName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Закрыть меню"
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-[#B8C9E2] hover:text-[#F4F7FF] hover:bg-white/10 transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="px-5 sm:px-6 py-3.5 border-b border-[#00D9FF]/15 bg-[#031126]/65 space-y-3 shrink-0">
                <label className="relative block">
                  <span className="sr-only">{t.searchPlaceholder}</span>
                  <Search
                    className="w-4 h-4 text-[#00D9FF]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#102B4D]/80 border border-[#00D9FF]/22 rounded-xl text-[#F4F7FF] placeholder:text-[#B8C9E2]/60 focus:outline-none focus:border-[#00D9FF]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Очистить поиск"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-[#B8C9E2] hover:text-[#F4F7FF]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </label>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onGoReviews();
                    }}
                    aria-label={`Перейти в раздел: ${t.navReviews}`}
                    aria-current={page === 'reviews' ? 'page' : undefined}
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold border transition-colors min-h-[38px] ${
                      page === 'reviews'
                        ? 'bg-[#3478F6]/30 text-[#F4F7FF] border-[#00D9FF]/60'
                        : 'bg-[#102B4D]/65 text-[#F4F7FF] border-[#00D9FF]/20 hover:bg-[#163864]'
                    }`}
                  >
                    <HeartHandshake
                      className="w-3.5 h-3.5 text-[#B9A4FF] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{t.navReviews}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenFullPrint();
                    }}
                    aria-label={`Открыть сводную печать: ${t.fullPrint}`}
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-[#102B4D]/65 text-[#F4F7FF] border border-[#00D9FF]/20 hover:bg-[#163864] transition-colors min-h-[38px]"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#00D9FF] shrink-0" aria-hidden="true" />
                    <span className="truncate">{t.fullPrint}</span>
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain px-3.5 sm:px-4 py-4 space-y-5">
                {matchedDocuments.length > 0 && (
                  <div className="space-y-1">
                    <div className="px-3 text-[11px] font-semibold text-[#B8C9E2]">
                      Найденные документы ({matchedDocuments.length})
                    </div>
                    {matchedDocuments.map((doc) => {
                      const sec = PORTFOLIO_SECTIONS.find((s) => s.id === doc.sectionId);
                      return (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => handleOpenMatchedDoc(doc)}
                          className="w-full text-left px-3.5 py-3 rounded-xl hover:bg-[#102B4D]/75 transition-colors flex items-start gap-3 group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#E9BD68]/15 border border-[#E9BD68]/30 text-[#E9BD68] flex items-center justify-center shrink-0 mt-0.5">
                            <FileText className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-[#F4F7FF] group-hover:text-[#00D9FF] truncate">
                              {doc.title}
                            </div>
                            <div className="text-xs text-[#B8C9E2] truncate mt-0.5">
                              <span className="font-mono-num text-[#00D9FF]">
                                {getFileExtensionLabel(doc.fileName)}
                              </span>
                              {' · '}
                              {sec
                                ? `${sec.id}. ${getSectionShortTitle(sec.id, sec.shortTitle)}`
                                : `#${doc.sectionId}`}
                            </div>
                          </div>
                          <ArrowRight
                            className="w-4 h-4 text-[#B8C9E2]/70 mt-1 shrink-0"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                {matchedNotes.length > 0 && (
                  <div className="space-y-1">
                    <div className="px-3 text-[11px] font-semibold text-[#B8C9E2]">
                      Текстовые блоки ({matchedNotes.length})
                    </div>
                    {matchedNotes.map((note) => {
                      const sec = PORTFOLIO_SECTIONS.find((s) => s.id === note.sectionId);
                      return (
                        <button
                          key={note.id}
                          type="button"
                          onClick={() => handleDrawerSelect(note.sectionId)}
                          className="w-full text-left px-3.5 py-3 rounded-xl hover:bg-[#102B4D]/75 transition-colors flex items-start gap-3 group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#00D9FF]/12 border border-[#00D9FF]/25 text-[#00D9FF] flex items-center justify-center shrink-0 mt-0.5">
                            <StickyNote className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-[#F4F7FF] group-hover:text-[#00D9FF] truncate">
                              {note.title}
                            </div>
                            <div className="text-xs text-[#B8C9E2] line-clamp-1 mt-0.5">
                              {sec
                                ? `${sec.id}. ${getSectionShortTitle(sec.id, sec.shortTitle)} · `
                                : ''}
                              {note.content}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-1">
                  {normalizedQuery && (
                    <div className="px-3 text-[11px] font-semibold text-[#B8C9E2]">
                      {t.sectionsWord} ({filteredSections.length})
                    </div>
                  )}
                  {filteredSections.map((section) => {
                    const SectionIcon = section.icon;
                    const isActive = page === 'section' && section.id === activeSectionId;
                    const count =
                      (countsBySection[section.id] || 0) + (builtInCountBySection[section.id] || 0);
                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => handleDrawerSelect(section.id)}
                        aria-current={isActive ? 'page' : undefined}
                        aria-label={`Раздел ${section.id}: ${getSectionTitle(section.id, section.title)}`}
                        className={`w-full text-left px-3.5 py-3 rounded-xl transition-all flex items-center gap-3.5 group border ${
                          isActive
                            ? 'bg-gradient-to-r from-[#3478F6]/30 to-[#00D9FF]/15 text-[#F4F7FF] border-[#00D9FF]/50 shadow-[0_0_20px_rgba(0,217,255,0.14)]'
                            : 'border-transparent hover:bg-[#102B4D]/75 hover:border-[#00D9FF]/20 text-[#F4F7FF]'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                            isActive
                              ? 'bg-[#00D9FF]/20 border-[#00D9FF]/50 text-[#00D9FF]'
                              : 'bg-[#102B4D] border-[#00D9FF]/15 text-[#00D9FF] group-hover:border-[#00D9FF]/45'
                          }`}
                        >
                          <SectionIcon className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold leading-snug">
                            <span
                              className={`font-mono-num text-xs mr-1.5 ${
                                isActive ? 'text-[#FFE3A1]' : 'text-[#E9BD68]'
                              }`}
                            >
                              {String(section.id).padStart(2, '0')}
                            </span>
                            {getSectionTitle(section.id, section.title)}
                          </div>
                          <div className="text-xs mt-0.5 font-mono-num text-[#B8C9E2]">
                            {count > 0 ? `${count} ${t.filesWord}` : t.open}
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                            isActive ? 'text-[#00D9FF]' : 'text-[#B8C9E2]/65'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}

                  {normalizedQuery &&
                    filteredSections.length === 0 &&
                    matchedDocuments.length === 0 &&
                    matchedNotes.length === 0 && (
                      <div className="py-10 px-4 text-center text-sm text-[#B8C9E2]">
                        По запросу «{query}» ничего не найдено.
                      </div>
                    )}
                </div>
              </div>

              <div className="shrink-0 px-5 sm:px-6 pt-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#00D9FF]/15 bg-[#031126]/85 space-y-2.5">
                <nav
                  aria-label="Быстрые ссылки меню"
                  className="flex items-center justify-between gap-2 text-xs font-semibold"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onGoCover();
                    }}
                    aria-label={`Перейти на страницу: ${t.navHome}`}
                    aria-current={page === 'cover' ? 'page' : undefined}
                    className="py-1 text-[#B8C9E2] hover:text-[#00D9FF] transition-colors whitespace-nowrap"
                  >
                    {t.navHome}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onGoContents();
                    }}
                    aria-label={`Перейти на страницу: ${t.navContents}`}
                    aria-current={page === 'contents' ? 'page' : undefined}
                    className="py-1 text-[#B8C9E2] hover:text-[#00D9FF] transition-colors whitespace-nowrap"
                  >
                    {t.navContents}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onToggleDesignEditor();
                    }}
                    aria-label={lang === 'kk' ? 'Дизайн редакторы' : 'Редактор дизайна'}
                    className="inline-flex items-center gap-1.5 py-1 text-[#C084FC] hover:text-[#FFFFFF] transition-colors whitespace-nowrap"
                  >
                    <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{lang === 'kk' ? 'Дизайн' : 'Дизайн'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenQr();
                    }}
                    aria-label={`Открыть ${t.qrCode}`}
                    className="inline-flex items-center gap-1.5 py-1 text-[#00D9FF] hover:text-[#FFE3A1] transition-colors whitespace-nowrap"
                  >
                    <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.qrCode}</span>
                  </button>
                </nav>

                {isEditMode ? (
                  <div className="space-y-2">
                    {isCloudAdmin ? (
                      <div className="p-2.5 rounded-xl bg-[#102B4D]/80 border border-[#00D9FF]/25 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#00D9FF] truncate">
                            <Cloud className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">{t.cloudConnected}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => void onSignOutCloud()}
                            title={t.cloudSignOut}
                            aria-label={t.cloudSignOut}
                            className="inline-flex items-center gap-1 text-[#B8C9E2] hover:text-rose-300 transition-colors shrink-0"
                          >
                            <LogOut className="w-3 h-3" aria-hidden="true" />
                            <span>{t.exitEdit}</span>
                          </button>
                        </div>
                        <button
                          type="button"
                          disabled={cloudBusy}
                          onClick={() => void onPublishCloud()}
                          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg btn-tech-primary text-xs font-semibold disabled:opacity-60 min-h-[38px]"
                        >
                          {cloudBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FFE3A1]" />
                          ) : (
                            <CloudUpload className="w-3.5 h-3.5 text-[#FFE3A1]" />
                          )}
                          <span>{cloudBusy ? t.cloudPublishing : t.cloudPublish}</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={cloudBusy}
                        onClick={() => void onSignInCloud()}
                        className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#102B4D]/80 hover:bg-[#173964] border border-[#00D9FF]/35 text-xs font-semibold text-[#00D9FF] transition-colors min-h-[40px]"
                      >
                        <Cloud className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {cloudUserEmail ? `${cloudUserEmail} · ${t.cloudSignIn}` : t.cloudSignIn}
                        </span>
                      </button>
                    )}

                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-500/12 border border-emerald-400/30">
                      <div className="flex items-center gap-2 min-w-0">
                        <Unlock className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
                        <span className="text-xs font-semibold text-emerald-200 truncate">
                          {t.editModeActive}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onExitEditMode();
                          setDrawerOpen(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#031126]/80 hover:bg-[#071D3B] border border-emerald-400/35 text-xs font-semibold text-emerald-200 transition-colors whitespace-nowrap shrink-0"
                      >
                        {t.exitEdit}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onRequestEditMode();
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl btn-tech-glass text-xs sm:text-sm font-semibold min-h-[44px]"
                  >
                    <Lock className="w-4 h-4 text-[#E9BD68]" aria-hidden="true" />
                    <span>{t.editModeBtn}</span>
                  </button>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
