import React from 'react';

interface NexusLogoProps {
  size?: number;
  withWordmark?: boolean;
  className?: string;
}

export const NexusLogo: React.FC<NexusLogoProps> = ({
  size = 34,
  withWordmark = true,
  className = '',
}) => {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_0_12px_rgba(182,255,0,0.4)]"
      >
        <defs>
          <linearGradient id="nx-blade" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#B6FF00" />
            <stop offset="55%" stopColor="#00A86B" />
            <stop offset="100%" stopColor="#C0C0C0" />
          </linearGradient>
        </defs>
        <polygon
          points="32,3 59,18 59,46 32,61 5,46 5,18"
          fill="#0A0D0B"
          stroke="url(#nx-blade)"
          strokeWidth="2.4"
        />
        <path
          d="M19 45V19L45 45V19"
          stroke="#F5F5F5"
          strokeWidth="4.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path d="M28 19L36 27M28 45L36 37" stroke="#B6FF00" strokeWidth="2.8" />
        <circle cx="32" cy="32" r="3" fill="#B6FF00" />
      </svg>
      {withWordmark && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-lg font-extrabold tracking-[0.22em] text-[#F5F5F5]">
            NEXUS
          </span>
          <span className="font-mono text-[9px] tracking-[0.28em] text-[#B6FF00]/80 uppercase mt-0.5">
            COMMAND OS
          </span>
        </div>
      )}
    </div>
  );
};
