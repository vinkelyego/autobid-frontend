import React, { useState } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { EvidenceDocument, PaymentState, DocumentCategory, DocumentStatus } from '../../types';
import { CHRONOLOGICAL_SECTIONS } from '../../data/mockDocuments';
import {
  AlertTriangle,
  FileText,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Truck,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Clock,
  Lock,
  Filter,
  Download,
  History,
  Hash,
  AlertCircle,
  Building,
  Check,
  Eye,
} from 'lucide-react';

export const MyAutoBidView: React.FC = () => {
  const {
    transactions,
    activeTransaction,
    activeTransactionId,
    setActiveTransactionId,
    setCustomerTab,
    currentUser,
  } = useTransaction();

  const [activeSubTab, setActiveSubTab] = useState<
    'actions' | 'payments' | 'documents' | 'consignments'
  >('actions');

  const [selectedDoc, setSelectedDoc] = useState<EvidenceDocument | null>(null);
  const [expandedEntryId, setExpandedEntryId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory | 'all'>('all');

  // Collect all verified documents across transactions
  const allDocuments = transactions.flatMap((tx) => tx.evidenceDocuments);

  // Master Financial Summary derived from activeTransaction masterLedger
  const totalAgreedLandedCost = activeTransaction.totalAgreedLandedCostKes;

  // Funds Released: Amount actually transferred to authorised beneficiaries
  const fundsReleased = activeTransaction.masterLedger
    .filter((entry) => entry.state === 'Released')
    .reduce((sum, entry) => sum + entry.amountKes, 0);

  // Funds Protected: Amount currently held under protected-funds arrangement
  const fundsProtected = activeTransaction.masterLedger
    .filter((entry) =>
      [
        'Received & Protected',
        'Milestone Verified',
        'Release Authorised',
        'Awaiting Evidence',
        'On Hold',
        'Protected',
      ].includes(entry.state)
    )
    .reduce((sum, entry) => sum + entry.amountKes, 0);

  // Outstanding: Amount still awaiting customer payment
  const fundsOutstanding = activeTransaction.masterLedger
    .filter((entry) =>
      ['Awaiting Payment', 'Payment Processing'].includes(entry.state)
    )
    .reduce((sum, entry) => sum + entry.amountKes, 0);

  // Percentage proportion of total funds actually released
  const releasedPercentage = totalAgreedLandedCost > 0
    ? Math.round((fundsReleased / totalAgreedLandedCost) * 100)
    : 0;

  const protectedPercentage = totalAgreedLandedCost > 0
    ? Math.round((fundsProtected / totalAgreedLandedCost) * 100)
    : 0;

  const outstandingPercentage = totalAgreedLandedCost > 0
    ? Math.round((fundsOutstanding / totalAgreedLandedCost) * 100)
    : 0;

  // Contextual navigation to Evidence & Documents without duplicating documents in Payments
  const handleViewEvidence = (evidenceRefId?: string, stageName?: string) => {
    let doc = evidenceRefId ? activeTransaction.evidenceDocuments.find((d) => d.id === evidenceRefId) : undefined;
    if (!doc && stageName) {
      doc = activeTransaction.evidenceDocuments.find((d) =>
        d.relatedPaymentMilestone?.toLowerCase().includes(stageName.toLowerCase().slice(0, 10)) ||
        d.supportedMilestone?.toLowerCase().includes(stageName.toLowerCase().slice(0, 10)) ||
        (d.milestoneKey && stageName.toLowerCase().includes(d.milestoneKey.replace('_', ' ')))
      );
    }
    setActiveSubTab('documents');
    if (doc) {
      if (doc.category) {
        setSelectedCategory(doc.category);
      }
      setSelectedDoc(doc);
    }
  };

  const handleDownloadDoc = (e: React.MouseEvent, doc: EvidenceDocument) => {
    e.stopPropagation();
    const manifest = `================================================================================
AUTOBID VEHICLE EVIDENCE & REGULATORY REPOSITORY
================================================================================
VEHICLE & TRANSACTION DETAILS
Vehicle Transaction ID: ${doc.transactionId}
Vehicle: ${activeTransaction.vehicle.year} ${activeTransaction.vehicle.make} ${activeTransaction.vehicle.model}
Chassis / VIN: ${activeTransaction.vehicle.chassisVin}
Lot Number: ${activeTransaction.vehicle.lotNumber}

DOCUMENT INFORMATION
Document Title: ${doc.documentName || doc.documentType}
Document Category: ${doc.categoryTitle || doc.category}
Official Reference No: ${doc.referenceNumber || 'N/A'}
Issuing Authority / Party: ${doc.issuingParty || 'AutoBid Logistics'}
Submission Date: ${doc.submissionDate || doc.uploadedAt}
Current Status: ${doc.verificationStatus}
Version: ${doc.version || 'v1.0'}
File Name: ${doc.fileName}
File Size: ${doc.fileSize}
Supported Milestone: ${doc.supportedMilestone || 'N/A'}

VERIFICATION DETAILS
Verified Date: ${doc.verifiedAt || 'Pending'}
Verified By: ${doc.verifierName || 'Pending'}
Rejection Reason: ${doc.rejectionReason || 'None'}

CRYPTOGRAPHIC INTEGRITY RECORD
Algorithm: SHA-256
Digest Hash: ${doc.fileIntegrityHash || 'N/A'}
Integrity Status: VERIFIED & TAMPER-SEALED
Disclaimer: The SHA-256 cryptographic hash certifies file integrity and tamper detection; it does not constitute a statutory endorsement or replace official registry lookups.
================================================================================
Issued by AutoBid Custody & Evidence Engine
Generated: ${new Date().toUTCString()}
`;
    const blob = new Blob([manifest], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(doc.fileName || 'document').replace(/\.[^/.]+$/, '')}_record.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getPaymentStateBadge = (state: PaymentState) => {
    switch (state) {
      case 'Released':
        return {
          badgeStyle: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30',
          dotStyle: 'bg-[#16A34A]',
          label: 'Released',
        };
      case 'Milestone Verified':
        return {
          badgeStyle: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30 font-bold',
          dotStyle: 'bg-[#16A34A]',
          label: 'Milestone Verified',
        };
      case 'Release Authorised':
        return {
          badgeStyle: 'bg-[#F59E0B]/10 text-[#D97706] border-[#F59E0B]/30 font-bold',
          dotStyle: 'bg-[#F59E0B]',
          label: 'Release Authorised',
        };
      case 'Received & Protected':
      case 'Protected':
        return {
          badgeStyle: 'bg-[#00A6A6]/10 text-[#00A6A6] border-[#00A6A6]/30',
          dotStyle: 'bg-[#00A6A6]',
          label: 'Received & Protected',
        };
      case 'Payment Processing':
        return {
          badgeStyle: 'bg-[#1677FF]/10 text-[#1677FF] border-[#1677FF]/30',
          dotStyle: 'bg-[#1677FF]',
          label: 'Payment Processing',
        };
      case 'Awaiting Evidence':
      case 'Under Verification':
        return {
          badgeStyle: 'bg-[#F59E0B]/10 text-[#D97706] border-[#F59E0B]/30',
          dotStyle: 'bg-[#F59E0B]',
          label: 'Awaiting Evidence',
        };
      case 'Awaiting Payment':
      case 'Pending':
        return {
          badgeStyle: 'bg-slate-100 text-[#64748B] border-slate-300',
          dotStyle: 'bg-slate-400',
          label: 'Awaiting Payment',
        };
      case 'On Hold':
      case 'Held':
      case 'Disputed':
      case 'Rejected':
        return {
          badgeStyle: 'bg-[#DC3545]/10 text-[#DC3545] border-[#DC3545]/30',
          dotStyle: 'bg-[#DC3545]',
          label: 'On Hold',
        };
      case 'Refund Processing':
        return {
          badgeStyle: 'bg-[#F59E0B]/10 text-[#D97706] border-[#F59E0B]/30',
          dotStyle: 'bg-[#F59E0B]',
          label: 'Refund Processing',
        };
      case 'Refunded':
        return {
          badgeStyle: 'bg-slate-100 text-[#64748B] border-slate-300 line-through',
          dotStyle: 'bg-slate-400',
          label: 'Refunded',
        };
      default:
        return {
          badgeStyle: 'bg-[#F7F9FC] text-[#64748B] border-slate-200',
          dotStyle: 'bg-slate-400',
          label: state,
        };
    }
  };

  const getDocStatusBadge = (status: DocumentStatus) => {
    switch (status) {
      case 'Verified':
      case 'verified':
        return {
          badgeStyle: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30',
          dotStyle: 'bg-[#16A34A]',
          label: 'VERIFIED ✓',
        };
      case 'Under Verification':
      case 'awaiting_verification':
        return {
          badgeStyle: 'bg-[#F59E0B]/10 text-[#D97706] border-[#F59E0B]/30',
          dotStyle: 'bg-[#F59E0B]',
          label: 'UNDER VERIFICATION',
        };
      case 'Submitted':
        return {
          badgeStyle: 'bg-[#1677FF]/10 text-[#1677FF] border-[#1677FF]/30',
          dotStyle: 'bg-[#1677FF]',
          label: 'SUBMITTED',
        };
      case 'Awaiting Submission':
        return {
          badgeStyle: 'bg-slate-100 text-[#64748B] border-slate-300',
          dotStyle: 'bg-slate-400',
          label: 'AWAITING SUBMISSION',
        };
      case 'Rejected':
      case 'rejected':
        return {
          badgeStyle: 'bg-[#DC3545]/10 text-[#DC3545] border-[#DC3545]/30',
          dotStyle: 'bg-[#DC3545]',
          label: 'REJECTED',
        };
      case 'Superseded':
        return {
          badgeStyle: 'bg-slate-100 text-[#64748B] border-slate-300 line-through',
          dotStyle: 'bg-slate-400',
          label: 'SUPERSEDED',
        };
      default:
        return {
          badgeStyle: 'bg-slate-100 text-[#64748B] border-slate-200',
          dotStyle: 'bg-slate-400',
          label: status,
        };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Profile Summary Header: White Card (#FFFFFF) with Navy Authority (#0B1F33) */}
      <div className="rounded-2xl bg-white p-3.5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#0B1F33] flex items-center justify-center text-sm sm:text-base font-extrabold text-white shadow-xs shrink-0">
            {(currentUser?.fullName || 'AB')
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-[#0B1F33] truncate">
                {currentUser?.fullName || 'AutoBid Member'}
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30 font-mono">
                {currentUser?.kycApproved ? 'KYC Verified ✓' : 'KYC Active'}
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5 truncate">
              {currentUser?.nationalId ? `ID: ${currentUser.nationalId}` : currentUser?.phone || 'Guest Preview'} · Hub: {currentUser?.deliveryHub || 'Nairobi (Kilimani Hub)'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3">
          {/* Active Consignments Metric Box */}
          <div className="p-2.5 sm:p-3 bg-[#F7F9FC] rounded-xl border border-slate-200 text-xs text-left sm:text-right shadow-xs">
            <span className="text-[#64748B] block text-[10px] font-medium">Active Consignments</span>
            <span className="text-sm sm:text-base font-bold text-[#0B1F33] font-mono">{transactions.length} Vehicles</span>
          </div>

          {/* Protected Escrow Metric Box: Teal #00A6A6 Active Progress */}
          <div className="p-2.5 sm:p-3 bg-[#00A6A6]/10 rounded-xl border border-[#00A6A6]/30 text-xs text-left sm:text-right shadow-xs">
            <span className="text-[#00A6A6] block text-[10px] font-bold">Protected Escrow</span>
            <span className="text-sm sm:text-base font-bold text-[#00A6A6] font-mono">
              KES {fundsProtected.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Sub Tabs Navigation Bar: White Card Surface (#FFFFFF) */}
      <div className="bg-white p-1.5 sm:p-2 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-1.5 sm:gap-2 overflow-x-auto text-xs">
        {[
          {
            id: 'actions' as const,
            label: 'Action Centre',
            icon: AlertTriangle,
            badge: activeTransaction.requiresCustomerAction,
            count: activeTransaction.requiresCustomerAction ? 1 : undefined,
            activeStyle: 'bg-[#F59E0B] text-white shadow-xs font-bold border border-[#F59E0B]',
            activeIconStyle: 'text-white',
            activeBadgeStyle: 'bg-white/25 text-white',
            inactiveStyle: 'text-[#64748B] hover:text-[#D97706] hover:bg-[#F59E0B]/10 border border-transparent',
            inactiveIconStyle: 'text-[#F59E0B]',
            inactiveBadgeStyle: 'bg-[#F59E0B]/15 text-[#D97706]',
          },
          {
            id: 'consignments' as const,
            label: 'My Consignments',
            icon: Truck,
            count: transactions.length,
            activeStyle: 'bg-[#00A6A6] text-white shadow-xs font-bold border border-[#00A6A6]',
            activeIconStyle: 'text-white',
            activeBadgeStyle: 'bg-white/25 text-white',
            inactiveStyle: 'text-[#64748B] hover:text-[#00A6A6] hover:bg-[#00A6A6]/10 border border-transparent',
            inactiveIconStyle: 'text-[#00A6A6]',
            inactiveBadgeStyle: 'bg-[#F7F9FC] text-[#64748B]',
          },
          {
            id: 'payments' as const,
            label: 'Payments & Transactions',
            icon: CreditCard,
            count: activeTransaction.masterLedger.length,
            activeStyle: 'bg-[#16A34A] text-white shadow-xs font-bold border border-[#16A34A]',
            activeIconStyle: 'text-white',
            activeBadgeStyle: 'bg-white/25 text-white',
            inactiveStyle: 'text-[#64748B] hover:text-[#16A34A] hover:bg-[#16A34A]/10 border border-transparent',
            inactiveIconStyle: 'text-[#16A34A]',
            inactiveBadgeStyle: 'bg-[#F7F9FC] text-[#64748B]',
          },
          {
            id: 'documents' as const,
            label: 'Evidence & Documents',
            icon: FileText,
            count: activeTransaction.evidenceDocuments.length,
            activeStyle: 'bg-[#1677FF] text-white shadow-xs font-bold border border-[#1677FF]',
            activeIconStyle: 'text-white',
            activeBadgeStyle: 'bg-white/25 text-white',
            inactiveStyle: 'text-[#64748B] hover:text-[#1677FF] hover:bg-[#1677FF]/10 border border-transparent',
            inactiveIconStyle: 'text-[#1677FF]',
            inactiveBadgeStyle: 'bg-[#F7F9FC] text-[#64748B]',
          },
        ].map((tab) => {
          const isActive = activeSubTab === tab.id;
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`group flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                isActive ? tab.activeStyle : tab.inactiveStyle
              }`}
            >
              <IconComponent
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? tab.activeIconStyle : tab.inactiveIconStyle
                }`}
              />
              <span className="font-semibold">{tab.label}</span>
              {tab.badge && (
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    isActive ? 'bg-white animate-pulse' : 'bg-[#F59E0B] animate-pulse'
                  }`}
                />
              )}
              {tab.count !== undefined && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold shrink-0 transition-colors ${
                    isActive ? tab.activeBadgeStyle : tab.inactiveBadgeStyle
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 1. CUSTOMER ACTION CENTRE */}
      {activeSubTab === 'actions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1F33] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
                Customer Action Centre
              </h2>
              <p className="text-xs text-[#64748B]">
                Critical tasks requiring your decision or confirmation to advance importation milestones.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {/* Action 1: Amber Alert Card: Attention Required (#F59E0B) with Electric Blue Action (#1677FF) */}
            <div className="p-5 rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/40 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#F59E0B]/20 text-[#D97706] shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                      Payment & Customs Confirmation
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs text-[#64748B] font-mono font-medium">TX-2026-9044</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0B1F33] mt-0.5">
                    Review KRA Customs Assessment for 2023 Prado TX
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1 max-w-xl leading-relaxed">
                    KRA has issued the assessment for Entry C17B. Authorize AutoBid to release the 40% clearing fee and settle statutory duty to commence port gate pass processing.
                  </p>
                </div>
              </div>

              {/* Primary Action Button: Electric Blue (#1677FF) */}
              <button
                onClick={() => setCustomerTab('journey')}
                className="px-4 py-2.5 bg-[#1677FF] hover:bg-[#1677FF]/90 text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 shrink-0 shadow-xs cursor-pointer ring-2 ring-[#1677FF]/30"
              >
                <span>Authorize & Advance</span>
                <ArrowRight className="w-3.5 h-3.5 text-white" />
              </button>
            </div>

            {/* Action 2: Completed / Verified Action (#16A34A Green) */}
            <div className="p-4 rounded-xl bg-white border border-slate-200/90 flex items-center justify-between text-xs text-[#64748B] shadow-xs">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                <span className="font-semibold text-[#0B1F33]">KYC & KRA PIN Registration Verified by AutoBid Compliance</span>
              </div>
              <span className="text-[11px] font-mono text-[#16A34A] font-bold bg-[#16A34A]/10 border border-[#16A34A]/30 px-2.5 py-0.5 rounded">✓ Compliant</span>
            </div>

            {/* Action 3: Completed / Verified Action (#16A34A Green) */}
            <div className="p-4 rounded-xl bg-white border border-slate-200/90 flex items-center justify-between text-xs text-[#64748B] shadow-xs">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                <span className="font-semibold text-[#0B1F33]">Nairobi Kilimani Delivery Destination Pin & Contact Registered</span>
              </div>
              <span className="text-[11px] font-mono text-[#16A34A] font-bold bg-[#16A34A]/10 border border-[#16A34A]/30 px-2.5 py-0.5 rounded">✓ Confirmed</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. PAYMENTS & TRANSACTIONS */}
      {activeSubTab === 'payments' && (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-[#0B1F33] text-white">
                  <CreditCard className="w-4 h-4 text-[#16A34A]" />
                </div>
                <h2 className="text-base font-bold text-[#0B1F33]">
                  Master Payment &amp; Protected Funds Ledger
                </h2>
              </div>
              <p className="text-xs text-[#64748B] mt-0.5">
                Funds are held in client trust escrow and released strictly upon verified milestone evidence in accordance with AutoBid protective regulations.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#64748B] font-mono">Consignment:</span>
              <span className="text-xs font-bold text-[#0B1F33] bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-xs font-mono">
                {activeTransaction.vehicle.year} {activeTransaction.vehicle.make} {activeTransaction.vehicle.model}
              </span>
            </div>
          </div>

          {/* 1. FINANCIAL SUMMARY: FOUR SUMMARY CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Card 1: Total Agreed Landed Cost */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">
                    Total Agreed Landed Cost
                  </span>
                  <div className="mt-1 text-lg font-extrabold text-[#0B1F33] font-mono">
                    KES {totalAgreedLandedCost.toLocaleString()}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#0B1F33]/5 text-[#0B1F33] border border-[#0B1F33]/15 font-mono">
                  100% Value
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span>Agreed Transaction Value</span>
                <span className="font-mono font-semibold text-[#0B1F33]">1 Vehicle Contract</span>
              </p>
            </div>

            {/* Card 2: Funds Released */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">
                    Funds Released
                  </span>
                  <div className="mt-1 text-lg font-extrabold text-[#16A34A] font-mono">
                    KES {fundsReleased.toLocaleString()}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30 font-mono flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  {releasedPercentage}% Released
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span>Transferred to Beneficiaries</span>
                <span className="font-mono font-semibold text-[#16A34A]">{releasedPercentage}% of Total</span>
              </p>
            </div>

            {/* Card 3: Funds Protected */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">
                    Funds Protected
                  </span>
                  <div className="mt-1 text-lg font-extrabold text-[#00A6A6] font-mono">
                    KES {fundsProtected.toLocaleString()}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#00A6A6]/10 text-[#00A6A6] border border-[#00A6A6]/30 font-mono flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  {protectedPercentage}% in Trust
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span>Held Under Escrow Accord</span>
                <span className="font-mono font-semibold text-[#00A6A6]">{protectedPercentage}% Protected</span>
              </p>
            </div>

            {/* Card 4: Outstanding */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block">
                    Outstanding
                  </span>
                  <div
                    className={`mt-1 text-lg font-extrabold font-mono ${
                      fundsOutstanding > 0 ? 'text-[#F59E0B]' : 'text-[#64748B]'
                    }`}
                  >
                    KES {fundsOutstanding.toLocaleString()}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                    fundsOutstanding === 0
                      ? 'bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30'
                      : 'bg-[#F59E0B]/10 text-[#D97706] border border-[#F59E0B]/30'
                  }`}
                >
                  {fundsOutstanding === 0 ? 'Fully Funded ✓' : `${outstandingPercentage}% Pending`}
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span>Awaiting Customer Payment</span>
                <span className="font-mono font-semibold text-[#64748B]">
                  {fundsOutstanding === 0 ? '0 Shillings' : `KES ${fundsOutstanding.toLocaleString()}`}
                </span>
              </p>
            </div>
          </div>

          {/* Percentage Proportion Indicator Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#0B1F33] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                Transaction Fund Allocation &amp; Release Proportion
              </span>
              <span className="font-mono font-bold text-[#0B1F33]">
                {releasedPercentage}% Released · {protectedPercentage}% Protected in Escrow
              </span>
            </div>

            {/* Multi-segment progress bar */}
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex p-0.5 border border-slate-200/80">
              <div
                style={{ width: `${releasedPercentage}%` }}
                className="h-full bg-[#16A34A] rounded-full transition-all duration-500"
                title={`Funds Released: ${releasedPercentage}%`}
              />
              <div
                style={{ width: `${protectedPercentage}%` }}
                className="h-full bg-[#00A6A6] ml-0.5 rounded-full transition-all duration-500"
                title={`Funds Protected in Trust Escrow: ${protectedPercentage}%`}
              />
              {fundsOutstanding > 0 && (
                <div
                  style={{ width: `${outstandingPercentage}%` }}
                  className="h-full bg-[#F59E0B] ml-0.5 rounded-full transition-all duration-500"
                  title={`Outstanding Customer Balance: ${outstandingPercentage}%`}
                />
              )}
            </div>

            {/* Proportion legend */}
            <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-[#64748B]">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
                <span>
                  Funds Released:{' '}
                  <strong className="text-[#0B1F33] font-mono">
                    KES {fundsReleased.toLocaleString()} ({releasedPercentage}%)
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#00A6A6]" />
                <span>
                  Protected in Trust Escrow:{' '}
                  <strong className="text-[#0B1F33] font-mono">
                    KES {fundsProtected.toLocaleString()} ({protectedPercentage}%)
                  </strong>
                </span>
              </div>
              {fundsOutstanding > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                  <span>
                    Awaiting Payment:{' '}
                    <strong className="text-[#D97706] font-mono">
                      KES {fundsOutstanding.toLocaleString()} ({outstandingPercentage}%)
                    </strong>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 2. SIX-STAGE MILESTONE LEDGER */}
          <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden text-xs shadow-xs">
            {/* Table Header */}
            <div className="grid grid-cols-12 px-4 py-3 bg-[#F7F9FC] font-bold text-[#64748B] uppercase tracking-wider text-[10px] border-b border-slate-200">
              <div className="col-span-4 flex items-center gap-2">
                <span>Milestone Stage &amp; Allocation</span>
              </div>
              <div className="col-span-3 text-right">KES Amount</div>
              <div className="col-span-3 text-center">Financial Status</div>
              <div className="col-span-2 text-right">Beneficiary &amp; Detail</div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-slate-100">
              {activeTransaction.masterLedger.map((entry) => {
                const statusMeta = getPaymentStateBadge(entry.state);
                const isExpanded = expandedEntryId === entry.id;

                return (
                  <div key={entry.id} className="transition-colors">
                    {/* Main Row */}
                    <div
                      onClick={() =>
                        setExpandedEntryId(isExpanded ? null : entry.id)
                      }
                      className={`grid grid-cols-12 px-4 py-3.5 items-center cursor-pointer transition-colors ${
                        isExpanded
                          ? 'bg-[#F7F9FC]'
                          : 'hover:bg-[#F7F9FC]/60'
                      }`}
                    >
                      {/* Column 1: Stage & Allocation */}
                      <div className="col-span-4 pr-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={isExpanded ? 'Collapse milestone details' : 'Expand milestone details'}
                            className="p-1 rounded hover:bg-slate-200/60 text-[#64748B] transition-colors shrink-0"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5 text-[#0B1F33]" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <div>
                            <span className="font-bold text-[#0B1F33] block leading-snug">
                              {entry.stageName}
                            </span>
                            <span className="text-[10px] text-[#64748B] font-mono block mt-0.5">
                              {entry.allocationPercentage}% of landed cost · {entry.releaseReference || 'Protected Escrow'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Column 2: KES Amount & JPY */}
                      <div className="col-span-3 text-right">
                        <span className="font-mono font-bold text-[#0B1F33] text-sm block">
                          KES {entry.amountKes.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-[#64748B] block font-mono">
                          (¥{entry.amountJpy?.toLocaleString()})
                        </span>
                      </div>

                      {/* Column 3: Standardised Financial Status */}
                      <div className="col-span-3 text-center px-1">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border ${statusMeta.badgeStyle}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotStyle} shrink-0`}
                          />
                          {statusMeta.label}
                        </span>
                        {entry.state === 'Milestone Verified' && (
                          <span className="text-[9px] text-[#16A34A] block mt-0.5 font-medium">
                            Awaiting Release Authorisation
                          </span>
                        )}
                        {entry.state === 'Release Authorised' && (
                          <span className="text-[9px] text-[#D97706] block mt-0.5 font-medium">
                            Transfer Pending
                          </span>
                        )}
                      </div>

                      {/* Column 4: Beneficiary & Toggle */}
                      <div className="col-span-2 text-right pl-2">
                        <span className="text-[#0B1F33] font-semibold truncate block text-xs">
                          {entry.beneficiary}
                        </span>
                        {entry.releasedAt ? (
                          <span className="text-[10px] text-[#16A34A] font-mono font-bold block">
                            ✓ Transferred: {entry.releasedAt.split(' ')[0]}
                          </span>
                        ) : (
                          <span className="text-[10px] text-[#1677FF] font-semibold hover:underline block">
                            {isExpanded ? 'Hide details' : 'Audit details →'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Expandable Financial Details Pane */}
                    {isExpanded && (
                      <div className="px-6 py-4 bg-white border-t border-b border-slate-200/80 text-xs space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#0B1F33]">
                              Milestone Financial Audit &amp; Settlement Record
                            </span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-[#64748B]">
                              Ref: {entry.releaseReference || entry.id}
                            </span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${statusMeta.badgeStyle}`}
                          >
                            Status: {statusMeta.label}
                          </span>
                        </div>

                        {/* Audit Details Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                          {/* Transaction Reference */}
                          <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200/80">
                            <span className="text-[10px] text-[#64748B] block font-medium uppercase tracking-wider">
                              Transaction Reference
                            </span>
                            <span className="text-xs font-mono font-bold text-[#0B1F33] block mt-0.5">
                              {entry.releaseReference || entry.id}
                            </span>
                          </div>

                          {/* Allocated Amount & Percentage */}
                          <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200/80">
                            <span className="text-[10px] text-[#64748B] block font-medium uppercase tracking-wider">
                              Allocated Amount &amp; Proportion
                            </span>
                            <span className="text-xs font-mono font-bold text-[#0B1F33] block mt-0.5">
                              KES {entry.amountKes.toLocaleString()}{' '}
                              <span className="text-[#64748B] font-normal">
                                ({entry.allocationPercentage}%)
                              </span>
                            </span>
                            <span className="text-[10px] text-[#64748B] font-mono block">
                              Equivalent: ¥{entry.amountJpy?.toLocaleString()}
                            </span>
                          </div>

                          {/* Actual Beneficiary */}
                          <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200/80">
                            <span className="text-[10px] text-[#64748B] block font-medium uppercase tracking-wider">
                              Actual Beneficiary
                            </span>
                            <span className="text-xs font-bold text-[#0B1F33] block mt-0.5">
                              {entry.beneficiary}
                            </span>
                          </div>

                          {/* Payment Purpose */}
                          <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200/80 sm:col-span-2 md:col-span-3">
                            <span className="text-[10px] text-[#64748B] block font-medium uppercase tracking-wider">
                              Payment Purpose
                            </span>
                            <span className="text-xs text-[#0B1F33] block mt-0.5">
                              {entry.purpose ||
                                'Milestone fund allocation in accordance with vehicle purchase and escrow agreement.'}
                            </span>
                          </div>

                          {/* Date Funds Received */}
                          <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200/80">
                            <span className="text-[10px] text-[#64748B] block font-medium uppercase tracking-wider">
                              Date Funds Received
                            </span>
                            <span className="text-xs font-mono font-semibold text-[#0B1F33] block mt-0.5">
                              {entry.receivedAt || 'Funds deposited during escrow setup'}
                            </span>
                          </div>

                          {/* Date Milestone Verified */}
                          <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200/80">
                            <span className="text-[10px] text-[#64748B] block font-medium uppercase tracking-wider">
                              Date Milestone Verified
                            </span>
                            <span
                              className={`text-xs font-mono font-semibold block mt-0.5 ${
                                entry.verifiedAt
                                  ? 'text-[#16A34A]'
                                  : 'text-[#64748B]'
                              }`}
                            >
                              {entry.verifiedAt ? `✓ ${entry.verifiedAt}` : 'Pending milestone verification'}
                            </span>
                          </div>

                          {/* Release Authorisation Date */}
                          <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200/80">
                            <span className="text-[10px] text-[#64748B] block font-medium uppercase tracking-wider">
                              Release Authorisation Date
                            </span>
                            <span
                              className={`text-xs font-mono font-semibold block mt-0.5 ${
                                entry.releaseAuthorizedAt
                                  ? 'text-[#0B1F33]'
                                  : 'text-[#64748B]'
                              }`}
                            >
                              {entry.releaseAuthorizedAt || 'Pending authorisation'}
                            </span>
                          </div>

                          {/* Actual Release Date */}
                          <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200/80">
                            <span className="text-[10px] text-[#64748B] block font-medium uppercase tracking-wider">
                              Actual Fund Transfer Date
                            </span>
                            <span
                              className={`text-xs font-mono font-bold block mt-0.5 ${
                                entry.releasedAt
                                  ? 'text-[#16A34A]'
                                  : 'text-[#64748B]'
                              }`}
                            >
                              {entry.releasedAt ? `✓ Transferred: ${entry.releasedAt}` : 'Not yet released (retained in escrow)'}
                            </span>
                          </div>

                          {/* Protected-Funds Account Reference */}
                          <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200/80 sm:col-span-2">
                            <span className="text-[10px] text-[#64748B] block font-medium uppercase tracking-wider">
                              Protected-Funds Escrow Account Reference
                            </span>
                            <span className="text-xs font-mono font-bold text-[#0B1F33] block mt-0.5 flex items-center gap-1.5">
                              <Lock className="w-3.5 h-3.5 text-[#00A6A6]" />
                              {entry.escrowAccountRef || 'AB-ESCROW-TRUST-KE-010294 (Standard Chartered Kenya)'}
                            </span>
                          </div>

                          {/* Release Condition (where applicable) */}
                          {entry.releaseCondition && (
                            <div className="p-2.5 rounded-xl bg-[#F7F9FC] border border-slate-200/80 sm:col-span-2 md:col-span-3">
                              <span className="text-[10px] text-[#64748B] block font-medium uppercase tracking-wider">
                                Mandatory Release Condition
                              </span>
                              <span className="text-xs font-medium text-[#0B1F33] block mt-0.5">
                                {entry.releaseCondition}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Contextual Link to Evidence & Documents */}
                        {entry.evidenceRefId && (
                          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-slate-100">
                            <span className="text-[11px] text-[#64748B]">
                              Supporting regulatory evidence attached to this release milestone:
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewEvidence(entry.evidenceRefId, entry.stageName);
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1677FF]/10 text-[#1677FF] hover:bg-[#1677FF] hover:text-white border border-[#1677FF]/30 text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>View Evidence in Evidence &amp; Documents →</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Table Footer */}
            <div className="p-4 bg-[#F7F9FC] border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#64748B]">
                <Lock className="w-3.5 h-3.5 text-[#00A6A6]" />
                <span>Client Protected Escrow Account:</span>
                <span className="font-mono font-bold text-[#0B1F33]">
                  AB-ESCROW-TRUST-KE-010294 (Standard Chartered Bank Kenya)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#64748B] font-medium">Total Agreed Landed Vehicle Cost:</span>
                <span className="text-base font-extrabold text-[#0B1F33] font-mono">
                  KES {totalAgreedLandedCost.toLocaleString()} (100%)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. EVIDENCE & DOCUMENTS */}
      {activeSubTab === 'documents' && (() => {
        const vehicleDocs = activeTransaction.evidenceDocuments || [];
        const verifiedCount = vehicleDocs.filter(
          (d) => d.verificationStatus === 'Verified' || d.verificationStatus === 'verified'
        ).length;
        const inReviewCount = vehicleDocs.filter((d) =>
          ['Under Verification', 'Submitted', 'awaiting_verification'].includes(d.verificationStatus)
        ).length;
        const awaitingCount = vehicleDocs.filter(
          (d) => d.verificationStatus === 'Awaiting Submission'
        ).length;
        const issueCount = vehicleDocs.filter((d) =>
          ['Rejected', 'rejected', 'Superseded'].includes(d.verificationStatus)
        ).length;

        const filteredSections =
          selectedCategory === 'all'
            ? CHRONOLOGICAL_SECTIONS
            : CHRONOLOGICAL_SECTIONS.filter((s) => s.key === selectedCategory);

        return (
          <div className="space-y-6">
            {/* Header & Scope Protocol Banner */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-[#1677FF]/10 text-[#1677FF]">
                      <FileText className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-[#0B1F33]">
                        Evidence & Regulatory Documents Repository
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        Chronological, vehicle-specific evidence trail with cryptographic verification and financial milestone linkage.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Scope Notice Tag */}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#64748B]">
                  <ShieldCheck className="w-4 h-4 text-[#1677FF] shrink-0" />
                  <span>
                    Consignment ID: <strong className="font-mono text-[#0B1F33]">{activeTransaction.id}</strong>
                  </span>
                </div>
              </div>

              {/* Data Scope Statement (Mandated: strictly vehicle documents, no personal ID / KRA PINs / internal notes) */}
              <div className="p-3.5 bg-[#F7F9FC] border border-slate-200 rounded-xl text-xs text-[#64748B] flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#00A6A6] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-[#0B1F33]">
                    Vehicle-Specific Evidence Isolation Policy
                  </p>
                  <p className="leading-relaxed">
                    This repository records documentation strictly tied to chassis VIN{' '}
                    <strong className="font-mono text-[#0B1F33]">{activeTransaction.vehicle.chassisVin}</strong>. 
                    Customer personal identifiers (ID/Passport, individual KRA PIN certificates), general corporate authorizations, and internal compliance approval notes are strictly excluded from this customer-facing consignment trail.
                  </p>
                </div>
              </div>
            </div>

            {/* Vehicle Selector Strip (Independent repository per vehicle) */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                    Select Vehicle Consignment
                  </span>
                  <p className="text-xs text-[#64748B]">
                    Each vehicle maintains its own isolated chronological evidence trail.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {transactions.map((tx) => {
                    const isActive = tx.id === activeTransactionId;
                    return (
                      <button
                        key={tx.id}
                        onClick={() => setActiveTransactionId(tx.id)}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#1677FF] text-white shadow-xs border border-[#1677FF]'
                            : 'bg-[#F7F9FC] text-[#0B1F33] hover:bg-slate-100 border border-slate-200/90'
                        }`}
                      >
                        {isActive && <Check className="w-3.5 h-3.5" />}
                        <span className="font-mono">{tx.id}</span>
                        <span>•</span>
                        <span>
                          {tx.vehicle.year} {tx.vehicle.make} {tx.vehicle.model}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Vehicle Consignment Summary & Key Stats for active transaction */}
              <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[#F7F9FC] border border-slate-200 text-xs">
                  <span className="text-[10px] text-[#64748B] block font-medium">Total Documents</span>
                  <span className="text-base font-extrabold text-[#0B1F33] font-mono">
                    {vehicleDocs.length}
                  </span>
                  <span className="text-[10px] text-[#64748B] block mt-0.5">Across 6 Stages</span>
                </div>

                <div className="p-3 rounded-xl bg-[#16A34A]/5 border border-[#16A34A]/20 text-xs">
                  <span className="text-[10px] text-[#16A34A] block font-bold">Verified & Sealed</span>
                  <span className="text-base font-extrabold text-[#16A34A] font-mono">
                    {verifiedCount}
                  </span>
                  <span className="text-[10px] text-[#16A34A]/80 block mt-0.5">Cryptographically Sealed</span>
                </div>

                <div className="p-3 rounded-xl bg-[#F59E0B]/5 border border-[#F59E0B]/20 text-xs">
                  <span className="text-[10px] text-[#D97706] block font-bold">In Review / Submitted</span>
                  <span className="text-base font-extrabold text-[#D97706] font-mono">
                    {inReviewCount}
                  </span>
                  <span className="text-[10px] text-[#D97706]/80 block mt-0.5">Under Official Audit</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <span className="text-[10px] text-[#64748B] block font-medium">Awaiting Submission</span>
                  <span className="text-base font-extrabold text-[#64748B] font-mono">
                    {awaitingCount}
                  </span>
                  <span className="text-[10px] text-[#64748B] block mt-0.5">Upcoming Milestones</span>
                </div>
              </div>
            </div>

            {/* Stage Filter Navigation Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3.5 py-2 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#0B1F33] text-white shadow-xs'
                    : 'bg-white text-[#64748B] hover:text-[#0B1F33] border border-slate-200 hover:border-slate-300'
                }`}
              >
                All 6 Stages ({vehicleDocs.length})
              </button>

              {CHRONOLOGICAL_SECTIONS.map((sec) => {
                const isSelected = selectedCategory === sec.key;
                const count = vehicleDocs.filter((d) => d.category === sec.key).length;
                return (
                  <button
                    key={sec.key}
                    onClick={() => setSelectedCategory(sec.key)}
                    className={`px-3 py-2 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#1677FF] text-white shadow-xs border border-[#1677FF]'
                        : 'bg-white text-[#64748B] hover:text-[#0B1F33] border border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-mono text-[11px] opacity-75">{sec.number}.</span>
                    <span>{sec.title}</span>
                    <span
                      className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#64748B]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Chronological Document Sections */}
            <div className="space-y-6">
              {filteredSections.map((section) => {
                const sectionDocs = vehicleDocs.filter((d) => d.category === section.key);
                const sectionVerified = sectionDocs.filter(
                  (d) => d.verificationStatus === 'Verified' || d.verificationStatus === 'verified'
                ).length;
                const isComplete = sectionVerified === sectionDocs.length && sectionDocs.length > 0;

                return (
                  <div
                    key={section.key}
                    className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden"
                  >
                    {/* Section Header */}
                    <div className="p-5 bg-gradient-to-r from-[#F7F9FC] to-white border-b border-slate-200/90 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#0B1F33] text-white font-mono font-extrabold flex items-center justify-center text-sm shrink-0 shadow-xs">
                          {section.number}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-[#0B1F33]">
                              {section.title}
                            </h3>
                            {isComplete && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30">
                                Section Cleared ✓
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                            {section.subtitle}
                          </p>
                        </div>
                      </div>

                      {/* Financial Milestone Link & Completion Counter */}
                      <div className="flex items-center gap-2 shrink-0 self-start md:self-auto">
                        <button
                          onClick={() => setActiveSubTab('payments')}
                          title="Click to view related milestone in Payments & Transactions"
                          className="px-2.5 py-1 rounded-lg bg-[#00A6A6]/10 hover:bg-[#00A6A6]/20 text-[#00A6A6] text-[11px] font-semibold border border-[#00A6A6]/30 flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <CreditCard className="w-3 h-3 text-[#00A6A6]" />
                          <span>{section.supportedMilestoneLabel}</span>
                        </button>

                        <span className="px-2.5 py-1 rounded-lg bg-[#F7F9FC] text-[#0B1F33] font-mono text-xs font-bold border border-slate-200">
                          {sectionVerified} / {sectionDocs.length} Verified
                        </span>
                      </div>
                    </div>

                    {/* Document Cards Grid */}
                    <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {sectionDocs.map((doc) => {
                        const statusBadge = getDocStatusBadge(doc.verificationStatus);
                        const isVerified =
                          doc.verificationStatus === 'Verified' ||
                          doc.verificationStatus === 'verified';
                        const isRejected =
                          doc.verificationStatus === 'Rejected' ||
                          doc.verificationStatus === 'rejected';
                        const isUnderVerification =
                          doc.verificationStatus === 'Under Verification' ||
                          doc.verificationStatus === 'awaiting_verification';
                        const isAwaiting =
                          doc.verificationStatus === 'Awaiting Submission';
                        const isSuperseded =
                          doc.verificationStatus === 'Superseded';

                        return (
                          <div
                            key={doc.id}
                            onClick={() => setSelectedDoc(doc)}
                            className="p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-[#1677FF]/60 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4 group"
                          >
                            {/* Card Top: Name, Reference, Version, Status */}
                            <div className="space-y-2.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2.5">
                                  <div className="p-2 rounded-xl bg-[#1677FF]/10 text-[#1677FF] group-hover:bg-[#1677FF] group-hover:text-white transition-colors shrink-0 mt-0.5">
                                    <FileText className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-bold text-[#0B1F33] group-hover:text-[#1677FF] transition-colors leading-snug">
                                      {doc.documentName || doc.documentType}
                                    </h4>
                                    <div className="flex items-center gap-2 mt-1">
                                      {doc.referenceNumber && (
                                        <span className="font-mono text-[10px] text-[#64748B] bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                                          Ref: {doc.referenceNumber}
                                        </span>
                                      )}
                                      <span className="font-mono text-[10px] text-[#64748B] bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 font-semibold">
                                        {doc.version || 'v1.0'}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <span
                                  className={`px-2.5 py-1 rounded text-[10px] font-bold tracking-wide border whitespace-nowrap ${statusBadge.badgeStyle}`}
                                >
                                  {statusBadge.label}
                                </span>
                              </div>

                              {/* Document Metadata Details */}
                              <div className="text-xs text-[#64748B] space-y-1.5 pt-1">
                                <div className="flex items-center gap-2">
                                  <Building className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                                  <span className="truncate">
                                    Issuing Party:{' '}
                                    <strong className="text-[#0B1F33]">
                                      {doc.issuingParty || doc.uploaderName}
                                    </strong>
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Clock className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                                  <span>
                                    Submission: {doc.submissionDate || doc.uploadedAt} •{' '}
                                    <span className="font-mono">{doc.fileSize}</span>
                                  </span>
                                </div>

                                {doc.supportedMilestone && (
                                  <div className="flex items-center gap-1.5 pt-0.5">
                                    <span className="text-[11px] font-medium text-[#00A6A6] bg-[#00A6A6]/5 px-2 py-0.5 rounded border border-[#00A6A6]/20">
                                      🎯 Supports: {doc.supportedMilestone}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Verification / Rejection / Review Callout */}
                            {isVerified && (
                              <div className="p-2.5 rounded-xl bg-[#16A34A]/5 border border-[#16A34A]/25 text-[11px] text-[#16A34A] flex items-center justify-between">
                                <div className="flex items-center gap-1.5 font-medium">
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                  <span>Verified: {doc.verifiedAt}</span>
                                </div>
                                <span className="text-[10px] text-[#16A34A]/80 font-mono">
                                  {doc.verifierName}
                                </span>
                              </div>
                            )}

                            {isRejected && (
                              <div className="p-2.5 rounded-xl bg-[#DC3545]/5 border border-[#DC3545]/25 text-[11px] text-[#DC3545] space-y-1">
                                <div className="flex items-center gap-1.5 font-bold">
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                  <span>Rejection Action Notice</span>
                                </div>
                                <p className="text-[10px] leading-relaxed">
                                  {doc.rejectionReason || 'Inspection criteria not satisfied. Re-issuance underway.'}
                                </p>
                              </div>
                            )}

                            {isUnderVerification && (
                              <div className="p-2.5 rounded-xl bg-[#F59E0B]/5 border border-[#F59E0B]/25 text-[11px] text-[#D97706] flex items-center gap-1.5 font-medium">
                                <Clock className="w-3.5 h-3.5 shrink-0" />
                                <span>Under physical compliance examination with statutory authorities</span>
                              </div>
                            )}

                            {isAwaiting && (
                              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-[#64748B] flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                                <span>Awaiting issuance and upload upon reaching operational milestone</span>
                              </div>
                            )}

                            {isSuperseded && (
                              <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-300 text-[11px] text-[#64748B] flex items-center gap-1.5">
                                <History className="w-3.5 h-3.5 shrink-0" />
                                <span>Superseded by updated revision. Retained in historical audit trail.</span>
                              </div>
                            )}

                            {/* Card Footer: Cryptographic Hash & Actions */}
                            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                              {/* SHA-256 Hash Display */}
                              <div
                                className="flex items-center gap-1.5 text-[11px] font-mono text-[#64748B]"
                                title={`Full SHA-256 Hash: ${doc.fileIntegrityHash || 'Pending'}`}
                              >
                                <Lock className="w-3 h-3 text-[#00A6A6] shrink-0" />
                                <span className="truncate max-w-[140px] sm:max-w-[180px]">
                                  {doc.fileIntegrityHash
                                    ? `${doc.fileIntegrityHash.slice(0, 10)}...${doc.fileIntegrityHash.slice(-6)}`
                                    : 'SHA-256 Pending'}
                                </span>
                              </div>

                              {/* Action Buttons */}
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  onClick={(e) => handleDownloadDoc(e, doc)}
                                  title="Download cryptographically sealed manifest"
                                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0B1F33] hover:bg-slate-100 transition-colors"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedDoc(doc);
                                  }}
                                  className="px-2.5 py-1 rounded-lg text-[#1677FF] hover:bg-[#1677FF]/10 font-bold flex items-center gap-1 text-[11px] transition-colors"
                                >
                                  <span>Inspect</span>
                                  <ExternalLink className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Cryptographic Disclaimer & Integrity Notice */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#64748B]">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#00A6A6] shrink-0" />
                <span>
                  <strong>Cryptographic Integrity Protocol:</strong> All SHA-256 digests verify file content integrity and tamper detection; they do not substitute for statutory agency certificates or official registry lookups.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-mono bg-slate-100 px-2 py-1 rounded text-[#0B1F33] font-bold">
                  Immutable Repository v2.4
                </span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 4. CONSIGNMENTS */}
      {activeSubTab === 'consignments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1F33]">Active Vehicle Consignments</h2>
              <p className="text-xs text-[#64748B]">
                End-to-end status of all purchased auction vehicles
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 space-y-4 shadow-xs"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-mono text-[#00A6A6] font-bold">{tx.id}</span>
                    <h3 className="text-base font-bold text-[#0B1F33] mt-0.5">
                      {tx.vehicle.year} {tx.vehicle.make} {tx.vehicle.model}
                    </h3>
                    <p className="text-xs text-[#64748B]">Chassis: {tx.vehicle.chassisVin}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-[#00A6A6]/10 text-[#00A6A6] font-mono text-xs font-bold border border-[#00A6A6]/30">
                    {tx.status.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Consignment Details Box */}
                <div className="p-3.5 bg-[#F7F9FC] rounded-xl border border-slate-200 text-xs space-y-1.5 shadow-xs">
                  <div className="flex justify-between text-[#64748B]">
                    <span>Shipping Line:</span>
                    <span className="text-[#0B1F33] font-semibold">{tx.shippingLine}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Destination Port:</span>
                    <span className="text-[#0B1F33] font-semibold">{tx.destinationPort}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Total Landed Escrow:</span>
                    <span className="font-mono font-bold text-[#00A6A6]">
                      KES {tx.totalAgreedLandedCostKes.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Primary Action Button: Electric Blue (#1677FF) */}
                <button
                  onClick={() => setCustomerTab('journey')}
                  className="w-full py-2.5 bg-[#1677FF] hover:bg-[#1677FF]/90 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ring-2 ring-[#1677FF]/30"
                >
                  <span>Track Full 7-Phase Journey</span>
                  <ArrowRight className="w-3.5 h-3.5 text-white" />
                </button>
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

    </div>
  );
};
