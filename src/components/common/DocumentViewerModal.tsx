import React, { useState } from 'react';
import { EvidenceDocument, DocumentStatus } from '../../types';
import { useTransaction } from '../../context/TransactionContext';
import {
  X,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
  ShieldCheck,
  Building,
  Calendar,
  Lock,
  ExternalLink,
  History,
  Info,
  Check,
  Hash,
} from 'lucide-react';

interface DocumentViewerModalProps {
  document: EvidenceDocument | null;
  onClose: () => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({
  document,
  onClose,
}) => {
  const { role, activeTransaction, verifyEvidence } = useTransaction();
  const [activeTab, setActiveTab] = useState<'preview' | 'versions' | 'integrity'>('preview');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);

  if (!document) return null;

  const isVerified =
    document.verificationStatus === 'Verified' ||
    document.verificationStatus === 'verified';
  const isRejected =
    document.verificationStatus === 'Rejected' ||
    document.verificationStatus === 'rejected';
  const isUnderVerification =
    document.verificationStatus === 'Under Verification' ||
    document.verificationStatus === 'awaiting_verification';
  const isSubmitted = document.verificationStatus === 'Submitted';
  const isAwaitingSubmission = document.verificationStatus === 'Awaiting Submission';
  const isSuperseded = document.verificationStatus === 'Superseded';

  const getStatusBadge = (status: DocumentStatus) => {
    switch (status) {
      case 'Verified':
      case 'verified':
        return {
          style: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30',
          dot: 'bg-[#16A34A]',
          label: 'VERIFIED ✓',
        };
      case 'Under Verification':
      case 'awaiting_verification':
        return {
          style: 'bg-[#F59E0B]/10 text-[#D97706] border-[#F59E0B]/30',
          dot: 'bg-[#F59E0B]',
          label: 'UNDER VERIFICATION',
        };
      case 'Submitted':
        return {
          style: 'bg-[#1677FF]/10 text-[#1677FF] border-[#1677FF]/30',
          dot: 'bg-[#1677FF]',
          label: 'SUBMITTED',
        };
      case 'Awaiting Submission':
        return {
          style: 'bg-slate-100 text-[#64748B] border-slate-300',
          dot: 'bg-slate-400',
          label: 'AWAITING SUBMISSION',
        };
      case 'Rejected':
      case 'rejected':
        return {
          style: 'bg-[#DC3545]/10 text-[#DC3545] border-[#DC3545]/30',
          dot: 'bg-[#DC3545]',
          label: 'REJECTED',
        };
      case 'Superseded':
        return {
          style: 'bg-slate-100 text-[#64748B] border-slate-300 line-through',
          dot: 'bg-slate-400',
          label: 'SUPERSEDED',
        };
      default:
        return {
          style: 'bg-slate-100 text-[#64748B] border-slate-200',
          dot: 'bg-slate-400',
          label: status,
        };
    }
  };

  const statusMeta = getStatusBadge(document.verificationStatus);

  const handleDownload = () => {
    const content = `========================================================================
AUTOBID OFFICIAL REGULATORY VEHICLE EVIDENCE RECORD
========================================================================
Document Name:      ${document.documentName || document.documentType}
Category:           ${document.categoryTitle || document.category || 'Vehicle Documentation'}
Reference Number:   ${document.referenceNumber || document.id}
Issuing Party:      ${document.issuingParty || document.uploaderName}
Vehicle Vin/Chassis:${activeTransaction.vehicle.chassisVin} (${activeTransaction.vehicle.year} ${activeTransaction.vehicle.make} ${activeTransaction.vehicle.model})
Transaction ID:     ${document.transactionId}

Verification Status:${document.verificationStatus.toUpperCase()}
Verification Date:  ${document.verifiedAt || 'Pending Verification'}
Verifier Authority: ${document.verifierName || 'AutoBid Compliance Inspection Terminal'}
Supported Milestone:${document.supportedMilestone || document.relatedPaymentMilestone || 'Not Applicable'}

File Spec:          ${document.fileName} (${document.fileSize})
Submission Date:    ${document.uploadedAt}
File Integrity Hash:${document.fileIntegrityHash || 'sha256-verified-tamper-sealed'}
Version:            ${document.version || 'v1.0'}

LEGAL INTEGRITY NOTICE:
This official digital record establishes file integrity and tamper detection for
Kenyan vehicle importation compliance. It is permanently catalogued in the
AutoBid Escrow client vault.
========================================================================`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = document.fileName || `${document.id}_OFFICIAL_RECORD.txt`;
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const copyHash = (hash: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(hash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2500);
    }
  };

