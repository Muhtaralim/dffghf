import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  FileText,
  GraduationCap,
  Play,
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
import { DEFAULT_DESIGN_SETTINGS, SiteDesignSettings } from '../lib/designSettings';
import { AppLang, SECTION_COPY_KK, UI_TEXT } from '../lib/i18n';
import { AnimatedCounter } from './AnimatedCounter';
import { CuratorPortrait } from './CuratorPortrait';
import { HolographicGlobe3D } from './HolographicGlobe3D';
import { TeacherVideoModal } from './TeacherVideoModal';

interface HeroCoverProps {
  profile: CuratorProfileData;
  customPhotoBlob: Blob | null;
  curatorVideoBlob: Blob | null;
  ready: boolean;
  lang: AppLang;
  design?: SiteDesignSettings;
  totalMaterials: number;
  totalAwardsCount: number;
  countsBySection?: Record<number, number>;
  isEditMode?: boolean;
  onGoToContents: () => void;
  onSelectSection: (id: number) => void;
  onOpenAbout: () => void;
  onOpenQr: () => void;
  onSaveCuratorVideo: (blob: Blob | null) => Promise<void>;
}

function parseLeadingInt(raw: string, fallback: number): { num: number; unit: string } {
  const match = (raw || '').trim().match(/^(\d+)\s*(.*)$/);
  if (!match) return { num: fallback, unit: '' };
  return { num: Number(match[1]), unit: match[2].trim() };
}

