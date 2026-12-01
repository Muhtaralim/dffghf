import { useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  GraduationCap,
  QrCode,
  Star,
  Users,
} from 'lucide-react';
import {
  CuratorProfileData,
  DEFAULT_CURATOR_PROFILE,
  PORTFOLIO_SECTIONS,
} from '../data/portfolioData';
import { BUILTIN_MEDIA_ITEMS, CONCLUSION_CONTENT } from '../data/sectionContentData';
import { AppLang, SECTION_COPY_KK, UI_TEXT } from '../lib/i18n';
import { AnimatedCounter } from './AnimatedCounter';
import { CuratorPortrait } from './CuratorPortrait';

interface HeroCoverProps {
  profile: CuratorProfileData;
  customPhotoBlob: Blob | null;
  ready: boolean;
  lang: AppLang;
  totalMaterials: number;
  totalAwardsCount: number;
  countsBySection?: Record<number, number>;
  onGoToContents: () => void;
  onSelectSection: (id: number) => void;
  onOpenAbout: () => void;
  onOpenQr: () => void;
}

function parseLeadingInt(raw: string, fallback: number): { num: number; unit: string } {
  const match = (raw || '').trim().match(/^(\d+)\s*(.*)$/);
  if (!match) return { num: fallback, unit: '' };
  return { num: Number(match[1]), unit: match[2].trim() };
}

