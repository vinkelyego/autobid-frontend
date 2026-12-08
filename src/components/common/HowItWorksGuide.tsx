import React from 'react';
import {
  HelpCircle,
  UserCheck,
  Gavel,
  Ship,
  ShieldCheck,
  X,
  CheckCircle2,
} from 'lucide-react';

interface HowItWorksGuideProps {
  onDismiss?: () => void;
  compact?: boolean;
}

export const HowItWorksGuide: React.FC<HowItWorksGuideProps> = ({ onDismiss, compact = false }) => {
  const steps = [
    {
      num: '1',
      title: 'Sign In & Save KYC',
      desc: 'Go to Account to save your National ID, phone number, and delivery address.',
      icon: UserCheck,
      color: 'text-[#1677FF] bg-[#1677FF]/10 border-[#1677FF]/20',
    },
    {
      num: '2',
      title: 'Browse & Bid Safely',
      desc: 'Select a vehicle, unlock bidding access, and place your max bid in live auctions.',
      icon: Gavel,
      color: 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/20',
    },
    {
      num: '3',
      title: 'Track Every Step',
      desc: 'Exporters, shipping lines & clearing agents log vessel movement and customs progress.',
      icon: Ship,
      color: 'text-[#00A6A6] bg-[#00A6A6]/10 border-[#00A6A6]/20',
    },
    {
      num: '4',
      title: 'Protected Escrow Release',
      desc: 'Confirm receipt on delivery. Money is released only by AutoBid Admin after verified docs.',
      icon: ShieldCheck,
      color: 'text-[#16A34A] bg-[#16A34A]/10 border-[#16A34A]/20',
    },
  ];

  return (
    <div className="rounded-2xl bg-white border border-[#1677FF]/25 shadow-xs p-3.5 sm:p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 sm:p-2 rounded-xl bg-[#1677FF]/10 text-[#1677FF] shrink-0">
            <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-extrabold text-[#0B1F33] leading-tight">
              How AutoBid Works — Quick Start Guide
            </h2>
            <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">
              4 simple steps from auction room to doorstep delivery in Kenya
            </p>
          </div>
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors shrink-0"
            aria-label="Hide quick guide"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
            <span>Got it</span>
          </button>
        )}
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'} gap-2.5 sm:gap-3`}>
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.num}
              className="p-3 rounded-xl bg-[#F7F9FC] border border-slate-200/80 flex items-start gap-2.5 min-w-0"
            >
              <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${step.color}`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0B1F33] leading-snug">
                  {step.num}. {step.title}
                </div>
                <p className="text-[11px] text-[#64748B] mt-0.5 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
