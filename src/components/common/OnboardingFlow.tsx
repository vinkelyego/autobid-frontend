import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Compass,
  Gavel,
  LogIn,
  ShieldCheck,
  Ship,
  UserPlus,
} from 'lucide-react';

interface OnboardingFlowProps {
  onContinueAsGuest: () => void;
  onOpenAuthModal: (initialMode: 'login' | 'register') => void;
}

type OnboardingStage = 'splash' | 'welcome' | 'choice';

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  onContinueAsGuest,
  onOpenAuthModal,
}) => {
  const [stage, setStage] = useState<OnboardingStage>('splash');
  const [gotItChecked, setGotItChecked] = useState(false);

  useEffect(() => {
    if (stage !== 'splash') return;
    const timer = window.setTimeout(() => {
      setStage('welcome');
    }, 1900);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const handleContinueFromWelcome = () => {
    if (!gotItChecked) return;
    setStage('choice');
  };

  return (
    <div className="fixed inset-0 z-[80] bg-[#0B1F33] text-white overflow-y-auto pt-safe pb-safe pl-safe pr-safe font-sans">
      <AnimatePresence mode="wait">
        {stage === 'splash' && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25, ease: 'easeOut' } }}
            className="fixed inset-0 z-[85] bg-[#0B1F33] flex flex-col items-center justify-center px-6 py-12 overflow-hidden select-none"
          >
            {/* Twitter/X-style AutoBid logo: small distant entry -> crisp beat -> anticipation dip -> screen-filling flash */}
            <motion.div
              initial={{ scale: 0.25, opacity: 0 }}
              animate={{
                scale: [0.25, 1, 1, 0.84, 28],
                opacity: [0, 1, 1, 1, 0],
              }}
              transition={{
                duration: 1.85,
                times: [0, 0.28, 0.55, 0.68, 1],
                ease: ['easeOut', 'linear', 'easeInOut', 'easeIn'],
              }}
              className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center will-change-transform"
            >
              <svg viewBox="0 0 100 100" fill="none" className="w-full h-full drop-shadow-[0_0_24px_rgba(22,119,255,0.35)]">
                {/* Structural 'A' Pillars (White on dark) */}
                <path d="M48 6 L28 42 L38 42 L48 24 L58 42 L68 42 Z" fill="#ffffff" />
                <path d="M16 68 L10 88 L26 88 L34 70 Z" fill="#ffffff" />
                <path d="M66 70 L74 88 L90 88 L84 68 Z" fill="#ffffff" />
                {/* Electric Blue & Marine Teal Swooshes */}
                <path d="M8 82 C 22 55, 48 38, 92 40 C 64 48, 38 60, 20 84 Z" fill="#1677FF" />
                <path d="M12 86 C 28 66, 50 50, 84 48 C 60 56, 36 72, 22 88 Z" fill="#00A6A6" />
              </svg>
            </motion.div>

            {/* Wordmark appears once logo settles, then fades cleanly before screen-fill zoom */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{
                opacity: [0, 1, 1, 0],
                y: [10, 0, 0, -6],
              }}
              transition={{
                duration: 1.45,
                delay: 0.25,
                times: [0, 0.22, 0.68, 1],
                ease: 'easeOut',
              }}
              className="mt-4 text-center space-y-1.5"
            >
              <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Auto<span className="text-[#1677FF]">Bid</span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00A6A6] tracking-wide">
                <ShieldCheck className="w-4 h-4" />
                <span>Escrow Protected Vehicle Importation</span>
              </div>
            </motion.div>
          </motion.div>
        )}

        {stage === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="min-h-screen w-full flex items-center justify-center px-4 py-8 sm:px-6"
          >
            <div className="w-full max-w-2xl bg-[#0F2740] border border-slate-700/70 rounded-3xl shadow-2xl p-5 sm:p-8 space-y-6">
              {/* Preserved Existing AutoBid Monogram + Wordmark Header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 select-none">
                  <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-700/80 flex items-center justify-center p-1.5 shrink-0">
                    <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
                      <path d="M48 6 L28 42 L38 42 L48 24 L58 42 L68 42 Z" fill="#ffffff" />
                      <path d="M16 68 L10 88 L26 88 L34 70 Z" fill="#ffffff" />
                      <path d="M66 70 L74 88 L90 88 L84 68 Z" fill="#ffffff" />
                      <path d="M8 82 C 22 55, 48 38, 92 40 C 64 48, 38 60, 20 84 Z" fill="#1677FF" />
                      <path d="M12 86 C 28 66, 50 50, 84 48 C 60 56, 36 72, 22 88 Z" fill="#00A6A6" />
                    </svg>
                  </div>
                  <span className="text-xl font-bold tracking-tight text-white">
                    Auto<span className="text-[#1677FF]">Bid</span>
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00A6A6] bg-[#00A6A6]/10 border border-[#00A6A6]/30 px-2.5 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" /> Welcome Guide
                </span>
              </div>

              <div className="space-y-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  From Japanese Auction Floors to Your Kenyan Doorstep
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  AutoBid lets you bid directly on verified Japanese auction vehicles with full cost transparency, 2FA transaction security, and milestone-locked escrow protection.
                </p>
              </div>

              {/* How AutoBid Works (4 clear steps) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    icon: Calculator,
                    color: 'text-[#00A6A6] bg-[#00A6A6]/15',
                    title: '1. Explore & Estimate Duties',
                    desc: 'Browse auction lots and calculate live CIF, CRSP depreciation, KRA duty, and Mombasa clearance fees upfront.',
                  },
                  {
                    icon: Gavel,
                    color: 'text-[#1677FF] bg-[#1677FF]/15',
                    title: '2. Unlock Access & Bid Safely',
                    desc: 'Pay a lot access fee via M-Pesa/Card, place bids verified by 2FA, and compete in real time.',
                  },
                  {
                    icon: ShieldCheck,
                    color: 'text-emerald-400 bg-emerald-500/15',
                    title: '3. Escrow-Protected Milestones',
                    desc: 'Your funds stay protected in custody and are released only by AutoBid Admin after verified inspection & KRA documents.',
                  },
                  {
                    icon: Ship,
                    color: 'text-amber-400 bg-amber-500/15',
                    title: '4. Track Transit & Confirm Handover',
                    desc: 'Monitor shipping from Japan to Mombasa Port, customs clearance, and confirm delivery upon arrival.',
                  },
                ].map((step) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.title}
                      className="p-3.5 rounded-2xl bg-[#0B1F33]/85 border border-slate-700/60 flex items-start gap-3"
                    >
                      <div className={`p-2 rounded-xl shrink-0 ${step.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-white">{step.title}</h3>
                        <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Separate "Got it" Acknowledgement Checkbox */}
              <div className="p-4 rounded-2xl bg-[#0B1F33] border border-slate-700/80 space-y-2">
                <label
                  htmlFor="onboarding-got-it"
                  className="flex items-start gap-3 cursor-pointer select-none"
                >
                  <input
                    id="onboarding-got-it"
                    type="checkbox"
                    checked={gotItChecked}
                    onChange={(e) => setGotItChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-500 text-[#1677FF] focus:ring-[#1677FF] cursor-pointer"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-white leading-snug">
                    Got it — I understand what AutoBid does and how to use the platform.
                  </span>
                </label>
                <p className="pl-7 text-[11px] text-slate-400">
                  Note: Checking “Got it” acknowledges this orientation only and is separate from Terms of Service, Privacy Policy, or financial agreements.
                </p>
              </div>

              {/* Continue Button (disabled until "Got it" is checked) */}
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!gotItChecked}
                  onClick={handleContinueFromWelcome}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1677FF] hover:bg-[#1466dc] disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {stage === 'choice' && (
          <motion.div
            key="choice"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="min-h-screen w-full flex items-center justify-center px-4 py-8"
          >
            <div className="w-full max-w-md bg-[#0F2740] border border-slate-700/70 rounded-3xl shadow-2xl p-6 sm:p-8 text-center space-y-6">
              <div className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-center p-2">
                  <svg viewBox="0 0 100 100" fill="none" className="w-full h-full">
                    <path d="M48 6 L28 42 L38 42 L48 24 L58 42 L68 42 Z" fill="#ffffff" />
                    <path d="M16 68 L10 88 L26 88 L34 70 Z" fill="#ffffff" />
                    <path d="M66 70 L74 88 L90 88 L84 68 Z" fill="#ffffff" />
                    <path d="M8 82 C 22 55, 48 38, 92 40 C 64 48, 38 60, 20 84 Z" fill="#1677FF" />
                    <path d="M12 86 C 28 66, 50 50, 84 48 C 60 56, 36 72, 22 88 Z" fill="#00A6A6" />
                  </svg>
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Ready to Start
                  </span>
                  <h2 className="text-xl font-extrabold text-white mt-1">
                    Choose How to Enter AutoBid
                  </h2>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    Sign in or create an account to save your acknowledgement and bid on vehicles, or explore live inventory as a guest.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => onOpenAuthModal('login')}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#1677FF] hover:bg-[#1466dc] text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign in / Create Account</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenAuthModal('register')}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-600/70 text-slate-100 text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-[#00A6A6]" />
                  <span>New Customer? Create Account Now</span>
                </button>

                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-700/80" />
                  </div>
                  <div className="relative flex justify-center text-[10px] uppercase tracking-wider">
                    <span className="bg-[#0F2740] px-2.5 text-slate-400">or</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onContinueAsGuest}
                  className="w-full py-3 px-4 rounded-xl border border-[#00A6A6]/50 bg-[#00A6A6]/10 hover:bg-[#00A6A6]/20 text-[#5eead4] text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>Continue as Guest</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
