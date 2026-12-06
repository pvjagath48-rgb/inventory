import React from 'react';
import { motion } from 'framer-motion';
import { LUXURY_EASE } from '@/animations/motion';

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
}

export const SplitText: React.FC<SplitTextProps> = ({ text, className = '', delay = 0 }) => {
  const words = text.split(' ');
  return (
    <span className={`inline-flex flex-wrap gap-x-[0.28em] ${className}`}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden">
          <motion.span
            className="inline-block"
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.65,
              delay: delay + idx * 0.06,
              ease: LUXURY_EASE,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
};
