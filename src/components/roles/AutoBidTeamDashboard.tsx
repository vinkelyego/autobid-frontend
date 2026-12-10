import React, { useState, useEffect } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { Transaction2faModal } from '../common/Transaction2faModal';
import { EvidenceDocument } from '../../types';
import {
  KycQueueItem,
  fetchKycQueue,
  reviewUserKyc,
  fetchKycDocumentObjectUrl,
} from '../../lib/auth';
import {
  ShieldAlert,
  CheckCircle2,
  FileText,
  AlertTriangle,
  History,
  Lock,
  UserCheck,
  XCircle,
  Eye,
  Loader2,
} from 'lucide-react';

export const AutoBidTeamDashboard: React.FC = () => {
  const {
    transactions,
    activeTransaction,
    setActiveTransactionId,
    auditLogs,
    verifyEvidence,
    adminReleaseFinalHoldback,
  } = useTransaction();

  const [activeTab, setActiveTab] = useState<'evidence' | 'kyc' | 'transactions' | 'exceptions' | 'audit'>('evidence');
  const [selectedDoc, setSelectedDoc] = useState<EvidenceDocument | null>(null);
  const [kycQueue, setKycQueue] = useState<KycQueueItem[]>([]);
  const [kycLoading, setKycLoading] = useState(false);
  const [kycError, setKycError] = useState<string | null>(null);
  const [kycPreviewUrl, setKycPreviewUrl] = useState<{ url: string; title: string } | null>(null);
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [pending2faAction, setPending2faAction] = useState<
    | { type: 'VERIFY_MILESTONE'; docId: string; summary: string }
    | { type: 'FINAL_PAYOUT'; txId: string; summary: string; amountKes?: number }
    | null
  >(null);

  const loadKycQueue = () => {
    setKycLoading(true);
    setKycError(null);
    fetchKycQueue()
      .then((items) => setKycQueue(items))
      .catch((err) => setKycError(err.response?.data?.message || err.message || 'Unable to load KYC queue'))
      .finally(() => setKycLoading(false));
  };

  useEffect(() => {
    loadKycQueue();
  }, []);

  const pendingKycCount = kycQueue.filter((item) => item.user.kycStatus === 'PENDING_REVIEW').length;

  const handleOpenKycDoc = async (docId: string, title: string) => {
    try {
      const url = await fetchKycDocumentObjectUrl(docId);
      setKycPreviewUrl({ url, title });
    } catch {
      setKycError('Could not open encrypted KYC file preview.');
    }
  };

  const handleReviewKyc = async (userId: string, approved: boolean) => {
    try {
      setKycError(null);
      await reviewUserKyc(userId, approved, approved ? undefined : rejectReasons[userId] || 'ID image unclear');
      loadKycQueue();
    } catch (err: any) {
      setKycError(err.response?.data?.message || err.message || 'KYC review action failed.');
    }
  };

  // Filter evidence documents awaiting verification
  const allDocuments = transactions.flatMap((tx) => tx.evidenceDocuments);
  const pendingEvidence = allDocuments.filter((doc) => doc.verificationStatus === 'awaiting_verification');
  const verifiedEvidence = allDocuments.filter((doc) => doc.verificationStatus === 'verified');

  return (
    <div className="space-y-6">
      
      {/* Top Banner (Deep Navy Authority) */}
      <div className="rounded-2xl bg-[#0B1220] p-4 sm:p-6 text-white border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-[#0F9D8A] uppercase tracking-widest">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">AutoBid Central Operations &amp; Verifier Terminal</span>
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-white mt-1 leading-tight">
            Authoritative Evidence Verification &amp; Escrow Release
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Rule 21 Integrity: Only Admin authorizes fund releases after inspecting uploaded exporter, shipping line &amp; KRA evidence. Customers never release escrow funds directly.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="p-2.5 sm:p-3 bg-white/10 rounded-xl border border-white/20 text-xs text-left sm:text-right">
            <span className="text-slate-300 block text-[10px]">Pending Verifications</span>
            <span className="text-sm sm:text-base font-bold text-[#F59E0B] font-mono">
              {pendingEvidence.length} Action{pendingEvidence.length !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="p-2.5 sm:p-3 bg-white/10 rounded-xl border border-white/20 text-xs text-left sm:text-right">
            <span className="text-slate-300 block text-[10px]">Audit Trail Entries</span>
            <span className="text-sm sm:text-base font-bold text-[#0F9D8A] font-mono">
              {auditLogs.length} Events
            </span>
          </div>
        </div>
      </div>

      {/* Sub Tabs (Horizontally scrollable on narrow mobile screens) */}
      <div className="flex items-center gap-1.5 sm:gap-2 border-b border-slate-200 pb-2 text-xs overflow-x-auto no-scrollbar">
        {[
          { id: 'evidence', label: 'Evidence Queue', count: pendingEvidence.length, badge: pendingEvidence.length > 0 },
          { id: 'kyc', label: 'KYC Identity Queue', count: pendingKycCount, badge: pendingKycCount > 0 },
          { id: 'transactions', label: 'All Transactions', count: transactions.length },
          { id: 'exceptions', label: 'Exceptions & Stalling', count: 1 },
          { id: 'audit', label: 'Full Audit Trail', count: auditLogs.length },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#0F9D8A] text-white shadow-xs font-bold'
                  : 'text-slate-600 hover:text-[#0B1220] hover:bg-slate-100'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse" />
              )}
              {tab.count !== undefined && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 1. EVIDENCE VERIFICATION QUEUE (Section 21 & 22) */}
      {activeTab === 'evidence' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1220] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#0F9D8A]" />
                Pending Verification Queue ({pendingEvidence.length})
              </h2>
              <p className="text-xs text-[#374151]">
                Authorizing these evidence records unlocks milestone releases in the payment ledger.
              </p>
            </div>
          </div>

          {pendingEvidence.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 shadow-xs space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#16A34A] mx-auto" />
              <h4 className="text-sm font-bold text-[#0B1220]">All Submitted Evidence Has Been Verified</h4>
              <p className="text-xs text-slate-500">
                No documents are currently awaiting compliance review.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingEvidence.map((doc) => (
                <div
                  key={doc.id}
                  className="p-3.5 sm:p-5 rounded-2xl bg-white border border-[#F59E0B]/40 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 sm:p-2.5 rounded-xl bg-[#FEF3C7] text-[#B45309] shrink-0">
                      <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FEF3C7] text-[#B45309]">
                          Awaiting AutoBid Verification
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs font-mono text-slate-500 font-semibold">{doc.transactionId}</span>
                      </div>
                      <h3 className="text-sm font-bold text-[#0B1220] mt-1 break-words">{doc.documentType}</h3>
                      <p className="text-xs text-[#374151] mt-0.5 break-words">
                        File: <span className="font-mono text-slate-500 break-all">{doc.fileName}</span> · Uploaded by{' '}
                        <strong className="text-[#0B1220]">{doc.uploaderName}</strong> ({doc.responsibleParty.replace('_', ' ')})
                      </p>
                      {doc.notes && (
                        <p className="text-[11px] text-slate-500 mt-1 italic break-words">&quot;{doc.notes}&quot;</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => setSelectedDoc(doc)}
                      className="flex-1 sm:flex-none justify-center px-3.5 py-2 bg-[#F3F7F7] hover:bg-slate-200 text-[#0B1220] text-xs font-bold rounded-xl border border-slate-200 transition-colors"
                    >
                      Inspect Document
                    </button>
                    <button
                      onClick={() =>
                        setPending2faAction({
                          type: 'VERIFY_MILESTONE',
                          docId: doc.id,
                          summary: `Authorize milestone release for ${doc.documentType} (${doc.transactionId}).`,
                        })
                      }
                      className="flex-1 sm:flex-none justify-center px-4 py-2 bg-[#16A34A] hover:bg-[#15803d] text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Verify &amp; Release Milestone</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Recently Verified Records */}
          <div className="pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Recently Verified Evidence Records ({verifiedEvidence.length})
            </h3>
            <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 text-xs shadow-xs overflow-hidden">
              {verifiedEvidence.map((doc) => (
                <div key={doc.id} className="p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5 sm:mt-0" />
                    <div className="min-w-0">
                      <div className="font-bold text-[#0B1220] break-words">{doc.documentType}</div>
                      <div className="text-[11px] text-slate-500 font-mono break-all">
                        {doc.transactionId} · Verified by {doc.verifierName} on {doc.verifiedAt}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedDoc(doc)}
                    className="text-[#0F9D8A] hover:underline text-xs font-semibold self-start sm:self-auto shrink-0"
                  >
                    View Record →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 1B. FINTECH KYC IDENTITY QUEUE */}
      {activeTab === 'kyc' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0B1220] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#1677FF]" />
                Fintech KYC Identity Verification Queue ({pendingKycCount} Pending)
              </h2>
              <p className="text-xs text-[#374151]">
                Inspect National ID (front &amp; back) and live selfie against customer identity details before approving Tier-2 KYC.
              </p>
            </div>
            <button
              onClick={loadKycQueue}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Refresh Queue
            </button>
          </div>

          {kycError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
              {kycError}
            </div>
          )}

          {kycLoading ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#1677FF]" />
              <span>Loading encrypted KYC submissions...</span>
            </div>
          ) : kycQueue.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500 space-y-1">
              <CheckCircle2 className="w-7 h-7 text-[#16A34A] mx-auto" />
              <div className="font-bold text-[#0B1220] text-sm">No KYC Submissions Yet</div>
              <p>Customer ID Front, ID Back, and Selfie uploads will appear here for Compliance review.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {kycQueue.map(({ user, documents }) => (
                <div
                  key={user.id}
                  className="p-3.5 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#0B1220]">{user.fullName}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                            user.kycApproved
                              ? 'bg-[#16A34A]/15 text-[#16A34A]'
                              : user.kycStatus === 'REJECTED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-[#1677FF]/10 text-[#1677FF]'
                          }`}
                        >
                          {user.kycStatus || (user.kycApproved ? 'APPROVED' : 'PENDING_REVIEW')}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 mt-1 flex flex-wrap gap-x-3 gap-y-1 font-mono">
                        <span>ID: <strong className="text-[#0B1220]">{user.nationalId || 'N/A'}</strong></span>
                        <span>Phone: {user.phone}</span>
                        <span>Address: {user.address || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-3 rounded-xl bg-[#F7F9FC] border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[#0B1F33] truncate">
                            {doc.documentType.replace('KYC_', '').replace('_', ' ')}
                          </div>
                          <div className="text-[10px] text-slate-500 font-mono truncate">
                            SHA256: {doc.sha256 ? `${doc.sha256.slice(0, 12)}...` : 'verified'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenKycDoc(doc.id, `${user.fullName} — ${doc.documentType}`)}
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#1677FF] text-[#1677FF] font-bold text-[11px] flex items-center gap-1 shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                    <input
                      type="text"
                      placeholder="Optional rejection reason..."
                      value={rejectReasons[user.id] || ''}
                      onChange={(e) =>
                        setRejectReasons((prev) => ({ ...prev, [user.id]: e.target.value }))
                      }
                      className="flex-1 bg-[#F7F9FC] border border-slate-200 rounded-xl px-3 py-2 text-xs text-[#0B1220]"
                    />
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleReviewKyc(user.id, false)}
                        className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewKyc(user.id, true)}
                        className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803d] text-white text-xs font-bold flex items-center justify-center gap-1 shadow-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve KYC</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. TRANSACTIONS OVERVIEW */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0B1220]">Active Vehicle Consignments</h2>
            <span className="text-xs text-slate-500 font-mono">Multi-Party Pipeline</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {transactions.map((t) => (
              <div
                key={t.id}
                className="p-3.5 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4 min-w-0"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-mono font-bold text-[#0F9D8A]">{t.id}</span>
                    <h3 className="text-sm sm:text-base font-bold text-[#0B1220] mt-0.5 break-words">
                      {t.vehicle.year} {t.vehicle.make} {t.vehicle.model}
                    </h3>
                    <div className="text-xs text-[#374151] break-words">
                      Customer: {t.customerName} ({t.customerPhone})
                    </div>
                  </div>
                  <span className="px-2 py-1 rounded-xl bg-[#E6F5F2] border border-[#0F9D8A]/20 text-[10px] sm:text-xs font-mono font-bold text-[#0F9D8A] shrink-0">
                    {t.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="p-3 sm:p-3.5 bg-[#F3F7F7] rounded-xl border border-slate-200 text-xs space-y-1.5">
                  <div className="flex justify-between gap-2 text-[#374151]">
                    <span>Active Responsible Party:</span>
                    <span className="font-semibold text-[#0B1220] capitalize text-right">{t.activeResponsibleParty.replace('_', ' ')}</span>
                  </div>
                  <div className="flex justify-between gap-2 text-[#374151]">
                    <span>Total Landed Escrow:</span>
                    <span className="font-mono font-bold text-[#0B1220] text-right">
                      KES {t.totalAgreedLandedCostKes.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 text-[#374151]">
                    <span>Verified Documents:</span>
                    <span className="text-[#16A34A] font-semibold text-right">{t.evidenceDocuments.length} Verified ✓</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <button
                    onClick={() => setActiveTransactionId(t.id)}
                    className="flex-1 py-2.5 px-3 bg-[#0F9D8A] hover:bg-[#0C7F6F] text-white text-xs font-bold rounded-xl transition-colors shadow-xs"
                  >
                    Select as Active Consignment
                  </button>
                  {t.status === 'DELIVERED' && (
                    <button
                      onClick={() =>
                        setPending2faAction({
                          type: 'FINAL_PAYOUT',
                          txId: t.id,
                          summary: `Authorize final 5% holdback payout for ${t.vehicle.year} ${t.vehicle.make} ${t.vehicle.model} (${t.id}).`,
                          amountKes: Math.round(t.totalAgreedLandedCostKes * 0.05),
                        })
                      }
                      className="flex-1 py-2.5 px-3 bg-[#16A34A] hover:bg-[#15803d] text-white text-xs font-bold rounded-xl transition-colors shadow-xs"
                    >
                      Authorize Final 5% Payout
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. EXCEPTIONS & STALLING (Section 50) */}
      {activeTab === 'exceptions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1220] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
                Section 50: Exception Handling & Stalling Management
              </h2>
              <p className="text-xs text-slate-500">
                Track bottlenecks, duty discrepancies, shipping delays and document compliance stalls.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#F59E0B]/40 shadow-xs space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FEF3C7] text-[#B45309]">
                  ACTION REQUIRED · KRA CLEARANCE
                </span>
                <span className="text-xs font-mono text-slate-500 font-semibold">TX-2026-9044</span>
              </div>
              <span className="text-xs text-[#B45309] font-mono font-bold">Deadline: Tomorrow 16:00 EAT</span>
            </div>

            <h3 className="text-sm font-bold text-[#0B1220]">
              2023 Prado TX: Customs Assessment Duty Payment Settlement
            </h3>
            <p className="text-xs text-[#374151] leading-relaxed">
              Status: <strong className="text-[#0B1220]">Awaiting Customer Confirmation</strong> → Responsible Party: <strong className="text-[#0B1220]">Customer (Vin Kelyego) & Clearing Agent</strong> → Required Action: Settle assessed statutory duty receipt in Simba/iCMS to release port gate pass.
            </p>

            <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs">
              <span className="text-slate-500">Stalled duration: 4 hours (Threshold: 48h before auto-escalation)</span>
              <button
                onClick={() => setActiveTransactionId('TX-2026-9044')}
                className="text-[#0F9D8A] hover:underline font-bold"
              >
                Inspect Prado TX Consignment →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. FULL AUDIT TRAIL (Section 61) */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1220] flex items-center gap-2">
                <History className="w-4 h-4 text-[#0F9D8A]" />
                Section 61: Cryptographic Transaction Audit Trail
              </h2>
              <p className="text-xs text-slate-500">
                Immutable record of every status transition, document verification, and escrow payment authorization.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 text-xs shadow-xs overflow-hidden">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-[#F3F7F7] border border-slate-200 text-[#0B1220] capitalize">
                      {log.role.replace('_', ' ')}
                    </span>
                    <span className="font-semibold text-[#0B1220]">{log.user}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-slate-400 font-mono text-[11px]">{log.timestamp}</span>
                  </div>
                  <h4 className="text-xs font-bold text-[#0B1220] mt-1">{log.action}</h4>
                  <p className="text-[11px] text-[#374151] mt-0.5">{log.details}</p>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <span className="text-[10px] font-mono text-slate-400 block">Transaction: {log.transactionId}</span>
                  <span className="text-[10px] font-mono text-[#0F9D8A] font-semibold">Ledger Hash: #{log.id.slice(-8)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {selectedDoc && (
        <DocumentViewerModal
          document={selectedDoc}
          onClose={() => setSelectedDoc(null)}
        />
      )}

      {/* Encrypted KYC File Preview Modal */}
      {kycPreviewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-4 sm:p-5 space-y-3 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-sm font-bold text-[#0B1220] truncate">{kycPreviewUrl.title}</h3>
              <button
                onClick={() => {
                  URL.revokeObjectURL(kycPreviewUrl.url);
                  setKycPreviewUrl(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
              >
                Close
              </button>
            </div>
            <div className="max-h-[70vh] overflow-auto bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-center p-2">
              <img
                src={kycPreviewUrl.url}
                alt={kycPreviewUrl.title}
                className="max-w-full max-h-[65vh] object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      <Transaction2faModal
        isOpen={Boolean(pending2faAction)}
        action={pending2faAction?.type || 'ADMIN_DISBURSEMENT'}
        title={
          pending2faAction?.type === 'FINAL_PAYOUT'
            ? 'Authorize Final 5% Payout'
            : 'Verify & Release Milestone'
        }
        summary={pending2faAction?.summary || ''}
        amountLabel={
          pending2faAction?.type === 'FINAL_PAYOUT' && pending2faAction.amountKes
            ? `KES ${pending2faAction.amountKes.toLocaleString()}`
            : undefined
        }
        amountKes={
          pending2faAction?.type === 'FINAL_PAYOUT' ? pending2faAction.amountKes : undefined
        }
        onClose={() => setPending2faAction(null)}
        onVerified={() => {
          if (!pending2faAction) return;
          if (pending2faAction.type === 'VERIFY_MILESTONE') {
            verifyEvidence(pending2faAction.docId, true);
          } else {
            adminReleaseFinalHoldback(pending2faAction.txId);
          }
          setPending2faAction(null);
        }}
      />
    </div>
  );
};
