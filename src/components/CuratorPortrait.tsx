import { useState } from 'react';
import { motion } from 'motion/react';
import { DEFAULT_CURATOR_PROFILE } from '../data/portfolioData';

export const DEFAULT_CURATOR_PORTRAIT_SRC =
  '/assets/aistudio/___________________________________________aa26232c.png';

interface CuratorPortraitProps {
  variant?: 'editorial' | 'hexagon';
  size?: 'md' | 'lg';
  customPhotoUrl?: string | null;
  curatorName?: string;
  groupName?: string;
  showCaption?: boolean;
  decorative?: boolean;
  ready?: boolean;
  className?: string;
}

export function CuratorPortrait({
  variant = 'editorial',
  size = 'lg',
  customPhotoUrl = null,
  curatorName = DEFAULT_CURATOR_PROFILE.fullName,
  groupName = DEFAULT_CURATOR_PROFILE.groupName,
  showCaption = true,
  decorative = true,
  ready = true,
  className = '',
}: CuratorPortraitProps) {
  const [imgError, setImgError] = useState(false);

  const activeSrc = customPhotoUrl || DEFAULT_CURATOR_PORTRAIT_SRC;
  const isCompactHexSize = variant === 'hexagon' && size === 'md';
  const defaultSizing = isCompactHexSize
    ? 'w-full max-w-[260px] sm:max-w-[280px]'
    : 'w-full';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      animate={ready ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 14, scale: 0.985 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className={`relative select-none ${defaultSizing} ${className}`}
    >
      {decorative && (
        <>
          {/* Soft external multi-tone glow (Gold + Electric Cyan) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 sm:-inset-5 rounded-[30px] blur-2xl opacity-55 no-print"
            style={{
              background:
                'radial-gradient(circle at 28% 22%, rgba(233, 189, 104, 0.26) 0%, rgba(0, 217, 255, 0.24) 48%, rgba(52, 120, 246, 0.14) 72%, transparent 86%)',
            }}
          />

          {/* Spatial depth backdrop plates offset behind portrait */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 translate-x-2.5 translate-y-2.5 sm:translate-x-3 sm:translate-y-3 rounded-[22px] border border-[#00D9FF]/24 bg-[#071D3B]/65 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.65)] no-print"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-1.5 -translate-y-1.5 sm:-translate-x-2 sm:-translate-y-2 rounded-[22px] border border-[#E9BD68]/24 no-print"
          />

          {/* Decorative digital circuit traces outside the photo perimeter */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            fill="none"
            className="pointer-events-none hidden sm:block absolute -top-6 -right-6 w-28 h-28 no-print"
          >
            <path
              d="M22 14 H86 L104 32 V94"
              stroke="url(#portraitTraceTopRight)"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M46 24 H80 L94 38 V68"
              stroke="#00D9FF"
              strokeOpacity="0.32"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <circle cx="22" cy="14" r="2.5" fill="#E9BD68" />
            <circle cx="104" cy="94" r="2.5" fill="#00D9FF" />
            <circle cx="86" cy="14" r="2" fill="#FFE3A1" />
            <defs>
              <linearGradient id="portraitTraceTopRight" x1="22" y1="14" x2="104" y2="94" gradientUnits="userSpaceOnUse">
                <stop stopColor="#E9BD68" stopOpacity="0.85" />
                <stop offset="1" stopColor="#00D9FF" stopOpacity="0.7" />
              </linearGradient>
            </defs>
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            fill="none"
            className="pointer-events-none hidden sm:block absolute -bottom-6 -left-6 w-28 h-28 no-print"
          >
            <path
              d="M16 26 V88 L34 106 H98"
              stroke="url(#portraitTraceBottomLeft)"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M26 52 V82 L40 96 H74"
              stroke="#E9BD68"
              strokeOpacity="0.34"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <circle cx="16" cy="26" r="2.5" fill="#00D9FF" />
            <circle cx="98" cy="106" r="2.5" fill="#E9BD68" />
            <defs>
              <linearGradient id="portraitTraceBottomLeft" x1="16" y1="26" x2="98" y2="106" gradientUnits="userSpaceOnUse">
                <stop stopColor="#00D9FF" stopOpacity="0.75" />
                <stop offset="1" stopColor="#E9BD68" stopOpacity="0.8" />
              </linearGradient>
            </defs>
          </svg>
        </>
      )}

      {/* Thin Gold-to-Electric-Cyan Border Shell with Subtle Animated Light Sheen */}
      <div
        className="relative p-[1.5px] rounded-[22px] overflow-hidden shadow-[0_26px_60px_-16px_rgba(1,8,24,0.82)] print:shadow-none"
        style={{
          background:
            'linear-gradient(135deg, #E9BD68 0%, #FFE3A1 26%, #00D9FF 74%, #3478F6 100%)',
        }}
      >
        {decorative && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 w-[170%] aspect-square portrait-rim-sheen opacity-80 no-print"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, rgba(255, 227, 161, 0.92) 24deg, rgba(0, 217, 255, 0.95) 54deg, transparent 84deg, transparent 360deg)',
            }}
          />
        )}

        {/* Inner Portrait Container matching native 3:4 proportions (1086x1448) */}
        <div className="relative w-full aspect-[3/4] rounded-[20.5px] overflow-hidden bg-[#071D3B]">
          {!imgError ? (
            <img
              src={activeSrc}
              alt={`Портрет куратора — ${curatorName}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-top block select-none"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#071D3B] text-[#F4F7FF] p-6 text-center">
              <span className="font-display text-4xl font-bold text-[#E9BD68]">ИН</span>
              <span className="text-xs mt-2 text-[#B8C9E2]">{curatorName}</span>
            </div>
          )}

          {showCaption && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#031126]/92 via-[#031126]/45 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 text-[#F4F7FF]">
                <div className="text-xs text-[#E9BD68] font-medium">Группа {groupName}</div>
                <div className="font-display text-base font-semibold leading-snug mt-0.5">
                  {curatorName}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
