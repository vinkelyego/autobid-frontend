import React, { useState } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { LocationCustodyTracker } from './LocationCustodyTracker';
import { EvidenceDocument, TransactionMilestone } from '../../types';
import {
  Route,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Ship,
  FileText,
  User,
  CreditCard,
  Building,
  MapPin,
  Truck,
  ExternalLink,
  ChevronRight,
  AlertCircle,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

export const JourneyView: React.FC = () => {
  const {
    activeTransaction,
    transactions,
    setActiveTransactionId,
    confirmCustomerDelivery,
  } = useTransaction();

  const [selectedDoc, setSelectedDoc] = useState<EvidenceDocument | null>(null);
  const [selectedMilestoneKey, setSelectedMilestoneKey] = useState<string>(
    activeTransaction.milestones.find((m) => m.status === 'in_progress')?.key ||
    activeTransaction.milestones.find((m) => m.status === 'completed')?.key ||
    activeTransaction.milestones[0]?.key ||
    'bid'
  );

  const tx = activeTransaction;
  const selectedMilestone =
    tx.milestones.find((m) => m.key === selectedMilestoneKey) || tx.milestones[0];

  // 7 Master Operational Milestones
  const phases = [
    { key: 'bid', title: '1. Bid Placed', desc: 'Floor Bidding at Japanese Auction' },
    { key: 'won_purchase', title: '2. Vehicle Won & Purchase Confirmed', desc: 'Auction Hammer Win & Purchase Confirmed' },
    { key: 'export_inspection', title: '3. Export & Inspection', desc: 'Deregistration & JEVIC Inspection' },
    { key: 'shipping', title: '4. Shipping', desc: 'Vessel Loaded & Ocean Transit to Mombasa' },
    { key: 'mombasa_arrival', title: '5. Mombasa Arrival', desc: 'Port Discharge & Berthing at Mombasa' },
    { key: 'kra_clearance', title: '6. KRA Clearance & Registration', desc: 'Customs Duty Assessment & NTSA Plates' },
    { key: 'delivery', title: '7. Delivery', desc: 'Doorstep Carrier Handover & Signoff' },
  ];

  const getPhaseIndex = (p: string) => {
    const direct = phases.findIndex((ph) => ph.key === p);
    if (direct !== -1) return direct;
    if (p === 'bid') return 0;
    if (p === 'won_commit' || p === 'won_purchase') return 1;
    if (p === 'export' || p === 'export_inspection') return 2;
    if (p === 'shipping') return 3;
    if (p === 'mombasa_arrival' || p === 'mombasa_arrived') return 4;
    if (p === 'mombasa_clearance' || p === 'kra_clearance') {
      const arrivedCompleted = tx.milestones.find(
        (m) => (m.key === 'mombasa_arrival' || m.key === 'mombasa_arrived') && m.status === 'completed'
      );
      return arrivedCompleted ? 5 : 4;
    }
    if (p === 'delivery' || p === 'delivered') return 6;
    return 0;
  };

  const currentPhaseIndex = getPhaseIndex(tx.currentPhase);

  const isDocForMilestone = (docMilestoneKey?: string, targetKey?: string) => {
    if (!docMilestoneKey || !targetKey) return false;
    if (docMilestoneKey === targetKey) return true;
    if (targetKey === 'export_inspection' && (docMilestoneKey === 'export_docs_verified' || docMilestoneKey === 'export')) return true;
    if (targetKey === 'shipping' && (docMilestoneKey === 'bill_of_lading_issued' || docMilestoneKey === 'vessel_loaded' || docMilestoneKey === 'shipping_booked')) return true;
    if (targetKey === 'mombasa_arrival' && (docMilestoneKey === 'mombasa_arrived' || docMilestoneKey === 'mombasa_clearance')) return true;
    if (targetKey === 'kra_clearance' && (docMilestoneKey === 'customs_entry_filed' || docMilestoneKey === 'duty_paid' || docMilestoneKey === 'ntsa_port_release')) return true;
    if (targetKey === 'delivery' && docMilestoneKey === 'delivered') return true;
    return false;
  };

  return (
    <div className="space-y-6">
      
      {/* Transaction Selector if multiple consignments */}
      {transactions.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-[#64748B] font-semibold">Active Consignment:</span>
          {transactions.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTransactionId(t.id)}
              className={`px-3 py-1.5 rounded-xl font-mono font-bold transition-all ${
                t.id === tx.id
                  ? 'bg-[#1677FF] text-white shadow-xs'
                  : 'bg-white text-[#64748B] hover:text-[#0B1F33] hover:border-[#1677FF] border border-slate-200 shadow-xs'
              }`}
            >
              {t.id} · {t.vehicle.model}
            </button>
          ))}
        </div>
      )}

      {/* Top Differentiator Hero Card: Section 52 Customer Journey Test */}
      <div className="rounded-2xl bg-white p-3.5 sm:p-7 border border-slate-200/90 shadow-xs relative">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#00A6A6] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#00A6A6] animate-pulse" />
                Live Vehicle Journey
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-xs font-mono text-[#64748B] font-medium">{tx.id}</span>
            </div>
            
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B1F33] mt-1">
              {tx.vehicle.year} {tx.vehicle.make} {tx.vehicle.model}
            </h1>
            
            <p className="text-xs text-[#64748B] mt-1 max-w-2xl leading-relaxed">
              {tx.recentEventNotice || 'Vessel loaded and underway from Yokohama to Port of Mombasa.'}
            </p>
          </div>

          {/* Quick Metrics Answer Box */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#F7F9FC] p-4 rounded-xl border border-slate-200 text-xs shrink-0">
            <div>
              <span className="text-[#64748B] block text-[10px] uppercase font-bold">Active Responsible Party</span>
              <span className="font-bold text-[#00A6A6] capitalize">
                {tx.activeResponsibleParty.replace('_', ' ')}
              </span>
            </div>
            <div>
              <span className="text-[#64748B] block text-[10px] uppercase font-bold">Target Destination</span>
              <span className="font-bold text-[#0B1F33] truncate block">
                {tx.deliveryCity}
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-[#64748B] block text-[10px] uppercase font-bold">Estimated Landing Cost</span>
              <span className="font-mono font-bold text-[#0B1F33]">
                KES {tx.totalAgreedLandedCostKes.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Physical Location & Custody Tracking Module (Operates independently from the 7 journey stages) */}
        <LocationCustodyTracker transaction={tx} />

        {/* Section 52 Customer Journey Test: The 6 Answers Strip */}
        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200">
            <span className="text-[10px] text-[#64748B] uppercase font-bold block">1. Where is it?</span>
            <span className="text-[#0B1F33] font-bold block mt-0.5 truncate" title={tx.currentPhysicalLocation?.locationName}>
              {tx.currentPhysicalLocation?.locationName
                ? tx.currentPhysicalLocation.locationName.split('(')[0].trim()
                : tx.currentPhase === 'shipping'
                ? 'En Route to Mombasa'
                : 'Port of Mombasa Berth 1'}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-[#16A34A]/10 border border-[#16A34A]/30">
            <span className="text-[10px] text-[#16A34A] uppercase font-bold block">2. Completed?</span>
            <span className="text-[#16A34A] font-bold block mt-0.5">
              {tx.milestones.filter((m) => m.status === 'completed').length} of {tx.milestones.length} Milestones ✓
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200">
            <span className="text-[10px] text-[#64748B] uppercase font-bold block">3. Responsible?</span>
            <span className="text-[#0B1F33] font-semibold block mt-0.5 capitalize truncate">
              {tx.activeResponsibleParty.replace('_', ' ')}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-[#00A6A6]/10 border border-[#00A6A6]/30">
            <span className="text-[10px] text-[#00A6A6] uppercase font-bold block">4. Evidence?</span>
            <span className="text-[#00A6A6] font-bold block mt-0.5">
              {tx.evidenceDocuments.length} Verified Docs ✓
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200">
            <span className="text-[10px] text-[#64748B] uppercase font-bold block">5. Payment Released?</span>
            <span className="text-[#0B1F33] font-bold block mt-0.5 font-mono">
              60% Released Escrow
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30">
            <span className="text-[10px] text-[#D97706] uppercase font-bold block">6. What's Next?</span>
            <span className="text-[#D97706] font-bold block mt-0.5 truncate">
              Mombasa Port Berth In
            </span>
          </div>
        </div>
      </div>

      {/* Horizontal Phase Stepper (Green = completed, Teal = active moving, Slate = future) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs overflow-x-auto">
        <div className="flex items-center justify-between min-w-[720px] relative">
          {/* Connector line */}
          <div className="absolute top-4 left-6 right-6 h-0.5 bg-slate-200 -z-0" />
          
          {phases.map((ph, idx) => {
            const isCompleted = idx < currentPhaseIndex;
            const isCurrent = idx === currentPhaseIndex;
            return (
              <div key={ph.key} className="flex flex-col items-center text-center relative z-10 w-24">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-xs ${
                    isCompleted
                      ? 'bg-[#16A34A] text-white ring-4 ring-[#16A34A]/20'
                      : isCurrent
                      ? 'bg-[#1677FF] text-white ring-4 ring-[#1677FF]/20 animate-pulse'
                      : 'bg-white border-2 border-slate-300 text-[#64748B]'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4 text-white" /> : idx + 1}
                </div>
                <span
                  className={`text-[11px] font-bold mt-2 leading-tight ${
                    isCurrent ? 'text-[#1677FF]' : isCompleted ? 'text-[#16A34A]' : 'text-[#64748B]'
                  }`}
                >
                  {ph.title.split('. ')[1]}
                </span>
                <span
                  className={`text-[9px] mt-0.5 leading-none font-semibold ${
                    isCompleted ? 'text-[#16A34A]' : isCurrent ? 'text-[#1677FF]' : 'text-[#64748B]'
                  }`}
                >
                  {isCompleted ? '✓ Completed' : isCurrent ? '● Active' : '○ Upcoming'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Milestone Status Legend (Completed = Green, Active = Electric Blue, Upcoming = Grey) */}
      <div className="bg-white px-5 py-3.5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#0B1F33]">
            Milestone Legend:
          </span>
          <span className="text-[#64748B] text-[11px] hidden sm:inline">
            Stage status indicators on this consignment
          </span>
        </div>
        <div className="flex items-center gap-5 sm:gap-7 font-bold text-xs">
          <div className="flex items-center gap-2 text-[#16A34A]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" />
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-2 text-[#1677FF]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1677FF] ring-2 ring-[#1677FF]/30" />
            <span>Active</span>
          </div>
          <div className="flex items-center gap-2 text-[#64748B]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#64748B]" />
            <span>Upcoming</span>
          </div>
        </div>
      </div>

      {/* Main Journey Grid: Chronological Milestones (Left) + Evidence / Payment Details (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Chronological Event Timeline (Section 53) (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0B1F33] uppercase tracking-wider flex items-center gap-2">
              <Route className="w-4 h-4 text-[#00A6A6]" />
              Chronological Transaction Timeline
            </h3>
            <span className="text-xs text-[#64748B] font-mono">
              Authoritative Master State
            </span>
          </div>

          <div className="space-y-3">
            {tx.milestones.map((milestone, index) => {
              const isDone = milestone.status === 'completed';
              const isActive = !isDone && (milestone.status === 'in_progress' || index === currentPhaseIndex);
              const isSelected = selectedMilestone?.key === milestone.key;
              const matchingDocs = tx.evidenceDocuments.filter(
                (d) => isDocForMilestone(d.milestoneKey, milestone.key)
              );

              return (
                <div
                  key={milestone.key}
                  onClick={() => setSelectedMilestoneKey(milestone.key)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#1677FF] shadow-md ring-2 ring-[#1677FF]/20'
                      : 'bg-white border-slate-200/90 hover:border-[#1677FF]/40 shadow-xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 mt-0.5 font-bold ${
                          isDone
                            ? 'bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30'
                            : isActive
                            ? 'bg-[#1677FF]/10 text-[#1677FF] border border-[#1677FF]/40 ring-2 ring-[#1677FF]/20'
                            : 'bg-slate-100 text-[#64748B] border border-slate-300'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" /> : index + 1}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="text-xs font-bold text-[#0B1F33]"
                          >
                            {milestone.title}
                          </span>
                          {isDone ? (
                            <span className="text-[10px] text-[#16A34A] font-bold font-mono">
                              ✓ Completed
                            </span>
                          ) : isActive ? (
                            <span className="text-[10px] text-[#1677FF] font-bold font-mono flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#1677FF]" />
                              ● Active
                            </span>
                          ) : (
                            <span className="text-[10px] text-[#64748B] font-mono">
                              ○ Upcoming
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#64748B] mt-1">
                          <span>Party: <strong className="text-[#0B1F33]">{milestone.responsiblePartyName}</strong></span>
                          {milestone.completedAt && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[#64748B]">{milestone.completedAt}</span>
                            </>
                          )}
                          {milestone.targetEta && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#D97706] font-mono font-bold">ETA: {milestone.targetEta}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {matchingDocs.length > 0 && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#00A6A6]/10 text-[#00A6A6] border border-[#00A6A6]/20">
                          {matchingDocs.length} Evidence Doc{matchingDocs.length > 1 ? 's' : ''}
                        </span>
                      )}
                      <ChevronRight
                        className={`w-4 h-4 text-slate-400 transition-transform ${
                          isSelected ? 'rotate-90 text-[#1677FF]' : ''
                        }`}
                      />
                    </div>
                  </div>

                  {/* Customer Delivery Handover Signoff CTA (Records delivery status only; Admin releases funds after evidence check) */}
                  {(milestone.key === 'delivered' || milestone.key === 'delivery') && milestone.status !== 'completed' && (
                    <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                      <div>
                        <span className="text-[#0B1F33] font-semibold block">Doorstep Delivery Acceptance:</span>
                        <span className="text-[11px] text-[#64748B]">
                          Confirms you received the vehicle. AutoBid Admin authorizes final escrow payout upon verified evidence.
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          confirmCustomerDelivery(tx.id);
                        }}
                        className="w-full sm:w-auto justify-center px-3.5 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold rounded-lg text-xs transition-colors flex items-center gap-1.5 shadow-sm shrink-0"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Confirm Vehicle Delivery Received</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Milestone Inspection & Evidence Trail (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0B1F33] uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#00A6A6]" />
              Evidence & Escrow Details
            </h3>
            <span className="text-xs text-[#64748B]">Milestone Deep Dive</span>
          </div>

          {selectedMilestone ? (
            <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-4 shadow-xs">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#00A6A6] block">
                  Selected Stage
                </span>
                <h4 className="text-base font-bold text-[#0B1F33] mt-0.5">
                  {selectedMilestone.title}
                </h4>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Responsible: <strong className="text-[#0B1F33]">{selectedMilestone.responsiblePartyName}</strong> ({selectedMilestone.responsibleRole.replace('_', ' ')})
                </p>
              </div>

              {/* Associated Payment Release (Section 21) */}
              <div className="p-3.5 rounded-xl bg-[#F7F9FC] border border-slate-200 space-y-1.5 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                  Associated Financial Release
                </span>
                <div className="flex items-center justify-between font-bold text-[#0B1F33]">
                  <span>{selectedMilestone.associatedPaymentRelease || 'Master Escrow Milestone'}</span>
                  <span
                    className={`font-mono text-xs px-2.5 py-0.5 rounded-full font-bold ${
                      selectedMilestone.status === 'completed'
                        ? 'bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30'
                        : 'bg-[#F59E0B]/10 text-[#D97706] border border-[#F59E0B]/30'
                    }`}
                  >
                    {selectedMilestone.status === 'completed' ? 'RELEASED' : 'AWAITING VERIFICATION'}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  Per Section 21: AutoBid Escrow never releases funds on status alone. Independent document evidence must be cryptographically verified.
                </p>
              </div>

              {/* Evidence Documents for this stage */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#0B1F33] uppercase tracking-wider block">
                  Attached Milestone Evidence
                </span>

                {tx.evidenceDocuments.filter((d) => isDocForMilestone(d.milestoneKey, selectedMilestone.key)).length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#F7F9FC] border border-slate-200 text-xs text-[#64748B] text-center">
                    No documents uploaded for this milestone yet. Pending submission by {selectedMilestone.responsibleRole.replace('_', ' ')}.
                  </div>
                ) : (
                  tx.evidenceDocuments
                    .filter((d) => isDocForMilestone(d.milestoneKey, selectedMilestone.key))
                    .map((doc) => (
                      <div
                        key={doc.id}
                        onClick={() => setSelectedDoc(doc)}
                        className="p-3 rounded-xl bg-white border border-slate-200 hover:border-[#1677FF]/50 hover:shadow-xs cursor-pointer transition-all flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-4 h-4 text-[#00A6A6] shrink-0" />
                          <div>
                            <div className="font-bold text-[#0B1F33]">{doc.documentType}</div>
                            <div className="text-[10px] text-[#64748B] font-mono">
                              {doc.fileName} · Verified by {doc.verifierName || 'AutoBid Team'}
                            </div>
                          </div>
                        </div>

                        <span className="text-[#1677FF] hover:text-[#125ecc] font-bold text-[11px] flex items-center gap-1 transition-colors">
                          <span>View</span>
                          <ExternalLink className="w-3 h-3" />
                        </span>
                      </div>
                    ))
                )}
              </div>

              {/* Operational Shipping Logistics Data */}
              {(selectedMilestone.phase === 'shipping' || selectedMilestone.key === 'shipping') && (
                <div className="p-3.5 bg-[#F7F9FC] rounded-xl border border-slate-200 text-xs space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                    Vessel Manifest Logistics
                  </span>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Vessel Name:</span>
                    <span className="font-bold text-[#0B1F33]">{tx.vesselName}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Voyage #:</span>
                    <span className="font-mono text-[#0B1F33] font-bold">{tx.voyageNumber}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Bill of Lading:</span>
                    <span className="font-mono text-[#00A6A6] font-bold">{tx.billOfLadingNumber}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Destination Port:</span>
                    <span className="text-[#0B1F33] font-medium">{tx.destinationPort}</span>
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200/90 text-xs text-[#64748B]">
              Select a milestone from the chronological timeline on the left to inspect evidence and payment release notes.
            </div>
          )}

        </div>

      </div>

      {/* Document Viewer Modal */}
      {selectedDoc && (
        <DocumentViewerModal
          document={selectedDoc}
          onClose={() => setSelectedDoc(null)}
        />
      )}

    </div>
  );
};
