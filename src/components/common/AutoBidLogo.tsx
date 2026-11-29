import React from 'react';
import officialLogoImg from '../../assets/images/autobid_brand_banner.png';
import { ShieldCheck } from 'lucide-react';

interface AutoBidLogoProps {
  variant?: 'compact' | 'full' | 'banner' | 'official-image';
  theme?: 'dark' | 'light';
  className?: string;
  onClick?: () => void;
  showBadge?: boolean;
}

export const AutoBidLogo: React.FC<AutoBidLogoProps> = ({
  variant = 'compact',
  theme = 'dark',
  className = '',
  onClick,
  showBadge = true,
}) => {
  // If banner, full or official-image is requested, render the complete official brand design banner
  if (variant === 'banner' || variant === 'official-image' || variant === 'full') {
    return (
      <div
        onClick={onClick}
        className={`relative inline-flex items-center justify-center ${
          onClick ? 'cursor-pointer' : ''
        } ${className}`}
      >
        <img
          src={officialLogoImg}
          alt="AutoBid — Discover > Bid > Import > Deliver — From auction rooms to your doorstep, stay in control."
          className="w-full max-w-2xl sm:max-w-3xl h-auto object-contain select-none"
        />
      </div>
    );
  }

  // Exact Code Implementation Snippet: Monogram Box + Wordmark + Escrow Protected Badge
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-2.5 ${onClick ? 'cursor-pointer select-none group' : ''} ${className}`}
    >
      {/* Monogram Box */}
      <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700/80 flex items-center justify-center p-1 shrink-0 group-hover:border-slate-500 transition-colors">
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
          {/* Structural 'A' Pillars (White on dark) */}
          <path d="M48 6 L28 42 L38 42 L48 24 L58 42 L68 42 Z" fill="#ffffff" />
          <path d="M16 68 L10 88 L26 88 L34 70 Z" fill="#ffffff" />
          <path d="M66 70 L74 88 L90 88 L84 68 Z" fill="#ffffff" />
          {/* Electric Blue & Marine Teal Swooshes */}
          <path d="M8 82 C 22 55, 48 38, 92 40 C 64 48, 38 60, 20 84 Z" fill="#1677FF" />
          <path d="M12 86 C 28 66, 50 50, 84 48 C 60 56, 36 72, 22 88 Z" fill="#00A6A6" />
        </svg>
      </div>

      {/* Wordmark */}
      <span className="text-xl font-bold tracking-tight text-white flex items-center">
        Auto<span className="text-[#1677FF]">Bid</span>
      </span>

      {/* Security Trust Indicator */}
      {showBadge && (
        <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-[#00A6A6] font-medium tracking-tight">
          <ShieldCheck className="w-3.5 h-3.5" /> Escrow Protected
        </span>
      )}
    </div>
  );
};

