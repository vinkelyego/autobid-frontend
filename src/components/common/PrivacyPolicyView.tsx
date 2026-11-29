import React from 'react';
import { Shield, ArrowLeft, Lock, FileText, Trash2, CheckCircle2 } from 'lucide-react';

interface PrivacyPolicyViewProps {
  onBack?: () => void;
}

export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({ onBack }) => {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 font-sans space-y-8 text-[#0B1F33]">
      {onBack && (
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to AutoBid Portal</span>
        </button>
      )}

      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-[#1677FF]/10 text-[#1677FF]">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F33]">AutoBid Privacy Policy</h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Compliance with Kenya Data Protection Act, 2019 &amp; Google Play Store Developer Guidelines
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] font-mono text-slate-500 mt-3">
          <span className="bg-slate-100 px-2.5 py-1 rounded-md">Effective Date: November 2026</span>
          <span className="bg-slate-100 px-2.5 py-1 rounded-md">Entity: AutoBid Kenya Limited</span>
          <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-md font-semibold">
            ODPC Registered Data Controller
          </span>
        </div>
      </div>

      {/* Overview */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#0B1F33] flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#1677FF]" />
          <span>1. Introduction &amp; Scope</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          AutoBid operates a vehicle importation and escrow facilitation platform connecting customers in Kenya with overseas auction houses (USS, TAA), international freight forwarders, licensed Mombasa port clearing agents, and financial payment settlement rails. This Privacy Policy details how AutoBid Kenya Limited (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) collects, processes, stores, and protects your personal data in strict compliance with the <strong>Kenya Data Protection Act, 2019 (Act No. 24 of 2019)</strong> and the <strong>General Data Protection Regulation (GDPR)</strong> standards.
        </p>
      </section>

      {/* Information We Collect */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#0B1F33] flex items-center gap-2">
          <Lock className="w-5 h-5 text-[#1677FF]" />
          <span>2. Personal Data We Collect</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm">A. Identity &amp; Customs KYC</h3>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
              <li>Full legal name and phone number (MSISDN)</li>
              <li>National ID number or International Passport number</li>
              <li>Kenya Revenue Authority (KRA) Personal Identification Number (PIN)</li>
              <li>Consignment documentation (Bill of Lading, QISJ Inspection Certificates)</li>
            </ul>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm">B. Financial &amp; Escrow Data</h3>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
              <li>M-Pesa transaction reference numbers and timestamped receipts</li>
              <li>Escrow trust account disbursements and settlement records</li>
              <li>Bidding bond commitments and ledger audit trails</li>
              <li>Bank wire and RTGS settlement transfer confirmations</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Purpose & Legal Basis */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#0B1F33]">3. Legal Basis &amp; Purposes of Processing</h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Under Section 30 of the Kenya Data Protection Act 2019, we process your personal data under the following legitimate legal bases:
        </p>
        <div className="space-y-2 text-xs">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800">Performance of a Contract:</strong> To place bids on overseas vehicle auction floors, hold funds in multi-milestone escrow, track shipping logistics, and facilitate clearing and delivery.
            </div>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800">Statutory &amp; Customs Compliance:</strong> To generate Customs PRN and Simba/iCMS entries for KRA duty assessment and NTSA TIMS logbook registration.
            </div>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-800">Anti-Money Laundering (POCAMLA):</strong> Verification of identity for customer funds custody and fraud prevention under the Proceeds of Crime and Anti-Money Laundering Act.
            </div>
          </div>
        </div>
      </section>

      {/* Third Party Disclosure */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#0B1F33]">4. Third-Party Data Sharing &amp; Disclosures</h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          We strictly do not sell, rent, or trade your personal information. Your data is shared exclusively with designated partners solely to complete vehicle acquisition and delivery:
        </p>
        <ul className="list-disc list-inside text-xs sm:text-sm text-slate-600 space-y-1 pl-2">
          <li><strong>Customs Authorities:</strong> Kenya Revenue Authority (KRA) for customs valuation and tax settlement.</li>
          <li><strong>Transport Authorities:</strong> National Transport and Safety Authority (NTSA) for vehicle logbook ownership transfer.</li>
          <li><strong>Payment Processors:</strong> Safaricom Daraja API (M-Pesa) and licensed trustee commercial partner banks.</li>
          <li><strong>Logistics Partners:</strong> Verified shipping lines (e.g. Hoegh, NYK) and KIFWA-licensed clearing agents.</li>
        </ul>
      </section>

      {/* Account Deletion & Erasure */}
      <section className="p-5 sm:p-6 bg-red-50/50 rounded-2xl border border-red-200/80 space-y-3">
        <h2 className="text-lg font-bold text-red-950 flex items-center gap-2">
          <Trash2 className="w-5 h-5 text-red-600" />
          <span>5. Right to Erasure &amp; Account Deletion (Google Play Compliance)</span>
        </h2>
        <p className="text-xs sm:text-sm text-red-900 leading-relaxed">
          Pursuant to Section 40 of the Kenya Data Protection Act 2019 and the Google Play Store User Data Policy, you possess the unequivocal right to request the permanent deletion of your AutoBid account and all associated personal information.
        </p>
        <div className="bg-white p-4 rounded-xl border border-red-200 text-xs space-y-2">
          <p className="font-semibold text-slate-900">How to Delete Your Account &amp; Data:</p>
          <ol className="list-decimal list-inside space-y-1 text-slate-700">
            <li><strong>In-App Self-Service:</strong> Navigate to the <em>Account &amp; Compliance Profile</em> tab in the AutoBid app and click the <em>&quot;Delete Account &amp; Personal Data&quot;</em> button.</li>
            <li><strong>Direct Request:</strong> Send an email from your registered phone/email to <code>privacy@autobid.co.ke</code> with the subject <em>&quot;Account Deletion Request&quot;</em>.</li>
          </ol>
          <p className="text-[11px] text-slate-500 pt-1">
            <em>Upon deletion request, your name, telephone, password hash, and KYC documents are immediately purged from active servers. Statutory tax and customs ledger entries are retained in anonymized format for 7 years as legally mandated by the Tax Procedures Act (No. 29 of 2015).</em>
          </p>
        </div>
      </section>

      {/* Data Retention & Security */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#0B1F33]">6. Security &amp; Data Protection Contact</h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          We maintain bank-grade 256-bit AES encryption in transit and at rest. For data protection inquiries or to reach our designated Data Protection Officer (DPO):
        </p>
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
          <div><strong>Data Controller:</strong> AutoBid Kenya Limited</div>
          <div><strong>Data Protection Officer:</strong> Legal &amp; Compliance Desk</div>
          <div><strong>Email:</strong> <code>dpo@autobid.co.ke</code> / <code>support@autobid.co.ke</code></div>
          <div><strong>Office:</strong> Kilimani, Nairobi, Kenya</div>
          <div><strong>Regulatory Oversight:</strong> Office of the Data Protection Commissioner (ODPC Kenya)</div>
        </div>
      </section>
    </div>
  );
};
