import React, { useState } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import { EvidenceUploadModal } from '../common/EvidenceUploadModal';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { LocationCustodyTracker } from '../customer/LocationCustodyTracker';
import { EvidenceDocument } from '../../types';
import {
  Anchor,
  Upload,
  FileText,
} from 'lucide-react';

export const ShippingAgentDashboard: React.FC = () => {
  const { activeTransaction } = useTransaction();

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<EvidenceDocument | null>(null);

  const tx = activeTransaction;
  const shippingDocs = tx.evidenceDocuments.filter((d) => d.responsibleParty === 'shipping_agent');

  return (
    <div className="space-y-6">
      
      {/* Top Banner (Deep Navy Authority) */}
      <div className="rounded-2xl bg-[#0B1220] p-4 sm:p-6 text-white border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-[#0F9D8A] uppercase tracking-widest">
            <Anchor className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Mitsui O.S.K. Lines (MOL Ro-Ro Marine Line)</span>
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-white mt-1">
            Shipping Agent Consignment & Vessel Tracking
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Role Guide: Log vessel departures, port waypoints, and upload Bill of Lading evidence for AutoBid verification.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#0F9D8A] hover:bg-[#0C7F6F] text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Shipping Evidence</span>
        </button>
      </div>

      {/* Live Vessel Movement & Physical Custody Logging (Shipper-controlled) */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 sm:p-6 shadow-xs">
        <h3 className="text-xs sm:text-sm font-bold text-[#0B1220] uppercase tracking-wider mb-1">
          Vessel Movement &amp; Port Custody Telemetry
        </h3>
        <p className="text-xs text-slate-500">
          Use <strong>Log Movement</strong> below to record ocean transit waypoints, vessel departure, and Mombasa port arrival.
        </p>
        <LocationCustodyTracker transaction={tx} />
      </div>

      {/* Section 27: Shipping Agent Payment Structure (Clean White Surface) */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#0B1220] uppercase tracking-wider">
              Section 27: Shipping Agent Contracted Payout Ledger
            </h3>
            <p className="text-xs text-[#374151]">
              Contracted carrier rate: KES 340,000 (100% Shipping Allocation)
            </p>
          </div>
          <span className="text-xs font-mono text-[#0F9D8A] font-bold">
            Vessel Loaded triggers 25% Master Release
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          {tx.shippingLedger.map((item, idx) => {
            const isReleased = item.state === 'Released';
            return (
              <div
                key={item.id}
                className={`p-4 rounded-xl border ${
                  isReleased
                    ? 'bg-[#DCFCE7]/40 border-[#16A34A]/30'
                    : 'bg-[#F3F7F7] border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-mono font-medium">Stage {idx + 1}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                      isReleased ? 'bg-[#DCFCE7] text-[#16A34A]' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {item.payoutPercentage}% ({item.state})
                  </span>
                </div>
                <h4 className="font-bold text-[#0B1220] mt-1.5 leading-snug">{item.milestone}</h4>
                <div className="font-mono text-sm font-bold text-[#0B1220] mt-2">
                  KES {item.amountKes.toLocaleString()}
                </div>
                {item.releasedAt && (
                  <span className="text-[10px] text-[#16A34A] font-mono font-semibold block mt-1">
                    ✓ Paid: {item.releasedAt.split(' ')[0]}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Vessel & Consignment Card (Section 26) */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-[#0B1220] uppercase tracking-wider">
            Consignment Logistics & Bill of Lading
          </h3>
          <span className="text-xs text-slate-500 font-mono">Transaction: {tx.id}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#F3F7F7] p-4 rounded-xl border border-slate-200 text-xs">
          <div>
            <span className="text-slate-500 block text-[11px] font-medium">Vessel & Voyage</span>
            <span className="font-bold text-[#0B1220] text-sm">{tx.vesselName}</span>
            <span className="text-[10px] text-slate-500 block font-mono">Voyage #{tx.voyageNumber}</span>
          </div>

          <div>
            <span className="text-slate-500 block text-[11px] font-medium">Bill of Lading</span>
            <span className="font-mono text-[#0F9D8A] font-bold text-sm">{tx.billOfLadingNumber}</span>
          </div>

          <div>
            <span className="text-slate-500 block text-[11px] font-medium">Route</span>
            <span className="font-bold text-[#0B1220]">
              {tx.portOfLoading} → {tx.destinationPort}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-[11px] font-medium">Destination ETA</span>
            <span className="font-mono text-[#B45309] font-bold">Oct 14, 2026 (Scheduled)</span>
          </div>
        </div>
      </div>

      {/* Shipping Evidence Records */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-[#0B1220] uppercase tracking-wider">
            Ocean Freight Evidence Documents ({shippingDocs.length})
          </h3>
          <button
            onClick={() => setShowUploadModal(true)}
            className="text-xs text-[#0F9D8A] hover:text-[#0C7F6F] font-bold flex items-center gap-1"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload New Evidence</span>
          </button>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {shippingDocs.map((doc) => (
            <div key={doc.id} className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-[#0F9D8A] shrink-0" />
                <div>
                  <div className="font-bold text-[#0B1220]">{doc.documentType}</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {doc.fileName} · Verified by {doc.verifierName || 'AutoBid Escrow'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#DCFCE7] text-[#16A34A] border border-[#16A34A]/30">
                  {doc.verificationStatus.toUpperCase()}
                </span>
                <button
                  onClick={() => setSelectedDoc(doc)}
                  className="px-3.5 py-1.5 bg-[#F3F7F7] hover:bg-slate-200 text-[#0B1220] border border-slate-200 rounded-xl text-xs font-bold transition-colors"
                >
                  Inspect
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <EvidenceUploadModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          defaultPhase="shipping"
          defaultMilestoneKey="vessel_loaded"
          defaultDocType="Ocean Bill of Lading / Vessel Loading Photo"
        />
      )}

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
