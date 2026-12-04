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
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#040B1E] text-[#F8FAFF] select-none cursor-pointer px-6 overflow-hidden no-print"
          aria-label="Загрузка портфолио"
        >
          {/* Ambient glow inside preloader */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 48% 45%, rgba(0,229,255,0.18), transparent 55%), radial-gradient(circle at 72% 62%, rgba(168,85,247,0.18), transparent 55%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center text-center max-w-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mb-5 w-14 h-14 rounded-2xl bg-[#0B214D]/85 border border-[#22D3EE]/45 flex items-center justify-center shadow-[0_0_34px_rgba(34,211,238,0.3)]"
            >
              <svg className="w-8 h-8" viewBox="0 0 36 36" fill="none" aria-hidden="true">
                <rect
                  x="6"
                  y="7"
                  width="24"
                  height="17"
                  rx="2.5"
                  stroke="#22D3EE"
                  strokeWidth="1.6"
                  fill="rgba(37,99,235,0.22)"
                />
                <path
                  d="M3.5 27.5 H32.5 L30.2 24.5 H5.8 Z"
                  stroke="#38BDF8"
                  strokeWidth="1.35"
                  fill="rgba(34,211,238,0.16)"
                  strokeLinejoin="round"
                />
                <path
                  d="M11.5 14.5 L18 11.2 L24.5 14.5 L18 17.8 L11.5 14.5Z"
                  stroke="#E0F2FE"
                  strokeWidth="1.45"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 16V19.6C14 20.5 15.8 21.3 18 21.3C20.2 21.3 22 20.5 22 19.6V16"
                  stroke="#C084FC"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                />
              </svg>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#22D3EE] mb-3"
            >
              <span>{profile.contestTitle}</span>
              <span className="text-[#C084FC]">·</span>
              <span className="font-mono-num text-[#E0F2FE]">{profile.groupName}</span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#FFFFFF]"
            >
              ПОРТФОЛИО
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mt-2.5 text-sm text-[#C7DAFA]"
            >
              {profile.fullName}
            </motion.p>

            {/* Holographic progress line */}
            <div className="mt-6 w-52 h-[2px] rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-gradient-to-r from-[#06B6D4] via-[#3B82F6] to-[#A855F7]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
