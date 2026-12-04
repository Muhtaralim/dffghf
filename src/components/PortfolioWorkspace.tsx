import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  CloudUpload,
  Database,
  Download,
  LayoutGrid,
  Loader2,
  Lock,
  Printer,
  Upload,
} from 'lucide-react';
import { CuratorProfileData, PORTFOLIO_SECTIONS } from '../data/portfolioData';
import { getBuiltInMediaForSection } from '../data/sectionContentData';
import type { SaveSyncState } from '../App';
import { AppLang, SECTION_COPY_KK, UI_TEXT } from '../lib/i18n';
import { getDisplayDocumentMeta } from '../lib/formatUploadedFile';
import {
  SectionNoteRecord,
  UploadedDocumentRecord,
} from '../lib/portfolioStorage';
import { DocumentViewerModal, ViewerDocumentItem } from './DocumentViewerModal';
import { GeneralInfoEditor } from './GeneralInfoEditor';
import { SectionBuiltInContent } from './SectionBuiltInContent';
import { SectionDocumentsManager } from './SectionDocumentsManager';

interface PortfolioWorkspaceProps {
  activeSectionId: number;
  profile: CuratorProfileData;
  customPhotoBlob: Blob | null;
  documents: UploadedDocumentRecord[];
  notes: SectionNoteRecord[];
  isEditMode: boolean;
  lang: AppLang;
  cloudAdminReady: boolean;
  cloudBusy: boolean;
  saveSync: SaveSyncState;
  pendingViewerDocId: string | null;
  onConsumePendingViewerDoc: () => void;
  onExitEditMode: () => void;
  onSelectSection: (id: number) => void;
  onGoContents: () => void;
  onOpenFullPrint: () => void;
  onSignInCloud: () => Promise<void>;
  onPublishCloud: () => Promise<void>;
  onUploadFiles: (sectionId: number, files: File[]) => Promise<void>;
  onUpdateDocument: (doc: UploadedDocumentRecord) => Promise<void>;
  onBatchUpdateDocuments: (docs: UploadedDocumentRecord[]) => Promise<void>;
  onDeleteDocument: (id: string) => Promise<void>;
  onReorderDocument: (sectionId: number, id: string, direction: 'up' | 'down') => Promise<void>;
  onSaveNote: (
    sectionId: number,
    note: { id?: string; title: string; content: string }
  ) => Promise<SectionNoteRecord>;
  onDeleteNote: (id: string) => Promise<void>;
  onSaveProfile: (next: CuratorProfileData) => Promise<void>;
  onSavePhoto: (blob: Blob | null) => Promise<void>;
  onExportBackup: () => Promise<void>;
  onImportBackup: (file: File) => Promise<void>;
  onReplaceDocument: (docId: string, file: File) => Promise<void>;
  onMoveDocument: (docId: string, targetSectionId: number) => Promise<void>;
  onDownloadDocument: (doc: UploadedDocumentRecord) => void;
}