export function HeroCover({
  profile,
  customPhotoBlob,
  ready,
  lang,
  totalMaterials,
  countsBySection = {},
  onGoToContents,
  onSelectSection,
  onOpenAbout,
  onOpenQr,
}: HeroCoverProps) {
  const t = UI_TEXT[lang];
  const displayContestTitle =
    lang === 'kk' && profile.contestTitle === DEFAULT_CURATOR_PROFILE.contestTitle
      ? t.coverContestDefault
      : profile.contestTitle;

  const customPhotoUrl = useMemo(() => {
    if (!customPhotoBlob) return null;
    return URL.createObjectURL(customPhotoBlob);
  }, [customPhotoBlob]);

  useEffect(() => {
    return () => {
      if (customPhotoUrl) URL.revokeObjectURL(customPhotoUrl);
    };
  }, [customPhotoUrl]);

  const builtInCountBySection = useMemo(() => {
    const map: Record<number, number> = {};
    BUILTIN_MEDIA_ITEMS.forEach((m) => {
      map[m.sectionId] = (map[m.sectionId] || 0) + 1;
    });
    return map;
  }, []);

  const teachExp = parseLeadingInt(profile.teachingExperience, 16);
  const curatorExp = parseLeadingInt(profile.curatorialExperience, 4);

  const verticalStats = [
    {
      id: 'teaching',
      icon: GraduationCap,
      value: teachExp.num,
      unit: teachExp.unit || (lang === 'kk' ? 'жыл' : 'лет'),
      label: lang === 'kk' ? 'педагогикалық өтілі' : 'педагогического стажа',
    },
    {
      id: 'curatorial',
      icon: Users,
      value: curatorExp.num,
      unit: curatorExp.unit || (lang === 'kk' ? 'жыл' : 'года'),
      label: lang === 'kk' ? 'кураторлық қызметі' : 'кураторской деятельности',
    },
    {
      id: 'sections',
      icon: Star,
      value: PORTFOLIO_SECTIONS.length,
      unit: '',
      label: lang === 'kk' ? 'портфолио бөлімі' : 'разделов портфолио',
    },
    {
      id: 'materials',
      icon: FileText,
      value: totalMaterials,
      unit: '',
      label: lang === 'kk' ? 'материалдар' : 'материалов',
    },
  ];

  const topDockSections = PORTFOLIO_SECTIONS.slice(0, 8);
  const bottomDockSections = PORTFOLIO_SECTIONS.slice(8, 15);

  const getShortTitle = (id: number, fallback: string) =>
    lang === 'kk' && SECTION_COPY_KK[id] ? SECTION_COPY_KK[id].shortTitle : fallback;

  const getFullTitle = (id: number, fallback: string) =>
    lang === 'kk' && SECTION_COPY_KK[id] ? SECTION_COPY_KK[id].title : fallback;

  const creedText =
    lang === 'kk'
      ? 'Мен үшін куратор болу — әрбір студентке тәлімгер, дос және сенімді тірек болу.'
      : CONCLUSION_CONTENT.creed;

  return (
    <section
      aria-labelledby="cover-heading"
      className="relative min-h-[calc(100dvh-4rem)] flex flex-col justify-center overflow-hidden py-5 sm:py-8 lg:py-10"
    >
      {/* Left & Right Corner Geometric Crystal Accents (Matching Reference Corners) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 180 180"
        fill="none"
        className="pointer-events-none hidden md:block absolute top-0 left-0 w-40 h-40 opacity-50"
      >
        <polygon points="0,0 110,0 44,86 0,68" fill="url(#cornerCrystalL)" />
        <polygon points="44,86 110,0 135,54" stroke="#00D9FF" strokeOpacity="0.4" strokeWidth="1" fill="rgba(0,217,255,0.06)" />
        <defs>
          <linearGradient id="cornerCrystalL" x1="0" y1="0" x2="110" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#8957F5" stopOpacity="0.06" />
          </linearGradient>
        </defs>
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 220 200"
        fill="none"
        className="pointer-events-none hidden md:block absolute bottom-0 right-0 w-52 h-48 opacity-45"
      >
        <polygon points="220,200 100,200 164,108 220,132" fill="url(#cornerCrystalR)" />
        <polygon points="164,108 100,200 72,156" stroke="#8957F5" strokeOpacity="0.45" strokeWidth="1" fill="rgba(137,87,245,0.08)" />
        <defs>
          <linearGradient id="cornerCrystalR" x1="220" y1="200" x2="100" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8957F5" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#00D9FF" stopOpacity="0.08" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative max-w-[1260px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        {/* ================= UPPER HERO: PORTRAIT (L) + TITLE/RIBBON (C) + KPI CARD & GLOBE/LAPTOP (R) ================= */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-5 items-center pb-4 lg:pb-6">
          {/* Holographic Wireframe Globe + Glowing </> Laptop & Books Scene on Far Right (Behind KPI Card Edge) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute -top-6 right-0 w-[330px] h-[350px] z-0"
          >
            {/* Radial Cyan & Purple Backlight */}
            <div
              className="absolute top-2 right-2 w-60 h-60 rounded-full blur-2xl opacity-55"
              style={{
                background:
                  'radial-gradient(circle, rgba(0,217,255,0.34) 0%, rgba(137,87,245,0.22) 55%, transparent 78%)',
              }}
            />
            <svg viewBox="0 0 340 360" fill="none" className="w-full h-full">
              <defs>
                <linearGradient id="refGlobeGrad" x1="120" y1="10" x2="320" y2="210" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.9" />
                  <stop offset="55%" stopColor="#3478F6" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#8957F5" stopOpacity="0.85" />
                </linearGradient>
                <linearGradient id="refLaptopScreen" x1="170" y1="185" x2="305" y2="285" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#0B2E62" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#1B2A6B" stopOpacity="0.88" />
                </linearGradient>
                <linearGradient id="refLaptopGlow" x1="160" y1="185" x2="315" y2="285" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#00D9FF" />
                  <stop offset="50%" stopColor="#8957F5" />
                  <stop offset="100%" stopColor="#E9BD68" />
                </linearGradient>
              </defs>

              {/* Wireframe Tech Globe */}
              <g opacity="0.88">
                <circle cx="236" cy="96" r="84" stroke="url(#refGlobeGrad)" strokeWidth="1.2" strokeDasharray="3 3" />
                <circle cx="236" cy="96" r="70" stroke="#00D9FF" strokeOpacity="0.28" strokeWidth="0.9" />
                <ellipse cx="236" cy="96" rx="34" ry="84" stroke="#00D9FF" strokeOpacity="0.52" strokeWidth="1" />
                <ellipse cx="236" cy="96" rx="60" ry="84" stroke="#8957F5" strokeOpacity="0.4" strokeWidth="0.9" />
                <ellipse cx="236" cy="96" rx="84" ry="26" stroke="#00D9FF" strokeOpacity="0.55" strokeWidth="1" />
                <ellipse cx="236" cy="64" rx="74" ry="18" stroke="#00D9FF" strokeOpacity="0.32" strokeWidth="0.8" />
                <ellipse cx="236" cy="128" rx="74" ry="18" stroke="#8957F5" strokeOpacity="0.32" strokeWidth="0.8" />
                {/* Glowing Constellation Nodes on Globe */}
                <circle cx="202" cy="64" r="3" fill="#00D9FF" />
                <circle cx="272" cy="80" r="3" fill="#FFE3A1" />
                <circle cx="246" cy="126" r="2.8" fill="#00D9FF" />
                <circle cx="176" cy="108" r="2.5" fill="#B9A4FF" />
                <circle cx="294" cy="116" r="2.5" fill="#00D9FF" />
                <path d="M202 64 L272 80 L246 126 L176 108 Z" stroke="#00D9FF" strokeOpacity="0.35" strokeWidth="0.9" />
              </g>

              {/* Glowing Holographic Laptop with </> Screen + Stacked Books */}
              <g transform="translate(10, 12)">
                {/* Books Stack */}
                <rect x="208" y="294" width="112" height="12" rx="3" fill="#0A2348" stroke="#00D9FF" strokeOpacity="0.45" strokeWidth="1" />
                <rect x="218" y="281" width="96" height="12" rx="3" fill="#102D52" stroke="#8957F5" strokeOpacity="0.5" strokeWidth="1" />
                {/* Laptop Screen */}
                <path
                  d="M178 192 L292 178 C298 177.2 302 181 302 187 V264 L182 276 C177 276.5 174 273 174 268 V199 C174 195 175.5 192.3 178 192 Z"
                  fill="url(#refLaptopScreen)"
                  stroke="url(#refLaptopGlow)"
                  strokeWidth="1.8"
                />
                {/* Screen </> Emblem */}
                <path
                  d="M220 218 L204 229 L220 240 M256 215 L272 225 L256 237 M242 212 L233 243"
                  stroke="#00D9FF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Laptop Keyboard Deck */}
                <path
                  d="M182 276 L302 264 L322 280 L196 293 Z"
                  fill="#0D2852"
                  stroke="#00D9FF"
                  strokeOpacity="0.65"
                  strokeWidth="1.3"
                />
              </g>
            </svg>
          </div>

          {/* Column 1: Curator Portrait on Left */}
          <div className="lg:col-span-3 flex justify-center lg:justify-start relative z-10">
            <div className="w-full max-w-[235px] sm:max-w-[260px] lg:max-w-[272px]">
              <CuratorPortrait
                variant="editorial"
                ready={ready}
                customPhotoUrl={customPhotoUrl}
                curatorName={profile.fullName}
                groupName={profile.groupName}
                showCaption={false}
              />
            </div>
          </div>

          {/* Column 2: Center Hero Typography + Circuit Trace + Angled Glowing Ribbon + Action Buttons */}
          <div className="lg:col-span-6 relative z-10 text-center lg:text-left px-1 sm:px-3">
            {/* Micro Circuit Trace Lines above & left of ПОРТФОЛИО (matching reference) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 360 36"
              fill="none"
              className="pointer-events-none hidden sm:block w-72 h-8 mx-auto lg:mx-0 mb-1"
            >
              <path d="M12 28 H96 L114 10 H245" stroke="#00D9FF" strokeOpacity="0.65" strokeWidth="1.2" />
              <path d="M40 16 H84 L96 4 H176" stroke="#8957F5" strokeOpacity="0.55" strokeWidth="1" />
              <circle cx="12" cy="28" r="2.5" fill="#00D9FF" />
              <circle cx="245" cy="10" r="2.5" fill="#E9BD68" />
              <circle cx="176" cy="4" r="2" fill="#B9A4FF" />
            </svg>

            <motion.h1
              id="cover-heading"
              initial={{ opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-sans font-extrabold uppercase tracking-[0.04em] text-[36px] sm:text-5xl xl:text-[58px] leading-[1.02] text-[#F4F7FF] drop-shadow-[0_4px_26px_rgba(0,217,255,0.28)]"
            >
              {t.coverHeading}
            </motion.h1>

            {/* Skewed Glowing Cyan-to-Purple Banner for Contest Subtitle */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2.5 sm:mt-3 flex justify-center lg:justify-start"
            >
              <div className="relative inline-block -skew-x-12 px-6 sm:px-8 py-2 sm:py-2.5 rounded-lg bg-gradient-to-r from-[#00D9FF]/85 via-[#2563EB]/90 to-[#8957F5]/88 border border-[#9BEFFF]/60 shadow-[0_8px_32px_-4px_rgba(0,217,255,0.52),0_0_24px_-6px_rgba(137,87,245,0.6)]">
                <p className="skew-x-12 font-display italic text-lg sm:text-2xl xl:text-[28px] font-semibold text-[#F4F7FF] tracking-wide leading-tight drop-shadow-[0_2px_8px_rgba(3,17,38,0.45)]">
                  {displayContestTitle}
                </p>
              </div>
            </motion.div>

            {/* Educator Name & Role with Pipe Divider */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.45, delay: 0.24 }}
              className="mt-5 sm:mt-6"
            >
              <div className="text-lg sm:text-xl xl:text-[22px] font-bold text-[#F4F7FF] tracking-tight">
                {profile.fullName}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 text-xs sm:text-sm text-[#B8C9E2]">
                <span>
                  {lang === 'kk' ? 'Ақпараттық пәндер оқытушысы' : 'Преподаватель информатики'}
                </span>
                <span aria-hidden="true" className="text-[#00D9FF]/65 font-light">
                  |
                </span>
                <span className="text-[#F4F7FF]/95 font-medium">
                  {lang === 'kk'
                    ? `${profile.groupName} тобының кураторы`
                    : `Куратор группы ${profile.groupName}`}
                </span>
              </div>
            </motion.div>

            {/* Sleek Action Buttons (Preserving All Existing Cover Controls) */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.45, delay: 0.3 }}
              className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-2.5"
            >
              <button
                type="button"
                onClick={onGoToContents}
                aria-label={`${t.openContents} — перейти ко всем разделам портфолио`}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-full btn-tech-primary text-xs sm:text-sm font-semibold min-h-[42px] group whitespace-nowrap"
              >
                <span>{t.openContents}</span>
                <ArrowRight
                  className="w-4 h-4 text-[#FFE3A1] transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={onOpenAbout}
                aria-label={`Перейти в раздел 1: ${t.navAbout}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full btn-tech-glass text-xs sm:text-sm font-semibold min-h-[42px] whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-[#00D9FF]" aria-hidden="true" />
                <span>{t.navAbout}</span>
              </button>

              <button
                type="button"
                onClick={onOpenQr}
                aria-label={`Открыть ${t.qrCode} для быстрого доступа к сайту`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full btn-tech-glass text-xs sm:text-sm font-semibold min-h-[42px] whitespace-nowrap"
              >
                <QrCode className="w-4 h-4 text-[#E9BD68]" aria-hidden="true" />
                <span>{t.qrCode}</span>
              </button>
            </motion.div>
          </div>

          {/* Column 3: Vertical Frosted Glass KPI Panel (16 лет / 4 года / 15 разделов / Реальные материалы) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.5, delay: 0.28 }}
            className="lg:col-span-3 relative z-10 flex justify-center lg:justify-start"
          >
            <div className="relative w-full max-w-[320px] lg:max-w-[238px] rounded-[22px] bg-[#061A3A]/72 backdrop-blur-xl border border-[#00D9FF]/38 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.78),0_0_28px_-8px_rgba(0,217,255,0.28),inset_0_1px_0_rgba(244,247,255,0.16)] p-4 sm:p-5 grid grid-cols-2 lg:grid-cols-1 gap-3.5 sm:gap-4">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-[#00D9FF]/80 via-[#8957F5]/50 to-transparent"
              />
              {verticalStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.id} className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#00D9FF]/12 border border-[#00D9FF]/30 text-[#00D9FF] flex items-center justify-center shrink-0 shadow-[0_0_14px_rgba(0,217,255,0.18)]">
                      <Icon className="w-4.5 h-4.5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1 leading-none">
                        <span className="font-mono-num text-xl sm:text-[22px] font-bold text-[#F4F7FF]">
                          <AnimatedCounter value={stat.value} />
                        </span>
                        {stat.unit && (
                          <span className="text-xs font-semibold text-[#F4F7FF]/90">
                            {stat.unit}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#B8C9E2] leading-tight mt-0.5 truncate">
                        {stat.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* ================= LOWER FROSTED GLASS DOCK: ALL 15 SECTIONS (8 TOP + 7 BOTTOM) ================= */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.55, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mt-2 rounded-[24px] sm:rounded-[30px] bg-[#051836]/74 backdrop-blur-2xl border border-[#00D9FF]/32 p-3.5 sm:p-5 lg:p-6 shadow-[0_26px_70px_-16px_rgba(0,0,0,0.84),0_0_38px_-14px_rgba(0,217,255,0.24),inset_0_1px_0_rgba(0,217,255,0.24)]"
        >
          {/* Top & Bottom Dock Neon Hairlines */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#00D9FF]/80 to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#8957F5]/65 to-transparent"
          />

          {/* Row 1: Sections 01–08 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-3">
            {topDockSections.map((section, idx) => {
              const Icon = section.icon;
              const isPurple = idx % 2 === 1;
              const totalCount =
                (countsBySection[section.id] || 0) + (builtInCountBySection[section.id] || 0);
              const fullTitle = getFullTitle(section.id, section.title);
              const shortTitle = getShortTitle(section.id, section.shortTitle);

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => onSelectSection(section.id)}
                  title={`${String(section.id).padStart(2, '0')}. ${fullTitle}${
                    totalCount > 0 ? ` (${totalCount})` : ''
                  }`}
                  aria-label={`Раздел ${section.id}: ${fullTitle}`}
                  className="group relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#0E2F5E]/72 to-[#061836]/88 border border-[#00D9FF]/24 hover:border-[#00D9FF]/80 px-2.5 py-3.5 sm:py-4 flex flex-col items-center justify-center text-center gap-2 min-h-[104px] sm:min-h-[112px] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_-10px_rgba(0,217,255,0.42)]"
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-3 top-0 h-[1.5px] bg-gradient-to-r ${
                      isPurple
                        ? 'from-transparent via-[#B9A4FF]/75 to-transparent'
                        : 'from-transparent via-[#00D9FF]/85 to-transparent'
                    }`}
                  />
                  <span className="absolute top-2 left-2.5 font-mono-num text-[10px] font-semibold text-[#E9BD68]/75 group-hover:text-[#FFE3A1] transition-colors">
                    {String(section.id).padStart(2, '0')}
                  </span>

                  <Icon
                    className={`w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-200 group-hover:scale-110 ${
                      isPurple
                        ? 'text-[#C9B8FF] group-hover:text-[#F4F7FF]'
                        : 'text-[#8BE8FF] group-hover:text-[#00D9FF]'
                    }`}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />

                  <span className="text-[11px] sm:text-xs font-medium text-[#F4F7FF]/95 group-hover:text-[#F4F7FF] leading-tight line-clamp-2">
                    {shortTitle}
                  </span>

                  <span
                    aria-hidden="true"
                    className="w-5 group-hover:w-8 h-[2px] rounded-full bg-gradient-to-r from-[#00D9FF] to-[#E9BD68] opacity-35 group-hover:opacity-100 transition-all"
                  />
                </button>
              );
            })}
          </div>

          {/* Row 2: Sections 09–15 Centered Underneath */}
          <div className="mt-2.5 sm:mt-3 flex flex-wrap justify-center gap-2.5 sm:gap-3">
            {bottomDockSections.map((section, idx) => {
              const Icon = section.icon;
              const isPurple = idx % 2 === 0;
              const totalCount =
                (countsBySection[section.id] || 0) + (builtInCountBySection[section.id] || 0);
              const fullTitle = getFullTitle(section.id, section.title);
              const shortTitle = getShortTitle(section.id, section.shortTitle);

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => onSelectSection(section.id)}
                  title={`${String(section.id).padStart(2, '0')}. ${fullTitle}${
                    totalCount > 0 ? ` (${totalCount})` : ''
                  }`}
                  aria-label={`Раздел ${section.id}: ${fullTitle}`}
                  className="group relative overflow-hidden w-[calc(50%-0.3125rem)] sm:w-[calc(25%-0.5625rem)] lg:w-[calc((100%-5.25rem)/8)] rounded-2xl bg-gradient-to-b from-[#0E2F5E]/72 to-[#061836]/88 border border-[#00D9FF]/24 hover:border-[#00D9FF]/80 px-2.5 py-3.5 sm:py-4 flex flex-col items-center justify-center text-center gap-2 min-h-[104px] sm:min-h-[112px] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_-10px_rgba(137,87,245,0.42)]"
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-3 top-0 h-[1.5px] bg-gradient-to-r ${
                      isPurple
                        ? 'from-transparent via-[#B9A4FF]/75 to-transparent'
                        : 'from-transparent via-[#00D9FF]/85 to-transparent'
                    }`}
                  />
                  <span className="absolute top-2 left-2.5 font-mono-num text-[10px] font-semibold text-[#E9BD68]/75 group-hover:text-[#FFE3A1] transition-colors">
                    {String(section.id).padStart(2, '0')}
                  </span>

                  <Icon
                    className={`w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-200 group-hover:scale-110 ${
                      isPurple
                        ? 'text-[#C9B8FF] group-hover:text-[#F4F7FF]'
                        : 'text-[#8BE8FF] group-hover:text-[#00D9FF]'
                    }`}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />

                  <span className="text-[11px] sm:text-xs font-medium text-[#F4F7FF]/95 group-hover:text-[#F4F7FF] leading-tight line-clamp-2">
                    {shortTitle}
                  </span>

                  <span
                    aria-hidden="true"
                    className="w-5 group-hover:w-8 h-[2px] rounded-full bg-gradient-to-r from-[#8957F5] to-[#00D9FF] opacity-35 group-hover:opacity-100 transition-all"
                  />
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* ================= BOTTOM CREED QUOTE WITH FLANKING HAIRLINES ================= */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.42 }}
          className="mt-5 sm:mt-6 flex items-center justify-center gap-4 px-2 text-center"
        >
          <span
            aria-hidden="true"
            className="hidden sm:block w-16 md:w-28 h-px bg-gradient-to-r from-transparent to-[#00D9FF]/55"
          />
          <p className="font-display italic text-xs sm:text-sm md:text-[15px] text-[#B8C9E2] tracking-wide">
            «{creedText}»
          </p>
          <span
            aria-hidden="true"
            className="hidden sm:block w-16 md:w-28 h-px bg-gradient-to-l from-transparent to-[#00D9FF]/55"
          />
        </motion.div>
      </div>
    </section>
  );
}
