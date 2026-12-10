import React, { useState } from 'react';
import { Vehicle } from '../../types';
import { useTransaction } from '../../context/TransactionContext';
import { KRACalculatorModal } from '../common/KRACalculatorModal';
import { BiddingAccessPaymentModal } from './BiddingAccessPaymentModal';
import { Transaction2faModal } from '../common/Transaction2faModal';
import { placeLiveBid } from '../../lib/transactions';
import { getStoredToken } from '../../lib/auth';
import {
  X,
  Heart,
  Gavel,
  Calculator,
  ShieldCheck,
  Clock,
  MapPin,
  Calendar,
  Layers,
  Fuel,
  Gauge,
  CheckCircle2,
  AlertCircle,
  FileText,
  ChevronRight,
  TrendingUp,
  ArrowUpRight,
  Lock,
  Unlock,
  Ship,
  Truck,
  Box,
  Container,
  Info,
  DollarSign,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

interface AuctionWorkspaceModalProps {
  vehicleId: string;
  onClose: () => void;
}

export const AuctionWorkspaceModal: React.FC<AuctionWorkspaceModalProps> = ({
  vehicleId,
  onClose,
}) => {
  const {
    vehicles,
    bids,
    placeBid,
    toggleWatchlist,
    liveCountdownSeconds,
    getBiddingAccess,
    confirmBiddingAccessPayment,
  } = useTransaction();

  const vehicle = vehicles.find((v) => v.id === vehicleId) || vehicles[0];

  // Bidding Access Status
  const access = getBiddingAccess(vehicle.id);
  const isAccessActive = access?.accessStatus === 'ACTIVE' && access?.paymentStatus === 'COMPLETED';
  const isPaymentPending = access?.accessStatus === 'PAYMENT_PENDING';

  // Shipping Method Selection (Section 2 & 8)
  const defaultShipping = vehicle.shippingOptions?.[0]?.method || 'roro';
  const [selectedShippingMethod, setSelectedShippingMethod] = useState<'roro' | 'fcl' | 'shared_container'>(defaultShipping);

  // Active Gallery Image
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const galleryImages = [
    vehicle.imageUrl,
    ...(vehicle.additionalImages || []),
  ];

  // Bid form states
  const [bidAmountJpy, setBidAmountJpy] = useState<number>(
    vehicle.currentBidJpy + vehicle.minIncrementJpy
  );
  const [maxBidJpy, setMaxBidJpy] = useState<number>(
    vehicle.currentBidJpy + vehicle.minIncrementJpy * 3
  );
  const [isAutoProxy, setIsAutoProxy] = useState<boolean>(false);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [showBid2faModal, setShowBid2faModal] = useState<boolean>(false);
  const [showCalculator, setShowCalculator] = useState<boolean>(false);
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [isSubmittingBid, setIsSubmittingBid] = useState<boolean>(false);
  const [bidFeedback, setBidFeedback] = useState<{ success: boolean; message: string; ref?: string } | null>(null);

  const isLive = vehicle.auctionStatus === 'live';
  const isWon = vehicle.auctionStatus === 'won';
  const isEnded = vehicle.auctionStatus === 'ended' || vehicle.auctionStatus === 'cancelled';

  // Format live timer
  const mins = Math.floor(liveCountdownSeconds / 60);
  const secs = liveCountdownSeconds % 60;
  const formattedCountdown = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  const vehicleBids = bids.filter((b) => b.vehicleId === vehicle.id);
  const myLatestBid = vehicleBids.find((b) => b.bidderRole === 'customer');

  // Selected Shipping calculations
  const activeShippingQuote = vehicle.shippingOptions?.find((s) => s.method === selectedShippingMethod) || vehicle.shippingOptions?.[0];
  const dynamicLandedCostKes = activeShippingQuote?.estimatedTotalLandedKes || vehicle.estimatedLandedCostKes;

  const handleQuickAdd = (increment: number) => {
    setBidAmountJpy((prev) => prev + increment);
  };

  const handleConfirmBid = async (twoFactorToken?: string) => {
    setIsSubmittingBid(true);
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    try {
      if (getStoredToken() && twoFactorToken && uuidPattern.test(vehicle.auctionEventId)) {
        await placeLiveBid(
          { auctionId: vehicle.auctionEventId, amount: bidAmountJpy },
          twoFactorToken,
        );
      }
      const result = placeBid(vehicle.id, bidAmountJpy, isAutoProxy ? maxBidJpy : undefined);
      setIsSubmittingBid(false);
      setBidFeedback(result);
      setShowConfirmModal(false);
      setTimeout(() => {
        setBidFeedback(null);
      }, 5000);
    } catch (err: any) {
      setIsSubmittingBid(false);
      setBidFeedback({
        success: false,
        message: err?.response?.data?.message || err?.message || 'Bid submission failed.',
      });
      setShowConfirmModal(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-xs">
        <div className="bg-[#0B1220] border border-slate-700 w-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
          
          {/* Top Header Bar */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-[#0B1220]">
            <div className="flex items-center gap-3">
              {/* SECTION 9: Countdown / Status Indicator */}
              {isLive ? (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#1677FF]/20 border border-[#1677FF] text-[#1677FF] text-xs font-bold tracking-wider uppercase font-mono shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-[#1677FF] animate-pulse" />
                  <span>LIVE — {formattedCountdown}</span>
                </div>
              ) : isWon ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold tracking-wider uppercase">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Auction Won ✓</span>
                </div>
              ) : isEnded ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-400 text-xs font-semibold uppercase">
                  Auction Closed
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold uppercase tracking-wider">
                  Upcoming Lot
                </div>
              )}

              <span className="text-slate-600">·</span>
              <span className="text-xs font-mono text-slate-300 font-bold">Lot #{vehicle.lotNumber}</span>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-300 font-medium">{vehicle.auctionHouse}</span>

              {/* Bidding Access Entitlement Status Pill */}
              <div className="hidden sm:flex items-center gap-1.5 ml-2">
                {isAccessActive ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold flex items-center gap-1">
                    <Unlock className="w-3 h-3" />
                    <span>Access Activated (Lot #{vehicle.lotNumber})</span>
                  </span>
                ) : isPaymentPending ? (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold flex items-center gap-1">
                    <Clock className="w-3 h-3 animate-spin" />
                    <span>Access Payment Processing</span>
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400 text-[10px] font-medium flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-400" />
                    <span>Bidding Locked (Fee: KES {vehicle.biddingAccessFeeKes.toLocaleString()})</span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleWatchlist(vehicle.id)}
                className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                  vehicle.isWatched
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                }`}
                title="Watchlist"
              >
                <Heart className={`w-4 h-4 ${vehicle.isWatched ? 'fill-rose-400' : ''}`} />
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Body Grid */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Visual Gallery, Specs, Inspection & Shipping (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* SECTION 1: Vehicle Gallery */}
              <div className="space-y-2.5">
                <div className="relative rounded-xl overflow-hidden aspect-[16/10] bg-slate-900 border border-slate-800 shadow-md">
                  <img
                    src={galleryImages[activeImageIndex] || vehicle.imageUrl}
                    alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                    className="w-full h-full object-cover select-none"
                  />
                  
                  {/* Section 9: Live Countdown Banner in Electric Blue */}
                  {isLive && (
                    <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0B1F33]/90 backdrop-blur-md border border-[#1677FF] text-[#1677FF] text-xs font-bold font-mono shadow-lg">
                      <span className="w-2 h-2 rounded-full bg-[#1677FF] animate-pulse" />
                      <span>CLOSING IN · {formattedCountdown}</span>
                    </div>
                  )}

                  {/* Auction Grade Chip */}
                  <div className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-slate-700 text-xs font-mono text-emerald-400 font-bold">
                    Grade {vehicle.conditionScore}
                  </div>
                </div>

                {/* Additional Thumbnails if available */}
                {galleryImages.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {galleryImages.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImageIndex(idx)}
                        className={`w-16 h-12 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                          activeImageIndex === idx ? 'border-[#1677FF] ring-2 ring-[#1677FF]/40' : 'border-slate-800 opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* SECTION 3: Auction House and Lot Information */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#1677FF]" />
                    <span className="font-semibold text-white">{vehicle.auctionHouse}</span>
                    <span>·</span>
                    <span>{vehicle.auctionLocation}</span>
                  </div>
                  <span className="font-mono text-slate-400">Source: {vehicle.auctionSource}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/60 text-xs">
                  <div className="font-mono text-slate-300">
                    <span className="text-slate-500">Lot Number: </span>
                    <strong className="text-white font-bold">#{vehicle.lotNumber}</strong>
                  </div>
                  <div className="font-mono text-slate-300">
                    <span className="text-slate-500">Lot ID: </span>
                    <strong className="text-white">{vehicle.auctionLotId}</strong>
                  </div>
                  <div className="font-mono text-slate-300">
                    <span className="text-slate-500">Event ID: </span>
                    <strong className="text-teal-400">{vehicle.auctionEventId}</strong>
                  </div>
                  <div className="text-slate-300">
                    <span className="text-slate-500">Auction Date: </span>
                    <span className="text-slate-200">{vehicle.auctionDate}</span>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Vehicle Specifications */}
              <div className="space-y-2">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#00A6A6]" />
                  <span>Vehicle Specifications &amp; Build Metadata</span>
                </h2>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-900/70 p-3.5 rounded-xl border border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Make &amp; Model</span>
                    <span className="font-bold text-white text-sm">{vehicle.year} {vehicle.make} {vehicle.model}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Trim / Grade</span>
                    <span className="font-semibold text-teal-300">{vehicle.grade}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Certified Mileage</span>
                    <span className="font-bold text-white font-mono">{vehicle.mileageKm.toLocaleString()} km</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Engine Displacement</span>
                    <span className="font-semibold text-slate-200 font-mono">{vehicle.engineCc} cc ({vehicle.fuelType})</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Transmission</span>
                    <span className="font-semibold text-slate-200">{vehicle.transmission}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Chassis VIN</span>
                    <span className="font-mono font-bold text-white">{vehicle.chassisVin}</span>
                  </div>
                </div>
              </div>

              {/* SECTION 4 & 5: Condition, Grade Report & Damage/Defect Information */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#00A6A6]" />
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Condition &amp; Japanese Auction Inspection Sheet
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30">
                    Grade {vehicle.inspectionData?.overallGrade || '4.5'} · Interior {vehicle.inspectionData?.interiorGrade || 'A'}
                  </span>
                </div>

                {/* Condition Highlights */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Accident History</span>
                    <span className="font-bold text-emerald-400 text-xs">
                      {vehicle.inspectionData?.accidentHistory || 'None (Accident-Free)'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Flood Damage</span>
                    <span className="font-bold text-emerald-400 text-xs">
                      {vehicle.inspectionData?.floodDamage ? 'Detected' : 'Zero (Clean)'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Odometer Verified</span>
                    <span className="font-bold text-white text-xs">
                      {vehicle.inspectionData?.certifyingBody || 'JEVIC Certified'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Tyre Tread Life</span>
                    <span className="font-bold text-white text-xs font-mono">
                      {vehicle.inspectionData?.tyreTreadRemainingPercent || 82}% remaining
                    </span>
                  </div>
                </div>

                {/* Section 5: Known Defects / Notes */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">
                    Defects &amp; Inspector Observations:
                  </span>
                  {vehicle.inspectionData?.knownDefects && vehicle.inspectionData.knownDefects.length > 0 ? (
                    <div className="space-y-1.5">
                      {vehicle.inspectionData.knownDefects.map((defect, i) => (
                        <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-slate-950/60 border border-slate-800 text-xs">
                          <AlertTriangle className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${defect.severity === 'Minor' ? 'text-amber-400' : 'text-emerald-400'}`} />
                          <div className="min-w-0 flex-1">
                            <span className="font-semibold text-slate-200">{defect.component}</span>
                            <span className="text-slate-400 ml-1.5">({defect.location}):</span>
                            <p className="text-[11px] text-slate-300 mt-0.5">{defect.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-emerald-400 font-medium">
                      ✓ No structural or mechanical defects noted. Vehicle in prime factory condition.
                    </p>
                  )}
                  {vehicle.inspectionData?.inspectorNotes && (
                    <p className="text-[11px] text-slate-400 italic pt-1">
                      Inspector summary: &ldquo;{vehicle.inspectionData.inspectorNotes}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              {/* SECTION 8: Shipping Method Comparison (RoRo, FCL, Shared Container) */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ship className="w-4 h-4 text-[#1677FF]" />
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Shipping Method Comparison &amp; Landed Cost Impact
                    </h3>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">Port of Mombasa</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    { id: 'roro', label: '1. Ro-Ro (Car Carrier)', icon: Truck, quote: vehicle.shippingOptions?.find((s) => s.method === 'roro') },
                    { id: 'shared_container', label: '2. Shared Container', icon: Box, quote: vehicle.shippingOptions?.find((s) => s.method === 'shared_container') },
                    { id: 'fcl', label: '3. Full Container (FCL)', icon: Container, quote: vehicle.shippingOptions?.find((s) => s.method === 'fcl') },
                  ].map((methodItem) => {
                    const isSelected = selectedShippingMethod === methodItem.id;
                    const q = methodItem.quote;
                    return (
                      <div
                        key={methodItem.id}
                        onClick={() => setSelectedShippingMethod(methodItem.id as any)}
                        className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-[#1677FF]/15 border-[#1677FF] text-white shadow-xs'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-bold flex items-center gap-1.5 text-white">
                            <methodItem.icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#1677FF]' : 'text-slate-400'}`} />
                            {methodItem.label.split('(')[0]}
                          </span>
                          {q?.isRecommended && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#00A6A6]/20 text-[#00A6A6] font-bold">
                              Popular
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Freight: ${q?.freightCostUsd || 1250} (KES {(q?.freightCostKes || 162500).toLocaleString()})
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Transit: {q?.transitDays || '22-26 days'}
                        </div>
                        <div className="mt-2 pt-1.5 border-t border-slate-800/60 font-mono font-bold text-emerald-400 text-xs">
                          Est. Total: KES {(q?.estimatedTotalLandedKes || vehicle.estimatedLandedCostKes).toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="text-[10px] text-slate-400 italic">
                  * Note: All cost figures are realistic estimates including freight, marine insurance, and KRA import duties. Final duty is assessed by KRA customs upon Mombasa port discharge.
                </div>
              </div>

            </div>

            {/* Right Column: Bid Control Desk, Bidding Access & Cost Breakdown (5 cols) */}
            <div className="lg:col-span-5 space-y-5 flex flex-col justify-between">
              
              <div className="space-y-4">
                
                {/* SECTION 6 & 7: Estimated Costs Card */}
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <div>
                      <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-semibold">
                        SECTION 6: Estimated Purchase Cost (Hammer)
                      </span>
                      <div className="text-xl sm:text-2xl font-extrabold text-white font-mono tabular-nums mt-0.5">
                        ¥{vehicle.currentBidJpy.toLocaleString()}
                      </div>
                      <span className="text-xs text-slate-400 font-mono">
                        ≈ KES {vehicle.estimatedPurchaseCostKes.toLocaleString()} (Excl. taxes)
                      </span>
                    </div>

                    <button
                      onClick={() => setShowCalculator(true)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[#00A6A6] font-semibold text-xs border border-slate-700 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>KRA Calculator</span>
                    </button>
                  </div>

                  {/* Section 7: Estimated Landed Cost in Kenya */}
                  <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 space-y-1.5 text-xs">
                    <div className="flex justify-between items-baseline">
                      <span className="text-slate-400 font-semibold">
                        SECTION 7: Est. Landed Cost (Mombasa/Nairobi)
                      </span>
                      <span className="text-lg font-bold text-emerald-400 font-mono tabular-nums">
                        KES {dynamicLandedCostKes.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 leading-snug">
                      Includes CIF Mombasa, KRA Import Duty (25%), Excise, VAT (16%), IDF/RDL (5.5%), and port clearance with {activeShippingQuote?.name || 'Ro-Ro'}.
                    </div>
                    <div className="text-[10px] text-amber-400/90 font-medium">
                      ⚠️ Clearly an estimate based on current CRSP &amp; forex; not a confirmed quotation.
                    </div>
                  </div>
                </div>

                {/* SECTION 10: Bidding Access and Bidding Panel */}
                <div className="p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-700/80 space-y-4 relative">
                  
                  {/* Bidding Feedback Notification */}
                  {bidFeedback && (
                    <div
                      className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
                        bidFeedback.success
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                      }`}
                    >
                      {bidFeedback.success ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      <div className="flex-1">
                        <span className="font-semibold">{bidFeedback.message}</span>
                      </div>
                    </div>
                  )}

                  {/* STATE 1: UNPAID / LOCKED */}
                  {!isAccessActive && !isPaymentPending && !isWon && (
                    <div className="space-y-4">
                      {/* Required Notice from Instruction 3 */}
                      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-2">
                        <div className="flex items-center gap-2 font-bold text-amber-400">
                          <Lock className="w-4 h-4" />
                          <span>Bidding access required.</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-slate-300">
                          Deposit the bidding fee to participate in this auction.
                        </p>
                        <div className="pt-1 border-t border-amber-500/20 flex justify-between text-[11px]">
                          <span className="text-slate-400">Access Fee (Lot #{vehicle.lotNumber}):</span>
                          <span className="font-mono font-bold text-white">KES {vehicle.biddingAccessFeeKes.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Payment Action Button */}
                      <button
                        onClick={() => setShowPaymentModal(true)}
                        className="w-full py-3 px-4 bg-[#1677FF] hover:bg-blue-600 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Lock className="w-4 h-4" />
                        <span>Pay Bidding Fee (KES {vehicle.biddingAccessFeeKes.toLocaleString()}) to Unlock</span>
                      </button>

                      {/* Locked Visual Scrim for Controls */}
                      <div className="relative p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 opacity-50 select-none pointer-events-none">
                        <div className="text-xs text-slate-400 mb-1">Your Next Bid (JPY)</div>
                        <div className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-white font-mono">
                          ¥{(vehicle.currentBidJpy + vehicle.minIncrementJpy).toLocaleString()}
                        </div>
                        <div className="flex gap-2 mt-2">
                          <span className="px-2 py-1 bg-slate-800 text-slate-400 text-xs rounded">+¥10k</span>
                          <span className="px-2 py-1 bg-slate-800 text-slate-400 text-xs rounded">+¥50k</span>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-400 text-center">
                        Payment confirms via M-Pesa / Card instantly. Covers initial bid and all future bid increases on Lot #{vehicle.lotNumber}.
                      </div>
                    </div>
                  )}

                  {/* STATE 2: PAYMENT PROCESSING */}
                  {isPaymentPending && !isAccessActive && (
                    <div className="py-6 text-center space-y-3.5">
                      <div className="w-12 h-12 rounded-full border-4 border-slate-700 border-t-[#1677FF] animate-spin mx-auto" />
                      <div>
                        <h4 className="text-sm font-bold text-white">
                          Payment Verification Pending
                        </h4>
                        <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                          Waiting for payment provider confirmation for Ref: {access?.paymentTransactionId || 'Processing'}. Bidding controls will unlock automatically.
                        </p>
                      </div>
                      <button
                        onClick={() => confirmBiddingAccessPayment(vehicle.id, access?.paymentTransactionId || 'AUTO-CONFIRM')}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-teal-300 text-xs font-semibold rounded-lg border border-slate-700 cursor-pointer"
                      >
                        Check &amp; Force Verify
                      </button>
                    </div>
                  )}

                  {/* STATE 3: PAYMENT CONFIRMED (ACTIVE ACCESS) */}
                  {isAccessActive && !isWon && !isEnded && (
                    <div className="space-y-4">
                      {/* Active Status Badge */}
                      <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>Bidding access activated</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">Lot #{vehicle.lotNumber}</span>
                      </div>

                      {/* Floor Status */}
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-xs">
                        <span className="text-slate-400">Current Highest Floor Bid:</span>
                        <span className="font-mono font-bold text-white text-base">
                          ¥{vehicle.currentBidJpy.toLocaleString()}
                        </span>
                      </div>

                      {/* Next Bid Input */}
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <label className="text-slate-300 font-semibold">Your Next Bid (JPY)</label>
                          <span className="text-[11px] text-teal-400 font-mono">
                            Min Step: +¥{vehicle.minIncrementJpy.toLocaleString()}
                          </span>
                        </div>
                        <div className="relative">
                          <input
                            type="number"
                            step={vehicle.minIncrementJpy}
                            value={bidAmountJpy}
                            onChange={(e) => setBidAmountJpy(Number(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-base text-white font-mono font-bold focus:outline-none focus:border-teal-400"
                          />
                          <span className="absolute right-3 top-2.5 text-slate-400 font-mono font-bold">
                            JPY
                          </span>
                        </div>
                      </div>

                      {/* Quick Increment Chips */}
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-slate-400 text-[11px]">Quick Steps:</span>
                        {[10000, 50000, 100000].map((inc) => (
                          <button
                            key={inc}
                            type="button"
                            onClick={() => handleQuickAdd(inc)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-mono text-[11px] transition-colors cursor-pointer"
                          >
                            +¥{(inc / 1000).toFixed(0)}k
                          </button>
                        ))}
                      </div>

                      {/* Proxy / Max AutoBid */}
                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                        <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                          <input
                            type="checkbox"
                            checked={isAutoProxy}
                            onChange={(e) => setIsAutoProxy(e.target.checked)}
                            className="rounded bg-slate-950 border-slate-700 text-teal-500 focus:ring-teal-400"
                          />
                          <span>Set Maximum AutoBid Proxy</span>
                        </label>
                      </div>

                      {isAutoProxy && (
                        <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                          <span className="text-[11px] text-slate-400 block">
                            AutoBid will bid on your behalf up to:
                          </span>
                          <input
                            type="number"
                            value={maxBidJpy}
                            onChange={(e) => setMaxBidJpy(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-white font-mono font-bold focus:outline-none focus:border-teal-400"
                          />
                        </div>
                      )}

                      {/* Primary Place / Increase Bid Action (Rule 5: No secondary access fee) */}
                      <button
                        onClick={() => setShowConfirmModal(true)}
                        disabled={isSubmittingBid}
                        className="w-full py-3 px-4 bg-[#00A6A6] hover:bg-[#008f8f] text-slate-950 font-bold text-sm rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Gavel className="w-4 h-4 text-slate-950" />
                        <span>
                          {myLatestBid ? 'Increase Bid to' : 'Place Official Bid of'} ¥{bidAmountJpy.toLocaleString()}
                        </span>
                      </button>

                      {myLatestBid && (
                        <div className="text-[11px] text-slate-400 text-center font-mono">
                          Your latest submitted bid: ¥{myLatestBid.amountJpy.toLocaleString()} ({myLatestBid.status})
                        </div>
                      )}
                    </div>
                  )}

                  {/* STATE 4: AUCTION WON */}
                  {isWon && (
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                      <h4 className="text-sm font-bold text-white">Vehicle Won &amp; Committed</h4>
                      <p className="text-xs text-slate-300">
                        Proceed to Journey tab to inspect export progress, shipping evidence, and master escrow releases.
                      </p>
                    </div>
                  )}

                  {/* STATE 5: AUCTION CLOSED */}
                  {isEnded && !isWon && (
                    <div className="p-4 bg-slate-800/80 border border-slate-700 rounded-xl text-center space-y-2">
                      <Clock className="w-8 h-8 text-slate-400 mx-auto" />
                      <h4 className="text-sm font-bold text-white">Auction Closed</h4>
                      <p className="text-xs text-slate-400">
                        This lot has closed. No further bids can be accepted.
                      </p>
                    </div>
                  )}

                </div>

                {/* Live Floor Bid Activity Feed */}
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                    <span className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">
                      Live Floor Bid Activity
                    </span>
                    <span className="text-[11px] text-[#00A6A6] font-mono">Authoritative Stream</span>
                  </div>

                  <div className="space-y-2 max-h-36 overflow-y-auto text-xs">
                    {vehicleBids.length === 0 ? (
                      <div className="text-slate-500 text-[11px] py-2">No bids recorded yet.</div>
                    ) : (
                      vehicleBids.map((bid) => (
                        <div
                          key={bid.id}
                          className="flex items-center justify-between py-1 border-b border-slate-800/40 text-[11px]"
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                bid.isWinning ? 'bg-[#00A6A6]' : 'bg-slate-600'
                              }`}
                            />
                            <span className={bid.isWinning ? 'text-white font-bold' : 'text-slate-400'}>
                              {bid.bidderName}
                            </span>
                            {bid.sourceConfirmationRef && (
                              <span className="text-[9px] font-mono text-slate-500 hidden sm:inline">
                                ({bid.sourceConfirmationRef})
                              </span>
                            )}
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-bold text-slate-200">
                              ¥{bid.amountJpy.toLocaleString()}
                            </span>
                            <span className="text-[10px] text-slate-500 ml-1.5">({bid.timestamp})</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

              {/* Escrow Trust Principle */}
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#00A6A6] shrink-0" />
                <span>AutoBid Escrow Principle: 3% commitment deposit is protected until won.</span>
              </div>

            </div>

          </div>

        </div>
      </div>

      {/* Confirmation Modal for Placing / Increasing Bids */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-[#E6F5F2] text-[#00A6A6]">
                <Gavel className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0B1F33]">Confirm Official Floor Bid</h3>
                <p className="text-xs text-slate-500 font-mono">{vehicle.make} {vehicle.model} (Lot #{vehicle.lotNumber})</p>
              </div>
            </div>

            <div className="bg-[#F7F9FC] p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600 font-medium">Your Bid Amount:</span>
                <span className="font-mono font-bold text-[#00A6A6] text-sm">
                  ¥{bidAmountJpy.toLocaleString()} (≈ KES {Math.round(bidAmountJpy * 0.88).toLocaleString()})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Stage 1 Protected Deposit (3%):</span>
                <span className="font-mono text-slate-900 font-semibold">
                  KES {Math.round(bidAmountJpy * 0.88 * 0.03).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Est. Landed Cost ({activeShippingQuote?.name.split('(')[0]}):</span>
                <span className="font-mono text-[#1677FF] font-bold">
                  KES {dynamicLandedCostKes.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-slate-500 text-[10px] pt-1.5 border-t border-slate-200">
                <span>Auction Venue:</span>
                <span className="font-medium text-[#0B1F33]">{vehicle.auctionHouse} ({vehicle.auctionLocation})</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-600 leading-relaxed">
              By confirming, you authorize AutoBid to submit this bid to the Japanese auction room floor. If successful, you will proceed to Stage 2 commitment deposit.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowBid2faModal(true)}
                disabled={isSubmittingBid}
                className="px-5 py-2.5 bg-[#00A6A6] hover:bg-[#008f8f] text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span>Confirm &amp; Transmit Bid</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bidding Access Payment Modal */}
      {showPaymentModal && (
        <BiddingAccessPaymentModal
          vehicle={vehicle}
          onClose={() => setShowPaymentModal(false)}
          onAccessActivated={() => {
            setShowPaymentModal(false);
          }}
        />
      )}

      {/* KRA Calculator Modal */}
      {showCalculator && (
        <KRACalculatorModal
          isOpen={showCalculator}
          onClose={() => setShowCalculator(false)}
          initialVehiclePriceJpy={vehicle.currentBidJpy}
          initialEngineCc={vehicle.engineCc}
          initialYear={vehicle.year}
        />
      )}

      {/* 2FA Gate for Bid Submission */}
      <Transaction2faModal
        isOpen={showBid2faModal}
        action="PLACE_BID"
        title="Verify Official Bid"
        summary={`Authorize floor bid for ${vehicle.make} ${vehicle.model} (Lot #${vehicle.lotNumber}).`}
        amountLabel={`¥${bidAmountJpy.toLocaleString()} (≈ KES ${Math.round(bidAmountJpy * 0.88).toLocaleString()})`}
        amountKes={Math.round(bidAmountJpy * 0.88)}
        onClose={() => setShowBid2faModal(false)}
        onVerified={(token) => {
          setShowBid2faModal(false);
          handleConfirmBid(token);
        }}
      />
    </>
  );
};
