import { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { FileText, Printer, X } from 'lucide-react';
import { CuratorProfileData, PORTFOLIO_SECTIONS } from '../data/portfolioData';
import {
  CONCLUSION_CONTENT,
  DOCUMENTATION_CHECKLISTS,
  getBuiltInMediaForSection,
  GROUP_PASSPORT_META,
  METHOD_ACTIVITY_BLOCKS,
  PRIDE_HIGHLIGHTS,
  STUDENT_ACHIEVEMENTS,
} from '../data/sectionContentData';
import { AppLang, SECTION_COPY_KK, UI_TEXT } from '../lib/i18n';
import { getDisplayDocumentMeta } from '../lib/formatUploadedFile';
import { useFocusTrap } from '../lib/useFocusTrap';
import {
  formatFileSize,
  getFileExtensionLabel,
  isImageType,
  PortfolioReviewRecord,
  SectionNoteRecord,
  UploadedDocumentRecord,
} from '../lib/portfolioStorage';
import { CuratorPortrait } from './CuratorPortrait';

interface FullPortfolioPrintModalProps {
  open: boolean;
  profile: CuratorProfileData;
  customPhotoBlob: Blob | null;
  documents: UploadedDocumentRecord[];
  notes: SectionNoteRecord[];
  reviews: PortfolioReviewRecord[];
  lang: AppLang;
  onClose: () => void;
}

function PrintImage({ doc, lang }: { doc: UploadedDocumentRecord; lang: AppLang }) {
  const url = useMemo(() => URL.createObjectURL(doc.blob), [doc.blob]);
  const meta = useMemo(() => getDisplayDocumentMeta(doc, lang), [doc, lang]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);

  return (
    <figure className="break-inside-avoid rounded-xl border border-[#DCE3F2] bg-white p-3 space-y-2">
      <img
        src={url}
        alt={meta.displayTitle}
        className="w-full max-h-[420px] object-contain mx-auto rounded-lg bg-[#F8FAFE]"
      />
      <figcaption className="text-xs text-[#0B1238]">
        {meta.folderLabel && (
          <div className="text-[11px] font-semibold text-[#1E40C8]">{meta.folderLabel}</div>
        )}
        <div className="font-bold">{meta.displayTitle}</div>
        {meta.displayDescription && (
          <div className="text-[#586384] mt-0.5">{meta.displayDescription}</div>
        )}
        {meta.displayDate && (
          <div className="font-mono-num text-[11px] text-[#586384] mt-0.5">{meta.displayDate}</div>
        )}
      </figcaption>
    </figure>
  );
}

export function FullPortfolioPrintModal({
  open,
  profile,
  customPhotoBlob,
  documents,
  notes,
  reviews,
  lang,
  onClose,
}: FullPortfolioPrintModalProps) {
  const t = UI_TEXT[lang];
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useFocusTrap(dialogRef, open);

  const customPhotoUrl = useMemo(() => {
    if (!customPhotoBlob) return null;
    return URL.createObjectURL(customPhotoBlob);
  }, [customPhotoBlob]);

  useEffect(() => {
    return () => {
      if (customPhotoUrl) URL.revokeObjectURL(customPhotoUrl);
    };
  }, [customPhotoUrl]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.classList.add('printing-full-dossier');

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      document.body.style.overflow = prevOverflow;
      document.documentElement.classList.remove('printing-full-dossier');
    };
  }, [open, onClose]);

  const sectionsWithContent = useMemo(() => {
    return PORTFOLIO_SECTIONS.map((sec) => {
      const secDocs = documents.filter((d) => d.sectionId === sec.id);
      const secNotes = notes.filter((n) => n.sectionId === sec.id);
      const builtInMedia = getBuiltInMediaForSection(sec.id);
      const title = lang === 'kk' && SECTION_COPY_KK[sec.id] ? SECTION_COPY_KK[sec.id].title : sec.title;
      return { sec, title, secDocs, secNotes, builtInMedia };
    }).filter(
      (item) =>
        item.sec.id <= 10 ||
        item.secDocs.length > 0 ||
        item.secNotes.length > 0 ||
        item.builtInMedia.length > 0
    );
  }, [documents, notes, lang]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          ref={dialogRef}
          id="full-dossier-print-root"
          role="dialog"
          aria-modal="true"
          aria-labelledby="full-print-heading"
          className="fixed inset-0 z-[140] bg-[#031126]/95 print:bg-white flex flex-col"
        >
          {/* Sticky Action Bar (hidden during print) */}
          <div className="shrink-0 px-4 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 bg-imperial-banner border-b border-[#00D9FF]/22 text-[#F4F7FF] flex flex-wrap items-center justify-between gap-3 shadow-lg no-print">
            <div className="min-w-0">
              <h2 id="full-print-heading" className="font-display text-base sm:text-lg font-bold text-[#F4F7FF] truncate">
                {t.printDossierTitle}
              </h2>
              <p className="text-[11px] text-[#B8C9E2] truncate hidden sm:block">
                {t.printDossierSubtitle}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#E9BD68] to-[#FFE3A1] hover:brightness-105 text-[#031126] text-xs sm:text-sm font-bold transition-all min-h-[40px] shadow-[0_6px_20px_-6px_rgba(233,189,104,0.65)]"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>{t.printNow}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть окно сводной печати"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-[#B8C9E2] hover:text-[#F4F7FF] hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Printable Dossier Pages */}
          <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-8 print:overflow-visible print:p-0">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto bg-white rounded-2xl border border-[#DCE3F2] shadow-lg p-6 sm:p-12 space-y-10 print:shadow-none print:border-0 print:rounded-none print:p-0"
            >
              {/* Cover Block */}
              <div className="pb-8 border-b-2 border-[#0B1238] flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="space-y-2 text-center sm:text-left">
                  <div className="text-xs font-semibold uppercase tracking-widest text-[#1E40C8]">
                    {t.coverTag} · 2026
                  </div>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1238]">
                    {t.coverHeading}
                  </h1>
                  <p className="font-display italic text-xl sm:text-2xl text-[#1E40C8]">
                    {profile.contestTitle}
                  </p>
                  <div className="pt-3 text-sm text-[#0B1238] space-y-1">
                    <div>
                      <strong>{t.curatorLabel}:</strong> {profile.fullName}
                    </div>
                    <div>
                      <strong>{t.groupLabel}:</strong> {profile.groupName}
                    </div>
                    <div>
                      <strong>Образование:</strong> {profile.education}
                    </div>
                    <div>
                      <strong>{t.experienceLabel}:</strong> {profile.teachingExperience} ·{' '}
                      {t.curatorExpShort} {profile.curatorialExperience}
                    </div>
                  </div>
                </div>
                <div className="w-36 sm:w-40 shrink-0">
                  <CuratorPortrait
                    variant="editorial"
                    customPhotoUrl={customPhotoUrl}
                    curatorName={profile.fullName}
                    groupName={profile.groupName}
                    showCaption={false}
                    decorative={false}
                  />
                </div>
              </div>

              {/* Populated Sections */}
              {sectionsWithContent.map(({ sec, title, secDocs, secNotes, builtInMedia }) => {
                const imgDocs = secDocs.filter((d) => isImageType(d.fileType, d.fileName));
                const otherDocs = secDocs.filter((d) => !isImageType(d.fileType, d.fileName));

                return (
                  <section key={sec.id} className="space-y-4 pb-8 border-b border-[#E3E8F4]">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono-num text-sm font-bold text-[#1E40C8]">
                        {String(sec.id).padStart(2, '0')}
                      </span>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1238]">
                        {title}
                      </h2>
                    </div>

                    {sec.id === 1 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm bg-[#F8FAFE] p-4 rounded-xl border border-[#E3E8F4]">
                        <div>
                          <span className="text-[#586384]">ФИО:</span>{' '}
                          <strong>{profile.fullName}</strong>
                        </div>
                        <div>
                          <span className="text-[#586384]">Группа:</span>{' '}
                          <strong>{profile.groupName}</strong>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-[#586384]">Образование:</span>{' '}
                          <strong>{profile.education}</strong>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-[#586384]">Ценности:</span>{' '}
                          <strong>{profile.values.join(' · ')}</strong>
                        </div>
                      </div>
                    )}

                    {sec.id === 3 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {METHOD_ACTIVITY_BLOCKS.map((b) => (
                          <div key={b.number} className="p-4 rounded-xl bg-[#F8FAFE] border border-[#E3E8F4] text-xs space-y-1">
                            <div className="font-bold text-[#0B1238]">{b.number}. {b.title}</div>
                            <p className="text-[#232D54] leading-relaxed">{b.text}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {sec.id === 5 && (
                      <div className="space-y-3 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#F8FAFE] p-4 rounded-xl border border-[#E3E8F4]">
                          {GROUP_PASSPORT_META.fields.map((f) => (
                            <div key={f.label}>
                              <span className="text-[#586384]">{f.label}:</span>{' '}
                              <strong className="text-[#0B1238]">{f.value}</strong>
                            </div>
                          ))}
                        </div>
                        <div className="p-4 rounded-xl bg-[#FDF7E2]/60 border border-[#F5C431]/50 space-y-1">
                          <div className="font-bold text-[#0B1238]">Основные направления работы:</div>
                          <ul className="list-disc pl-4 space-y-0.5 text-[#232D54]">
                            {GROUP_PASSPORT_META.directions.map((d) => (
                              <li key={d}>{d}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {sec.id === 7 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        {DOCUMENTATION_CHECKLISTS.map((grp) => (
                          <div key={grp.title} className="p-3.5 rounded-xl bg-[#F8FAFE] border border-[#E3E8F4] space-y-1.5">
                            <div className="font-bold text-[#0B1238]">{grp.title}</div>
                            <ul className="list-disc pl-4 space-y-0.5 text-[#232D54]">
                              {grp.items.map((it) => (
                                <li key={it}>{it}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}

                    {sec.id === 8 && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        {PRIDE_HIGHLIGHTS.map((h) => (
                          <div key={h.title} className="p-3.5 rounded-xl bg-[#F8FAFE] border border-[#E3E8F4] space-y-1">
                            <div className="font-bold text-[#0B1238]">{h.title}</div>
                            <p className="text-[#586384]">{h.description}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {sec.id === 9 && (
                      <div className="space-y-2 text-xs">
                        {STUDENT_ACHIEVEMENTS.map((st) => (
                          <div key={st.id} className="p-3.5 rounded-xl bg-[#F8FAFE] border border-[#E3E8F4]">
                            <div className="font-bold text-[#0B1238]">{st.name} · {st.role}</div>
                            <p className="text-[#232D54] mt-0.5">{st.summary}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {sec.id === 10 && (
                      <div className="p-4 rounded-xl bg-[#F8FAFE] border border-[#E3E8F4] text-xs space-y-2">
                        {CONCLUSION_CONTENT.paragraphs.map((p, i) => (
                          <p key={i} className="text-[#232D54] leading-relaxed">{p}</p>
                        ))}
                        <p className="font-bold text-[#0B1238] italic">
                          «{CONCLUSION_CONTENT.creed}»
                        </p>
                      </div>
                    )}

                    {builtInMedia.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        {builtInMedia.map((m) => (
                          <figure
                            key={m.id}
                            className="break-inside-avoid rounded-xl border border-[#DCE3F2] bg-white p-3 space-y-2"
                          >
                            <img
                              src={m.src}
                              alt={m.title}
                              className="w-full max-h-[360px] object-contain mx-auto rounded-lg bg-[#F8FAFE]"
                            />
                            <figcaption className="text-xs text-[#0B1238]">
                              <div className="font-bold">{m.title}</div>
                              {m.description && (
                                <div className="text-[#586384] mt-0.5">{m.description}</div>
                              )}
                              {m.dateLabel && (
                                <div className="font-mono-num text-[11px] text-[#586384] mt-0.5">
                                  {m.dateLabel}
                                </div>
                              )}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    )}

                    {secNotes.map((note) => (
                      <article key={note.id} className="break-inside-avoid space-y-1">
                        <h3 className="text-sm sm:text-base font-bold text-[#0B1238]">
                          {note.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#232D54] leading-relaxed whitespace-pre-line">
                          {note.content}
                        </p>
                      </article>
                    ))}

                    {imgDocs.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        {imgDocs.map((doc) => (
                          <PrintImage key={doc.id} doc={doc} lang={lang} />
                        ))}
                      </div>
                    )}

                    {otherDocs.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {otherDocs.map((doc, idx) => {
                          const meta = getDisplayDocumentMeta(doc, lang);
                          return (
                            <div
                              key={doc.id}
                              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#F8FAFE] border border-[#E3E8F4] text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <FileText className="w-4 h-4 text-[#1E40C8] shrink-0" />
                                <span className="font-mono-num font-semibold text-[#C99608] shrink-0">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span className="font-semibold text-[#0B1238] truncate">
                                  {meta.displayTitle}
                                </span>
                              </div>
                              <span className="font-mono-num text-[#586384] shrink-0">
                                {getFileExtensionLabel(doc.fileName)} · {formatFileSize(doc.fileSize)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}

              {/* Book of Gratitude in Dossier */}
              {reviews.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B1238]">
                    {t.reviewsTitle}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {reviews.map((rev) => (
                      <article
                        key={rev.id}
                        className="break-inside-avoid p-4 rounded-xl bg-[#F8FAFE] border border-[#E3E8F4] space-y-2"
                      >
                        <p className="text-xs sm:text-sm text-[#1C254B] leading-relaxed">
                          «{rev.message}»
                        </p>
                        <div className="text-xs font-bold text-[#0B1238]">
                          {rev.authorName}
                          {rev.authorMeta ? (
                            <span className="font-normal text-[#586384]"> · {rev.authorMeta}</span>
                          ) : null}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
