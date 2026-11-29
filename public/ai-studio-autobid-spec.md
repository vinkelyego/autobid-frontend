# Specification & Implementation Prompt for Google AI Studio

Copy and paste the prompt below into a new Google AI Studio session or any AI coding environment to build or inject the **"My AutoBid"** module into any frontend application.

---

```markdown
# Prompt for Google AI Studio: Build "My AutoBid" Module

You are building or integrating the "My AutoBid" module into a React + TypeScript frontend web application using Tailwind CSS and Lucide React icons.

## 1. Domain & Purpose
"My AutoBid" is a mission-control portal for buyers importing vehicles from Japanese auto auctions (USS Tokyo, TAA Chubu, etc.) to destination ports (e.g. Mombasa, East Africa).
The module empowers users with 5 primary sub-views:
1. **Action Centre (`actions`)**: Immediate actionable alerts (pending escrow approvals, outbid warnings, required document signoffs).
2. **Active Consignments (`consignments`)**: Ro-Ro vessel tracking, Bill of Lading numbers, port of loading/discharge, and voyage ETA.
3. **Master Escrow Ledger (`escrow`)**: 5-phase strict milestone escrow breakdown:
   - Phase 1: Initial Auction Guarantee (15%)
   - Phase 2: Yard Settlement & Export Docs (35%)
   - Phase 3: Ocean Ro-Ro Freight (25%)
   - Phase 4: Customs Entry C17B & Port Clearance (20%)
   - Phase 5: Final Handover & NTSA Logbook (5%)
4. **Verified Evidence Documents (`documents`)**: Verifiable cryptographic evidence cards (JEVIC inspection, Export Certificate, Bill of Lading, KRA C17B) with preview inspection modal.
5. **Saved Watchlist & Proxy Bids (`watchlist`)**: Track watched auction vehicles, current live bid prices (JPY & local currency), and open live bidding consoles.

---

## 2. Design System Tokens (Tailwind CSS)
- **Primary Navy Authority**: `#0B1220` (Headings, primary buttons, numbers)
- **Accent Teal Active**: `#0F9D8A` (Active tabs, badges, links, primary highlights)
- **Warning Amber Attention**: `#F59E0B` & `#FEF3C7` (Pending milestones, action alerts)
- **Verified Emerald**: `#16A34A` & `#DCFCE7` (Verified docs, released funds, completed states)
- **Surface Muted Gray**: `#F3F7F7` & `#F8FAFC` (Card backgrounds, tables, borders)

---

## 3. Required Data Contracts (TypeScript Interfaces)

Create `types/autobid.ts`:
```typescript
export enum PaymentState {
  PENDING_DEPOSIT = 'pending_deposit',
  HELD_IN_ESCROW = 'held_in_escrow',
  RELEASED = 'released',
  DISPUTED = 'disputed',
}

export interface EvidenceDocument {
  id: string;
  transactionId: string;
  vehicleId: string;
  phase: string;
  milestoneKey: string;
  documentType: string;
  fileName: string;
  fileSize: string;
  fileUrl?: string;
  uploadedAt: string;
  verificationStatus: 'awaiting_verification' | 'verified' | 'rejected';
  verifierName?: string;
  verifiedAt?: string;
  notes?: string;
}

export interface PaymentLedgerEntry {
  id: string;
  transactionId: string;
  vehicleId: string;
  stageName: string;
  allocationPercentage: number;
  amountKes: number;
  amountJpy: number;
  state: PaymentState;
  payer: string;
  beneficiary: string;
  releasedAt?: string;
  notes?: string;
}

export interface ConsignmentRecord {
  id: string;
  vehicleId: string;
  consigneeRef: string;
  vesselName: string;
  voyageNumber: string;
  shippingLine: string;
  originPort: string;
  destinationPort: string;
  billOfLadingNumber: string;
  status: 'booking_confirmed' | 'at_port_japan' | 'on_vessel_transit' | 'arrived_port' | 'cleared';
  estimatedArrival: string;
}

export interface WatchedVehicle {
  id: string;
  name: string;
  lotNumber: string;
  auctionSource: string;
  currentBidJpy: number;
  estimatedLandedCostKes: number;
  imageUrl: string;
  isWatched?: boolean;
}
```

---

## 4. Self-Contained Component (`MyAutoBidView.tsx`)

Create a complete, zero-dependency mockable React component:

