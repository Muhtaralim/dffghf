import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CuratorProfileData } from '../data/portfolioData';

interface PreloaderProps {
  profile: CuratorProfileData;
  onComplete: () => void;
}

export function Preloader({ profile, onComplete }: PreloaderProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timer = window.setTimeout(
      () => {
        setVisible(false);
        onComplete();
      },
      prefersReduced ? 120 : 950
    );

    return () => window.clearTimeout(timer);
  }, [onComplete]);

  const handleDismiss = () => {
    setVisible(false);
    onComplete();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] } }}
          onClick={handleDismiss}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#031126] text-[#F4F7FF] select-none cursor-pointer px-6 overflow-hidden no-print"
          aria-label="Загрузка портфолио"
        >
          {/* Ambient glow inside preloader */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(0,217,255,0.14), transparent 55%), radial-gradient(circle at 72% 62%, rgba(137,87,245,0.12), transparent 55%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center text-center max-w-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mb-5 w-14 h-14 rounded-2xl bg-[#102B4D]/80 border border-[#00D9FF]/35 flex items-center justify-center shadow-[0_0_32px_rgba(0,217,255,0.22)]"
            >
              <svg className="w-8 h-8" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                <polygon
                  points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5"
                  stroke="#00D9FF"
                  strokeWidth="1.6"
                  fill="rgba(52,120,246,0.18)"
                />
                <path
                  d="M11 16L18 12.5L25 16L18 19.5L11 16Z"
                  stroke="#E9BD68"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 18V22.5C14 23.6 15.8 24.5 18 24.5C20.2 24.5 22 23.6 22 22.5V18"
                  stroke="#F4F7FF"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <circle cx="25" cy="16" r="1.4" fill="#00D9FF" />
              </svg>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#00D9FF] mb-3"
            >
              <span>{profile.contestTitle}</span>
              <span className="text-[#E9BD68]">·</span>
              <span className="font-mono-num text-[#E9BD68]">{profile.groupName}</span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F7FF]"
            >
              ПОРТФОЛИО
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mt-2.5 text-sm text-[#B8C9E2]"
            >
              {profile.fullName}
            </motion.p>

            {/* Holographic progress line */}
            <div className="mt-6 w-52 h-[2px] rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-gradient-to-r from-[#3478F6] via-[#00D9FF] to-[#E9BD68]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
