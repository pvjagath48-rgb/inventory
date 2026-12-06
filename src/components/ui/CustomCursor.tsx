import React, { useEffect, useRef, useState } from 'react';
import { useNexusStore } from '@/store/useNexusStore';
import { useIsMobile, usePrefersReducedMotion } from '@/hooks/useMedia';

export const CustomCursor: React.FC = () => {
  const customCursor = useNexusStore((s) => s.theme.customCursor);
  const reducedPref = useNexusStore((s) => s.theme.reducedMotion);
  const sysReduced = usePrefersReducedMotion();
  const isMobile = useIsMobile(1024);

  const enabled = customCursor && !reducedPref && !sysReduced && !isMobile;

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('nexus-custom-cursor');
      return;
    }

    document.body.classList.add('nexus-custom-cursor');
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button, input, select, textarea, [role="button"]');
      setHovered(Boolean(interactive));
    };

    const onLeave = () => setVisible(false);

    const animate = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) scale(${hovered ? 1.55 : 1})`;
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      document.body.classList.remove('nexus-custom-cursor');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [enabled, hovered]);

  if (!enabled || !visible) return null;

  return (
    <>
      <div
        ref={ringRef}
        className="pointer-events-none fixed left-0 top-0 z-[9999] -ml-4 -mt-4 h-8 w-8 rounded-full border border-[#B6FF00]/65 transition-[border-color,background-color] duration-200 mix-blend-screen"
        style={{
          backgroundColor: hovered ? 'rgba(182, 255, 0, 0.12)' : 'transparent',
          boxShadow: hovered ? '0 0 18px rgba(182, 255, 0, 0.35)' : 'none',
        }}
      />
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[9999] -ml-1 -mt-1 h-2 w-2 rounded-full bg-[#B6FF00] shadow-[0_0_10px_#B6FF00]"
      />
    </>
  );
};