export function HeroCover({
  profile,
  customPhotoBlob,
  curatorVideoBlob,
  ready,
  lang,
  design = DEFAULT_DESIGN_SETTINGS,
  totalMaterials,
  countsBySection = {},
  isEditMode,
  onGoToContents,
  onSelectSection,
  onOpenAbout,
  onOpenQr,
  onSaveCuratorVideo,
}: HeroCoverProps) {
  const t = UI_TEXT[lang];
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  useEffect(() => {
    try {
      const shown = window.sessionStorage.getItem('portfolio_video_modal_shown');
      if (!shown) {
        window.sessionStorage.setItem('portfolio_video_modal_shown', '1');
        const timer = window.setTimeout(() => {
          setIsVideoModalOpen(true);
        }, 900);
        return () => window.clearTimeout(timer);
      }
    } catch {}
  }, []);

  const displayContestTitle =
    lang === 'kk' && profile.contestTitle === DEFAULT_CURATOR_PROFILE.contestTitle
      ? t.coverContestDefault
      : profile.contestTitle;

  const displayCoverHeading = design.customCoverHeading.trim() || t.coverHeading;
  const displayRoleSubtitle =
    design.customRoleSubtitle.trim() ||
    (lang === 'kk' ? 'Арнайы пәндер оқытушысы' : 'Преподаватель специальных дисциплин');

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

  const getShortTitle = (id: number, fallback: string) =>
    lang === 'kk' && SECTION_COPY_KK[id] ? SECTION_COPY_KK[id].shortTitle : fallback;

  const getFullTitle = (id: number, fallback: string) =>
    lang === 'kk' && SECTION_COPY_KK[id] ? SECTION_COPY_KK[id].title : fallback;

  const creedText =
    design.customCreedQuote.trim() ||
    (lang === 'kk'
      ? 'Мен үшін куратор болу — әрбір студентке тәлімгер, дос және сенімді тірек болу.'
      : CONCLUSION_CONTENT.creed);

  const sideCount = (design.showPortrait ? 1 : 0) + (design.showKpiCard ? 1 : 0);
  const centerColSpanClass =
    sideCount === 2
      ? 'lg:col-span-6 text-center lg:text-left'
      : sideCount === 1
      ? 'lg:col-span-9 text-center lg:text-left'
      : 'lg:col-span-12 text-center flex flex-col items-center';

  const isCenteredHero = !design.showPortrait && !design.showKpiCard;
  const dockGlassAlpha = Math.max(0.38, Math.min(0.92, design.glassOpacity / 100));

  const portraitNode = design.showPortrait ? (
    <div className="lg:col-span-3 flex justify-center lg:justify-start lg:pl-4 relative z-10">
      <div className="w-full max-w-[220px] sm:max-w-[250px] lg:max-w-[260px] xl:max-w-[300px] flex flex-col gap-2.5">
        <CuratorPortrait
          variant="editorial"
          frameStyle={design.portraitFrame}
          ready={ready}
          customPhotoUrl={customPhotoUrl}
          curatorName={profile.fullName}
          groupName={profile.groupName}
          showCaption={false}
        />
      </div>
    </div>
  ) : null;

  const kpiNode = design.showKpiCard ? (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
      transition={{ duration: 0.48, delay: 0.24 }}
      className="lg:col-span-3 relative z-10 flex justify-center lg:justify-start"
    >
      <div
        style={{
          borderRadius: 'var(--design-card-radius, 18px)',
          backgroundColor: `rgba(var(--design-canvas-rgb), ${dockGlassAlpha})`,
          borderColor: 'rgba(var(--design-primary-rgb), 0.42)',
          boxShadow:
            '0 20px 50px -14px rgba(2,6,20,0.82), 0 0 28px -8px rgba(var(--design-primary-rgb), calc(0.28 * var(--design-glow-factor, 1))), inset 0 1px 0 rgba(255,255,255,0.22)',
        }}
        className="relative w-full max-w-[320px] lg:max-w-[238px] backdrop-blur-xl border px-4 py-3.5 sm:px-4.5 sm:py-4 grid grid-cols-2 lg:grid-cols-1 gap-3"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-0 h-[1.5px]"
          style={{
            background: `linear-gradient(to right, ${design.accentPrimary}, ${design.accentSecondary}, transparent)`,
          }}
        />
        {verticalStats.map((stat, idx) => {
          const Icon = stat.icon;
          const isViolet = idx === 2;
          return (
            <div key={stat.id} className="flex items-center gap-3 min-w-0">
              <Icon
                className="w-6 h-6 shrink-0"
                style={{
                  color: isViolet ? design.accentSecondary : design.accentPrimary,
                  filter: isViolet
                    ? 'drop-shadow(0 0 10px rgba(var(--design-secondary-rgb), 0.7))'
                    : 'drop-shadow(0 0 10px rgba(var(--design-primary-rgb), 0.65))',
                }}
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="font-mono-num text-xl xl:text-2xl font-extrabold text-[#FFFFFF] tracking-tight leading-none flex items-baseline gap-1">
                  <AnimatedCounter value={stat.value} />
                  {stat.unit && <span className="text-xs font-semibold text-[#B9CDE8]">{stat.unit}</span>}
                </div>
                <div className="text-[11px] xl:text-[12px] text-[#B9CDE8] mt-0.5 truncate">
                  {stat.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  ) : null;



  const renderDockCard = (
    section: (typeof PORTFOLIO_SECTIONS)[number],
    isViolet: boolean,
    extraClass = ''
  ) => {
    const Icon = section.icon;
    const totalCount =
      (countsBySection[section.id] || 0) + (builtInCountBySection[section.id] || 0);
    const fullTitle = getFullTitle(section.id, section.title);
    const shortTitle = getShortTitle(section.id, section.shortTitle);
    const accentColorVar = isViolet
      ? 'var(--design-secondary-rgb)'
      : 'var(--design-primary-rgb)';
    const accentHex = isViolet ? design.accentSecondary : design.accentPrimary;

    return (
      <button
        key={section.id}
        type="button"
        onClick={() => onSelectSection(section.id)}
        title={`${String(section.id).padStart(2, '0')}. ${fullTitle}${
          totalCount > 0 ? ` (${totalCount})` : ''
        }`}
        aria-label={`Раздел ${section.id}: ${fullTitle}`}
        style={{
          borderRadius: 'var(--design-card-radius, 18px)',
          borderColor: `rgba(${accentColorVar}, 0.38)`,
          background: `linear-gradient(180deg, rgba(${accentColorVar}, 0.14) 0%, rgba(var(--design-canvas-rgb), ${Math.min(
            0.92,
            dockGlassAlpha + 0.16
          )}) 100%)`,
        }}
        className={`group relative overflow-hidden border px-2 py-2.5 xl:py-3 flex flex-col items-center justify-center text-center gap-1.5 min-h-[76px] xl:min-h-[86px] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 ${extraClass}`}
      >
        {/* Soft bottom inner glow matching reference cards */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 opacity-45 group-hover:opacity-85 transition-opacity"
          style={{
            background: `linear-gradient(to top, rgba(${accentColorVar}, 0.32), transparent)`,
          }}
        />
        {/* Top edge rim highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-0 h-[1.5px]"
          style={{
            background: `linear-gradient(to right, transparent, ${accentHex}, transparent)`,
            opacity: 0.72,
          }}
        />

        <span className="absolute top-1.5 left-2 font-mono-num text-[9.5px] font-medium text-[#7DD3FC]/70 group-hover:text-[#FFFFFF] transition-colors">
          {String(section.id).padStart(2, '0')}
        </span>

        <Icon
          className="relative z-10 w-5.5 h-5.5 xl:w-6 xl:h-6 transition-transform duration-200 group-hover:scale-110"
          style={{
            color: isViolet ? '#F3E8FF' : '#E0F2FE',
            filter: `drop-shadow(0 0 8px rgba(${accentColorVar}, 0.55))`,
          }}
          strokeWidth={1.6}
          aria-hidden="true"
        />

        <span className="relative z-10 text-[10.5px] xl:text-[11.5px] font-medium text-[#F8FAFF] leading-tight line-clamp-2">
          {shortTitle}
        </span>

        <span
          aria-hidden="true"
          className="relative z-10 w-4 group-hover:w-7 h-[2px] rounded-full transition-all opacity-55 group-hover:opacity-100"
          style={{
            background: `linear-gradient(to right, ${design.accentPrimary}, ${design.accentSecondary})`,
          }}
        />
      </button>
    );
  };

  return (
    <section
      aria-labelledby="cover-heading"
      className="relative lg:min-h-[calc(100dvh-6.25rem)] flex flex-col justify-center overflow-hidden py-3 sm:py-4 lg:py-2.5"
    >
      <div className="relative max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-10">
        {/* ================= UPPER HERO: PORTRAIT (L) + TITLE & SKEWED RIBBON (C) + KPI CARD & GLOBE/LAPTOP (R) ================= */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-6 items-center pb-4 lg:pb-5">
          {/* Interactive 3D Holographic Globe */}
          {design.showHologramScene && (
            <div
              aria-hidden="true"
              className="pointer-events-auto hidden lg:block absolute -top-14 -right-10 w-[440px] h-[400px] z-10"
            >
              <HolographicGlobe3D
                accentPrimary={design.accentPrimary}
                accentSecondary={design.accentSecondary}
                glowIntensity={design.glowIntensity}
                className="w-full h-full"
              />
            </div>
          )}

          {/* Left Side Elements */}
          {design.portraitSide === 'left' && portraitNode}
          {design.kpiPosition === 'left' && kpiNode}

          {/* Center Hero Typography + Angled Circuit Trace + Skewed Ribbon + Buttons */}
          <div className={`${centerColSpanClass} relative z-10 px-1 sm:px-3`}>
            {/* Organization Name above ПОРТФОЛИО */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.4, delay: 0.02 }}
              className={`mb-2 sm:mb-2.5 flex items-center gap-2.5 ${
                isCenteredHero ? 'justify-center' : 'justify-center lg:justify-start'
              }`}
            >
              <span
                aria-hidden="true"
                className="w-10 sm:w-16 h-px"
                style={{
                  background: `linear-gradient(to right, transparent, ${design.accentSecondary || '#E9BD68'})`,
                }}
              />
              <span className="font-display font-semibold uppercase text-xs sm:text-[14px] tracking-[0.2em] text-[#FDE68A] drop-shadow-[0_2px_10px_rgba(233,189,104,0.45)]">
                {lang === 'kk'
                  ? 'ЖАМБЫЛ ПОЛИТЕХНИКАЛЫҚ ЖОҒАРЫ КОЛЛЕДЖІ'
                  : 'ЖАМБЫЛСКИЙ ПОЛИТЕХНИЧЕСКИЙ ВЫСШИЙ КОЛЛЕДЖ'}
              </span>
              <span
                aria-hidden="true"
                className="w-10 sm:w-16 h-px"
                style={{
                  background: `linear-gradient(to left, transparent, ${design.accentSecondary || '#E9BD68'})`,
                }}
              />
            </motion.div>

            {/* Circuit Board Trace wrapping top-left of ПОРТФОЛИО */}
            <svg
              aria-hidden="true"
              viewBox="0 0 360 32"
              fill="none"
              className={`pointer-events-none hidden sm:block w-72 h-7 mb-0.5 ${
                isCenteredHero ? 'mx-auto' : 'mx-auto lg:mx-0'
              }`}
            >
              <path
                d="M6 30 L26 10 H148 L158 18 H240"
                stroke={design.accentPrimary}
                strokeOpacity="0.78"
                strokeWidth="1.25"
              />
              <path
                d="M42 20 H112 L124 8 H198"
                stroke={design.accentSecondary}
                strokeOpacity="0.65"
                strokeWidth="1"
              />
              <circle cx="6" cy="30" r="2.2" fill={design.accentPrimary} />
              <circle cx="198" cy="8" r="2.4" fill="#E0F2FE" />
              <circle cx="240" cy="18" r="2.4" fill={design.accentSecondary} />
            </svg>

            <motion.h1
              id="cover-heading"
              initial={{ opacity: 0, y: 12 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.48, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              style={{
                textShadow:
                  '0 4px 28px rgba(var(--design-primary-rgb), calc(0.38 * var(--design-glow-factor, 1)))',
              }}
              className="font-design-heading font-extrabold uppercase tracking-[0.04em] text-[34px] sm:text-5xl xl:text-[60px] leading-[0.98] text-[#FFFFFF]"
            >
              {displayCoverHeading}
            </motion.h1>

            {/* Skewed Luminous Theme Banner */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.48, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className={`mt-2.5 sm:mt-3 flex ${
                isCenteredHero ? 'justify-center' : 'justify-center lg:justify-start'
              }`}
            >
              <div
                className="relative inline-block -skew-x-12 px-6 sm:px-9 py-1.5 sm:py-2.5 rounded-lg border border-white/45"
                style={{
                  background: `linear-gradient(95deg, ${design.accentPrimary} 0%, #2563EB 52%, ${design.accentSecondary} 100%)`,
                  boxShadow:
                    '0 8px 32px -2px rgba(var(--design-primary-rgb), calc(0.55 * var(--design-glow-factor, 1))), 0 0 26px -4px rgba(var(--design-secondary-rgb), calc(0.68 * var(--design-glow-factor, 1))), inset 0 1px 0 rgba(255,255,255,0.45)',
                }}
              >
                <p className="skew-x-12 font-display italic text-lg sm:text-2xl xl:text-[28px] font-semibold text-[#FFFFFF] tracking-wide leading-tight drop-shadow-[0_2px_10px_rgba(4,11,30,0.48)]">
                  {displayContestTitle}
                </p>
              </div>
            </motion.div>

            {/* Educator Name & Role with Pipe Divider */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.45, delay: 0.2 }}
              className="mt-3.5 sm:mt-4"
            >
              <div className="text-2xl sm:text-3xl xl:text-[34px] font-bold text-[#FFFFFF] tracking-tight leading-snug">
                {profile.fullName}
              </div>
              <div
                className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-base sm:text-lg xl:text-[21px] text-[#C7DAFA] ${
                  isCenteredHero ? 'justify-center' : 'justify-center lg:justify-start'
                }`}
              >
                <span>{displayRoleSubtitle}</span>
                <span aria-hidden="true" style={{ color: design.accentPrimary }} className="opacity-75 font-light">
                  |
                </span>
                <span className="text-[#F8FAFF] font-medium">
                  {lang === 'kk'
                    ? `${profile.groupName} тобының кураторы`
                    : `Куратор группы ${profile.groupName}`}
                </span>
              </div>

              {/* Thin luminous horizontal circuit accent beneath subtitle */}
              <div
                aria-hidden="true"
                className={`mt-2.5 flex items-center ${
                  isCenteredHero ? 'justify-center' : 'justify-center lg:justify-start'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    backgroundColor: design.accentPrimary,
                    boxShadow: `0 0 8px ${design.accentPrimary}`,
                  }}
                />
                <span
                  className="w-40 sm:w-56 h-[1.5px]"
                  style={{
                    background: `linear-gradient(to right, ${design.accentPrimary}, ${design.accentSecondary}, transparent)`,
                  }}
                />
              </div>
            </motion.div>

            {/* Sleek Action Buttons (3 buttons: Video, Contents, QR) */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.45, delay: 0.26 }}
              className={`mt-4 sm:mt-5 flex flex-wrap items-center gap-3 ${
                isCenteredHero ? 'justify-center' : 'justify-center lg:justify-start'
              }`}
            >
              <button
                type="button"
                onClick={() => setIsVideoModalOpen(true)}
                aria-label="Видеовизитка педагога"
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full btn-tech-primary text-sm sm:text-base font-semibold min-h-[42px] sm:min-h-[44px] group whitespace-nowrap shadow-[0_0_20px_rgba(34,211,238,0.35)]"
              >
                <div className="w-5 h-5 rounded-full bg-[#22D3EE]/25 border border-[#22D3EE]/70 flex items-center justify-center text-[#22D3EE] group-hover:scale-110 transition-transform animate-pulse">
                  <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                </div>
                <span>{lang === 'kk' ? 'Видеовизитка педагога' : 'Видеовизитка педагога'}</span>
              </button>

              <button
                type="button"
                onClick={onGoToContents}
                aria-label={`${t.openContents} — перейти ко всем разделам портфолио`}
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full btn-tech-glass text-sm sm:text-base font-semibold min-h-[42px] sm:min-h-[44px] group whitespace-nowrap text-[#E0F2FE]"
              >
                <span>{t.openContents}</span>
                <ArrowRight
                  className="w-4 h-4 text-[#00D9FF] transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={onOpenQr}
                aria-label={`Открыть ${t.qrCode} для быстрого доступа к сайту`}
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full btn-tech-glass text-sm sm:text-base font-semibold min-h-[42px] sm:min-h-[44px] whitespace-nowrap text-[#E0F2FE]"
              >
                <QrCode
                  className="w-4 h-4"
                  style={{ color: design.accentSecondary }}
                  aria-hidden="true"
                />
                <span>{t.qrCode}</span>
              </button>
            </motion.div>
          </div>

          {/* Right Side Elements */}
          {design.portraitSide === 'right' && portraitNode}
          {design.kpiPosition === 'right' && kpiNode}
        </div>

            {/* ================= LOWER FROSTED GLASS DOCK: ALL 10 SECTIONS ================= */}
        {design.showSectionsDock && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.5, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{
              borderRadius: 'calc(var(--design-card-radius, 18px) + 4px)',
              backgroundColor: `rgba(var(--design-canvas-rgb), ${dockGlassAlpha})`,
              borderColor: 'rgba(var(--design-primary-rgb), 0.36)',
              boxShadow:
                '0 26px 68px -14px rgba(2,6,20,0.88), 0 0 38px -12px rgba(var(--design-primary-rgb), calc(0.28 * var(--design-glow-factor, 1))), inset 0 1px 0 rgba(255,255,255,0.22)',
            }}
            className="relative z-10 mt-1.5 backdrop-blur-2xl border p-3 sm:p-3.5 lg:p-4"
          >
            {/* Top & Bottom Dock Luminous Hairlines */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-0 h-[1.5px]"
              style={{
                background: `linear-gradient(to right, transparent, ${design.accentPrimary}, transparent)`,
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-16 bottom-0 h-[1.5px]"
              style={{
                background: `linear-gradient(to right, transparent, ${design.accentSecondary}, transparent)`,
              }}
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-2.5 sm:gap-3">
              {PORTFOLIO_SECTIONS.map((section, idx) =>
                renderDockCard(
                  section,
                  idx === 0 || idx === 3 || idx === 6 || idx === 9
                )
              )}
            </div>
          </motion.div>
        )}

        {/* ================= BOTTOM CREED QUOTE WITH FLANKING HAIRLINES ================= */}
        {design.showCreedQuote && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={ready ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.45, delay: 0.34 }}
            className="mt-3.5 sm:mt-4 flex items-center justify-center gap-4 sm:gap-6 px-2 text-center"
          >
            <span
              aria-hidden="true"
              className="hidden sm:block w-20 md:w-36 h-[1.5px]"
              style={{
                background: `linear-gradient(to right, transparent, ${design.accentPrimary || '#00D9FF'})`,
              }}
            />
            <p className="font-display italic text-sm sm:text-base md:text-lg xl:text-lg font-medium text-[#FDE68A] tracking-wide drop-shadow-[0_2px_14px_rgba(233,189,104,0.38)]">
              «{creedText}»
            </p>
            <span
              aria-hidden="true"
              className="hidden sm:block w-20 md:w-36 h-[1.5px]"
              style={{
                background: `linear-gradient(to left, transparent, ${design.accentSecondary || '#E9BD68'})`,
              }}
            />
          </motion.div>
        )}
      </div>

      <TeacherVideoModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        videoUrl="/assets/aistudio/IMG_1107_b235ecbe.MOV"
        customVideoBlob={curatorVideoBlob}
        isEditMode={!!isEditMode}
        lang={lang}
        onSaveVideo={onSaveCuratorVideo}
      />
    </section>
  );
}
