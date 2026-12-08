import React, { useState } from 'react';
import { VehicleTransaction, LocationCustodyEvent, LocationReliability, PhysicalLocationType } from '../../types';
import {
  MapPin,
  ShieldCheck,
  Building,
  UserCheck,
  Clock,
  Compass,
  FileText,
  ExternalLink,
  ChevronRight,
  AlertTriangle,
  Radio,
  CheckCircle2,
  Navigation,
  Layers,
  ArrowRight,
  Maximize2,
  Ship,
  Truck,
  PlusCircle,
  X,
  FileCheck2,
} from 'lucide-react';

interface LocationHistoryModalProps {
  transaction: VehicleTransaction;
  onClose: () => void;
  canLogMovement?: boolean;
  onOpenLogMovement: () => void;
}

export const LocationHistoryModal: React.FC<LocationHistoryModalProps> = ({
  transaction,
  onClose,
  canLogMovement = false,
  onOpenLogMovement,
}) => {
  const [selectedEventId, setSelectedEventId] = useState<string | null>(
    transaction.locationHistory?.[0]?.id || null
  );
  const [viewMode, setViewMode] = useState<'timeline' | 'map_inspect'>('timeline');

  const history = transaction.locationHistory || [];
  const activeEvent = history.find((e) => e.id === selectedEventId) || history[0];

  const getReliabilityBadge = (rel: LocationReliability) => {
    switch (rel) {
      case 'VERIFIED':
        return {
          label: 'VERIFIED',
          badgeClass: 'bg-[#16A34A]/15 text-[#16A34A] border border-[#16A34A]/30',
          dot: 'bg-[#16A34A]',
          icon: <ShieldCheck className="w-3 h-3 text-[#16A34A]" />,
        };
      case 'LAST_KNOWN':
        return {
          label: 'LAST KNOWN',
          badgeClass: 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30',
          dot: 'bg-[#F59E0B]',
          icon: <Clock className="w-3 h-3 text-[#F59E0B]" />,
        };
      case 'ESTIMATED':
        return {
          label: 'ESTIMATED',
          badgeClass: 'bg-[#1677FF]/15 text-[#1677FF] border border-[#1677FF]/30',
          dot: 'bg-[#1677FF]',
          icon: <Compass className="w-3 h-3 text-[#1677FF]" />,
        };
      case 'UNAVAILABLE':
      default:
        return {
          label: 'UNAVAILABLE',
          badgeClass: 'bg-slate-800 text-[#64748B] border border-slate-700',
          dot: 'bg-[#64748B]',
          icon: <AlertTriangle className="w-3 h-3 text-[#64748B]" />,
        };
    }
  };

  const getLocationTypeIcon = (type: PhysicalLocationType) => {
    switch (type) {
      case 'auction_yard':
      case 'exporter_holding_yard':
        return <Building className="w-3.5 h-3.5" />;
      case 'inspection_facility':
        return <FileCheck2 className="w-3.5 h-3.5" />;
      case 'overseas_port':
      case 'port_of_mombasa':
        return <AnchorIcon className="w-3.5 h-3.5" />;
      case 'vessel_at_sea':
        return <Ship className="w-3.5 h-3.5" />;
      case 'inland_transport':
        return <Truck className="w-3.5 h-3.5" />;
      case 'customs_controlled_facility':
        return <Building className="w-3.5 h-3.5" />;
      case 'final_delivery':
        return <MapPin className="w-3.5 h-3.5" />;
      default:
        return <MapPin className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0B1F33] text-white rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-[#1E3A5F] overflow-hidden">
        
        {/* Modal Top Bar */}
        <div className="p-4 sm:p-5 border-b border-[#1E3A5F] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#081726]">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-[#00A6A6]/20 text-[#00A6A6] border border-[#00A6A6]/30">
              <Navigation className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white">
                  Physical Location & Custody Ledger
                </h2>
                <span className="text-xs px-2.5 py-0.5 rounded bg-[#1677FF]/20 text-[#1677FF] border border-[#1677FF]/30 font-mono font-bold">
                  {transaction.id}
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-0.5">
                {transaction.vehicle.year} {transaction.vehicle.make} {transaction.vehicle.model} · VIN: <span className="font-mono text-slate-300">{transaction.vehicle.chassisVin}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canLogMovement && (
              <button
                onClick={onOpenLogMovement}
                className="px-3 py-1.5 rounded-lg bg-[#1677FF] hover:bg-[#125ecc] text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Log Movement</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* Interactive Geographic Map Visualization */}
          <div className="rounded-2xl bg-[#081726] border border-[#1E3A5F] p-4 sm:p-5 relative overflow-hidden shadow-inner">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-[#00A6A6] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#00A6A6] animate-ping" />
                  Geospatial Transit Corridor & Telemetry Waypoints
                </span>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Verified geographic coordinates recorded at each physical checkpoint
                </p>
              </div>

              {activeEvent && (
                <div className="text-right text-xs font-mono text-[#00A6A6] bg-[#132A42] px-3 py-1 rounded-lg border border-[#23456C]">
                  <span>Active Focus: </span>
                  <strong className="text-white">{activeEvent.cityOrPort}</strong>
                  {activeEvent.coordinates && (
                    <span className="text-[#64748B] ml-1.5">
                      ({activeEvent.coordinates.lat.toFixed(4)}°, {activeEvent.coordinates.lng.toFixed(4)}°)
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Tactical Interactive Route Visualization Canvas */}
            <div className="relative w-full h-56 sm:h-64 rounded-xl bg-[#071320] border border-[#172D47] flex items-center justify-center overflow-hidden select-none">
              
              {/* Tactical grid background overlay */}
              <div
                className="absolute inset-0 opacity-15"
                style={{
                  backgroundImage: `linear-gradient(to right, #1E3A5F 1px, transparent 1px), linear-gradient(to bottom, #1E3A5F 1px, transparent 1px)`,
                  backgroundSize: '28px 28px',
                }}
              />

              {/* Geographic Region Indicators */}
              <div className="absolute top-3 left-4 text-[10px] font-mono text-[#64748B] uppercase tracking-widest">
                Kenya · Indian Ocean · Japan Maritime Arc
              </div>
              <div className="absolute bottom-3 left-4 text-[10px] font-mono text-[#64748B]">
                Mombasa (Kilindini Berth) ⇄ Tokyo / Nagoya Bay Transit Route
              </div>

              {/* Dynamic Connected Node Path (SVG) */}
              <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 800 240">
                <defs>
                  <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#00A6A6" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#1677FF" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#16A34A" stopOpacity="0.8" />
                  </linearGradient>
                  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {/* Simulated Geodesic shipping corridor line */}
                <path
                  d="M 120 180 Q 260 120, 400 130 T 680 70"
                  fill="none"
                  stroke="rgba(30, 58, 95, 0.7)"
                  strokeWidth="6"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 120 180 Q 260 120, 400 130 T 680 70"
                  fill="none"
                  stroke="url(#routeGrad)"
                  strokeWidth="2.5"
                  filter="url(#glow)"
                />
              </svg>

              {/* Interactive Nodes overlaid along the path */}
              <div className="absolute inset-0 flex items-center justify-between px-6 sm:px-12 pointer-events-none">
                
                {/* Node 1: Final Destination (Nairobi) */}
                <div
                  onClick={() => setSelectedEventId(history.find((h) => h.locationType === 'final_delivery')?.id || null)}
                  className="pointer-events-auto flex flex-col items-center cursor-pointer group transform translate-y-12 sm:translate-y-10"
                >
                  <div className="w-8 h-8 rounded-full bg-[#132A42] border-2 border-[#16A34A] flex items-center justify-center text-[#16A34A] group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/20">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-200 mt-1 bg-[#081726]/90 px-2 py-0.5 rounded border border-[#1E3A5F]">
                    Nairobi
                  </span>
                  <span className="text-[9px] font-mono text-[#16A34A]">Destination</span>
                </div>

                {/* Node 2: Port of Mombasa */}
                <div
                  onClick={() => setSelectedEventId(history.find((h) => h.locationType === 'port_of_mombasa')?.id || null)}
                  className="pointer-events-auto flex flex-col items-center cursor-pointer group transform translate-y-6 sm:translate-y-4"
                >
                  <div className="w-9 h-9 rounded-full bg-[#00A6A6] text-white border-2 border-teal-200 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-teal-500/30 relative">
                    <span className="absolute -inset-1 rounded-full border border-teal-400/50 animate-ping" />
                    <AnchorIcon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-extrabold text-white mt-1 bg-[#081726]/90 px-2 py-0.5 rounded border border-teal-500/40">
                    Port of Mombasa
                  </span>
                  <span className="text-[9px] font-mono text-[#00A6A6]">Kilindini Berth 1</span>
                </div>

                {/* Node 3: Ocean Transit Checkpoint */}
                <div
                  onClick={() => setSelectedEventId(history.find((h) => h.locationType === 'vessel_at_sea')?.id || null)}
                  className="pointer-events-auto flex flex-col items-center cursor-pointer group transform -translate-y-4 sm:-translate-y-6"
                >
                  <div className="w-8 h-8 rounded-full bg-[#132A42] border-2 border-[#1677FF] flex items-center justify-center text-[#1677FF] group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/20">
                    <Ship className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-200 mt-1 bg-[#081726]/90 px-2 py-0.5 rounded border border-[#1E3A5F]">
                    Indian Ocean
                  </span>
                  <span className="text-[9px] font-mono text-[#1677FF]">Ro-Ro Transit</span>
                </div>

                {/* Node 4: Japanese Port & Staging (Yokohama/Nagoya) */}
                <div
                  onClick={() => setSelectedEventId(history.find((h) => h.locationType === 'overseas_port' || h.locationType === 'inspection_facility')?.id || null)}
                  className="pointer-events-auto flex flex-col items-center cursor-pointer group transform -translate-y-12 sm:-translate-y-14"
                >
                  <div className="w-8 h-8 rounded-full bg-[#132A42] border-2 border-slate-400 flex items-center justify-center text-slate-300 group-hover:scale-110 transition-transform shadow-md">
                    <Building className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-200 mt-1 bg-[#081726]/90 px-2 py-0.5 rounded border border-[#1E3A5F]">
                    Yokohama / Nagoya
                  </span>
                  <span className="text-[9px] font-mono text-[#64748B]">Export Port & JEVIC</span>
                </div>

                {/* Node 5: Japanese Auction Origin (USS / TAA) */}
                <div
                  onClick={() => setSelectedEventId(history.find((h) => h.locationType === 'auction_yard')?.id || null)}
                  className="pointer-events-auto flex flex-col items-center cursor-pointer group transform -translate-y-16 sm:-translate-y-18"
                >
                  <div className="w-8 h-8 rounded-full bg-[#132A42] border-2 border-slate-500 flex items-center justify-center text-slate-400 group-hover:scale-110 transition-transform">
                    <Building className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-300 mt-1 bg-[#081726]/90 px-2 py-0.5 rounded border border-[#1E3A5F]">
                    Auction Yard
                  </span>
                  <span className="text-[9px] font-mono text-[#64748B]">Origin Floor</span>
                </div>

              </div>

              {/* Map Footer Precision Notice */}
              <div className="absolute bottom-2 right-3 text-[10px] text-slate-500 font-mono flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Authoritative Checkpoint Coordinates Logged</span>
              </div>
            </div>
          </div>

          {/* Active Highlight Card if a node is selected */}
          {activeEvent && (
            <div className="rounded-xl bg-[#132A42] border border-[#23456C] p-4.5 sm:p-5 text-xs shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-700/60">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[#00A6A6] font-bold uppercase tracking-wider text-[10px]">
                      Selected Physical Movement Record
                    </span>
                    <span className="text-[#64748B]">·</span>
                    <span className="font-mono text-slate-300 font-bold text-xs">
                      {activeEvent.id}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-white mt-1">
                    {activeEvent.locationName}
                  </h3>
                  <p className="text-slate-300 mt-0.5">
                    {activeEvent.facilityName ? `${activeEvent.facilityName} · ` : ''}{activeEvent.cityOrPort}, {activeEvent.country}
                  </p>
                </div>

                {/* Status Badges */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1.5 ${getReliabilityBadge(activeEvent.reliability).badgeClass}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${getReliabilityBadge(activeEvent.reliability).dot}`} />
                    {getReliabilityBadge(activeEvent.reliability).icon}
                    <span>{getReliabilityBadge(activeEvent.reliability).label}</span>
                  </div>

                  <span className="px-2.5 py-1 rounded-full bg-[#00A6A6]/10 text-[#00A6A6] border border-[#00A6A6]/30 text-[11px] font-bold capitalize">
                    {activeEvent.locationType.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* Data Field Grid for this event */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5 mt-3.5 pt-1">
                
                {/* Physical Custodian */}
                <div className="bg-[#0B1F33] p-3 rounded-lg border border-[#1E3A5F]">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block">
                    Physical Custodian
                  </span>
                  <span className="font-bold text-white block mt-0.5">
                    {activeEvent.custodian}
                  </span>
                  <span className="text-[10px] text-[#64748B] capitalize block mt-0.5">
                    ({activeEvent.custodianType.replace(/_/g, ' ')})
                  </span>
                </div>

                {/* Reporting Source */}
                <div className="bg-[#0B1F33] p-3 rounded-lg border border-[#1E3A5F]">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block">
                    Reporting Source / Party
                  </span>
                  <span className="font-bold text-white block mt-0.5">
                    {activeEvent.reportingParty}
                  </span>
                  <span className="text-[10px] text-[#00A6A6] capitalize block mt-0.5">
                    Role: {activeEvent.reportingRole.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Date & Time */}
                <div className="bg-[#0B1F33] p-3 rounded-lg border border-[#1E3A5F]">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block">
                    Confirmed Date & Time
                  </span>
                  <span className="font-mono font-bold text-[#00A6A6] block mt-0.5">
                    {activeEvent.displayTime}
                  </span>
                  <span className="text-[9px] font-mono text-[#64748B] block mt-0.5">
                    {activeEvent.timestamp}
                  </span>
                </div>

                {/* Coordinates & Evidence */}
                <div className="bg-[#0B1F33] p-3 rounded-lg border border-[#1E3A5F]">
                  <span className="text-[10px] uppercase font-bold text-[#64748B] block">
                    Coordinates & Proof Ref
                  </span>
                  <span className="font-mono font-bold text-white block mt-0.5">
                    {activeEvent.coordinates
                      ? `${activeEvent.coordinates.lat.toFixed(4)}°, ${activeEvent.coordinates.lng.toFixed(4)}°`
                      : 'Terminal Grid Ref'}
                  </span>
                  <span className="text-[10px] text-[#F59E0B] truncate block mt-0.5" title={activeEvent.supportingEvidenceRef}>
                    {activeEvent.supportingEvidenceRef || 'Official System Entry'}
                  </span>
                </div>

              </div>

              {activeEvent.notes && (
                <div className="mt-3 p-2.5 rounded-lg bg-[#0B1F33]/80 border border-[#1E3A5F] text-[11px] text-slate-300 flex items-start gap-2">
                  <span className="text-[#00A6A6] font-bold shrink-0">Operator Notes:</span>
                  <span>{activeEvent.notes}</span>
                </div>
              )}
            </div>
          )}

          {/* Chronological Event History Stream (Section 4 & 5) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#00A6A6]" />
                Chronological Location & Custody Movement History
              </h3>
              <span className="text-xs text-[#64748B] font-mono">
                {history.length} Certified Events Logged
              </span>
            </div>

            <div className="space-y-2.5">
              {history.map((event, idx) => {
                const isSelected = activeEvent?.id === event.id;
                const isCurrent = idx === 0;
                const rel = getReliabilityBadge(event.reliability);

                return (
                  <div
                    key={event.id}
                    onClick={() => setSelectedEventId(event.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#132A42] border-[#1677FF] ring-2 ring-[#1677FF]/40 shadow-lg'
                        : 'bg-[#0B1F33] border-[#1E3A5F] hover:border-slate-500 hover:bg-[#0e253d]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5 font-bold ${
                            isCurrent
                              ? 'bg-[#00A6A6] text-white shadow-sm'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {history.length - idx}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-bold text-white">
                              {event.locationName}
                            </h4>
                            {isCurrent && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#00A6A6] text-white animate-pulse">
                                Current Location
                              </span>
                            )}
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${rel.badgeClass}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${rel.dot}`} />
                              {event.reliability}
                            </span>
                          </div>

                          <p className="text-xs text-slate-300 mt-1">
                            {event.facilityName ? `${event.facilityName} · ` : ''}{event.cityOrPort}, {event.country}
                          </p>

                          {/* Custody Handoff Summary */}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#64748B] mt-1.5">
                            <div>
                              <span>Custodian: </span>
                              <strong className="text-white">{event.custodian}</strong>
                            </div>
                            <div>
                              <span>Reported by: </span>
                              <span className="text-[#00A6A6]">{event.reportingParty}</span>
                            </div>
                            {event.supportingEvidenceRef && (
                              <div className="flex items-center gap-1 text-[#F59E0B]">
                                <FileText className="w-3 h-3" />
                                <span>{event.supportingEvidenceRef}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Side: Timestamp & Coordinate Tag */}
                      <div className="text-left sm:text-right shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-700/60">
                        <div className="text-xs font-mono font-bold text-[#00A6A6]">
                          {event.displayTime}
                        </div>
                        {event.coordinates && (
                          <div className="text-[10px] font-mono text-[#64748B] mt-0.5">
                            {event.coordinates.lat.toFixed(4)}°, {event.coordinates.lng.toFixed(4)}°
                          </div>
                        )}
                        <span className="text-[10px] text-[#64748B] uppercase font-semibold block mt-0.5 capitalize">
                          {event.locationType.replace(/_/g, ' ')}
                        </span>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#1E3A5F] bg-[#081726] flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Authoritative AutoBid Custody Blockchain & Escrow Log</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg transition-colors border border-slate-700"
          >
            Close Overview
          </button>
        </div>

      </div>
    </div>
  );
};

const AnchorIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="5" r="3" />
    <line x1="12" y1="22" x2="12" y2="8" />
    <path d="M5 12H2a10 10 0 0 0 20 0h-3" />
  </svg>
);
