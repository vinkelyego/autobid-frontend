import React, { useState } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import { EvidenceUploadModal } from '../common/EvidenceUploadModal';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { EvidenceDocument } from '../../types';
import {
  Upload,
  Building,
  FileText,
} from 'lucide-react';

export const ClearingAgentDashboard: React.FC = () => {
  const { transactions, activeTransaction } = useTransaction();

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<EvidenceDocument | null>(null);

  // Focus on Mombasa clearance consignment (TX-2026-9044 Prado) or active
  const tx = transactions.find((t) => t.id === 'TX-2026-9044') || activeTransaction;
  const clearingDocs = tx.evidenceDocuments.filter((d) => d.responsibleParty === 'clearing_agent');

  return (
    <div className="space-y-6">
      
      {/* Top Banner (Deep Navy Authority) */}
      <div className="rounded-2xl bg-[#0B1220] p-4 sm:p-6 text-white border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-[#0F9D8A] uppercase tracking-widest">
            <Building className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Express Customs &amp; NTSA Clearing Ltd (Mombasa Desk)</span>
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-white mt-1">
            Clearing Agent Mombasa Customs &amp; NTSA Console
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Role Guide: File KRA Entry C17B declarations, upload duty receipts &amp; NTSA logbook evidence for Admin-verified clearing payouts.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#0F9D8A] hover:bg-[#0C7F6F] text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Clearance Evidence</span>
        </button>
      </div>

      {/* Section 34: Clearing Agent Payment Structure (Clean White Surface) */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#0B1220] uppercase tracking-wider">
              Section 34: Clearing Agent Contracted Milestone Payouts
            </h3>
            <p className="text-xs text-[#374151]">
              Contracted clearing package: KES 200,000 (100% Clearing Allocation)
            </p>
          </div>
          <span className="text-xs font-mono text-[#16A34A] font-bold">
            All releases gated by verified KRA receipts ✓
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          {tx.clearingLedger.map((item, idx) => {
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
                    ✓ Paid: {item.releasedAt}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Clearance Assignment Card (Section 33) */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-[#0B1220] uppercase tracking-wider">
            Active Mombasa Clearance Consignment
          </h3>
          <span className="text-xs text-slate-500 font-mono">Transaction: {tx.id}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#F3F7F7] p-4 rounded-xl border border-slate-200 text-xs">
          <div>
            <span className="text-slate-500 block text-[11px] font-medium">Consignment Vehicle</span>
            <span className="font-bold text-[#0B1220] text-sm">{tx.vehicle.year} {tx.vehicle.make} {tx.vehicle.model}</span>
            <span className="text-[10px] text-slate-500 block font-mono">Chassis: {tx.vehicle.chassisVin}</span>
          </div>

          <div>
            <span className="text-slate-500 block text-[11px] font-medium">KRA Customs Entry C17B</span>
            <span className="font-mono text-[#0F9D8A] font-bold text-sm">{tx.customsEntryNumber}</span>
          </div>

          <div>
            <span className="text-slate-500 block text-[11px] font-medium">Discharge Port Status</span>
            <span className="font-semibold text-[#16A34A]">
              Discharged at Port of Mombasa Berth 1 ✓
            </span>
          </div>

          <div>
            <span className="text-slate-500 block text-[11px] font-medium">NTSA Registration Plate</span>
            <span className="font-mono text-[#B45309] font-bold">KDF 289T (Queued)</span>
          </div>
        </div>
      </div>

      {/* Clearance Evidence Records */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-[#0B1220] uppercase tracking-wider">
            Submitted Customs & NTSA Evidence Records ({clearingDocs.length})
          </h3>
          <button
            onClick={() => setShowUploadModal(true)}
            className="text-xs text-[#0F9D8A] hover:text-[#0C7F6F] font-bold flex items-center gap-1"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Submit Customs C17B / Duty Evidence</span>
          </button>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {clearingDocs.map((doc) => (
            <div key={doc.id} className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-[#0F9D8A] shrink-0" />
                <div>
                  <div className="font-bold text-[#0B1220]">{doc.documentType}</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {doc.fileName} ({doc.fileSize}) · Submitted by {doc.uploaderName}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    doc.verificationStatus === 'verified'
                      ? 'bg-[#DCFCE7] text-[#16A34A] border border-[#16A34A]/30'
                      : 'bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/30'
                  }`}
                >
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
          defaultPhase="mombasa_clearance"
          defaultMilestoneKey="customs_entry_filed"
          defaultDocType="KRA Customs Entry C17B / Assessment Slip"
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