  const integrityHash =
    document.fileIntegrityHash ||
    'sha256-8f9b7c2109481928374819284719283748192837019283746581928374659102';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white border border-slate-200/90 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header Bar (Deep Navy #0B1F33) */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-[#0B1F33] text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/10 text-white">
              <FileText className="w-5 h-5 text-[#00A6A6]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-[#00A6A6] uppercase tracking-wider font-mono">
                  {document.categoryTitle || 'Evidence Repository'}
                </span>
                <span className="text-white/40">·</span>
                <span className="text-[10px] font-mono text-white/70">
                  Ref: {document.referenceNumber || document.id}
                </span>
              </div>
              <h2 className="text-base font-bold text-white leading-tight mt-0.5">
                {document.documentName || document.documentType}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close document modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Vehicle Context Strip */}
        <div className="px-5 py-2.5 bg-[#F7F9FC] border-b border-slate-200 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[#64748B]">Vehicle Consignment:</span>
            <span className="font-bold text-[#0B1F33] font-mono">
              {activeTransaction.vehicle.year} {activeTransaction.vehicle.make} {activeTransaction.vehicle.model}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-[#64748B]">
              VIN: {activeTransaction.vehicle.chassisVin}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-[#64748B] font-mono">Tx ID: {document.transactionId}</span>
            {document.version && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#1677FF]/10 text-[#1677FF] border border-[#1677FF]/30 font-mono">
                {document.version}
              </span>
            )}
          </div>
        </div>

        {/* Sub-Tabs Navigation Inside Modal */}
        <div className="px-5 pt-3 pb-0 bg-white border-b border-slate-100 flex items-center gap-2 text-xs">
          <button
            onClick={() => setActiveTab('preview')}
            className={`pb-2.5 font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'preview'
                ? 'border-[#1677FF] text-[#1677FF]'
                : 'border-transparent text-[#64748B] hover:text-[#0B1F33]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Document Inspection</span>
          </button>

          <button
            onClick={() => setActiveTab('versions')}
            className={`pb-2.5 font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'versions'
                ? 'border-[#1677FF] text-[#1677FF]'
                : 'border-transparent text-[#64748B] hover:text-[#0B1F33]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Version History ({document.versions?.length || 1})</span>
          </button>

          <button
            onClick={() => setActiveTab('integrity')}
            className={`pb-2.5 font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'integrity'
                ? 'border-[#1677FF] text-[#1677FF]'
                : 'border-transparent text-[#64748B] hover:text-[#0B1F33]'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
            <span>File Integrity (SHA-256)</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          
          {/* TAB 1: DOCUMENT PREVIEW & SPEC */}
          {activeTab === 'preview' && (
            <div className="space-y-4">
              {/* Status Banner */}
              <div
                className={`p-3.5 rounded-xl border text-xs flex items-start gap-3 ${statusMeta.style}`}
              >
                {isVerified ? (
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                ) : isRejected ? (
                  <AlertCircle className="w-4 h-4 text-[#DC3545] shrink-0 mt-0.5" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <div className="font-bold uppercase tracking-wider flex items-center gap-2">
                    <span>{statusMeta.label}</span>
                    {document.verifiedAt && (
                      <span className="font-mono font-normal lowercase text-[11px]">
                        at {document.verifiedAt}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[#0B1F33] leading-relaxed">
                    {isVerified
                      ? `Verified by ${document.verifierName || 'AutoBid Operations'}. Authenticated against regulatory authority records.`
                      : isRejected
                      ? `Rejection Reason: ${document.rejectionReason || 'Document criteria not met.'}`
                      : isSubmitted
                      ? 'Document submitted. In queue for AutoBid compliance review.'
                      : isUnderVerification
                      ? 'Currently under multi-point regulatory and chassis verification check.'
                      : 'Scheduled upcoming regulatory document during importation lifecycle.'}
                  </p>
                </div>
              </div>

              {/* Linked Financial Milestone Banner */}
              {(document.supportedMilestone || document.relatedPaymentMilestone) && (
                <div className="p-3 bg-[#00A6A6]/10 rounded-xl border border-[#00A6A6]/30 text-xs flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[#0B1F33]">
                    <ShieldCheck className="w-4 h-4 text-[#00A6A6] shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#00A6A6] block">
                        Linked Financial Milestone Trigger
                      </span>
                      <span className="font-semibold text-xs">
                        {document.supportedMilestone || document.relatedPaymentMilestone}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white text-[#00A6A6] border border-[#00A6A6]/30 font-mono shrink-0">
                    Milestone Prerequisite
                  </span>
                </div>
              )}

              {/* Document Metadata Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F7F9FC] p-3.5 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-[#64748B] block text-[10px] font-medium">Issuing Party</span>
                  <span className="font-bold text-[#0B1F33] block truncate mt-0.5">
                    {document.issuingParty || 'Official Authority'}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block text-[10px] font-medium">Reference Number</span>
                  <span className="font-mono font-bold text-[#0B1F33] block truncate mt-0.5">
                    {document.referenceNumber || document.id}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block text-[10px] font-medium">Submission Date</span>
                  <span className="font-mono text-[#0B1F33] block truncate mt-0.5">
                    {document.submissionDate || document.uploadedAt}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block text-[10px] font-medium">File Specification</span>
                  <span className="font-mono text-[#0B1F33] block truncate mt-0.5">
                    {document.fileName} ({document.fileSize})
                  </span>
                </div>
              </div>

              {/* Authentic Certificate Preview Canvas */}
              <div className="bg-[#0B1F33] p-5 sm:p-6 rounded-2xl text-white relative font-mono text-xs space-y-3.5 shadow-sm border border-slate-800">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[#00A6A6]" />
                    <span className="font-bold tracking-wider uppercase text-white">
                      {document.documentName || document.documentType}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/10 text-[#00A6A6] border border-white/20">
                    AUTHENTIC DIGITAL RECORD
                  </span>
                </div>

                <div className="space-y-2 text-[11px] text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Transaction ID:</span>
                    <span className="text-[#00A6A6] font-bold font-mono">{document.transactionId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Vehicle Chassis / VIN:</span>
                    <span className="text-white font-bold font-mono">{activeTransaction.vehicle.chassisVin}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Issuing Entity:</span>
                    <span className="text-white">{document.issuingParty || 'Regulatory Authority'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Document Reference:</span>
                    <span className="text-white font-mono">{document.referenceNumber || document.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Consignee Importer:</span>
                    <span className="text-white font-semibold">Vin Kelyego c/o AutoBid Escrow Kenya Ltd</span>
                  </div>
                  {document.notes && (
                    <div className="pt-2 border-t border-white/10">
                      <span className="text-slate-400 block text-[10px] uppercase font-sans font-bold">
                        Inspection &amp; Regulatory Findings:
                      </span>
                      <p className="font-sans text-xs text-white/90 mt-1 leading-relaxed bg-white/5 p-2.5 rounded-lg border border-white/10">
                        "{document.notes}"
                      </p>
                    </div>
                  )}
                </div>

                {/* Security Seal & Cryptographic Seal Footer */}
                <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between text-[10px] text-slate-400 border-t border-white/10 gap-1.5">
                  <div className="flex items-center gap-1.5 font-mono">
                    <div className="w-2 h-2 rounded-full bg-[#16A34A]" />
                    <span className="truncate">
                      SHA256: {integrityHash.slice(0, 18)}...{integrityHash.slice(-8)}
                    </span>
                  </div>
                  <span className="text-slate-300 font-sans">
                    AutoBid Client Protected Vault
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VERSION HISTORY */}
          {activeTab === 'versions' && (
            <div className="space-y-3">
              <div className="p-3 bg-[#F7F9FC] rounded-xl border border-slate-200 text-xs text-[#64748B]">
                <strong className="text-[#0B1F33]">Version Preservation Policy:</strong> Revised documents do not silently overwrite previous records. All historical iterations are preserved chronologically with independent cryptographic timestamps.
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                {(document.versions && document.versions.length > 0 ? document.versions : [
                  {
                    version: document.version || 'v1.0',
                    fileName: document.fileName,
                    fileSize: document.fileSize,
                    uploadedAt: document.uploadedAt,
                    uploaderName: document.uploaderName,
                    status: document.verificationStatus,
                    fileIntegrityHash: integrityHash,
                    notes: document.notes || 'Original verified filing.',
                  }
                ]).map((ver, idx) => {
                  const verMeta = getStatusBadge(ver.status);
                  return (
                    <div key={idx} className="p-4 space-y-2 hover:bg-[#F7F9FC]/60 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-[#0B1F33] text-white">
                            {ver.version}
                          </span>
                          <span className="font-bold text-xs text-[#0B1F33]">{ver.fileName}</span>
                          <span className="text-[10px] text-[#64748B] font-mono">({ver.fileSize})</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${verMeta.style}`}>
                          {verMeta.label}
                        </span>
                      </div>

                      <div className="text-xs text-[#64748B] flex flex-wrap items-center gap-3">
                        <span>Uploaded by: <strong className="text-[#0B1F33]">{ver.uploaderName}</strong></span>
                        <span>Timestamp: <span className="font-mono text-[#0B1F33]">{ver.uploadedAt}</span></span>
                      </div>

                      {ver.rejectionReason && (
                        <div className="p-2 rounded bg-red-50 border border-red-200 text-red-700 text-xs">
                          <strong>Rejection Note:</strong> {ver.rejectionReason}
                        </div>
                      )}

                      {ver.notes && (
                        <p className="text-xs text-[#0B1F33] italic">"{ver.notes}"</p>
                      )}

                      <div className="text-[10px] font-mono text-[#64748B] bg-slate-50 p-1.5 rounded truncate">
                        Hash: {ver.fileIntegrityHash}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: FILE INTEGRITY HASH (SHA-256) */}
          {activeTab === 'integrity' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-blue-50/80 rounded-xl border border-blue-200 text-xs space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-[#1677FF]">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>Document Integrity Specification</span>
                </div>
                <p className="text-[#0B1F33] leading-relaxed">
                  Notice: This cryptographic hash establishes <strong>file integrity</strong> and proves that the file content has not been tampered with or modified since filing. A cryptographic hash must not be presented as proof that a document is authentic; statutory authenticity is established by official issuer verification stamps.
                </p>
              </div>

              <div className="p-4 bg-[#F7F9FC] rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0B1F33]">SHA-256 Hash Digest:</span>
                  <button
                    onClick={() => copyHash(integrityHash)}
                    className="text-[#1677FF] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {copiedHash ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                        <span className="text-[#16A34A]">Copied to Clipboard!</span>
                      </>
                    ) : (
                      <span>Copy Hash</span>
                    )}
                  </button>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-200 font-mono text-xs text-[#0B1F33] break-all select-all">
                  {integrityHash}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] text-[#64748B] block font-medium">Algorithmic Standard</span>
                  <span className="font-bold text-[#0B1F33] block mt-0.5">SHA-256 (FIPS 180-4)</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <span className="text-[10px] text-[#64748B] block font-medium">Seal Timestamp</span>
                  <span className="font-mono text-[#0B1F33] block mt-0.5">{document.uploadedAt}</span>
                </div>
              </div>
            </div>
          )}

          {/* AutoBid Verifier Action Controls (Visible to AutoBid Team or in demo inspection) */}
          {(role === 'autobid_team' || isUnderVerification) && (
            <div className="p-4 rounded-xl bg-[#0B1F33]/5 border border-[#0B1F33]/15 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0B1F33] uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#1677FF]" />
                  AutoBid Verifier Authority
                </span>
                <span className="text-[11px] text-[#64748B]">
                  Regulatory verification triggers financial milestone releases
                </span>
              </div>

              {!showRejectInput ? (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      verifyEvidence(document.id, true);
                      onClose();
                    }}
                    className="flex-1 py-2 px-4 bg-[#16A34A] hover:bg-[#16A34A]/90 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify &amp; Validate Regulatory Document</span>
                  </button>
                  <button
                    onClick={() => setShowRejectInput(true)}
                    className="py-2 px-4 bg-white hover:bg-red-50 text-[#DC3545] border border-[#DC3545]/30 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Reject with Reason
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Enter reason for rejection (e.g. illegible seal, mismatched chassis number)..."
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-[#0B1F33] placeholder-slate-400 focus:outline-none focus:border-[#DC3545]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setShowRejectInput(false)}
                      className="px-3 py-1.5 text-xs text-[#64748B] hover:text-[#0B1F33]"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        verifyEvidence(document.id, false, rejectReason || 'Document criteria not met.');
                        onClose();
                      }}
                      className="px-4 py-1.5 bg-[#DC3545] text-white text-xs font-bold rounded-xl hover:bg-[#DC3545]/90 cursor-pointer"
                    >
                      Confirm Rejection
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer Bar */}
        <div className="px-5 py-3 border-t border-slate-200 bg-[#F7F9FC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-[#64748B] text-[11px]">
            <Lock className="w-3.5 h-3.5 text-[#00A6A6]" />
            <span>Customer-Protected Record · Transaction {document.transactionId}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="px-3.5 py-1.5 bg-[#1677FF] hover:bg-[#1677FF]/90 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloadSuccess ? 'Downloaded!' : 'Download Official Record'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-white hover:bg-slate-100 text-[#0B1F33] border border-slate-200 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
