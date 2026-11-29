import React, { useState } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import {
  Gavel,
  Clock,
  TrendingUp,
} from 'lucide-react';

export const AuctionRoomDashboard: React.FC = () => {
  const {
    vehicles,
    bids,
    liveCountdownSeconds,
    openVehicleDetail,
    placeBid,
  } = useTransaction();

  const [activeTab] = useState<'live' | 'all_lots' | 'closed'>('live');

  const liveVehicle = vehicles.find((v) => v.auctionStatus === 'live');
  const vehicleBids = bids.filter((b) => b.vehicleId === liveVehicle?.id);

  // Format countdown
  const mins = Math.floor(liveCountdownSeconds / 60);
  const secs = liveCountdownSeconds % 60;
  const formattedCountdown = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  const handleSimulateFloorBid = () => {
    if (!liveVehicle) return;
    const increment = 10000;
    placeBid(liveVehicle.id, liveVehicle.currentBidJpy + increment);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner (Deep Navy Authority) */}
      <div className="rounded-2xl bg-[#0B1220] p-6 text-white border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#F59E0B] uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse" />
            Auction Room Console · USS Tokyo & Partner Floors
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
            Live Floor Management & Bid Validation
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Authoritative floor terminal. Validate incoming bids, monitor auction clocks, and execute hammer closure.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-[#F59E0B] font-mono text-xs font-bold flex items-center gap-2">
            <Gavel className="w-4 h-4" />
            <span>Auction Room Floor #08</span>
          </span>
        </div>
      </div>

      {/* Live Auction Block (Rule 3: Amber attention for live auction floor) */}
      {liveVehicle && (
        <div className="rounded-2xl bg-white border border-[#F59E0B]/40 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] animate-pulse" />
              <h2 className="text-base font-bold text-[#0B1220]">Active Block: Lot #{liveVehicle.lotNumber}</h2>
              <span className="text-slate-300">·</span>
              <span className="text-xs text-[#0F9D8A] font-bold font-mono">{liveVehicle.auctionHouse}</span>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#B45309] bg-[#FEF3C7] px-3 py-1 rounded-xl border border-[#F59E0B]/30">
              <Clock className="w-4 h-4 text-[#F59E0B]" />
              <span>BLOCK CLOCK: {formattedCountdown}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-4 aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
              <img
                src={liveVehicle.imageUrl}
                alt={liveVehicle.model}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:col-span-8 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-lg font-bold text-[#0B1220]">
                  {liveVehicle.year} {liveVehicle.make} {liveVehicle.model}
                </h3>
                <div className="flex items-center gap-2 text-xs text-[#374151] mt-1 font-mono">
                  <span>Chassis: {liveVehicle.chassisVin}</span>
                  <span>·</span>
                  <span>Mileage: {liveVehicle.mileageKm.toLocaleString()} km</span>
                  <span>·</span>
                  <span className="text-[#0F9D8A] font-bold">Grade {liveVehicle.conditionScore}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#F3F7F7] p-3.5 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">Current Floor Price</span>
                  <span className="text-lg font-extrabold text-[#0B1220] font-mono">
                    ¥{liveVehicle.currentBidJpy.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">Active Leading Bidder</span>
                  <span className="text-xs font-bold text-[#0F9D8A]">
                    {vehicleBids[0]?.bidderName || 'AutoBid System'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">Protected Deposit</span>
                  <span className="text-xs font-mono text-[#16A34A] font-bold">
                    ✓ 3% Escrow Verified
                  </span>
                </div>
              </div>

              {/* Floor Controls */}
              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={handleSimulateFloorBid}
                  className="px-4 py-2.5 bg-[#F59E0B] hover:bg-[#d97706] text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <TrendingUp className="w-4 h-4" />
                  <span>Accept Next Increment (+¥10,000)</span>
                </button>
                <button
                  onClick={() => openVehicleDetail(liveVehicle.id)}
                  className="px-4 py-2.5 bg-[#F3F7F7] hover:bg-slate-200 border border-slate-300 text-[#0B1220] font-bold text-xs rounded-xl transition-colors"
                >
                  Inspect Vehicle Workspace
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All Auction Lots Table (White surface) */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-[#0B1220] uppercase tracking-wider">
            Floor Vehicle Catalogue & Lot Status
          </h3>
          <span className="text-xs text-slate-500 font-mono">Total Lots: {vehicles.length}</span>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {vehicles.map((v) => (
            <div key={v.id} className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img src={v.imageUrl} alt={v.model} className="w-16 h-12 rounded-xl object-cover bg-slate-100 border border-slate-200" />
                <div>
                  <div className="font-bold text-[#0B1220] text-sm">
                    {v.year} {v.make} {v.model}
                  </div>
                  <div className="text-[11px] text-[#374151] font-mono">
                    Lot #{v.lotNumber} · {v.auctionHouse} · {v.chassisVin}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="font-mono font-bold text-[#0B1220] text-sm block">
                    ¥{v.currentBidJpy.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">{v.auctionStatus}</span>
                </div>
                <button
                  onClick={() => openVehicleDetail(v.id)}
                  className="px-3.5 py-1.5 bg-[#E6F5F2] hover:bg-[#d0efe8] text-[#0F9D8A] rounded-xl text-xs font-bold transition-colors"
                >
                  Open
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
