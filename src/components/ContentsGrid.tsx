import { ChangeEvent, useRef } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Download,
  FolderOpen,
  HeartHandshake,
  Printer,
  Trophy,
  Upload,
} from 'lucide-react';
import { CURATOR_PROFILE_FALLBACK, PORTFOLIO_SECTIONS } from '../data/portfolioData';
import { BUILTIN_MEDIA_ITEMS } from '../data/sectionContentData';
import { AppLang, SECTION_COPY_KK, UI_TEXT } from '../lib/i18n';
import { formatFileSize } from '../lib/portfolioStorage';

interface ContentsGridProps {
  countsBySection: Record<number, { docs: number; notes: number }>;
  totalDocuments: number;
  totalNotes: number;
  totalReviews: number;
  totalBytes: number;
  isEditMode: boolean;
  lang: AppLang;
  onSelectSection: (id: number) => void;
  onGoCover: () => void;
  onOpenAwards: () => void;
  onOpenReviews: () => void;
  onOpenFullPrint: () => void;
  onExportBackup: () => Promise<void>;
  onImportBackup: (file: File) => Promise<void>;
}

const SECTION_DESCRIPTORS: Record<number, string> = {
  1: 'Образование, стаж работы и ценности',
  2: 'Грамоты, дипломы и профессиональные награды',
  3: 'Методические разработки и открытые уроки',
  4: 'Сертификаты и курсы повышения квалификации',
  5: 'Состав, структура и показатели группы 4ПВТ-23-2',
  6: 'Сценарии, планы и фотоотчёты кураторских часов',
  7: 'Планы, протоколы и взаимодействие с родителями',
  8: 'Традиции, внеучебная жизнь и события группы',
  9: 'Олимпиады, конкурсы и победы студентов',
  10: 'Итоги работы, выводы и педагогическое кредо',
  11: 'Материалы педагогической работы и успехи группы',
  12: 'Слайды и презентации для проведения кураторских часов',
  13: 'Личные профессиональные награды и достижения',
  14: 'Собрания, протоколы и взаимодействие с родителями',
  15: 'Работа в экспертных, творческих группах и проектах',
};

function formatMaterialsLabel(docs: number, notes: number, lang: AppLang): string {
  const parts: string[] = [];
  if (lang === 'kk') {
    if (docs > 0) parts.push(`${docs} файл`);
    if (notes > 0) parts.push(`${notes} жазба`);
    return parts.join(' · ');
  }
  if (docs > 0) {
    const word = docs === 1 ? 'файл' : docs >= 2 && docs <= 4 ? 'файла' : 'файлов';
    parts.push(`${docs} ${word}`);
  }
  if (notes > 0) {
    const word = notes === 1 ? 'текст' : notes >= 2 && notes <= 4 ? 'текста' : 'текстов';
    parts.push(`${notes} ${word}`);
  }
  return parts.join(' · ');
}

