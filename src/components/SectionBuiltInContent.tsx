import {
  Award,
  BookOpenCheck,
  Building2,
  Calendar,
  CheckCircle2,
  Eye,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  Medal,
  Quote,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import {
  BuiltInMediaItem,
  CONCLUSION_CONTENT,
  DOCUMENTATION_CHECKLISTS,
  getBuiltInMediaForSection,
  GROUP_PASSPORT_META,
  METHOD_ACTIVITY_BLOCKS,
  PRIDE_HIGHLIGHTS,
  STUDENT_ACHIEVEMENTS,
} from '../data/sectionContentData';
import type { AppLang } from '../lib/i18n';
import { AnimatedCounter } from './AnimatedCounter';

interface SectionBuiltInContentProps {
  sectionId: number;
  lang: AppLang;
  onOpenMedia: (mediaId: string) => void;
}

function MediaCard({
  item,
  onOpen,
  aspectClass = 'aspect-[4/3]',
  gold = false,
}: {
  item: BuiltInMediaItem;
  onOpen: (id: string) => void;
  aspectClass?: string;
  gold?: boolean;
}) {
  return (
    <article
      className={`relative rounded-2xl transition-all duration-200 overflow-hidden flex flex-col group hover:-translate-y-0.5 ${
        gold
          ? 'glass-card-gold hover:border-[#E9BD68]/85 hover:shadow-[0_18px_42px_-14px_rgba(233,189,104,0.26)]'
          : 'glass-card hover:border-[#00D9FF]/60 hover:shadow-[0_18px_42px_-14px_rgba(0,217,255,0.22)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 h-[1.5px] bg-gradient-to-r ${
          gold
            ? 'from-[#E9BD68]/85 via-[#FFE3A1]/40 to-transparent'
            : 'from-[#00D9FF]/75 via-[#8957F5]/35 to-transparent'
        }`}
      />
      <button
        type="button"
        onClick={() => onOpen(item.id)}
        aria-label={`Открыть во весь экран: ${item.title}`}
        className={`relative ${aspectClass} w-full bg-[#051630] border-b border-[#00D9FF]/16 overflow-hidden block text-left p-2.5 sm:p-3`}
      >
        <img
          src={item.src}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-contain rounded-md transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-[#031126]/0 group-hover:bg-[#031126]/45 transition-colors flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#071D3B]/95 border border-[#00D9FF]/45 text-[#F4F7FF] text-xs font-semibold shadow-lg">
            <Eye className="w-3.5 h-3.5 text-[#00D9FF]" aria-hidden="true" />
            <span>Открыть</span>
          </span>
        </div>
      </button>

      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          {item.issuer && (
            <div className="text-[11px] font-semibold text-[#00D9FF] mb-1 line-clamp-1">
              {item.issuer}
            </div>
          )}
          <h3 className="text-sm font-bold text-[#F4F7FF] leading-snug">{item.title}</h3>
          {item.description && (
            <p className="text-xs text-[#B8C9E2] mt-1.5 leading-relaxed line-clamp-3">
              {item.description}
            </p>
          )}
        </div>
        <div className="pt-2 border-t border-[#00D9FF]/12 flex items-center justify-between text-[11px] font-mono-num text-[#B8C9E2]/80">
          <span>{item.dateLabel}</span>
          <span className="text-[#E9BD68] font-semibold">Увеличить</span>
        </div>
      </div>
    </article>
  );
}

function PhotoFrameCard({
  item,
  onOpen,
  aspectClass = 'aspect-[16/10]',
  cover = true,
}: {
  item: BuiltInMediaItem;
  onOpen: (id: string) => void;
  aspectClass?: string;
  cover?: boolean;
}) {
  return (
    <article className="relative rounded-2xl glass-card hover:border-[#00D9FF]/60 hover:shadow-[0_18px_38px_-16px_rgba(0,217,255,0.26)] transition-all duration-200 overflow-hidden flex flex-col group">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[1.5px] bg-gradient-to-r from-[#00D9FF]/75 via-[#8957F5]/35 to-transparent"
      />
      <button
        type="button"
        onClick={() => onOpen(item.id)}
        aria-label={`Открыть фото во весь экран: ${item.title}`}
        className={`relative ${aspectClass} w-full bg-[#051630] overflow-hidden block text-left`}
      >
        <img
          src={item.src}
          alt={item.title}
          loading="lazy"
          className={`w-full h-full ${
            cover ? 'object-cover' : 'object-contain p-1.5'
          } transition-transform duration-300 group-hover:scale-[1.03]`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#031126]/85 via-[#031126]/15 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />
        <div className="absolute inset-x-0 bottom-0 p-4 text-[#F4F7FF] flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold leading-snug">{item.title}</div>
            {item.subtitle && (
              <div className="text-[11px] text-[#B8C9E2] mt-0.5 line-clamp-1">{item.subtitle}</div>
            )}
          </div>
          <span className="w-8 h-8 rounded-xl bg-[#071D3B]/80 backdrop-blur-xs border border-[#00D9FF]/35 flex items-center justify-center shrink-0 text-[#E9BD68]">
            <Eye className="w-4 h-4" aria-hidden="true" />
          </span>
        </div>
      </button>
    </article>
  );
}

export function SectionBuiltInContent({
  sectionId,
  lang,
  onOpenMedia,
}: SectionBuiltInContentProps) {
  const media = getBuiltInMediaForSection(sectionId);
  const mediaById = new Map(media.map((m) => [m.id, m]));

  if (sectionId === 1 || sectionId > 10) {
    return null;
  }

  /* ======================== SECTION 02: DEVELOPMENT & AWARDS ======================== */
  if (sectionId === 2) {
    const featured = media[0];
    const gridItems = media.slice(1);
    // Chronological milestones strictly derived from real Section 02 items
    const chronologicalTimeline = [...media].sort((a, b) => {
      const yearA = parseInt(a.dateLabel.slice(-4), 10) || 2026;
      const yearB = parseInt(b.dateLabel.slice(-4), 10) || 2026;
      return yearA - yearB;
    });

    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D9FF]">
              <span className="w-5 h-[1.5px] bg-[#E9BD68]" aria-hidden="true" />
              <span>{lang === 'kk' ? 'Марапаттар мен жетістіктер' : 'Награды, дипломы и сертификаты'}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF] mt-1">
              {lang === 'kk'
                ? 'Педагогтің кәсіби жетістіктері'
                : 'Подтверждённые профессиональные достижения'}
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B8C9E2]">
            <Award className="w-4 h-4 text-[#E9BD68]" aria-hidden="true" />
            <span className="font-mono-num">
              {media.length} {lang === 'kk' ? 'марапат · 2024–2026' : 'наград · 2024–2026'}
            </span>
          </div>
        </div>

        {/* Interactive Luminous Wave Timeline strictly from real dates (Ref 1 inspiration) */}
        <div className="relative overflow-hidden rounded-2xl glass-card p-5 sm:p-6">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#00D9FF]/80 via-[#8957F5]/55 to-[#E9BD68]/80"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E9BD68]">
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>
                {lang === 'kk'
                  ? 'Жетістіктер хронологиясы'
                  : 'Хронология профессиональных достижений'}
              </span>
            </div>
            <span className="font-mono-num text-[11px] text-[#00D9FF]">2024 — 2026</span>
          </div>

          <div className="relative">
            {/* Flowing Glowing Wave Path behind desktop timeline nodes */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 60"
              preserveAspectRatio="none"
              className="pointer-events-none hidden lg:block w-full h-10 mb-2"
            >
              <defs>
                <linearGradient id="sec02WaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#00D9FF" />
                  <stop offset="50%" stopColor="#8957F5" />
                  <stop offset="100%" stopColor="#E9BD68" />
                </linearGradient>
              </defs>
              <path
                d="M 40 34 Q 180 8, 300 32 T 560 30 T 820 32 T 960 22"
                fill="none"
                stroke="url(#sec02WaveGrad)"
                strokeWidth="2.5"
                strokeOpacity="0.7"
              />
              {[60, 280, 500, 720, 940].map((cx, i) => (
                <circle
                  key={cx}
                  cx={cx}
                  cy={i % 2 === 0 ? 31 : 24}
                  r="5.5"
                  fill={i === 4 ? '#E9BD68' : i % 2 === 0 ? '#00D9FF' : '#B9A4FF'}
                  fillOpacity="0.95"
                />
              ))}
            </svg>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {chronologicalTimeline.map((item, idx) => {
                const isLast = idx === chronologicalTimeline.length - 1;
                return (
                  <button
                    key={`tl-${item.id}`}
                    type="button"
                    onClick={() => onOpenMedia(item.id)}
                    className={`relative overflow-hidden text-left p-3 rounded-xl transition-all group border ${
                      isLast
                        ? 'bg-gradient-to-br from-[#E9BD68]/16 to-[#031126]/80 border-[#E9BD68]/50 hover:border-[#E9BD68]'
                        : 'bg-[#031126]/70 hover:bg-[#102B4D]/85 border-[#00D9FF]/22 hover:border-[#00D9FF]/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 mb-2">
                      <img
                        src={item.src}
                        alt=""
                        loading="lazy"
                        className="w-9 h-9 rounded-lg object-cover border border-[#00D9FF]/25 bg-[#051630] shrink-0"
                      />
                      <div className="min-w-0">
                        <div
                          className={`font-mono-num text-xs font-bold ${
                            isLast ? 'text-[#FFE3A1]' : 'text-[#E9BD68]'
                          }`}
                        >
                          {item.dateLabel}
                        </div>
                        <div className="text-[10px] text-[#00D9FF] truncate">
                          {item.issuer || 'Портфолио'}
                        </div>
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-[#F4F7FF] group-hover:text-[#00D9FF] transition-colors line-clamp-2 leading-snug">
                      {item.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {featured && (
            <div className="lg:col-span-5 flex">
              <div className="w-full flex flex-col">
                <MediaCard item={featured} onOpen={onOpenMedia} aspectClass="aspect-[3/4]" gold />
              </div>
            </div>
          )}

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {gridItems.map((item) => (
              <MediaCard key={item.id} item={item} onOpen={onOpenMedia} aspectClass="aspect-[4/3]" gold />
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ======================== SECTION 03: METHODOLOGY & INNOVATION ======================== */
  if (sectionId === 3) {
    const orders = media.filter((m) => m.category === 'order');
    const registry = media.filter((m) => m.category === 'registry');

    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-8">
        {/* Two structured IT + Methodology cards (Ref 5 aesthetic) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {METHOD_ACTIVITY_BLOCKS.map((block, idx) => (
            <article
              key={block.number}
              className={`relative rounded-2xl p-6 sm:p-7 overflow-hidden ${
                idx === 0 ? 'glass-card-gold' : 'glass-card border-[#00D9FF]/35'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r ${
                  idx === 0
                    ? 'from-[#E9BD68]/90 via-[#FFE3A1]/40 to-transparent'
                    : 'from-[#00D9FF]/85 via-[#8957F5]/45 to-transparent'
                }`}
              />
              {/* Holographic IT Laptop / Code Wireframe Motif in corner */}
              <svg
                className="pointer-events-none absolute -bottom-2 -right-2 w-28 h-24 text-[#00D9FF]/18"
                viewBox="0 0 112 96"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="18"
                  y="14"
                  width="76"
                  height="48"
                  rx="7"
                  stroke={idx === 0 ? '#E9BD68' : '#00D9FF'}
                  strokeWidth="1.4"
                  fill="rgba(7,29,59,0.45)"
                />
                <path d="M8 68 H104" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <path
                  d="M44 31 L34 38 L44 45 M68 31 L78 38 L68 45 M59 28 L53 48"
                  stroke={idx === 0 ? '#FFE3A1' : '#00D9FF'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="relative flex items-center gap-3 mb-3">
                <span
                  className={`font-mono-num text-xs font-bold px-2.5 py-1 rounded-lg ${
                    idx === 0
                      ? 'bg-[#E9BD68] text-[#031126] shadow-[0_0_16px_rgba(233,189,104,0.35)]'
                      : 'bg-[#00D9FF]/16 text-[#00D9FF] border border-[#00D9FF]/45 shadow-[0_0_16px_rgba(0,217,255,0.25)]'
                  }`}
                >
                  {block.number}
                </span>
                <h2 className="font-display text-lg sm:text-xl font-bold leading-snug text-[#F4F7FF]">
                  {block.title}
                </h2>
              </div>
              <p className="relative text-sm sm:text-[15px] leading-relaxed text-[#B8C9E2]">
                {block.text}
              </p>
            </article>
          ))}
        </div>

        {/* Orders & Talap Registry */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D9FF]">
                <span className="w-5 h-[1.5px] bg-[#E9BD68]" aria-hidden="true" />
                <span>{lang === 'kk' ? 'Бұйрықтар және Talap тізілімі' : 'Приказы и цифровой реестр'}</span>
              </div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#F4F7FF] mt-1">
                Экспертная работа WorldSkills и Реестр образовательных программ НАО «Talap»
              </h3>
            </div>
            <span className="font-mono-num text-xs font-semibold text-[#B8C9E2]">
              {media.length} документа
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {orders.map((item) => (
              <MediaCard key={item.id} item={item} onOpen={onOpenMedia} aspectClass="aspect-[4/3]" />
            ))}
            {registry.map((item) => (
              <MediaCard key={item.id} item={item} onOpen={onOpenMedia} aspectClass="aspect-[4/3]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ======================== SECTION 04: QUALIFICATION COURSES ======================== */
  if (sectionId === 4) {
    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl glass-card">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#00D9FF]/14 border border-[#00D9FF]/35 text-[#00D9FF] flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#F4F7FF]">
                {lang === 'kk'
                  ? 'Біліктілікті арттыру курстары'
                  : 'Систематическое повышение квалификации'}
              </h2>
              <p className="text-xs sm:text-sm text-[#B8C9E2] mt-0.5">
                Искусственный интеллект, цифровая трансформация, профилактика и методика ТиППО
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 font-mono-num text-xs text-[#B8C9E2]">
            <span className="font-bold text-[#FFE3A1]">260 акад. часов</span>
            <span aria-hidden="true" className="text-[#00D9FF]/50">
              ·
            </span>
            <span className="font-semibold text-[#00D9FF]">2023–2025 гг.</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {media.map((item) => (
            <MediaCard key={item.id} item={item} onOpen={onOpenMedia} aspectClass="aspect-[4/3]" />
          ))}
        </div>
      </div>
    );
  }

  /* ======================== SECTION 05: GROUP PASSPORT ======================== */
  if (sectionId === 5) {
    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-7">
        {/* Top Institutional Header + Motto */}
        <div className="rounded-2xl glass-card p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D9FF]">
              <Building2 className="w-4 h-4 text-[#E9BD68]" aria-hidden="true" />
              <span>{GROUP_PASSPORT_META.college}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF] mt-1">
              {GROUP_PASSPORT_META.title}
            </h2>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-[#031126]/80 text-[#FFE3A1] text-xs sm:text-sm font-display italic tracking-wide shrink-0 border border-[#E9BD68]/40">
            «{GROUP_PASSPORT_META.motto}»
          </div>
        </div>

        {/* 3 Analytical KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {GROUP_PASSPORT_META.stats.map((st, idx) => {
            const numericMatch = st.value.match(/^(\d+)(.*)$/);
            return (
              <div
                key={st.label}
                className={`p-5 rounded-2xl ${idx === 0 ? 'glass-card-gold' : 'glass-card'}`}
              >
                <div className="text-xs font-medium text-[#B8C9E2]">{st.label}</div>
                <div
                  className={`font-mono-num text-2xl sm:text-3xl font-bold mt-1 ${
                    idx === 0 ? 'text-[#E9BD68]' : idx === 1 ? 'text-[#00D9FF]' : 'text-[#F4F7FF]'
                  }`}
                >
                  {idx === 0 && numericMatch ? (
                    <>
                      <AnimatedCounter value={Number(numericMatch[1])} />
                      {numericMatch[2]}
                    </>
                  ) : (
                    st.value
                  )}
                </div>
                <div className="text-xs text-[#B8C9E2] mt-1">{st.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Split: Structured Passport Table + 5 Work Directions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl glass-card overflow-hidden">
            <div className="px-5 py-3.5 bg-[#031126]/70 border-b border-[#00D9FF]/16 flex items-center justify-between">
              <span className="text-xs font-bold text-[#F4F7FF]">
                Учётные характеристики группы
              </span>
              <span className="font-mono-num text-xs font-semibold text-[#00D9FF]">4ПВТ-23-2</span>
            </div>
            <dl className="divide-y divide-[#00D9FF]/12">
              {GROUP_PASSPORT_META.fields.map((field) => (
                <div
                  key={field.label}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4"
                >
                  <dt className="text-xs sm:text-sm font-medium text-[#B8C9E2] shrink-0">
                    {field.label}
                  </dt>
                  <dd
                    className={`text-sm font-semibold sm:text-right ${
                      field.highlight ? 'text-[#00D9FF]' : 'text-[#F4F7FF]'
                    }`}
                  >
                    {field.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5 rounded-2xl glass-card-gold p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E9BD68]/25">
              <div className="w-9 h-9 rounded-xl bg-[#E9BD68]/16 border border-[#E9BD68]/40 text-[#E9BD68] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#F4F7FF]">
                Основные направления работы с группой
              </h3>
            </div>
            <ol className="divide-y divide-[#E9BD68]/18">
              {GROUP_PASSPORT_META.directions.map((dir, i) => (
                <li
                  key={dir}
                  className="flex items-start gap-3 py-3 first:pt-1 last:pb-0 text-sm text-[#F4F7FF]/90 leading-snug"
                >
                  <span className="font-mono-num text-xs font-bold text-[#E9BD68] pt-0.5 shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{dir}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    );
  }

  /* ======================== SECTION 06: CURATORIAL HOURS ======================== */
  if (sectionId === 6) {
    const heroPhoto = media[0];
    const sidePhoto = media[1];
    const bottomPhotos = media.slice(2);

    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D9FF]">
              <span className="w-5 h-[1.5px] bg-[#E9BD68]" aria-hidden="true" />
              <span>{lang === 'kk' ? 'Фотоесеп' : 'Фотоотчёт кураторских часов'}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF] mt-1">
              Проведённые кураторские часы и живое общение с группой 4ПВТ-23-2
            </h2>
          </div>
          <span className="font-mono-num text-xs font-semibold text-[#B8C9E2]">
            {media.length} фотоматериала
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {sidePhoto && (
            <div className="lg:col-span-5">
              <PhotoFrameCard item={sidePhoto} onOpen={onOpenMedia} aspectClass="aspect-[3/4] h-full" />
            </div>
          )}

          <div className="lg:col-span-7 flex flex-col gap-5">
            {heroPhoto && (
              <PhotoFrameCard item={heroPhoto} onOpen={onOpenMedia} aspectClass="aspect-[16/9]" />
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {bottomPhotos.map((item) => (
                <PhotoFrameCard key={item.id} item={item} onOpen={onOpenMedia} aspectClass="aspect-[4/3]" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ======================== SECTION 07: DOCUMENTATION & PARENTS ======================== */
  if (sectionId === 7) {
    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {DOCUMENTATION_CHECKLISTS.map((group) => (
            <article
              key={group.title}
              className={`rounded-2xl overflow-hidden flex flex-col ${
                group.accent === 'gold' ? 'glass-card-gold' : 'glass-card'
              }`}
            >
              <div
                className={`px-5 py-4 border-b flex items-center justify-between gap-2 ${
                  group.accent === 'cobalt'
                    ? 'bg-[#3478F6]/16 border-[#00D9FF]/22'
                    : group.accent === 'gold'
                    ? 'bg-[#E9BD68]/14 border-[#E9BD68]/25'
                    : 'bg-[#8957F5]/16 border-[#8957F5]/25'
                }`}
              >
                <h2 className="text-sm font-bold leading-snug text-[#F4F7FF]">{group.title}</h2>
                <FileCheck2
                  className={`w-4 h-4 shrink-0 ${
                    group.accent === 'gold'
                      ? 'text-[#E9BD68]'
                      : group.accent === 'navy'
                      ? 'text-[#B9A4FF]'
                      : 'text-[#00D9FF]'
                  }`}
                  aria-hidden="true"
                />
              </div>

              <ul className="p-5 space-y-2.5 flex-1">
                {group.items.map((text) => (
                  <li key={text} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#B8C9E2]">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        group.accent === 'gold' ? 'text-[#E9BD68]' : 'text-[#00D9FF]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="leading-snug text-[#F4F7FF]/90">{text}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#F4F7FF]">
              Журнал куратора и работа с родителями
            </h3>
            <span className="font-mono-num text-xs text-[#B8C9E2]">{media.length} фото</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {media.map((item) => (
              <PhotoFrameCard key={item.id} item={item} onOpen={onOpenMedia} aspectClass="aspect-[4/3]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ======================== SECTION 08: GROUP PRIDE ======================== */
  if (sectionId === 8) {
    const pridePhoto = media[0];

    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {pridePhoto && (
            <div className="lg:col-span-6">
              <PhotoFrameCard
                item={pridePhoto}
                onOpen={onOpenMedia}
                aspectClass="aspect-[4/5] h-full"
              />
            </div>
          )}

          <div className="lg:col-span-6 flex flex-col justify-between gap-4">
            {PRIDE_HIGHLIGHTS.map((card) => {
              const Icon =
                card.icon === 'trophy' ? Trophy : card.icon === 'users' ? Users : TrendingUp;
              const styleMap = {
                navy: 'glass-card border-[#00D9FF]/35',
                light: 'glass-card border-[#8957F5]/35',
                gold: 'glass-card-gold',
              }[card.tone];

              const iconBoxMap = {
                navy: 'bg-[#00D9FF]/16 border border-[#00D9FF]/40 text-[#00D9FF]',
                light: 'bg-[#8957F5]/18 border border-[#B9A4FF]/40 text-[#B9A4FF]',
                gold: 'bg-[#E9BD68]/18 border border-[#E9BD68]/45 text-[#E9BD68]',
              }[card.tone];

              return (
                <article
                  key={card.title}
                  className={`flex-1 rounded-2xl p-6 flex items-start gap-4 ${styleMap}`}
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${iconBoxMap}`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg sm:text-xl font-bold leading-snug text-[#F4F7FF]">
                      {card.title}
                    </h2>
                    <p className="text-sm mt-1.5 leading-relaxed text-[#B8C9E2]">
                      {card.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  /* ======================== SECTION 09: STUDENT ACHIEVEMENTS ======================== */
  if (sectionId === 9) {
    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16 space-y-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D9FF]">
              <span className="w-5 h-[1.5px] bg-[#E9BD68]" aria-hidden="true" />
              <span>{lang === 'kk' ? 'Үздік студенттер' : 'Гордость группы 4ПВТ-23-2'}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF] mt-1">
              Республиканские, международные и спортивные победы студентов
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FFE3A1]">
            <Medal className="w-4 h-4 text-[#E9BD68]" aria-hidden="true" />
            <span>ТОП-100 · Золото КНР · КМС · 77 TV</span>
          </div>
        </div>

        <div className="space-y-6">
          {STUDENT_ACHIEVEMENTS.map((student) => {
            const evidenceItems = student.evidenceIds
              .map((id) => mediaById.get(id))
              .filter((x): x is BuiltInMediaItem => Boolean(x));

            return (
              <article
                key={student.id}
                className="relative overflow-hidden rounded-2xl glass-card-gold p-5 sm:p-7 space-y-5"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[#E9BD68]/90 via-[#00D9FF]/50 to-transparent"
                />
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <div className="flex items-center gap-3 shrink-0">
                    {student.portraits.map((p) => (
                      <div
                        key={p.src}
                        className={`w-20 h-20 sm:w-24 sm:h-24 overflow-hidden border-2 border-[#E9BD68]/80 shadow-[0_0_26px_rgba(233,189,104,0.3)] bg-[#051630] ${
                          p.circular ? 'rounded-full' : 'rounded-2xl'
                        }`}
                      >
                        <img
                          src={p.src}
                          alt={p.alt}
                          loading="lazy"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E9BD68] mb-1">
                      <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{student.role}</span>
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#F4F7FF]">
                      {student.name}
                    </h3>
                    <p className="text-sm text-[#B8C9E2] mt-1.5 leading-relaxed max-w-3xl">
                      {student.summary}
                    </p>
                  </div>
                </div>

                <div
                  className={`grid gap-4 ${
                    evidenceItems.length >= 4
                      ? 'grid-cols-2 sm:grid-cols-4'
                      : 'grid-cols-1 sm:grid-cols-2'
                  }`}
                >
                  {evidenceItems.map((item) => (
                    <MediaCard
                      key={item.id}
                      item={item}
                      onOpen={onOpenMedia}
                      aspectClass="aspect-[4/3]"
                      gold
                    />
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  /* ======================== SECTION 10: CONCLUSION ======================== */
  if (sectionId === 10) {
    const conclusionPhoto = media[0];

    return (
      <div className="pb-10 mb-10 border-b border-[#00D9FF]/16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00D9FF]">
              <BookOpenCheck className="w-4 h-4 text-[#E9BD68]" aria-hidden="true" />
              <span>{lang === 'kk' ? 'Қорытынды түйін' : 'Итоги работы и педагогическое кредо'}</span>
            </div>

            <div className="space-y-4">
              {CONCLUSION_CONTENT.paragraphs.map((p, idx) => (
                <p key={idx} className="text-sm sm:text-base text-[#F4F7FF]/90 leading-relaxed">
                  {p}
                </p>
              ))}
            </div>

            <blockquote className="relative rounded-2xl glass-card-gold p-6 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#E9BD68] via-[#00D9FF]/60 to-transparent"
              />
              <div className="flex items-center gap-2 text-xs font-semibold text-[#E9BD68] mb-2">
                <Quote className="w-4 h-4" aria-hidden="true" />
                <span>{CONCLUSION_CONTENT.creedLabel}</span>
              </div>
              <p className="font-display italic text-base sm:text-lg leading-relaxed text-[#F4F7FF]">
                «{CONCLUSION_CONTENT.creed}»
              </p>
              <div className="mt-4 pt-3 border-t border-[#E9BD68]/22 flex items-center gap-2 text-xs text-[#B8C9E2]">
                <HeartHandshake className="w-4 h-4 text-[#E9BD68]" aria-hidden="true" />
                <span>Иманбекова Назипа Бекболатовна · Куратор 4ПВТ-23-2</span>
              </div>
            </blockquote>
          </div>

          {conclusionPhoto && (
            <div className="lg:col-span-6">
              <PhotoFrameCard
                item={conclusionPhoto}
                onOpen={onOpenMedia}
                aspectClass="aspect-[4/3]"
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
