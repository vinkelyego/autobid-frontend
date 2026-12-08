import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CreditCard,
  MapPin,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  UserCheck,
  Loader2,
} from 'lucide-react';
import { useTransaction } from '../../context/TransactionContext';
import { apiClient } from '../../lib/api';

export const AccountView: React.FC = () => {
  const { currentUser, isAuthenticated, logoutUser, updateUserProfile, refreshUserProfile } = useTransaction();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [nationalId, setNationalId] = useState(currentUser?.nationalId || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [deliveryHub, setDeliveryHub] = useState(currentUser?.deliveryHub || 'Nairobi (Kilimani AutoBid Hub)');
  const [mpesaNumber, setMpesaNumber] = useState(currentUser?.phone || '+254 712 345 678');

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);

  // Sync latest saved profile from backend when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      refreshUserProfile().catch(() => {});
    }
  }, [isAuthenticated]);

  // Populate form inputs whenever currentUser changes
  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName || '');
      setNationalId(currentUser.nationalId || '');
      setPhone(currentUser.phone || '');
      setAddress(currentUser.address || '');
      setDeliveryHub(currentUser.deliveryHub || 'Nairobi (Kilimani AutoBid Hub)');
      setMpesaNumber(currentUser.phone || '+254 712 345 678');
    }
  }, [currentUser]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveSuccess(null);

    if (!isAuthenticated) {
      setSaveError('Please Sign In first to save your KYC and delivery profile to your account.');
      return;
    }

    try {
      setIsSaving(true);
      await updateUserProfile({
        fullName: fullName.trim(),
        nationalId: nationalId.trim(),
        phone: phone.trim(),
        address: address.trim(),
        deliveryHub,
      });
      setSaveSuccess('Account details, KYC ID, phone & delivery address saved to server.');
      setTimeout(() => setSaveSuccess(null), 4000);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to save account settings.';
      setSaveError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setIsSaving(false);
    }
  };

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

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
      {/* Title: Navy Authority (#0B1F33) */}
      <div>
        <h1 className="text-lg sm:text-2xl font-extrabold text-[#0B1F33]">Account &amp; KYC Profile</h1>
        <p className="text-xs text-[#64748B] mt-1">
          Manage your identity verification (National ID / Passport), phone number, and delivery address.
        </p>
      </div>

      {saveSuccess && (
        <div className="p-3 sm:p-3.5 bg-[#16A34A]/10 border border-[#16A34A]/30 rounded-xl text-[#16A34A] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
          <span className="font-semibold">{saveSuccess}</span>
        </div>
      )}

      {saveError && (
        <div className="p-3 sm:p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          <span className="font-semibold">{saveError}</span>
        </div>
      )}

      {/* KYC & Identity Status Card */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 sm:p-2.5 rounded-xl bg-[#1677FF]/10 text-[#1677FF] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-[#0B1F33] uppercase tracking-wider">
                Identity &amp; KYC Verification Status
              </h3>
              <p className="text-xs text-[#64748B]">
                Only National ID / Passport, phone number &amp; physical address are required
              </p>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-xl text-[11px] sm:text-xs font-bold border flex items-center gap-1.5 self-start sm:self-auto font-mono shrink-0 ${
              currentUser?.kycApproved
                ? 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30'
                : 'bg-[#F59E0B]/10 text-[#D97706] border-[#F59E0B]/30'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{currentUser?.kycApproved ? 'KYC VERIFIED ✓' : 'KYC PROFILE READY'}</span>
          </span>
        </div>

        {/* Inner Metrics Box */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F7F9FC] p-3.5 sm:p-4 rounded-xl border border-slate-200 text-xs">
          <div className="min-w-0">
            <span className="text-[#64748B] block text-[11px] font-medium">Full Legal Name</span>
            <span className="font-bold text-[#0B1F33] text-sm truncate block">
              {currentUser?.fullName || fullName || 'Guest User'}
            </span>
          </div>
          <div className="min-w-0">
            <span className="text-[#64748B] block text-[11px] font-medium">National ID / Passport</span>
            <span className="font-mono font-bold text-[#0B1F33] truncate block">
              {nationalId || 'Not yet set'}
            </span>
          </div>
          <div className="min-w-0">
            <span className="text-[#64748B] block text-[11px] font-medium">Verified Phone</span>
            <span className="font-mono text-[#16A34A] font-bold truncate block">
              {phone || 'Sign in required'}
            </span>
          </div>
        </div>
      </div>

      {/* Live Profile Form */}
      <form onSubmit={handleSave} className="space-y-4 sm:space-y-6">
        {/* Identity & Contact Details (ID, Phone, Address - NO KRA PIN) */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0B1F33] uppercase tracking-wider">
            <UserCheck className="w-4 h-4 text-[#1677FF] shrink-0" />
            <span>Personal Identification &amp; Contact Details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 text-xs">
            <div>
              <label className="block text-[#0B1F33] font-semibold mb-1">
                Full Legal Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. David Mwangi"
                required
                className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-[#0B1F33] focus:outline-none focus:border-[#1677FF] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label className="block text-[#0B1F33] font-semibold mb-1">
                National ID / Passport Number
              </label>
              <input
                type="text"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                placeholder="e.g. 28491029"
                required
                className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-[#0B1F33] font-mono focus:outline-none focus:border-[#1677FF] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label className="block text-[#0B1F33] font-semibold mb-1">
                Mobile Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 254712345678"
                required
                className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-[#0B1F33] font-mono focus:outline-none focus:border-[#1677FF] focus:bg-white transition-colors"
              />
            </div>

            <div>
              <label className="block text-[#0B1F33] font-semibold mb-1">
                Physical Street Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Lenana Rd, Kilimani, Nairobi"
                required
                className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-[#0B1F33] focus:outline-none focus:border-[#1677FF] focus:bg-white transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Delivery Hub */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0B1F33] uppercase tracking-wider">
            <MapPin className="w-4 h-4 text-[#00A6A6] shrink-0" />
            <span>Preferred Vehicle Delivery Hub</span>
          </div>

          <div className="text-xs">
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
        </div>

        {/* Payment Methods */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0B1F33] uppercase tracking-wider">
            <CreditCard className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>Protected Escrow Settlement Channels</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 text-xs">
            <div className="p-3.5 sm:p-4 rounded-xl bg-[#F7F9FC] border border-slate-200 space-y-2">
              <span className="text-[#0B1F33] block text-[11px] font-bold">M-Pesa Express / Paybill</span>
              <input
                type="text"
                value={mpesaNumber}
                onChange={(e) => setMpesaNumber(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-[#0B1F33] font-mono focus:outline-none focus:border-[#1677FF]"
              />
              <span className="text-[10px] text-[#64748B]">AutoBid Escrow Business Paybill #789012</span>
            </div>

            <div className="p-3.5 sm:p-4 rounded-xl bg-[#F7F9FC] border border-slate-200 space-y-2">
              <span className="text-[#0B1F33] block text-[11px] font-bold">Bank Wire / RTGS Settlement</span>
              <div className="font-semibold text-[#0B1F33] text-xs">Standard Chartered Kenya</div>
              <div className="text-[11px] text-[#64748B] font-mono break-all">AutoBid Escrow Client Account #0102...9401</div>
              <span className="text-[10px] text-[#16A34A] font-bold block">✓ Verified Escrow Trustee</span>
            </div>
          </div>
        </div>

        {/* Primary Action Button */}
        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="submit"
            disabled={isSaving}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-[#1677FF] hover:bg-[#1677FF]/90 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer ring-2 ring-[#1677FF]/30"
          >
            {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isSaving ? 'Saving Profile...' : 'Save Account Settings'}</span>
          </button>
        </div>
      </form>

      {/* Account Deletion & Right to Erasure (Google Play & Kenya DPA 2019 Section 40) */}
      <div className="rounded-2xl bg-white border border-red-200/90 p-3.5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-red-950 uppercase tracking-wider">
          <Trash2 className="w-4 h-4 text-red-600 shrink-0" />
          <span>Account &amp; Data Erasure (Privacy Compliance)</span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Under Section 40 of the Kenya Data Protection Act 2019 and Google Play Store policies, you may request permanent erasure of your user profile, phone number, credentials, and uploaded documents.
        </p>

        {deleteConfirmed ? (
          <div className="p-3.5 sm:p-4 bg-red-50 rounded-xl border border-red-300 space-y-3">
            <div className="flex items-center gap-2 text-red-800 text-xs font-bold">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>Are you absolutely sure? This action is permanent and irreversible.</span>
            </div>
            <p className="text-[11px] text-red-700">
              Your profile, KYC tokens, and identity records will be permanently erased immediately.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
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
