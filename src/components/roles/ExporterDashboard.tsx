import React, { useState } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import { EvidenceUploadModal } from '../common/EvidenceUploadModal';
import { DocumentViewerModal } from '../common/DocumentViewerModal';
import { EvidenceDocument } from '../../types';
import {
  Building,
  Upload,
  CheckCircle2,
  FileText,
} from 'lucide-react';

export const ExporterDashboard: React.FC = () => {
  const { transactions, activeTransaction } = useTransaction();

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<EvidenceDocument | null>(null);

  const tx = activeTransaction;
  const exporterDocs = tx.evidenceDocuments.filter((d) => d.responsibleParty === 'exporter');

  return (
    <div className="space-y-6">
      
      {/* Top Banner (Deep Navy Authority) */}
      <div className="rounded-2xl bg-[#0B1220] p-4 sm:p-6 text-white border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-[#0F9D8A] uppercase tracking-widest">
            <Building className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Yamato Auto Export Logistics Ltd (Nagoya / Yokohama Desk)</span>
          </div>
          <h1 className="text-lg sm:text-2xl font-extrabold text-white mt-1">
            Japanese Exporter Operational Workspace
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Role Guide: Upload deregistration certificates and JEVIC inspection evidence so AutoBid Admin can verify and release export milestone payouts.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#0F9D8A] hover:bg-[#0C7F6F] text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Export Evidence</span>
        </button>
      </div>

      {/* Assigned Vehicles (Section 23 - Clean White Surface) */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-[#0B1220]">Assigned Export Vehicles</h2>
          <span className="text-xs font-mono text-[#0F9D8A] font-semibold">Escrow Milestone Trigger: 35% Master Release</span>
        </div>

        <div className="p-5 rounded-xl bg-[#F3F7F7] border border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={tx.vehicle.imageUrl}
                alt={tx.vehicle.model}
                className="w-24 h-18 rounded-xl object-cover bg-white border border-slate-200 shrink-0"
              />
              <div>
                <span className="text-xs font-mono text-[#0F9D8A] font-bold">{tx.id}</span>
                <h3 className="text-base font-bold text-[#0B1220] mt-0.5">
                  {tx.vehicle.year} {tx.vehicle.make} {tx.vehicle.model}
                </h3>
                <div className="text-xs text-[#374151] font-mono mt-0.5">
                  Chassis: {tx.vehicle.chassisVin} · Port of Loading: {tx.portOfLoading}
                </div>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[10px] text-slate-500 block uppercase font-bold">Master Allocation</span>
              <span className="text-base font-bold text-[#16A34A] font-mono">
                35% Released (KES 1,834,000)
              </span>
              <span className="text-[10px] text-slate-500 block">AutoBid Verified Escrow</span>
            </div>
          </div>

          {/* Export Tasks Checklist (Section 23) */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200 text-xs">
            <div className="p-3 rounded-xl bg-white border border-slate-200">
              <div className="flex items-center gap-1.5 text-[#16A34A] font-bold mb-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Vehicle Located</span>
              </div>
              <p className="text-[11px] text-[#374151]">Intake from USS Yokohama lot completed.</p>
            </div>

            <div className="p-3 rounded-xl bg-white border border-slate-200">
              <div className="flex items-center gap-1.5 text-[#16A34A] font-bold mb-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Export Cert Verified</span>
              </div>
              <p className="text-[11px] text-[#374151]">Japanese deregistration certified.</p>
            </div>

            <div className="p-3 rounded-xl bg-white border border-slate-200">
              <div className="flex items-center gap-1.5 text-[#16A34A] font-bold mb-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>JEVIC Inspection</span>
              </div>
              <p className="text-[11px] text-[#374151]">Radiation & odometer checked: Pass.</p>
            </div>

            <div className="p-3 rounded-xl bg-white border border-slate-200">
              <div className="flex items-center gap-1.5 text-[#0F9D8A] font-bold mb-1">
                <span className="w-2 h-2 rounded-full bg-[#0F9D8A]" />
                <span>Ready for Shipping</span>
              </div>
              <p className="text-[11px] text-[#374151]">Handed to MOL Ro-Ro Berth.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Submitted Export Evidence List */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-[#0B1220] uppercase tracking-wider">
            Submitted Export Evidence Records ({exporterDocs.length})
          </h3>
          <button
            onClick={() => setShowUploadModal(true)}
            className="text-xs text-[#0F9D8A] hover:text-[#0C7F6F] font-bold flex items-center gap-1"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Additional Evidence</span>
          </button>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {exporterDocs.map((doc) => (
            <div key={doc.id} className="py-3.5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-[#0F9D8A] shrink-0" />
                <div>
                  <div className="font-bold text-[#0B1220]">{doc.documentType}</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {doc.fileName} ({doc.fileSize}) · Uploaded {doc.uploadedAt}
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
                  View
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
          defaultPhase="export"
          defaultMilestoneKey="export_docs_verified"
          defaultDocType="Japanese Export Certificate / JEVIC Radiation Proof"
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
