import React, { useState } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import {
  Gavel,
  Clock,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Lock,
  Unlock,
  Info,
  AlertCircle,
} from 'lucide-react';

export const AuctionsView: React.FC = () => {
  const {
    vehicles,
    bids,
    openVehicleDetail,
    liveCountdownSeconds,
    getBiddingAccess,
  } = useTransaction();

  const [activeFilter, setActiveFilter] = useState<'live' | 'upcoming' | 'my_bids' | 'won'>('live');

  // Format countdown
  const mins = Math.floor(liveCountdownSeconds / 60);
  const secs = liveCountdownSeconds % 60;
  const formattedCountdown = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  const liveVehicles = vehicles.filter((v) => v.auctionStatus === 'live');
  const upcomingVehicles = vehicles.filter((v) => v.auctionStatus === 'upcoming');
  const wonVehicles = vehicles.filter((v) => v.auctionStatus === 'won');
  const myBids = bids.filter((b) => b.bidderRole === 'customer');

  return (
    <div className="space-y-6">
      
      {/* Subnav Tabs: White Card Surface (#FFFFFF) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-1.5 p-1 bg-white rounded-xl border border-slate-200 text-xs shadow-xs">
          {[
            { id: 'live', label: 'Live Auctions', count: liveVehicles.length, pulse: true },
            { id: 'upcoming', label: 'Upcoming Lots', count: upcomingVehicles.length },
            { id: 'my_bids', label: 'My Active Bids', count: myBids.length },
            { id: 'won', label: 'Won Auctions', count: wonVehicles.length },
          ].map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id as any)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#1677FF] text-white shadow-xs font-bold'
                    : 'text-[#64748B] hover:text-[#0B1F33] hover:bg-slate-50'
                }`}
              >
                {tab.pulse && (
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse" />
                )}
                <span>{tab.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${isActive ? 'bg-white/20 text-white' : 'bg-[#F7F9FC] text-[#64748B]'}`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-xs text-[#64748B] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#00A6A6]" />
          <span className="font-medium">AutoBid Real-Time Auction Engine</span>
        </div>
      </div>

      {/* Paid Bidding Access Policy Guidance Banner */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-blue-50 text-[#1677FF] border border-blue-200 shrink-0 mt-0.5">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#0B1F33] flex items-center gap-2">
              <span>Lot-Specific Paid Bidding Access Policy</span>
              <span className="px-2 py-0.2 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                Free Vehicle Inspection
              </span>
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
              Vehicle specs, condition sheets, damage reports and landed cost estimates are accessible free of charge. Bidding requires an independent access fee (KES 2,500) for each specific lot. Once confirmed, you can place and increase bids on that lot without paying again.
            </p>
          </div>
        </div>
      </div>

      {/* 1. LIVE AUCTIONS SECTION */}
      {activeFilter === 'live' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1F33] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] animate-pulse" />
                Live Auction Floor
              </h2>
              <p className="text-xs text-[#64748B]">
                Active bidding in progress. The indicator pulses while data streams in real time.
              </p>
            </div>
            <div className="px-3 py-1.5 bg-[#F59E0B]/10 border border-[#F59E0B]/40 text-[#D97706] rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse" />
              <span>LIVE BIDDING</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {liveVehicles.map((vehicle) => {
              const customerBid = bids.find(
                (b) => b.vehicleId === vehicle.id && b.bidderRole === 'customer'
              );
              const access = getBiddingAccess(vehicle.id);
              const isAccessActive = access?.accessStatus === 'ACTIVE' && access?.paymentStatus === 'COMPLETED';
              const isPaymentPending = access?.accessStatus === 'PAYMENT_PENDING';

              return (
                <div
                  key={vehicle.id}
                  className="rounded-2xl bg-white border border-[#1677FF]/30 shadow-xs overflow-hidden flex flex-col sm:flex-row hover:shadow-md transition-shadow"
                >
                  {/* Photo with Electric Blue timer retained inside at top left */}
                  <div className="sm:w-1/2 relative bg-slate-100 aspect-[4/3] sm:aspect-auto">
                    <img
                      src={vehicle.imageUrl}
                      alt={vehicle.model}
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Retained inside the vehicle at top left: Electric Blue #1677FF */}
                    <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1677FF] text-white text-xs font-mono font-extrabold shadow-md border border-white/25">
                      <Clock className="w-3.5 h-3.5 text-white animate-pulse" />
                      <span>{formattedCountdown}</span>
                    </div>

                    {/* Live indicator on top right */}
                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/95 text-[#D97706] border border-[#F59E0B]/60 text-xs font-mono font-bold shadow-xs">
                      <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse" />
                      <span>● LIVE</span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 text-[11px] text-white bg-[#0B1F33]/85 backdrop-blur px-2.5 py-1.5 rounded-lg flex items-center justify-between">
                      <span className="truncate">{vehicle.auctionHouse}</span>
                      <span className="font-mono text-[#00A6A6] font-semibold">Grade {vehicle.conditionScore}</span>
                    </div>
                  </div>

                  {/* Display Panel */}
                  <div className="sm:w-1/2 p-5 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#64748B]">
                        <span className="font-mono font-semibold">Lot #{vehicle.lotNumber}</span>
                        <span className="font-mono">{vehicle.year} · {vehicle.mileageKm.toLocaleString()} km</span>
                      </div>
                      <h3 className="text-base font-bold text-[#0B1F33] mt-0.5">
                        {vehicle.make} {vehicle.model}
                      </h3>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        {vehicle.engineCc}cc {vehicle.fuelType} · {vehicle.exteriorColor}
                      </p>

                      {/* Lot Bidding Access Status Pill */}
                      <div className="mt-2">
                        {isAccessActive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300">
                            <Unlock className="w-3 h-3 text-emerald-700" />
                            <span>Bidding Access Activated</span>
                          </span>
                        ) : isPaymentPending ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold border border-amber-300">
                            <Clock className="w-3 h-3 animate-spin text-amber-700" />
                            <span>Payment Processing</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold border border-slate-200">
                            <Lock className="w-3 h-3 text-amber-500" />
                            <span>Bidding Locked · Fee KES {vehicle.biddingAccessFeeKes.toLocaleString()}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Section 9 Metrics Box: Off-white #F7F9FC */}
                    <div className="bg-[#F7F9FC] p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs">
                      <div className="flex justify-between items-baseline">
                        <span className="text-[#64748B] uppercase text-[10px] font-bold">Current Bid:</span>
                        <span className="text-base font-extrabold text-[#0B1F33] font-mono tabular-nums">
                          ¥{vehicle.currentBidJpy.toLocaleString()}
                        </span>
                      </div>

                      <div className="flex justify-between items-baseline">
                        <span className="text-[#64748B] uppercase text-[10px] font-bold">Your Bid:</span>
                        <span className="font-bold text-[#00A6A6] font-mono tabular-nums">
                          {customerBid ? `¥${customerBid.amountJpy.toLocaleString()} (${customerBid.status.toUpperCase()})` : 'No bid yet'}
                        </span>
                      </div>

                      {/* Retained just below your bid in Electric Blue #1677FF */}
                      <div className="flex justify-between items-baseline pt-1.5 border-t border-slate-200">
                        <span className="text-[#1677FF] uppercase text-[10px] font-bold flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#1677FF]" />
                          Time Left:
                        </span>
                        <span className="font-extrabold text-[#1677FF] font-mono text-sm">
                          {formattedCountdown}
                        </span>
                      </div>
                    </div>

                    {/* Primary Action Button: Electric Blue #1677FF */}
                    <div className="space-y-2">
                      <button
                        onClick={() => openVehicleDetail(vehicle.id)}
                        className="w-full py-2.5 px-4 bg-[#1677FF] hover:bg-[#1677FF]/90 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ring-2 ring-[#1677FF]/30"
                      >
                        <Gavel className="w-4 h-4" />
                        <span>OPEN LIVE BID WORKSPACE</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. UPCOMING AUCTIONS */}
      {activeFilter === 'upcoming' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1F33]">Upcoming Japanese Auction Lots</h2>
              <p className="text-xs text-[#64748B]">
                Scheduled for inspection and live bidding. Submit pre-bids or proxy maximum bids.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {upcomingVehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-4 flex gap-4 items-center hover:border-[#1677FF]/40 transition-colors"
              >
                <div className="w-32 h-24 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                  <img
                    src={vehicle.imageUrl}
                    alt={vehicle.model}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] text-[#00A6A6] font-bold">
                    {vehicle.auctionHouse} · {vehicle.auctionDate}
                  </div>
                  <h3 className="text-sm font-bold text-[#0B1F33] truncate mt-0.5">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-[#64748B] mt-1">
                    <span>Lot: #{vehicle.lotNumber}</span>
                    <span>·</span>
                    <span>Starting: <strong className="font-mono text-[#0B1F33]">¥{vehicle.startingBidJpy.toLocaleString()}</strong></span>
                    <span>·</span>
                    <span className="font-medium">Grade {vehicle.conditionScore}</span>
                  </div>

                  {/* Lot Access Pill */}
                  <div className="mt-2 flex items-center justify-between">
                    {(() => {
                      const access = getBiddingAccess(vehicle.id);
                      const isAccessActive = access?.accessStatus === 'ACTIVE' && access?.paymentStatus === 'COMPLETED';
                      if (isAccessActive) {
                        return (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            <Unlock className="w-3 h-3" />
                            <span>Access Active</span>
                          </span>
                        );
                      }
                      return (
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          <Lock className="w-3 h-3 text-amber-500" />
                          <span>Fee: KES {vehicle.biddingAccessFeeKes.toLocaleString()}</span>
                        </span>
                      );
                    })()}

                    <button
                      onClick={() => openVehicleDetail(vehicle.id)}
                      className="text-xs font-bold text-[#1677FF] hover:text-[#0B1F33] flex items-center gap-1 cursor-pointer"
                    >
                      <span>Free Inspection &amp; Bid</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. MY ACTIVE BIDS */}
      {activeFilter === 'my_bids' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1F33]">My Active Bid Portfolio</h2>
              <p className="text-xs text-[#64748B]">
                All bids placed with 3% protected escrow deposit allocation
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden divide-y divide-slate-100 text-xs">
            {myBids.map((bid) => {
              const vehicle = vehicles.find((v) => v.id === bid.vehicleId);
              return (
                <div key={bid.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#00A6A6]/10 text-[#00A6A6] border border-[#00A6A6]/20 uppercase">
                        {bid.status}
                      </span>
                      <span className="text-[#64748B] font-mono text-[11px]">{bid.timestamp}</span>
                    </div>
                    <h4 className="text-sm font-bold text-[#0B1F33] mt-1">
                      {vehicle?.year} {vehicle?.make} {vehicle?.model}
                    </h4>
                    <p className="text-[11px] text-[#64748B] mt-0.5">
                      Lot #{vehicle?.lotNumber} · {vehicle?.auctionHouse}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[10px] text-[#64748B] block uppercase font-medium">Bid Value</span>
                      <span className="text-sm font-extrabold text-[#0B1F33] font-mono">
                        ¥{bid.amountJpy.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-[#00A6A6] font-mono font-semibold block">
                        ≈ KES {bid.amountKes.toLocaleString()}
                      </span>
                    </div>

                    <button
                      onClick={() => vehicle && openVehicleDetail(vehicle.id)}
                      className="px-3.5 py-1.5 bg-[#F7F9FC] hover:bg-slate-200 border border-slate-200 text-[#0B1F33] rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      Workspace
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. WON AUCTIONS: Green #16A34A Verified / Completed */}
      {activeFilter === 'won' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1F33]">Won & Committed Vehicles</h2>
              <p className="text-xs text-[#64748B]">
                Successfully hammered lots transitioned into the import & shipping pipeline
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {wonVehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className="rounded-2xl bg-white border border-[#16A34A]/30 p-5 space-y-3.5 shadow-xs"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded-full bg-[#16A34A]/10 text-[#16A34A]">
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-bold text-[#16A34A] uppercase tracking-wider">
                      Auction Won & Committed ✓
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[#64748B] font-semibold">{vehicle.chassisVin}</span>
                </div>

                <div className="flex items-center gap-4">
                  <img
                    src={vehicle.imageUrl}
                    alt={vehicle.model}
                    className="w-20 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-[#0B1F33]">
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </h3>
                    <div className="text-xs text-[#64748B] mt-0.5">
                      Winning Hammer: <strong className="text-[#0B1F33] font-mono">¥{vehicle.currentBidJpy.toLocaleString()}</strong>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[#00A6A6] font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00A6A6]" />
                    Next: Shipping & Export Tracking
                  </span>
                  <button
                    onClick={() => openVehicleDetail(vehicle.id)}
                    className="text-[#1677FF] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
