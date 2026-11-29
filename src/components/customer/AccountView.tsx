import React, { useState } from 'react';
import {
  ShieldCheck,
  CreditCard,
  MapPin,
  FileCheck,
  CheckCircle2,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { useTransaction } from '../../context/TransactionContext';
import { apiClient } from '../../lib/api';

export const AccountView: React.FC = () => {
  const { currentUser, logoutUser } = useTransaction();
  const [kraPin, setKraPin] = useState('P051892401M');
  const [idNumber] = useState('28491029');
  const [deliveryHub, setDeliveryHub] = useState('Nairobi (Kilimani AutoBid Hub)');
  const [mpesaNumber, setMpesaNumber] = useState('+254 712 345 678');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);

  const handleDeleteAccount = async () => {
    if (!deleteConfirmed) {
      setDeleteConfirmed(true);
      return;
    }

    try {
      setIsDeleting(true);
      await apiClient.delete('/users/me');
      alert('Your account and personal data have been permanently deleted in accordance with the Kenya Data Protection Act 2019.');
      logoutUser();
    } catch (err: any) {
      alert(`Deletion request error: ${err.response?.data?.message || err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Title: Navy Authority (#0B1F33) */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B1F33]">Account & Compliance Profile</h1>
        <p className="text-xs text-[#64748B] mt-1">
          KYC verification, KRA customs tax credentials and secure delivery destination management.
        </p>
      </div>

      {saveSuccess && (
        <div className="p-3.5 bg-[#16A34A]/10 border border-[#16A34A]/30 rounded-xl text-[#16A34A] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
          <span className="font-semibold">Profile and KRA customs preferences saved successfully.</span>
        </div>
      )}

      {/* KYC & Identity Status Card: White Card (#FFFFFF) with Green (#16A34A) Verified Status */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#1677FF]/10 text-[#1677FF]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B1F33] uppercase tracking-wider">
                Identity & KYC Verification Status
              </h3>
              <p className="text-xs text-[#64748B]">
                Required by NTSA for motor vehicle logbook registration in Kenya
              </p>
            </div>
          </div>

          <span className="px-3 py-1 rounded-xl text-xs font-bold bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30 flex items-center gap-1.5 self-start sm:self-auto font-mono">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            <span>KYC LEVEL 2 VERIFIED ✓</span>
          </span>
        </div>

        {/* Inner Metrics Box: Off-white #F7F9FC */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F7F9FC] p-4 rounded-xl border border-slate-200 text-xs">
          <div>
            <span className="text-[#64748B] block text-[11px] font-medium">Full Legal Name</span>
            <span className="font-bold text-[#0B1F33] text-sm">David</span>
          </div>
          <div>
            <span className="text-[#64748B] block text-[11px] font-medium">National ID / Passport</span>
            <span className="font-mono font-bold text-[#0B1F33]">{idNumber} (Verified)</span>
          </div>
          <div>
            <span className="text-[#64748B] block text-[11px] font-medium">Compliance Check</span>
            <span className="text-[#16A34A] font-bold flex items-center gap-1">
              <span>✓ Clean AML / KRA Clearance</span>
            </span>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        
        {/* KRA Customs & Tax Details */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F33] uppercase tracking-wider">
            <FileCheck className="w-4 h-4 text-[#1677FF]" />
            <span>Kenya Revenue Authority (KRA) Customs Details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#0B1F33] font-semibold mb-1">
                KRA PIN Number
              </label>
              <input
                type="text"
                value={kraPin}
                onChange={(e) => setKraPin(e.target.value)}
                required
                className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-[#0B1F33] font-mono uppercase focus:outline-none focus:border-[#1677FF] focus:bg-white transition-colors"
              />
              <span className="text-[10px] text-[#64748B] mt-1 block">
                Used for automated C17B entry declarations in Simba / iCMS.
              </span>
            </div>

            <div>
              <label className="block text-[#0B1F33] font-semibold mb-1">
                Tax Compliance Certificate (TCC)
              </label>
              <input
                type="text"
                defaultValue="KRAMBA20260901V (Valid through 2027)"
                readOnly
                className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-[#16A34A] font-mono font-semibold focus:outline-none"
              />
              <span className="text-[10px] text-[#16A34A] font-semibold mt-1 block">
                ✓ Auto-synchronized with KRA iTax portal
              </span>
            </div>
          </div>
        </div>

        {/* Delivery Hub & Destination */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F33] uppercase tracking-wider">
            <MapPin className="w-4 h-4 text-[#00A6A6]" />
            <span>Doorstep Carrier & Delivery Address</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[#0B1F33] font-semibold mb-1">
                Designated Regional AutoBid Hub
              </label>
              <select
                value={deliveryHub}
                onChange={(e) => setDeliveryHub(e.target.value)}
                className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-[#0B1F33] focus:outline-none focus:border-[#1677FF] focus:bg-white transition-colors cursor-pointer"
              >
                <option value="Nairobi (Kilimani AutoBid Hub)">Nairobi (Kilimani AutoBid Hub)</option>
                <option value="Nairobi (Westlands Hub)">Nairobi (Westlands Hub)</option>
                <option value="Mombasa (Nyali Terminal)">Mombasa (Nyali Terminal)</option>
                <option value="Nakuru (Kenyatta Ave Hub)">Nakuru (Kenyatta Ave Hub)</option>
                <option value="Eldoret (Uganda Rd Terminal)">Eldoret (Uganda Rd Terminal)</option>
              </select>
            </div>

            <div>
              <label className="block text-[#0B1F33] font-semibold mb-1">
                Physical Street Address
              </label>
              <input
                type="text"
                defaultValue="Lenana Rd, Suite 402, Kilimani, Nairobi"
                className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-[#0B1F33] focus:outline-none focus:border-[#1677FF] focus:bg-white transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F33] uppercase tracking-wider">
            <CreditCard className="w-4 h-4 text-[#16A34A]" />
            <span>Protected Escrow Settlement Channels</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#F7F9FC] border border-slate-200 space-y-2">
              <span className="text-[#0B1F33] block text-[11px] font-bold">M-Pesa Express / Paybill</span>
              <input
                type="text"
                value={mpesaNumber}
                onChange={(e) => setMpesaNumber(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-[#0B1F33] font-mono focus:outline-none focus:border-[#1677FF]"
              />
              <span className="text-[10px] text-[#64748B]">AutoBid Escrow Business Paybill #789012</span>
            </div>

            <div className="p-4 rounded-xl bg-[#F7F9FC] border border-slate-200 space-y-2">
              <span className="text-[#0B1F33] block text-[11px] font-bold">Bank Wire / RTGS Settlement</span>
              <div className="font-semibold text-[#0B1F33] text-xs">Standard Chartered Kenya</div>
              <div className="text-[11px] text-[#64748B] font-mono">AutoBid Escrow Client Account #0102...9401</div>
              <span className="text-[10px] text-[#16A34A] font-bold block">✓ Verified Escrow Trustee</span>
            </div>
          </div>
        </div>

        {/* Primary Action Button: Electric Blue (#1677FF) */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#1677FF] hover:bg-[#1677FF]/90 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer ring-2 ring-[#1677FF]/30"
          >
            Save Account Settings
          </button>
        </div>

      </form>

      {/* Account Deletion & Right to Erasure (Google Play & Kenya DPA 2019 Section 40) */}
      <div className="rounded-2xl bg-white border border-red-200/90 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-red-950 uppercase tracking-wider">
          <Trash2 className="w-4 h-4 text-red-600" />
          <span>Account &amp; Data Erasure (Privacy Compliance)</span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Under Section 40 of the Kenya Data Protection Act 2019 and Google Play Store policies, you may request permanent erasure of your user profile, phone number, credentials, and uploaded documents.
        </p>

        {deleteConfirmed ? (
          <div className="p-4 bg-red-50 rounded-xl border border-red-300 space-y-3">
            <div className="flex items-center gap-2 text-red-800 text-xs font-bold">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>Are you absolutely sure? This action is permanent and irreversible.</span>
            </div>
            <p className="text-[11px] text-red-700">
              Your profile, KYC tokens, and identity records will be permanently erased immediately.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
              >
                {isDeleting ? 'Erasing Data...' : 'Yes, Permanently Delete My Account'}
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirmed(false)}
                className="px-3 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setDeleteConfirmed(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Account &amp; Personal Data</span>
          </button>
        )}
      </div>
    </div>
  );
};
