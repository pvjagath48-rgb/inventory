import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  strength?: number;
  children: React.ReactNode;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  variant = 'primary',
  size = 'md',
  strength = 0.25,
  className = '',
  children,
  disabled,
  onClick,
  type = 'button',
  ...rest
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x: dx, y: dy });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  const variantStyles = {
    primary:
      'bg-[#B6FF00] text-[#050505] font-semibold hover:bg-[#c8ff3d] shadow-[0_0_24px_rgba(182,255,0,0.28)] hover:shadow-[0_0_36px_rgba(182,255,0,0.48)]',
    secondary:
      'bg-[#101510]/90 text-[#F5F5F5] border border-white/15 hover:border-[#B6FF00]/50 hover:text-[#B6FF00]',
    ghost:
      'bg-transparent text-[#C0C0C0] hover:text-[#B6FF00] hover:bg-white/5 border border-transparent',
    danger:
      'bg-[#FF3B5C]/15 text-[#FF3B5C] border border-[#FF3B5C]/35 hover:bg-[#FF3B5C] hover:text-white',
  };

  const sizeStyles = {
    sm: 'px-3.5 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-7 py-3.5 text-sm rounded-xl gap-2.5 tracking-wide',
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={reset}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 320, damping: 20, mass: 0.4 }}
      whileTap={{ scale: 0.97 }}
      className={`relative inline-flex items-center justify-center font-heading transition-colors duration-200 disabled:opacity-45 disabled:pointer-events-none ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
};
