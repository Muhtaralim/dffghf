import { Code2, Lock, Palette, Printer, QrCode, Unlock } from 'lucide-react';
import { CuratorProfileData, PORTFOLIO_SECTIONS } from '../data/portfolioData';
import { BUILTIN_MEDIA_ITEMS } from '../data/sectionContentData';
import { AppLang, UI_TEXT } from '../lib/i18n';

interface FooterProps {
  profile: CuratorProfileData;
  totalDocuments: number;
  totalNotes: number;
  totalReviews: number;
  isEditMode: boolean;
  lang: AppLang;
  onGoCover: () => void;
  onGoContents: () => void;
  onOpenAwards: () => void;
  onOpenReviews: () => void;
  onOpenFullPrint: () => void;
  onRequestEditMode: () => void;
  onExitEditMode: () => void;
  onOpenQr: () => void;
  onOpenDesignEditor: () => void;
}

export function Footer({
  profile,
  totalDocuments,
  totalNotes,
  totalReviews,
  isEditMode,
  lang,
  onGoCover,
  onGoContents,
  onOpenAwards,
  onOpenReviews,
  onOpenFullPrint,
  onRequestEditMode,
  onExitEditMode,
  onOpenQr,
  onOpenDesignEditor,
}: FooterProps) {
  const t = UI_TEXT[lang];
  const totalMaterials = totalDocuments + BUILTIN_MEDIA_ITEMS.length + totalNotes + totalReviews;

  return (
    <footer className="relative z-10 border-t border-[#38BDF8]/22 bg-[#040D24]/82 backdrop-blur-xl no-print">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#22D3EE]/55 via-55% to-[#A855F7]/55"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-2.5 sm:pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-col md:flex-row items-center justify-between gap-2.5 sm:gap-4 text-xs text-[#C7DAFA]">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2.5 gap-y-1 text-center md:text-left">
          <Code2 className="w-3.5 h-3.5 text-[#22D3EE] hidden sm:inline shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[#F8FAFF]">{profile.fullName}</span>
          <span aria-hidden="true" className="text-[#38BDF8]/50">
            ·
          </span>
          <span className="font-mono-num text-[#67E8F9] font-semibold">{profile.groupName}</span>
          <span aria-hidden="true" className="text-[#38BDF8]/50">
            ·
          </span>
          <span className="font-mono-num">
            {PORTFOLIO_SECTIONS.length} {t.sectionsWord}
            {totalMaterials > 0 ? ` · ${totalMaterials} ${t.filesWord}` : ''}
          </span>
        </div>

        <nav
          aria-label="Навигация в подвале"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-5 font-medium"
        >
          <button
            type="button"
            onClick={onGoCover}
            aria-label={`Перейти на страницу: ${t.navHome}`}
            className="hover:text-[#00D9FF] transition-colors whitespace-nowrap py-1"
          >
            {t.navHome}
          </button>
          <button
            type="button"
            onClick={onGoContents}
            aria-label={`Перейти на страницу: ${t.navContents}`}
            className="hover:text-[#00D9FF] transition-colors whitespace-nowrap py-1"
          >
            {t.navContents}
          </button>
          <button
            type="button"
            onClick={onOpenAwards}
            aria-label={`Перейти на страницу: ${t.navAwards}`}
            className="hover:text-[#E9BD68] transition-colors whitespace-nowrap py-1"
          >
            {t.navAwards}
          </button>
          <button
            type="button"
            onClick={onOpenReviews}
            aria-label={`Перейти на страницу: ${t.navReviews}`}
            className="hover:text-[#B9A4FF] transition-colors whitespace-nowrap py-1"
          >
            {t.navReviews}
          </button>
          <button
            type="button"
            onClick={onOpenFullPrint}
            aria-label={`Открыть сводную печать: ${t.fullPrint}`}
            className="inline-flex items-center gap-1.5 hover:text-[#00D9FF] transition-colors whitespace-nowrap py-1"
          >
            <Printer className="w-3.5 h-3.5 text-[#00D9FF]" aria-hidden="true" />
            <span>{t.fullPrint}</span>
          </button>
          <button
            type="button"
            onClick={onOpenDesignEditor}
            aria-label={lang === 'kk' ? 'Дизайн редакторын ашу' : 'Открыть редактор дизайна'}
            className="inline-flex items-center gap-1.5 text-[#C084FC] hover:text-[#FFFFFF] font-semibold transition-colors whitespace-nowrap py-1"
          >
            <Palette className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'kk' ? 'Дизайн' : 'Дизайн'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenQr}
            aria-label={`Открыть ${t.qrCode}`}
            className="inline-flex items-center gap-1.5 text-[#00D9FF] hover:text-[#FFE3A1] font-semibold transition-colors whitespace-nowrap py-1"
          >
            <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.qrCode}</span>
          </button>
          {isEditMode ? (
            <button
              type="button"
              onClick={onExitEditMode}
              aria-label={`${t.exitEdit} из режима редактирования`}
              className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-semibold transition-colors whitespace-nowrap py-1"
            >
              <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.exitEdit}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRequestEditMode}
              aria-label={`Включить ${t.editModeBtn}`}
              className="inline-flex items-center gap-1.5 text-[#B8C9E2] hover:text-[#F4F7FF] transition-colors whitespace-nowrap py-1"
            >
              <Lock className="w-3.5 h-3.5 text-[#E9BD68]" aria-hidden="true" />
              <span>{t.editModeBtn}</span>
            </button>
          )}
        </nav>
      </div>
    </footer>
  );
}