```tsx
import React, { useState } from 'react';
import {
  ShieldCheck,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Ship,
  Eye,
  ArrowUpRight,
  Clock,
  AlertCircle,
  Gavel,
  X,
} from 'lucide-react';
import {
  PaymentState,
  EvidenceDocument,
  PaymentLedgerEntry,
  ConsignmentRecord,
  WatchedVehicle,
} from './types/autobid';

interface MyAutoBidViewProps {
  initialConsignments?: ConsignmentRecord[];
  initialEscrowLedger?: PaymentLedgerEntry[];
  initialEvidenceDocs?: EvidenceDocument[];
  initialWatchedVehicles?: WatchedVehicle[];
  onOpenAuctionModal?: (vehicleId: string) => void;
  onNavigateToTab?: (tab: string) => void;
}

export const MyAutoBidView: React.FC<MyAutoBidViewProps> = ({
  initialConsignments,
  initialEscrowLedger,
  initialEvidenceDocs,
  initialWatchedVehicles,
  onOpenAuctionModal,
  onNavigateToTab,
}) => {
  // Built-in default state if no external state/context is supplied
  const [consignments] = useState<ConsignmentRecord[]>(
    initialConsignments || [
      {
        id: 'con-1',
        vehicleId: 'veh-toyota-harrier',
        consigneeRef: 'CON-2026-NBO-8821',
        vesselName: 'Hoegh Transporter',
        voyageNumber: 'HT-448B',
        shippingLine: 'Mitsui O.S.K. Lines (MOL)',
        originPort: 'Yokohama, Japan',
        destinationPort: 'Mombasa Port, Berth 5',
        billOfLadingNumber: 'MOL-YOK-MBA-908122',
        status: 'on_vessel_transit',
        estimatedArrival: '18 Nov 2026',
      },
    ]
  );

  const [escrowLedger, setEscrowLedger] = useState<PaymentLedgerEntry[]>(
    initialEscrowLedger || [
      {
        id: 'esc-1',
        transactionId: 'tx-101',
        vehicleId: 'veh-toyota-harrier',
        stageName: 'Phase 1: Initial Auction Guarantee',
        allocationPercentage: 15,
        amountKes: 480000,
        amountJpy: 457000,
        state: PaymentState.RELEASED,
        payer: 'Buyer Escrow Account',
        beneficiary: 'USS Tokyo Auction Trust',
      },
      {
        id: 'esc-2',
        transactionId: 'tx-101',
        vehicleId: 'veh-toyota-harrier',
        stageName: 'Phase 2: Yard Settlement & Export Docs',
        allocationPercentage: 35,
        amountKes: 1120000,
        amountJpy: 1066000,
        state: PaymentState.HELD_IN_ESCROW,
        payer: 'Buyer Escrow Account',
        beneficiary: 'Japan Export Yard Services',
      },
      {
        id: 'esc-3',
        transactionId: 'tx-101',
        vehicleId: 'veh-toyota-harrier',
        stageName: 'Phase 3: Ocean Ro-Ro Freight',
        allocationPercentage: 25,
        amountKes: 800000,
        amountJpy: 762000,
        state: PaymentState.HELD_IN_ESCROW,
        payer: 'Buyer Escrow Account',
        beneficiary: 'Mitsui Ro-Ro Shipping Line',
      },
      {
        id: 'esc-4',
        transactionId: 'tx-101',
        vehicleId: 'veh-toyota-harrier',
        stageName: 'Phase 4: Customs Entry C17B & Port Clearance',
        allocationPercentage: 20,
        amountKes: 640000,
        amountJpy: 610000,
        state: PaymentState.PENDING_DEPOSIT,
        payer: 'Buyer Escrow Account',
        beneficiary: 'KRA Customs Clearance Agent',
      },
      {
        id: 'esc-5',
        transactionId: 'tx-101',
        vehicleId: 'veh-toyota-harrier',
        stageName: 'Phase 5: Final Handover & NTSA Logbook',
        allocationPercentage: 5,
        amountKes: 160000,
        amountJpy: 152000,
        state: PaymentState.PENDING_DEPOSIT,
        payer: 'Buyer Escrow Account',
        beneficiary: 'Direct Dealer Delivery & Handover',
      },
    ]
  );

  const [evidenceDocs] = useState<EvidenceDocument[]>(
    initialEvidenceDocs || [
      {
        id: 'doc-1',
        transactionId: 'tx-101',
        vehicleId: 'veh-toyota-harrier',
        phase: 'Export Documentation',
        milestoneKey: 'export_cert',
        documentType: 'Official Japan Export Certificate',
        fileName: 'Export_Cert_ML600812.pdf',
        fileSize: '1.8 MB',
        uploadedAt: '2026-10-02',
        verificationStatus: 'verified',
        verifierName: 'Japan Ministry of Land, Infrastructure & Transport',
      },
      {
        id: 'doc-2',
        transactionId: 'tx-101',
        vehicleId: 'veh-toyota-harrier',
        phase: 'Pre-Shipment Inspection',
        milestoneKey: 'jevic_cert',
        documentType: 'JEVIC Odometer & Roadworthiness Compliance',
        fileName: 'JEVIC_Audit_KE_88921.pdf',
        fileSize: '2.4 MB',
        uploadedAt: '2026-10-04',
        verificationStatus: 'verified',
        verifierName: 'JEVIC Yokohama Station',
      },
      {
        id: 'doc-3',
        transactionId: 'tx-101',
        vehicleId: 'veh-toyota-harrier',
        phase: 'Ocean Transit',
        milestoneKey: 'bill_of_lading',
        documentType: 'Original Clean Ocean Bill of Lading (Ro-Ro)',
        fileName: 'BL_MOL_YOK_MBA_908122.pdf',
        fileSize: '3.1 MB',
        uploadedAt: '2026-10-08',
        verificationStatus: 'verified',
        verifierName: 'Mitsui O.S.K. Lines Documentation Bureau',
      },
    ]
  );

  const [watchedVehicles] = useState<WatchedVehicle[]>(
    initialWatchedVehicles || [
      {
        id: 'veh-land-cruiser-prado',
        name: '2022 Toyota Land Cruiser Prado TX-L',
        lotNumber: '88391',
        auctionSource: 'USS Tokyo',
        currentBidJpy: 5200000,
        estimatedLandedCostKes: 6850000,
        imageUrl: 'https://images.unsplash.com/photo-1594502184342-2e12f877aa73?auto=format&fit=crop&w=600&q=80',
        isWatched: true,
      },
      {
        id: 'veh-mazda-cx5',
        name: '2021 Mazda CX-5 2.2D Exclusive Mode',
        lotNumber: '44102',
        auctionSource: 'TAA Chubu',
        currentBidJpy: 2450000,
        estimatedLandedCostKes: 3450000,
        imageUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80',
        isWatched: true,
      },
    ]
  );

  const [activeSubTab, setActiveSubTab] = useState<
    'actions' | 'consignments' | 'escrow' | 'documents' | 'watchlist'
  >('actions');

  const [inspectingDoc, setInspectingDoc] = useState<EvidenceDocument | null>(null);

  // Escrow metrics
  const totalEscrowKes = escrowLedger.reduce((sum, item) => sum + item.amountKes, 0);
  const releasedEscrowKes = escrowLedger
    .filter((item) => item.state === PaymentState.RELEASED)
    .reduce((sum, item) => sum + item.amountKes, 0);
  const pendingApprovalEscrow = escrowLedger.filter(
    (item) => item.state === PaymentState.HELD_IN_ESCROW
  );

  const handleReleasePayment = (id: string) => {
    setEscrowLedger((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, state: PaymentState.RELEASED } : item
      )
    );
  };

  return (
    <div className="space-y-6 pb-12 max-w-7xl mx-auto font-sans text-slate-800">
      {/* 1. Header Banner & Trust Shield */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0B1220] via-[#0F1B2F] to-[#0A1A24] text-white p-6 md:p-8 shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute right-0 top-0 w-96 h-96 bg-[#0F9D8A]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0F9D8A]/20 border border-[#0F9D8A]/40 text-[#2dd4bf] text-xs font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Bidder & Escrow Protected
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              My AutoBid Operations
            </h1>
            <p className="text-slate-300 text-sm md:text-base max-w-2xl">
              Real-time oversight of your consignments, multi-phase escrow releases, verifiable port documents, and active auction proxies.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-xs">
            <div>
              <div className="text-xs text-slate-400 font-medium">Total In Escrow</div>
              <div className="text-lg font-bold text-white">
                KES {(totalEscrowKes / 1000000).toFixed(2)}M
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400 font-medium">Released Funds</div>
              <div className="text-lg font-bold text-[#2dd4bf]">
                KES {(releasedEscrowKes / 1000000).toFixed(2)}M
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="text-xs text-slate-400 font-medium">Consignments</div>
              <div className="text-lg font-bold text-amber-400">
                {consignments.length} Active
              </div>
            </div>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="mt-8 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          {[
            {
              id: 'actions',
              label: 'Action Centre',
              icon: AlertCircle,
              badge: pendingApprovalEscrow.length > 0 ? pendingApprovalEscrow.length : null,
            },
            {
              id: 'consignments',
              label: 'Active Consignments',
              icon: Ship,
              badge: consignments.length,
            },
            {
              id: 'escrow',
              label: 'Master Escrow Ledger',
              icon: ShieldCheck,
            },
            {
              id: 'documents',
              label: 'Verified Evidence Documents',
              icon: FileText,
              badge: evidenceDocs.length,
            },
            {
              id: 'watchlist',
              label: 'Saved Watchlist & Bids',
              icon: Eye,
              badge: watchedVehicles.length,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-[#0F9D8A] text-white shadow-lg shadow-[#0F9D8A]/30'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge !== null && tab.badge !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold ${
                      isActive
                        ? 'bg-white text-[#0B1220]'
                        : 'bg-[#0B1220]/80 text-white border border-white/10'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. TAB: Action Centre */}
      {activeSubTab === 'actions' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0B1220]">
                    Action Required: Pending Approvals & Signatures
                  </h2>
                  <p className="text-xs text-slate-500">
                    Funds remain securely locked until you verify evidence documents and authorize release.
                  </p>
                </div>
              </div>
            </div>

            {pendingApprovalEscrow.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <h4 className="font-semibold text-slate-800 text-sm">All caught up!</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  No escrow releases or document approvals are awaiting your action. AutoBid is monitoring your ongoing shipments.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingApprovalEscrow.map((item) => {
                  const relatedDoc = evidenceDocs.find(
                    (d) => d.transactionId === item.transactionId
                  );
                  return (
                    <div
                      key={item.id}
                      className="p-5 rounded-xl border border-amber-200 bg-amber-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                            {item.stageName}
                          </span>
                          <span className="text-xs text-slate-500">
                            Vehicle ID: <strong className="text-slate-700">{item.vehicleId}</strong>
                          </span>
                        </div>
                        <h4 className="font-bold text-[#0B1220] text-base">
                          KES {item.amountKes.toLocaleString()}{' '}
                          <span className="text-xs font-normal text-slate-500">
                            (¥{item.amountJpy.toLocaleString()})
                          </span>
                        </h4>
                        <p className="text-xs text-slate-600">
                          Beneficiary:{' '}
                          <span className="font-medium text-slate-800">{item.beneficiary}</span> |
                          Triggered upon verified proof.
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        {relatedDoc && (
                          <button
                            onClick={() => setInspectingDoc(relatedDoc)}
                            className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#0F9D8A]" />
                            Inspect Evidence
                          </button>
                        )}
                        <button
                          onClick={() => handleReleasePayment(item.id)}
                          className="px-4 py-2 rounded-lg bg-[#0F9D8A] hover:bg-[#0c8272] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Authorize Release
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. TAB: Consignments */}
      {activeSubTab === 'consignments' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-lg font-bold text-[#0B1220] mb-4 flex items-center gap-2">
              <Ship className="w-5 h-5 text-[#0F9D8A]" />
              Active Consignments & Ro-Ro Vessel Tracking
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {consignments.map((con) => (
                <div
                  key={con.id}
                  className="rounded-xl border border-slate-200 p-5 bg-gradient-to-b from-white to-slate-50/50 shadow-2xs hover:border-[#0F9D8A]/50 transition-all"
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <span className="text-[11px] font-bold text-[#0F9D8A] tracking-wider uppercase">
                        {con.consigneeRef}
                      </span>
                      <h3 className="font-bold text-[#0B1220] text-base">
                        {con.vesselName || 'Vessel Allocation in Progress'}
                      </h3>
                      <div className="text-xs text-slate-500">
                        Voyage #{con.voyageNumber || 'TBD'} • Shipping Line: {con.shippingLine}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                      {con.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="bg-slate-100 rounded-lg p-3 text-xs space-y-1.5 my-3">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Port of Loading:</span>
                      <span className="font-semibold text-slate-800">{con.originPort}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Port of Discharge:</span>
                      <span className="font-semibold text-slate-800">{con.destinationPort}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Est. Arrival (ETA):</span>
                      <span className="font-semibold text-emerald-700">{con.estimatedArrival}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200">
                    <span className="text-slate-500">Bill of Lading: {con.billOfLadingNumber}</span>
                    <button
                      onClick={() => setActiveSubTab('documents')}
                      className="text-[#0F9D8A] hover:underline font-semibold flex items-center gap-1"
                    >
                      View BL Doc <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. TAB: Escrow Ledger */}
      {activeSubTab === 'escrow' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#0B1220] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0F9D8A]" />
                Master 5-Phase Escrow Ledger
              </h2>
              <p className="text-xs text-slate-500">
                AutoBid operates zero pre-payment risk. Funds are deposited in client escrow and disbursed only upon verified stage completion.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F3F7F7] text-slate-700 font-semibold border-b border-slate-200">
                  <th className="py-3 px-4">Stage & Milestone</th>
                  <th className="py-3 px-4">Split</th>
                  <th className="py-3 px-4">KES Amount</th>
                  <th className="py-3 px-4">JPY Value</th>
                  <th className="py-3 px-4">Beneficiary</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {escrowLedger.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-[#0B1220]">
                      {row.stageName}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-600">
                      {row.allocationPercentage}%
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      KES {row.amountKes.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      ¥{row.amountJpy.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{row.beneficiary}</td>
                    <td className="py-3.5 px-4">
                      {row.state === PaymentState.RELEASED ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" /> Released
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          <Clock className="w-3 h-3" /> Locked in Escrow
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {row.state === PaymentState.HELD_IN_ESCROW ? (
                        <button
                          onClick={() => handleReleasePayment(row.id)}
                          className="px-2.5 py-1 rounded bg-[#0F9D8A] hover:bg-[#0c8272] text-white font-bold text-[11px]"
                        >
                          Release
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. TAB: Evidence Documents */}
      {activeSubTab === 'documents' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-[#0B1220] flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#0F9D8A]" />
            Verifiable Evidence Chain
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {evidenceDocs.map((doc) => (
              <div
                key={doc.id}
                className="rounded-xl border border-slate-200 p-4 hover:border-[#0F9D8A] transition-all bg-slate-50/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700 uppercase">
                      {doc.phase}
                    </span>
                    <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1">{doc.documentType}</h4>
                  <p className="text-xs text-slate-500 truncate">{doc.fileName}</p>
                  <p className="text-[11px] text-slate-400 mt-2">
                    Verified by: {doc.verifierName || 'AutoBid Compliance Core'}
                  </p>
                </div>

                <button
                  onClick={() => setInspectingDoc(doc)}
                  className="mt-4 w-full py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 shadow-2xs"
                >
                  <Eye className="w-3.5 h-3.5 text-[#0F9D8A]" />
                  Inspect Document
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. TAB: Saved Watchlist & Proxy Bids */}
      {activeSubTab === 'watchlist' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-[#0B1220] flex items-center gap-2">
            <Eye className="w-5 h-5 text-[#0F9D8A]" />
            Saved Watchlist & Live Proxy Targets
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {watchedVehicles.map((veh) => (
              <div
                key={veh.id}
                className="border border-slate-200 rounded-xl p-4 flex gap-4 hover:shadow-md transition-shadow bg-white"
              >
                <img
                  src={veh.imageUrl}
                  alt={veh.name}
                  className="w-28 h-24 object-cover rounded-lg border border-slate-100"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#0F9D8A] uppercase">
                        Lot #{veh.lotNumber}
                      </span>
                      <span className="text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                        {veh.auctionSource}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm mt-0.5">{veh.name}</h4>
                    <div className="text-xs text-slate-500">
                      Current: <strong className="text-slate-800">¥{veh.currentBidJpy.toLocaleString()}</strong> (~KES {veh.estimatedLandedCostKes.toLocaleString()})
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 mt-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => onOpenAuctionModal?.(veh.id)}
                      className="px-3 py-1.5 bg-[#0B1220] hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
                    >
                      <Gavel className="w-3.5 h-3.5 text-[#0F9D8A]" />
                      Open Bidding Room
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. Modal Inspector */}
      {inspectingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative border border-slate-200">
            <button
              onClick={() => setInspectingDoc(null)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-[#0F9D8A]" />
              <h3 className="font-bold text-slate-900 text-base">{inspectingDoc.documentType}</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">{inspectingDoc.fileName}</p>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="font-bold text-emerald-600 uppercase">{inspectingDoc.verificationStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Issuer / Verifier:</span>
                <span className="font-semibold text-slate-800">{inspectingDoc.verifierName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date Verified:</span>
                <span className="text-slate-700">{inspectingDoc.uploadedAt}</span>
              </div>
            </div>
            <button
              onClick={() => setInspectingDoc(null)}
              className="w-full py-2.5 bg-[#0B1220] text-white rounded-xl text-xs font-bold hover:bg-slate-800"
            >
              Close Inspector
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
```
```
