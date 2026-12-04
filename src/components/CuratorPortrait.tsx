import { useState } from 'react';
import { motion } from 'motion/react';
import { DEFAULT_CURATOR_PROFILE } from '../data/portfolioData';
import type { PortraitFrameStyle } from '../lib/designSettings';

export const DEFAULT_CURATOR_PORTRAIT_SRC =
  '/assets/aistudio/___________________________________________aa26232c.png';

interface CuratorPortraitProps {
  variant?: 'editorial' | 'hexagon';
  size?: 'md' | 'lg';
  frameStyle?: PortraitFrameStyle;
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
  frameStyle = 'cyber',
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

  const isGold = frameStyle === 'gold';
  const isMinimal = frameStyle === 'minimal';
  const showDecorations = decorative && !isMinimal;

  const borderShellBackground = isGold
    ? 'linear-gradient(135deg, #FFE3A1 0%, #E9BD68 48%, #3B82F6 100%)'
    : isMinimal
    ? 'linear-gradient(135deg, rgba(255,255,255,0.28) 0%, rgba(var(--design-primary-rgb), 0.32) 100%)'
    : 'linear-gradient(135deg, var(--design-accent-primary, #00E5FF) 0%, #3B82F6 48%, var(--design-accent-secondary, #A855F7) 100%)';

  const backlightBackground = isGold
    ? 'radial-gradient(circle at 26% 24%, rgba(233, 189, 104, 0.36) 0%, rgba(255, 227, 161, 0.2) 48%, rgba(59, 130, 246, 0.22) 76%, transparent 88%)'
    : 'radial-gradient(circle at 26% 24%, rgba(var(--design-primary-rgb), 0.34) 0%, rgba(59, 130, 246, 0.24) 46%, rgba(var(--design-secondary-rgb), 0.28) 74%, transparent 88%)';

  const sheenBackground = isGold
    ? 'conic-gradient(from 0deg, transparent 0deg, rgba(255, 227, 161, 0.95) 26deg, rgba(233, 189, 104, 0.9) 58deg, transparent 88deg, transparent 360deg)'
    : 'conic-gradient(from 0deg, transparent 0deg, rgba(var(--design-primary-rgb), 0.95) 26deg, rgba(var(--design-secondary-rgb), 0.95) 58deg, transparent 88deg, transparent 360deg)';

  const primaryStroke = isGold ? '#E9BD68' : 'var(--design-accent-primary, #22D3EE)';
  const secondaryStroke = isGold ? '#FFE3A1' : 'var(--design-accent-secondary, #A855F7)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      animate={ready ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 14, scale: 0.985 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`relative select-none ${defaultSizing} ${className}`}
    >
      {showDecorations && (
        <>
          {/* Soft external studio backlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 sm:-inset-5 rounded-[30px] blur-2xl opacity-65 no-print"
            style={{ background: backlightBackground }}
          />

          {/* Spatial depth glass offset plates */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 translate-x-2 translate-y-2 sm:translate-x-2.5 sm:translate-y-2.5 bg-[#071636]/65 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.72)] no-print"
            style={{
              borderRadius: 'var(--design-card-radius, 18px)',
              border: isGold
                ? '1px solid rgba(233, 189, 104, 0.4)'
                : '1px solid rgba(var(--design-primary-rgb), 0.32)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-1.5 -translate-y-1.5 no-print"
            style={{
              borderRadius: 'var(--design-card-radius, 18px)',
              border: isGold
                ? '1px solid rgba(255, 227, 161, 0.28)'
                : '1px solid rgba(var(--design-secondary-rgb), 0.32)',
            }}
          />

          {/* Circuit traces outside the photo perimeter */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            fill="none"
            className="pointer-events-none hidden sm:block absolute -top-5 -right-5 w-24 h-24 no-print"
          >
            <path
              d="M22 14 H86 L104 32 V94"
              stroke={primaryStroke}
              strokeOpacity="0.85"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M46 24 H80 L94 38 V68"
              stroke={secondaryStroke}
              strokeOpacity="0.4"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <circle cx="22" cy="14" r="2.5" fill={primaryStroke} />
            <circle cx="104" cy="94" r="2.5" fill={secondaryStroke} />
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            fill="none"
            className="pointer-events-none hidden sm:block absolute -bottom-5 -left-5 w-24 h-24 no-print"
          >
            <path
              d="M16 26 V88 L34 106 H98"
              stroke={secondaryStroke}
              strokeOpacity="0.82"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="26" r="2.5" fill={secondaryStroke} />
            <circle cx="98" cy="106" r="2.5" fill={primaryStroke} />
          </svg>
        </>
      )}

      {/* Portrait Border Shell */}
      <div
        className="relative p-[1.5px] overflow-hidden print:shadow-none transition-all duration-300"
        style={{
          borderRadius: 'var(--design-card-radius, 18px)',
          background: borderShellBackground,
          boxShadow: isMinimal
            ? '0 18px 40px -16px rgba(2, 8, 28, 0.72)'
            : isGold
            ? '0 26px 60px -14px rgba(2, 8, 28, 0.88), 0 0 32px -10px rgba(233, 189, 104, 0.42)'
            : '0 26px 60px -14px rgba(2, 8, 28, 0.88), 0 0 30px -10px rgba(var(--design-primary-rgb), calc(0.38 * var(--design-glow-factor, 1)))',
        }}
      >
        {showDecorations && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 w-[170%] aspect-square portrait-rim-sheen opacity-85 no-print"
            style={{ background: sheenBackground }}
          />
        )}

        {/* Inner Portrait Container matching native 3:4 proportions */}
        <div
          className="relative w-full aspect-[3/4] overflow-hidden bg-[#061533]"
          style={{ borderRadius: 'calc(var(--design-card-radius, 18px) - 1.5px)' }}
        >
          {!imgError ? (
            <>
              <img
                src={activeSrc}
                alt={`Портрет куратора — ${curatorName}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-top block select-none brightness-[1.03] contrast-[1.04] saturate-[1.04]"
              />
              {/* Subtle cool midnight-blue lower atmosphere blend */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#040D24]/75 via-[#06183D]/25 to-transparent no-print"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/15 no-print"
                style={{ borderRadius: 'calc(var(--design-card-radius, 18px) - 1.5px)' }}
              />
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#071636] text-[#F8FAFF] p-6 text-center">
              <span className="font-display text-4xl font-bold text-[#22D3EE]">ИН</span>
              <span className="text-xs mt-2 text-[#B9CDE8]">{curatorName}</span>
            </div>
          )}

          {showCaption && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#040B1E]/95 via-[#071636]/55 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 text-[#F8FAFF]">
                <div className="text-xs text-[#22D3EE] font-medium">Группа {groupName}</div>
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
