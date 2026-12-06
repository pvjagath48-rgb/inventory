import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { LUXURY_EASE } from '@/animations/motion';

interface CinematicIntroProps {
  onComplete: () => void;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 2300;
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(p);
      if (p < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setLeaving(true);
          setTimeout(onComplete, 480);
        }, 220);
      }
    };

    raf = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleSkip = () => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(onComplete, 300);
  };

  return (
    <AnimatePresence>
      {!leaving && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
          transition={{ duration: 0.5, ease: LUXURY_EASE }}
          className="fixed inset-0 z-[300] flex flex-col items-center justify-center overflow-hidden bg-[#050505] px-6"
        >
          {/* Ambient radial & sweeping light streaks */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(182,255,0,0.16),transparent_60%)]" />
          <motion.div
            initial={{ x: '-120%', opacity: 0 }}
            animate={{ x: '130%', opacity: [0, 0.7, 0] }}
            transition={{ duration: 2.1, ease: 'easeInOut', repeat: Infinity, repeatDelay: 0.6 }}
            className="pointer-events-none absolute top-[38%] h-[2px] w-[55vw] bg-gradient-to-r from-transparent via-[#B6FF00] to-transparent blur-[1px]"
          />
          <motion.div
            initial={{ x: '120%', opacity: 0 }}
            animate={{ x: '-130%', opacity: [0, 0.45, 0] }}
            transition={{ duration: 2.4, ease: 'easeInOut', repeat: Infinity, delay: 0.4 }}
            className="pointer-events-none absolute top-[62%] h-[1px] w-[45vw] bg-gradient-to-r from-transparent via-[#00A86B] to-transparent"
          />

          {/* Floating particles */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 18 }).map((_, i) => (
              <motion.span
                key={i}
                className="absolute h-1 w-1 rounded-full bg-[#B6FF00]"
                style={{
                  left: `${(i * 19 + 7) % 94}%`,
                  top: `${(i * 29 + 11) % 90}%`,
                }}
                animate={{
                  y: [0, -24, 0],
                  opacity: [0.15, 0.8, 0.15],
                }}
                transition={{
                  duration: 2.2 + (i % 4) * 0.5,
                  repeat: Infinity,
                  delay: (i % 5) * 0.2,
                }}
              />
            ))}
          </div>

          {/* Center Emblem + Brand Reveal */}
          <div className="relative z-10 flex flex-col items-center text-center">
            <motion.svg
              width="96"
              height="96"
              viewBox="0 0 64 64"
              fill="none"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: LUXURY_EASE }}
              className="drop-shadow-[0_0_28px_rgba(182,255,0,0.45)]"
            >
              <motion.polygon
                points="32,3 59,18 59,46 32,61 5,46 5,18"
                fill="#0A0D0B"
                stroke="#B6FF00"
                strokeWidth="2.2"
                strokeDasharray="240"
                initial={{ strokeDashoffset: 240 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 1.1, ease: LUXURY_EASE }}
              />
              <motion.path
                d="M19 45V19L45 45V19"
                stroke="#F5F5F5"
                strokeWidth="4.2"
                strokeLinecap="square"
                strokeDasharray="160"
                initial={{ strokeDashoffset: 160 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 0.9, delay: 0.25, ease: LUXURY_EASE }}
              />
              <circle cx="32" cy="32" r="3.5" fill="#B6FF00" />
            </motion.svg>

            <motion.h1
              initial={{ opacity: 0, letterSpacing: '0.6em', y: 12 }}
              animate={{ opacity: 1, letterSpacing: '0.32em', y: 0 }}
              transition={{ duration: 0.9, delay: 0.25, ease: LUXURY_EASE }}
              className="mt-7 font-display text-4xl sm:text-6xl font-extrabold text-[#F5F5F5] pl-[0.32em]"
            >
              NEXUS
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55 }}
              className="mt-2 font-mono text-[11px] uppercase tracking-[0.3em] text-[#B6FF00]"
            >
              Autonomous Inventory Architecture
            </motion.p>

            {/* Metallic Loading Indicator */}
            <div className="mt-10 w-64 sm:w-80">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#858B85] mb-2">
                <span>INITIALIZING TELEMETRY</span>
                <span className="text-[#B6FF00]">{String(progress).padStart(3, '0')}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#101510] border border-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00A86B] via-[#B6FF00] to-[#F5F5F5] shadow-[0_0_16px_#B6FF00] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Accessible Skip Button */}
          <button
            type="button"
            onClick={handleSkip}
            className="fixed bottom-8 right-8 z-20 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#101510]/85 px-4 py-2 font-mono text-xs uppercase tracking-[0.18em] text-[#C0C0C0] hover:border-[#B6FF00] hover:text-[#B6FF00] transition"
            aria-label="Skip cinematic introduction"
          >
            Skip Intro <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
