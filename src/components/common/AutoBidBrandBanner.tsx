import React from 'react';
import { Search, ChevronRight, Gavel, Ship, Truck } from 'lucide-react';

export const AutoBidBrandBanner: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs text-center flex flex-col items-center justify-center">
      {/* Logo & Wordmark */}
      <div className="flex items-center justify-center gap-3 sm:gap-4 mb-4 select-none">
        <div className="w-12 h-12 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
            <defs>
              <linearGradient id="brandBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0B56D8" />
                <stop offset="100%" stopColor="#1677FF" />
              </linearGradient>
              <linearGradient id="brandTealGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00A6A6" />
                <stop offset="100%" stopColor="#00C2CB" />
              </linearGradient>
            </defs>
            {/* Structural 'A' Pillars (Obsidian Navy on light) */}
            <path d="M48 6 L28 42 L38 42 L48 24 L58 42 L68 42 Z" fill="#0B1F33" />
            <path d="M16 68 L10 88 L26 88 L34 70 Z" fill="#0B1F33" />
            <path d="M66 70 L74 88 L90 88 L84 68 Z" fill="#0B1F33" />
            {/* Dynamic Waves */}
            <path d="M8 82 C 22 55, 48 38, 92 40 C 64 48, 38 60, 20 84 Z" fill="url(#brandBlueGrad)" />
            <path d="M12 86 C 28 66, 50 50, 84 48 C 60 56, 36 72, 22 88 Z" fill="url(#brandTealGrad)" />
          </svg>
        </div>

        {/* Wordmark */}
        <div className="text-3xl sm:text-5xl font-black tracking-tight font-sans">
          <span className="text-[#0B1F33]">Auto</span>
          <span className="text-[#1677FF]">Bid</span>
        </div>
      </div>

      {/* 4-Step Process Strip */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 md:gap-6 text-xs sm:text-sm font-bold tracking-wider uppercase mb-4">
        <div className="flex items-center gap-1.5 text-[#00A6A6]">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
          <span className="text-slate-900 tracking-widest font-extrabold">DISCOVER</span>
        </div>
        <ChevronRight className="w-4 h-4 text-[#1677FF] stroke-[2.5] hidden xs:block" />
        <div className="flex items-center gap-1.5 text-[#1677FF]">
          <Gavel className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
          <span className="text-slate-900 tracking-widest font-extrabold">BID</span>
        </div>
        <ChevronRight className="w-4 h-4 text-[#1677FF] stroke-[2.5] hidden xs:block" />
        <div className="flex items-center gap-1.5 text-[#00A6A6]">
          <Ship className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
          <span className="text-slate-900 tracking-widest font-extrabold">IMPORT</span>
        </div>
        <ChevronRight className="w-4 h-4 text-[#1677FF] stroke-[2.5] hidden xs:block" />
        <div className="flex items-center gap-1.5 text-[#1677FF]">
          <Truck className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
          <span className="text-slate-900 tracking-widest font-extrabold">DELIVER</span>
        </div>
      </div>

      {/* Framed Tagline */}
      <div className="flex items-center justify-center gap-3 max-w-xl w-full pt-1">
        <div className="h-0.5 flex-1 bg-gradient-to-r from-transparent via-[#00A6A6] to-[#00A6A6]" />
        <p className="text-xs sm:text-sm text-slate-700 font-medium tracking-tight text-center px-2">
          From auction rooms to your doorstep, stay in control.
        </p>
        <div className="h-0.5 flex-1 bg-gradient-to-l from-transparent via-[#00A6A6] to-[#00A6A6]" />
      </div>
    </div>
  );
};
