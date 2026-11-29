import React, { useState } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import { MilestoneKey, TransactionPhase } from '../../types';
import {
  X,
  Upload,
  FileCheck,
  ShieldAlert,
  FileText,
  CheckCircle,
} from 'lucide-react';

interface EvidenceUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPhase?: TransactionPhase;
  defaultMilestoneKey?: MilestoneKey;
  defaultDocType?: string;
}

export const EvidenceUploadModal: React.FC<EvidenceUploadModalProps> = ({
  isOpen,
  onClose,
  defaultPhase = 'shipping',
  defaultMilestoneKey = 'vessel_loaded',
  defaultDocType = 'Vessel Loading & Departure Evidence',
}) => {
  const { role, activeTransaction, submitEvidence } = useTransaction();

  const [docType, setDocType] = useState(defaultDocType);
  const [fileName, setFileName] = useState('OFFICIAL_EVIDENCE_DOC_2026.pdf');
  const [fileSize, setFileSize] = useState('2.4 MB');
  const [notes, setNotes] = useState('');
  const [uploaderName, setUploaderName] = useState(
    role === 'exporter'
      ? 'Hiroshi Tanaka (Yamato Export)'
      : role === 'shipping_agent'
      ? 'Kenji Sato (MOL Logistics Deck)'
      : role === 'clearing_agent'
      ? 'Juma Mwangi (Express Customs)'
      : 'AutoBid Operations Rep'
  );
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitEvidence({
      transactionId: activeTransaction.id,
      vehicleId: activeTransaction.vehicle.id,
      phase: defaultPhase,
      milestoneKey: defaultMilestoneKey,
      documentType: docType,
      fileName,
      fileSize,
      uploaderName,
      notes: notes || `Submitted on behalf of ${role.replace('_', ' ')}. All inspection benchmarks met.`,
    });

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-[#0F172A] border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-[#0B1220]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Upload Milestone Evidence
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Transaction: {activeTransaction.id}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {isSuccess ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle className="w-12 h-12 text-teal-400 mx-auto animate-bounce" />
            <h4 className="text-base font-bold text-white">Evidence Submitted Successfully</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Document has entered the AutoBid Verification Queue. AutoBid verifiers will inspect credentials and authorize milestone release.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                Document / Evidence Type
              </label>
              <input
                type="text"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                required
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  File Attachment Name
                </label>
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono text-[11px] focus:outline-none focus:border-teal-400"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Uploader Name & Title
                </label>
                <input
                  type="text"
                  value={uploaderName}
                  onChange={(e) => setUploaderName(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-teal-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">
                Operational Notes & Compliance References
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Include reference numbers, chassis cross-checks, port stamps, or certification details..."
                rows={3}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-teal-400 resize-none"
              />
            </div>

            <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Evidence-Driven Integrity: Uploading this document alerts the AutoBid Verification Officer. Upon verification, the payment ledger will unlock corresponding funds.
              </span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-slate-400 hover:text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-md"
              >
                <Upload className="w-4 h-4" />
                <span>Submit Evidence</span>
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