export function PortfolioWorkspace({
  activeSectionId,
  profile,
  customPhotoBlob,
  documents,
  notes,
  isEditMode,
  lang,
  cloudAdminReady,
  cloudBusy,
  saveSync,
  pendingViewerDocId,
  onConsumePendingViewerDoc,
  onExitEditMode,
  onSelectSection,
  onGoContents,
  onOpenFullPrint,
  onSignInCloud,
  onPublishCloud,
  onUploadFiles,
  onUpdateDocument,
  onBatchUpdateDocuments,
  onDeleteDocument,
  onReorderDocument,
  onSaveNote,
  onDeleteNote,
  onSaveProfile,
  onSavePhoto,
  onExportBackup,
  onImportBackup,
  onReplaceDocument,
  onMoveDocument,
  onDownloadDocument,
}: PortfolioWorkspaceProps) {
  const t = UI_TEXT[lang];
  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [viewerDocId, setViewerDocId] = useState<string | null>(null);
  const [customViewerDocs, setCustomViewerDocs] = useState<ViewerDocumentItem[] | null>(null);
  const [customViewerActiveId, setCustomViewerActiveId] = useState<string | null>(null);

  const currentIndex = PORTFOLIO_SECTIONS.findIndex((s) => s.id === activeSectionId);
  const currentSection = PORTFOLIO_SECTIONS[currentIndex] ?? PORTFOLIO_SECTIONS[0];
  const SectionIcon = currentSection.icon;
  const prevSection = currentIndex > 0 ? PORTFOLIO_SECTIONS[currentIndex - 1] : null;
  const nextSection =
    currentIndex < PORTFOLIO_SECTIONS.length - 1 ? PORTFOLIO_SECTIONS[currentIndex + 1] : null;

  const getTitle = (id: number, fallback: string) =>
    lang === 'kk' && SECTION_COPY_KK[id] ? SECTION_COPY_KK[id].title : fallback;

  const getShortTitle = (id: number, fallback: string) =>
    lang === 'kk' && SECTION_COPY_KK[id] ? SECTION_COPY_KK[id].shortTitle : fallback;

  const sectionDocs = useMemo(() => {
    return documents.filter((d) => d.sectionId === activeSectionId);
  }, [documents, activeSectionId]);
  const sectionNotes = notes.filter((n) => n.sectionId === activeSectionId);

  const builtInMediaItems = useMemo<ViewerDocumentItem[]>(() => {
    return getBuiltInMediaForSection(activeSectionId).map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      dateLabel: item.dateLabel,
      fileName: item.fileName,
      fileType: item.fileName.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
      previewUrl: item.src,
    }));
  }, [activeSectionId]);

  const formattedSectionViewerDocs = useMemo<ViewerDocumentItem[]>(() => {
    return sectionDocs.map((d) => {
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
      };
    });
  }, [sectionDocs, lang]);

  const combinedViewerDocs = useMemo<ViewerDocumentItem[]>(
    () => [...builtInMediaItems, ...formattedSectionViewerDocs],
    [builtInMediaItems, formattedSectionViewerDocs]
  );

  useEffect(() => {
    if (!pendingViewerDocId) {
      setViewerDocId(null);
    }
  }, [activeSectionId, pendingViewerDocId]);

  useEffect(() => {
    if (!pendingViewerDocId) return;
    if (combinedViewerDocs.some((d) => d.id === pendingViewerDocId)) {
      setViewerDocId(pendingViewerDocId);
      onConsumePendingViewerDoc();
    }
  }, [pendingViewerDocId, combinedViewerDocs, onConsumePendingViewerDoc]);

  const handleExportClick = async () => {
    setBackupNotice('Подготовка резервной копии...');
    try {
      await onExportBackup();
      setBackupNotice('Резервная копия портфолио сохранена.');
    } catch {
      setBackupNotice('Не удалось экспортировать копию.');
    }
    setTimeout(() => setBackupNotice(null), 3500);
  };

  const handleImportChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupNotice('Восстанавливаем материалы...');
    try {
      await onImportBackup(file);
      setBackupNotice('Портфолио успешно восстановлено.');
    } catch {
      setBackupNotice('Не удалось прочитать файл копии.');
    } finally {
      if (backupInputRef.current) backupInputRef.current.value = '';
      setTimeout(() => setBackupNotice(null), 3500);
    }
  };

  return (
    <section
      aria-labelledby="workspace-section-heading"
      className="relative min-h-[calc(100dvh-6.25rem)] py-3 sm:py-4"
    >
      <div className="relative max-w-[1600px] mx-auto px-3 sm:px-6 space-y-3 sm:space-y-3.5">
        {/* Clean Single-Row Page Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 no-print">
          <button
            type="button"
            onClick={onGoContents}
            aria-label={`Вернуться к странице: ${t.navContents}`}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl btn-tech-glass text-xs sm:text-sm font-semibold min-h-[40px] whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 text-[#00D9FF]" aria-hidden="true" />
            <span>{t.navContents}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {isEditMode && (
              <>
                {cloudAdminReady ? (
                  <button
                    type="button"
                    disabled={cloudBusy}
                    onClick={() => void onPublishCloud()}
                    title={t.cloudPublish}
                    aria-label={cloudBusy ? t.cloudPublishing : t.cloudPublish}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl btn-tech-primary text-xs font-semibold whitespace-nowrap min-h-[40px] disabled:opacity-60"
                  >
                    {cloudBusy ? (
                      <Loader2 className="w-3.5 h-3.5 text-[#FFE3A1] animate-spin" aria-hidden="true" />
                    ) : (
                      <CloudUpload className="w-3.5 h-3.5 text-[#FFE3A1]" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">{t.cloudPublish}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={cloudBusy}
                    onClick={() => void onSignInCloud()}
                    title={t.cloudSignIn}
                    aria-label={t.cloudSignIn}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl btn-tech-glass text-xs font-semibold text-[#00D9FF] whitespace-nowrap min-h-[40px]"
                  >
                    <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{t.cloudSignIn}</span>
                  </button>
                )}

                <input
                  ref={backupInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => void handleExportClick()}
                  title={t.saveBackup}
                  aria-label={t.saveBackup}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl btn-tech-glass text-xs font-semibold whitespace-nowrap min-h-[40px]"
                >
                  <Download className="w-3.5 h-3.5 text-[#E9BD68]" aria-hidden="true" />
                  <span className="hidden lg:inline">{t.backupShort}</span>
                </button>
                <button
                  type="button"
                  onClick={() => backupInputRef.current?.click()}
                  title={t.loadBackup}
                  aria-label={t.loadBackup}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl btn-tech-glass text-xs font-semibold whitespace-nowrap min-h-[40px]"
                >
                  <Upload className="w-3.5 h-3.5 text-[#00D9FF]" aria-hidden="true" />
                  <span className="hidden lg:inline">{t.restoreShort}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onOpenFullPrint}
              title={t.printDossierTitle}
              aria-label={t.printDossierTitle}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl btn-tech-glass text-xs font-semibold whitespace-nowrap min-h-[40px]"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#00D9FF]" aria-hidden="true" />
              <span className="hidden sm:inline">{t.fullPrint}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              title={t.printBtn}
              aria-label={`${t.printBtn} текущего раздела`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl btn-tech-glass text-xs font-semibold whitespace-nowrap min-h-[40px]"
            >
              <Printer className="w-3.5 h-3.5 text-[#E9BD68]" aria-hidden="true" />
              <span className="hidden md:inline">{t.printBtn}</span>
            </button>

            {isEditMode && (
              <button
                type="button"
                onClick={onExitEditMode}
                title={t.finishEdit}
                aria-label={`${t.finishEdit} редактирование`}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-xs font-semibold text-emerald-200 transition-colors whitespace-nowrap min-h-[40px]"
              >
                <Lock className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                <span>{t.finishEdit}</span>
              </button>
            )}
          </div>
        </div>

        {backupNotice && (
          <div
            role="status"
            className="px-4 py-3 rounded-xl glass-panel border border-[#00D9FF]/45 text-[#F4F7FF] text-xs sm:text-sm font-medium no-print"
          >
            {backupNotice}
          </div>
        )}

        {/* Dedicated Glass Folio Card for the Active Section */}
        <div className="glass-panel print-clean-paper rounded-[24px] sm:rounded-[28px] overflow-hidden">
          {/* Deep Sapphire Luminous Section Header (Hidden for Section 1 since GeneralInfoEditor has its own dedicated title) */}
          {activeSectionId !== 1 && (
            <div className="relative bg-imperial-banner text-[#F4F7FF] px-5 sm:px-8 pt-6 pb-6 overflow-hidden">
            <div className="relative flex items-center justify-end gap-2.5 sm:gap-3 mb-2">

              {(isEditMode || saveSync.status === 'saving' || saveSync.status === 'error') && (
                <div
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-2 text-xs font-medium no-print"
                >
                  {saveSync.status === 'saving' && (
                    <>
                      <Loader2
                        className="w-3.5 h-3.5 text-[#00D9FF] animate-spin shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-[#00D9FF] whitespace-nowrap">{saveSync.detail}</span>
                      <div
                        role="progressbar"
                        aria-label={saveSync.detail}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={saveSync.progress}
                        className="w-20 sm:w-28 h-1.5 rounded-full bg-white/15 overflow-hidden shrink-0"
                      >
                        <div
                          className="h-full w-full bg-gradient-to-r from-[#3478F6] via-[#00D9FF] to-[#E9BD68] rounded-full origin-left transition-transform duration-200 ease-out"
                          style={{
                            transform: `scaleX(${Math.max(0.05, Math.min(1, saveSync.progress / 100))})`,
                          }}
                        />
                      </div>
                      <span className="font-mono-num text-[#E9BD68] w-8 text-right shrink-0">
                        {saveSync.progress}%
                      </span>
                    </>
                  )}
                  {saveSync.status === 'saved' && (
                    <>
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-emerald-300">
                        {cloudAdminReady ? t.cloudConnected : 'Автосохранение'}
                        {saveSync.lastSavedAt ? (
                          <span className="font-mono-num text-[#B8C9E2] ml-1.5">
                            · {saveSync.lastSavedAt}
                          </span>
                        ) : null}
                      </span>
                    </>
                  )}
                  {saveSync.status === 'error' && (
                    <>
                      <AlertCircle
                        className="w-3.5 h-3.5 text-rose-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-rose-300">{saveSync.detail}</span>
                    </>
                  )}
                  {saveSync.status === 'ready' && (
                    <>
                      <Database
                        className="w-3.5 h-3.5 text-[#B8C9E2] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-[#B8C9E2]">
                        {cloudAdminReady ? t.cloudConnected : 'Автосохранение'}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="relative flex flex-col items-center justify-center text-center py-2 px-2">
              <h1
                id="workspace-section-heading"
                className="font-display font-[700] text-[36px] sm:text-[40px] text-[#DCC18B] tracking-tight leading-tight drop-shadow-[0_2px_14px_rgba(220,193,139,0.35)]"
              >
                {getTitle(currentSection.id, currentSection.title)}
              </h1>
            </div>

            {/* Luminous Cyan & Gold Hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-transparent via-[#E9BD68] to-transparent"
            />
          </div>
          )}

          {/* Body */}
          <div className="px-4 sm:px-8 py-4 sm:py-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSectionId}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                {activeSectionId === 1 && (
                  <GeneralInfoEditor
                    profile={profile}
                    customPhotoBlob={customPhotoBlob}
                    isEditMode={isEditMode}
                    lang={lang}
                    onSaveProfile={onSaveProfile}
                    onSavePhoto={onSavePhoto}
                  />
                )}

                <SectionBuiltInContent
                  sectionId={activeSectionId}
                  lang={lang}
                  onOpenMedia={(mediaId) => {
                    setCustomViewerDocs(null);
                    setCustomViewerActiveId(null);
                    setViewerDocId(mediaId);
                  }}
                  onOpenCustomViewer={(items, activeId) => {
                    setViewerDocId(null);
                    setCustomViewerDocs(items);
                    setCustomViewerActiveId(activeId);
                  }}
                  documents={documents}
                  isEditMode={isEditMode}
                  onUploadFiles={onUploadFiles}
                  onUpdateDocument={onUpdateDocument}
                  onDeleteDocument={onDeleteDocument}
                  onReplaceDocument={onReplaceDocument}
                  onDownloadDocument={onDownloadDocument}
                />

                {isEditMode && (
                  <SectionDocumentsManager
                    section={currentSection}
                    documents={sectionDocs}
                    notes={sectionNotes}
                    isEditMode={isEditMode}
                    lang={lang}
                    hasBuiltInContent={activeSectionId >= 1 && activeSectionId <= 10}
                    onOpenDocument={(docId) => {
                      setCustomViewerDocs(null);
                      setCustomViewerActiveId(null);
                      setViewerDocId(docId);
                    }}
                    onUploadFiles={onUploadFiles}
                    onUpdateDocument={onUpdateDocument}
                    onBatchUpdateDocuments={onBatchUpdateDocuments}
                    onDeleteDocument={onDeleteDocument}
                    onReorderDocument={onReorderDocument}
                    onSaveNote={onSaveNote}
                    onDeleteNote={onDeleteNote}
                    onReplaceDocument={onReplaceDocument}
                    onMoveDocument={onMoveDocument}
                    onDownloadDocument={onDownloadDocument}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Dark Glass Section Pagination Footer */}
          <nav
            aria-label="Навигация по разделам портфолио"
            className="px-4 sm:px-10 py-4 sm:py-5 bg-[#031126]/70 border-t border-[#00D9FF]/16 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 no-print"
          >
            {prevSection ? (
              <button
                type="button"
                onClick={() => onSelectSection(prevSection.id)}
                aria-label={`${t.prevSection}: ${prevSection.id}. ${getTitle(prevSection.id, prevSection.title)}`}
                className="inline-flex items-center gap-3 px-4 py-3 rounded-xl btn-tech-glass text-left min-h-[48px] sm:max-w-[40%]"
              >
                <ArrowLeft className="w-4 h-4 text-[#00D9FF] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-[#B8C9E2]">{t.prevSection}</div>
                  <div className="text-xs sm:text-sm font-bold text-[#F4F7FF] truncate">
                    {prevSection.id}. {getShortTitle(prevSection.id, prevSection.shortTitle)}
                  </div>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoContents}
                aria-label={`${t.back}: ${t.navContents}`}
                className="inline-flex items-center gap-3 px-4 py-3 rounded-xl btn-tech-glass text-left min-h-[48px]"
              >
                <ArrowLeft className="w-4 h-4 text-[#00D9FF] shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-[11px] font-medium text-[#B8C9E2]">{t.back}</div>
                  <div className="text-xs sm:text-sm font-bold text-[#F4F7FF]">{t.navContents}</div>
                </div>
              </button>
            )}

            <button
              type="button"
              onClick={onGoContents}
              aria-label={`Открыть содержание: ${t.allCountSections}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#B8C9E2] hover:text-[#00D9FF] transition-colors whitespace-nowrap"
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              <span>{t.allCountSections}</span>
            </button>

            {nextSection ? (
              <button
                type="button"
                onClick={() => onSelectSection(nextSection.id)}
                aria-label={`${t.nextSection}: ${nextSection.id}. ${getTitle(nextSection.id, nextSection.title)}`}
                className="inline-flex items-center justify-end gap-3 px-4 py-3 rounded-xl btn-tech-primary text-right min-h-[48px] sm:max-w-[40%]"
              >
                <div className="min-w-0">
                  <div className="text-[11px] text-[#F4F7FF]/85">{t.nextSection}</div>
                  <div className="text-xs sm:text-sm font-bold truncate">
                    {nextSection.id}. {getShortTitle(nextSection.id, nextSection.shortTitle)}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#FFE3A1] shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoContents}
                aria-label={`${t.endPortfolio}: ${t.toContents}`}
                className="inline-flex items-center justify-end gap-3 px-4 py-3 rounded-xl btn-tech-primary text-right min-h-[48px]"
              >
                <div>
                  <div className="text-[11px] text-[#F4F7FF]/85">{t.endPortfolio}</div>
                  <div className="text-xs sm:text-sm font-bold">{t.toContents}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#FFE3A1] shrink-0" aria-hidden="true" />
              </button>
            )}
          </nav>
        </div>
      </div>

      {/* Fullscreen Document Preview Modal */}
      <DocumentViewerModal
        documents={customViewerDocs || combinedViewerDocs}
        activeDocId={customViewerActiveId || viewerDocId}
        onClose={() => {
          setCustomViewerDocs(null);
          setCustomViewerActiveId(null);
          setViewerDocId(null);
        }}
        onNavigate={(id) => {
          if (customViewerDocs) {
            setCustomViewerActiveId(id);
          } else {
            setViewerDocId(id);
          }
        }}
      />
    </section>
  );
}
