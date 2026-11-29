import React, { useState } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import {
  ArrowRight,
  Gavel,
  CheckCircle2,
  AlertTriangle,
  Ship,
  X,
  Clock,
} from 'lucide-react';

export const IntelligentContinueCard: React.FC = () => {
  const {
    activeTransaction,
    setCustomerTab,
    vehicles,
    openVehicleDetail,
    liveCountdownSeconds,
  } = useTransaction();

  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  // Evaluate Priority 1: Immediate Customer Action (Amber = Attention / Decision)
  if (activeTransaction.requiresCustomerAction) {
    return (
      <div className="mb-6 rounded-2xl border border-[#F59E0B]/40 bg-[#FEF3C7]/60 p-4 sm:p-5 relative shadow-sm">
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-3 right-3 text-slate-400 hover:text-[#0B1220] p-1 rounded-md transition-colors"
          title="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pr-6">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#F59E0B]/20 text-[#B45309] shrink-0 mt-0.5 sm:mt-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                  Action Required
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-xs text-slate-600 font-medium">
                  {activeTransaction.vehicle.year} {activeTransaction.vehicle.make} {activeTransaction.vehicle.model}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#0B1220] mt-0.5">
                {activeTransaction.customerActionType === 'CONFIRM_CUSTOMS_FEE'
                  ? 'Customs Assessment Completed — Duty Payment Confirmation Needed'
                  : 'Customer Action Required on Vehicle Transaction'}
              </h3>
              <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                {activeTransaction.recentEventNotice ||
                  'Your clearing agent has submitted the official customs assessment. Please review the breakdown to proceed.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setCustomerTab('journey')}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-[#0B1220] hover:bg-[#1E293B] text-white font-bold text-xs rounded-xl transition-all shadow-md shrink-0 whitespace-nowrap"
          >
            <span>Review & Authorize</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F59E0B]" />
          </button>
        </div>
      </div>
    );
  }

  // Evaluate Priority 2: Active Live Auction (Amber = Auction Attention, Pulsing Live)
  const liveVehicle = vehicles.find((v) => v.auctionStatus === 'live');
  if (liveVehicle) {
    const mins = Math.floor(liveCountdownSeconds / 60);
    const secs = liveCountdownSeconds % 60;
    const formattedTimer = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

    return (
      <div className="mb-6 rounded-2xl border border-[#F59E0B]/30 bg-white p-4 sm:p-5 relative shadow-sm">
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-3 right-3 text-slate-400 hover:text-[#0B1220] p-1 rounded-md"
          title="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pr-6">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#FEF3C7] text-[#B45309] shrink-0">
              <Gavel className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#B45309] uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse" />
                  Your Auction Is Live
                </span>
                <span className="text-slate-300">·</span>
                <span className="text-xs text-slate-500 font-medium">{liveVehicle.auctionHouse}</span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#0B1220] mt-0.5">
                {liveVehicle.year} {liveVehicle.make} {liveVehicle.model}
              </h3>
              <div className="flex items-center gap-3 text-xs text-slate-600 mt-1">
                <span>Current Bid: <strong className="font-mono text-[#0B1220] font-bold">¥{liveVehicle.currentBidJpy.toLocaleString()}</strong></span>
                <span>·</span>
                <span className="flex items-center gap-1 text-[#B45309] font-mono font-bold">
                  <Clock className="w-3.5 h-3.5" />
                  Ends in {formattedTimer}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => openVehicleDetail(liveVehicle.id)}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-[#0F9D8A] hover:bg-[#0c7f6f] text-white font-bold text-xs rounded-xl transition-all shadow-md whitespace-nowrap"
            >
              <span>Return to Live Auction</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Evaluate Priority 3: Transaction Progressed While Away (Teal = Progress)
  if (activeTransaction) {
    return (
      <div className="mb-6 rounded-2xl border border-[#0F9D8A]/30 bg-[#E6F5F2]/50 p-4 sm:p-5 relative shadow-sm">
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-3 right-3 text-slate-400 hover:text-[#0B1220] p-1 rounded-md"
          title="Dismiss banner"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pr-6">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-white text-[#0F9D8A] shadow-xs shrink-0">
              <Ship className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#0F9D8A] uppercase tracking-wider">
                  Your Import Has Progressed
                </span>
                <span className="text-slate-300">·</span>
                <span className="text-xs text-slate-500 font-mono">{activeTransaction.id}</span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#0B1220] mt-0.5">
                {activeTransaction.vehicle.year} {activeTransaction.vehicle.make} {activeTransaction.vehicle.model}
              </h3>
              <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                {activeTransaction.recentEventNotice || 'Vessel loaded and underway from Yokohama to Port of Mombasa.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setCustomerTab('journey')}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-[#0B1220] hover:bg-[#1E293B] text-white font-semibold text-xs rounded-xl transition-all shadow-md shrink-0 whitespace-nowrap"
          >
            <span>View Journey & Evidence</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#0F9D8A]" />
          </button>
        </div>
      </div>
    );
  }

  return null;
};
