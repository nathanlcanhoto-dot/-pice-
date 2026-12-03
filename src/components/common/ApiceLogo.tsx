import React from 'react';

interface ApiceLogoProps {
  compact?: boolean;
}

export const ApiceLogo: React.FC<ApiceLogoProps> = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <img
      src="/apice-logo-mark.png"
      alt="Logo ÁPICE"
      className={`${
        compact ? 'h-7' : 'h-8 sm:h-9'
      } w-auto object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(67,141,255,0.35)]`}
    />
    <div className="flex flex-col leading-none">
      <span className="font-display font-extrabold text-base tracking-wider text-[#EAF1FF]">
        ÁPICE
      </span>
      <span className="text-[10px] tracking-widest text-[#82B6FF] uppercase font-semibold mt-0.5">
        Plataforma
      </span>
    </div>
  </div>
);