export function ContentsGrid({
  countsBySection,
  totalDocuments,
  totalNotes,
  totalReviews,
  totalBytes,
  isEditMode,
  lang,
  onSelectSection,
  onGoCover,
  onOpenAwards,
  onOpenReviews,
  onOpenFullPrint,
  onExportBackup,
  onImportBackup,
}: ContentsGridProps) {
  const t = UI_TEXT[lang];
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const leftColumn = PORTFOLIO_SECTIONS.slice(0, 5);
  const rightColumn = PORTFOLIO_SECTIONS.slice(5, 10);
  const folderSections = PORTFOLIO_SECTIONS.slice(10);

  const filledSectionsCount = PORTFOLIO_SECTIONS.filter((sec) => {
    const st = countsBySection[sec.id];
    return sec.id <= 10 || (st && st.docs + st.notes > 0);
  }).length;

  const builtInCountBySection: Record<number, number> = {};
  BUILTIN_MEDIA_ITEMS.forEach((m) => {
    builtInCountBySection[m.sectionId] = (builtInCountBySection[m.sectionId] || 0) + 1;
  });
  const totalDisplayDocuments = totalDocuments + BUILTIN_MEDIA_ITEMS.length;

  const getTitle = (id: number, fallback: string) =>
    lang === 'kk' && SECTION_COPY_KK[id] ? SECTION_COPY_KK[id].title : fallback;

  const getDescriptor = (id: number) =>
    lang === 'kk' && SECTION_COPY_KK[id]
      ? SECTION_COPY_KK[id].descriptor
      : SECTION_DESCRIPTORS[id];

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    void onImportBackup(file);
    if (backupInputRef.current) backupInputRef.current.value = '';
  };

  return (
    <section
      aria-labelledby="contents-heading"
      className="relative min-h-[calc(100dvh-4rem)] flex items-center overflow-hidden py-8 sm:py-14"
    >
      <div className="relative max-w-6xl w-full mx-auto px-4 sm:px-8">
        {/* Top Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 sm:mb-10">
          <button
            type="button"
            onClick={onGoCover}
            aria-label={`Вернуться на страницу: ${t.backToCover}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-tech-glass text-xs sm:text-sm font-semibold whitespace-nowrap min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4 text-[#00D9FF]" aria-hidden="true" />
            <span>{t.backToCover}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenFullPrint}
              aria-label={`Открыть сводную печать: ${t.fullPrint}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl btn-tech-glass text-xs font-semibold whitespace-nowrap min-h-[40px]"
            >
              <Printer className="w-3.5 h-3.5 text-[#00D9FF]" aria-hidden="true" />
              <span>{t.fullPrint}</span>
            </button>

            {isEditMode && (
              <>
                <input
                  ref={backupInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => void onExportBackup()}
                  title={t.saveBackup}
                  aria-label={t.saveBackup}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl btn-tech-glass text-xs font-semibold whitespace-nowrap min-h-[40px]"
                >
                  <Download className="w-3.5 h-3.5 text-[#E9BD68]" aria-hidden="true" />
                  <span>{t.backupShort}</span>
                </button>
                <button
                  type="button"
                  onClick={() => backupInputRef.current?.click()}
                  title={t.loadBackup}
                  aria-label={t.loadBackup}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl btn-tech-glass text-xs font-semibold whitespace-nowrap min-h-[40px]"
                >
                  <Upload className="w-3.5 h-3.5 text-[#00D9FF]" aria-hidden="true" />
                  <span>{t.restoreShort}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Elevated Centered Digital Monograph Heading */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative text-center max-w-2xl mx-auto mb-9"
        >
          {/* Ambient Holographic Laptop + Graduation Cap SVG (Ref 4 accent) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 130 96"
            fill="none"
            className="pointer-events-none hidden lg:block absolute -top-2 -right-40 w-32 h-24 opacity-30"
          >
            <rect
              x="22"
              y="22"
              width="86"
              height="52"
              rx="6"
              stroke="#00D9FF"
              strokeWidth="1.2"
              fill="rgba(7,29,59,0.55)"
            />
            <path d="M12 80 H118" stroke="#E9BD68" strokeWidth="1.4" strokeLinecap="round" />
            <path
              d="M44 42 L65 32 L86 42 L65 52 L44 42Z"
              stroke="#B9A4FF"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M53 47 V57 C53 60 58 62 65 62 C72 62 77 60 77 57 V47"
              stroke="#00D9FF"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <circle cx="86" cy="42" r="2" fill="#E9BD68" />
          </svg>

          <div className="inline-flex items-center gap-3 mb-4" aria-hidden="true">
            <span className="w-12 h-px bg-[#00D9FF]/35" />
            <span className="w-2 h-2 rotate-45 bg-[#E9BD68] shadow-[0_0_10px_rgba(233,189,104,0.8)]" />
            <span className="w-12 h-px bg-[#00D9FF]/35" />
          </div>

          <h1
            id="contents-heading"
            className="font-display text-3xl sm:text-5xl font-bold bg-gradient-to-r from-[#F4F7FF] via-[#F4F7FF] to-[#FFE3A1] bg-clip-text text-transparent tracking-tight leading-tight"
          >
            {t.contentsTitle}
          </h1>

          <p className="text-sm sm:text-base text-[#B8C9E2] mt-3 leading-relaxed">
            {CURATOR_PROFILE_FALLBACK}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#B8C9E2]">
            <span>
              <strong className="font-mono-num text-[#F4F7FF]">
                {filledSectionsCount} / {PORTFOLIO_SECTIONS.length}
              </strong>{' '}
              {t.filledSections}
            </span>
            <span aria-hidden="true" className="text-[#00D9FF]/50">
              ·
            </span>
            <span>
              <strong className="font-mono-num text-[#00D9FF]">{totalDisplayDocuments}</strong>{' '}
              {t.filesWord}
            </span>
            <span aria-hidden="true" className="text-[#00D9FF]/50">
              ·
            </span>
            <span>
              <strong className="font-mono-num text-[#F4F7FF]">{totalNotes}</strong> {t.notesWord}
            </span>
            <span aria-hidden="true" className="text-[#00D9FF]/50">
              ·
            </span>
            <span>
              <strong className="font-mono-num text-[#E9BD68]">{totalReviews}</strong>{' '}
              {t.reviewsWord}
            </span>
            {totalBytes > 0 && (
              <>
                <span aria-hidden="true" className="text-[#00D9FF]/50">
                  ·
                </span>
                <span className="font-mono-num">{formatFileSize(totalBytes)}</span>
              </>
            )}
          </div>
        </motion.div>

        {/* Bento Spotlight Cards: Awards Showcase, Book of Gratitude, Full Portfolio PDF */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-8">
          <button
            type="button"
            onClick={onOpenAwards}
            aria-label={`Открыть раздел: ${t.awardsTitle}`}
            className="relative overflow-hidden group text-left p-4 rounded-2xl glass-card-gold hover:border-[#E9BD68]/85 hover:-translate-y-0.5 transition-all flex items-center justify-between gap-3"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#E9BD68]/90 via-[#FFE3A1]/40 to-transparent"
            />
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#E9BD68]/16 border border-[#E9BD68]/35 text-[#E9BD68] group-hover:bg-[#E9BD68] group-hover:text-[#031126] flex items-center justify-center shrink-0 transition-colors">
                <Trophy className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#F4F7FF] truncate">{t.awardsTitle}</div>
                <div className="text-xs text-[#FFE3A1]/85 font-mono-num mt-0.5">
                  {totalDisplayDocuments} {t.filesWord}
                </div>
              </div>
            </div>
            <ArrowUpRight
              className="w-4 h-4 text-[#E9BD68] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={onOpenReviews}
            aria-label={`Открыть раздел: ${t.reviewsTitle}`}
            className="relative overflow-hidden group text-left p-4 rounded-2xl glass-card hover:border-[#8957F5]/65 hover:-translate-y-0.5 transition-all flex items-center justify-between gap-3"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#8957F5]/85 via-[#B9A4FF]/40 to-transparent"
            />
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#8957F5]/18 border border-[#8957F5]/35 text-[#B9A4FF] group-hover:bg-[#8957F5] group-hover:text-[#F4F7FF] flex items-center justify-center shrink-0 transition-colors">
                <HeartHandshake className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#F4F7FF] truncate">{t.reviewsTitle}</div>
                <div className="text-xs text-[#B8C9E2] font-mono-num mt-0.5">
                  {totalReviews} {t.reviewsWord}
                </div>
              </div>
            </div>
            <ArrowUpRight
              className="w-4 h-4 text-[#B9A4FF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={onOpenFullPrint}
            aria-label={`Открыть окно печати: ${t.printDossierTitle}`}
            className="relative overflow-hidden group text-left p-4 rounded-2xl glass-card hover:border-[#00D9FF]/65 hover:-translate-y-0.5 transition-all flex items-center justify-between gap-3"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#00D9FF]/85 via-[#3478F6]/40 to-transparent"
            />
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#00D9FF]/14 border border-[#00D9FF]/30 text-[#00D9FF] group-hover:bg-[#00D9FF] group-hover:text-[#031126] flex items-center justify-center shrink-0 transition-colors">
                <Printer className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#F4F7FF] truncate">
                  {t.printDossierTitle}
                </div>
                <div className="text-xs text-[#B8C9E2] mt-0.5 truncate">{t.fullPrint}</div>
              </div>
            </div>
            <ArrowUpRight
              className="w-4 h-4 text-[#00D9FF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Main 2-Column 5 + 5 Bento Grid (01–05 Left, 06–10 Right) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:gap-6 items-stretch">
          {[leftColumn, rightColumn].map((items, colIdx) => (
            <div key={colIdx} className="grid grid-rows-5 gap-3.5">
              {items.map((section, idx) => {
                const SectionIcon = section.icon;
                const stats = countsBySection[section.id] || { docs: 0, notes: 0 };
                const builtInDocs = builtInCountBySection[section.id] || 0;
                const totalDocsForSection = stats.docs + builtInDocs;
                const total = totalDocsForSection + stats.notes;
                const materialsText = formatMaterialsLabel(totalDocsForSection, stats.notes, lang);

                return (
                  <motion.button
                    key={section.id}
                    type="button"
                    onClick={() => onSelectSection(section.id)}
                    aria-label={`Открыть раздел ${section.id}: ${getTitle(section.id, section.title)}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.32,
                      delay: (colIdx * 5 + idx) * 0.025,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group relative w-full h-full text-left rounded-2xl glass-card hover:border-[#00D9FF]/60 px-4 py-4 sm:px-5 sm:py-4.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-16px_rgba(0,217,255,0.26)] flex items-center justify-between gap-3.5 overflow-hidden min-h-[88px]"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-[#00D9FF]/45 via-[#8957F5]/20 to-transparent opacity-60 group-hover:opacity-100 transition-opacity"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#3478F6] via-[#00D9FF] to-[#E9BD68] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
                    />

                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-[#071D3B]/90 group-hover:bg-gradient-to-br group-hover:from-[#3478F6] group-hover:to-[#00D9FF] border border-[#00D9FF]/24 group-hover:border-[#00D9FF] flex items-center justify-center shrink-0 transition-all duration-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                        <SectionIcon
                          className="w-5 h-5 text-[#00D9FF] group-hover:text-[#031126] transition-colors duration-200"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="min-w-0">
                        <h2 className="text-sm sm:text-[15px] font-bold text-[#F4F7FF] group-hover:text-[#00D9FF] transition-colors leading-snug">
                          <span className="font-mono-num text-xs font-semibold text-[#E9BD68] mr-2">
                            {String(section.id).padStart(2, '0')}
                          </span>
                          {getTitle(section.id, section.title)}
                        </h2>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mt-1">
                          <span className="text-[#B8C9E2] line-clamp-1">
                            {getDescriptor(section.id)}
                          </span>
                          {total > 0 && (
                            <>
                              <span className="text-[#00D9FF]/45" aria-hidden="true">
                                ·
                              </span>
                              <span className="font-mono-num font-semibold text-[#00D9FF] whitespace-nowrap">
                                {materialsText}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <span className="w-8 h-8 rounded-xl bg-[#071D3B]/90 border border-[#00D9FF]/20 group-hover:bg-[#E9BD68] group-hover:border-[#E9BD68] text-[#B8C9E2] group-hover:text-[#031126] flex items-center justify-center shrink-0 transition-all duration-200">
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Additional 5 Folder Sections (11–15) */}
        {folderSections.length > 0 && (
          <div className="mt-14 pt-10 border-t border-[#00D9FF]/16">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5">
                <FolderOpen className="w-4 h-4 text-[#E9BD68]" aria-hidden="true" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF]">
                  {t.additionalMaterials}
                </h2>
              </div>
              <span className="text-xs font-mono-num text-[#B8C9E2]">
                11 — 15 · {t.foldersCount}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              {folderSections.map((section, idx) => {
                const SectionIcon = section.icon;
                const stats = countsBySection[section.id] || { docs: 0, notes: 0 };
                const total = stats.docs + stats.notes;
                const materialsText = formatMaterialsLabel(stats.docs, stats.notes, lang);
                const isLastOdd =
                  folderSections.length % 2 === 1 && idx === folderSections.length - 1;

                return (
                  <motion.button
                    key={section.id}
                    type="button"
                    onClick={() => onSelectSection(section.id)}
                    aria-label={`Открыть раздел ${section.id}: ${getTitle(section.id, section.title)}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.32,
                      delay: 0.24 + idx * 0.03,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`group relative w-full text-left rounded-2xl glass-card hover:border-[#E9BD68]/55 px-4 py-4 sm:px-5 sm:py-4.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-16px_rgba(233,189,104,0.2)] flex items-center justify-between gap-3.5 overflow-hidden min-h-[88px] ${
                      isLastOdd ? 'sm:col-span-2' : ''
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#E9BD68] via-[#00D9FF] to-[#8957F5] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"
                    />

                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-[#E9BD68]/12 group-hover:bg-[#E9BD68] border border-[#E9BD68]/35 group-hover:border-[#E9BD68] flex items-center justify-center shrink-0 transition-colors duration-200">
                        <SectionIcon
                          className="w-5 h-5 text-[#E9BD68] group-hover:text-[#031126] transition-colors duration-200"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-[15px] font-bold text-[#F4F7FF] group-hover:text-[#FFE3A1] transition-colors leading-snug">
                          <span className="font-mono-num text-xs font-semibold text-[#E9BD68] mr-2">
                            {String(section.id).padStart(2, '0')}
                          </span>
                          {getTitle(section.id, section.title)}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mt-1">
                          <span className="text-[#B8C9E2] line-clamp-1">
                            {getDescriptor(section.id)}
                          </span>
                          {total > 0 && (
                            <>
                              <span className="text-[#00D9FF]/45" aria-hidden="true">
                                ·
                              </span>
                              <span className="font-mono-num font-semibold text-[#00D9FF] whitespace-nowrap">
                                {materialsText}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <span className="w-8 h-8 rounded-xl bg-[#071D3B]/90 border border-[#E9BD68]/25 group-hover:bg-[#E9BD68] group-hover:border-[#E9BD68] text-[#B8C9E2] group-hover:text-[#031126] flex items-center justify-center shrink-0 transition-all duration-200">
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* Luminous Calligraphic Flourish */}
        <div className="mt-12 flex flex-col items-center gap-3 text-center">
          <svg
            viewBox="0 0 220 24"
            className="w-44 h-5 text-[#E9BD68]/50"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M10 12 C34 12, 42 4, 58 12 C70 19, 82 5, 98 12 C105 15, 110 8, 110 4 C110 8, 115 15, 122 12 C138 5, 150 19, 162 12 C178 4, 186 12, 210 12"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
