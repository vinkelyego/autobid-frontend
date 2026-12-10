import React, { useState } from 'react';
import { Vehicle } from '../../types';
import { useTransaction } from '../../context/TransactionContext';
import { Transaction2faModal } from '../common/Transaction2faModal';
import { initiateLiveMpesaStk } from '../../lib/transactions';
import { getStoredToken } from '../../lib/auth';
import {
  X,
  ShieldCheck,
  Smartphone,
  CreditCard,
  Lock,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Info,
  Loader2,
} from 'lucide-react';

interface BiddingAccessPaymentModalProps {
  vehicle: Vehicle;
  onClose: () => void;
  onAccessActivated: () => void;
}

export const BiddingAccessPaymentModal: React.FC<BiddingAccessPaymentModalProps> = ({
  vehicle,
  onClose,
  onAccessActivated,
}) => {
  const { initiateBiddingAccessPayment, confirmBiddingAccessPayment } = useTransaction();

  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'card'>('mpesa');
  const [phoneNumber, setPhoneNumber] = useState('+254 712 345 678');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 8812');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStage, setPaymentStage] = useState<'input' | 'processing' | 'confirmed' | 'failed'>('input');
  const [transactionRef, setTransactionRef] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [show2faModal, setShow2faModal] = useState(false);

  const feeAmount = vehicle.biddingAccessFeeKes || 2500;

  const handleInitiatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setShow2faModal(true);
  };

  const executePayment = async (twoFactorToken: string) => {
    setShow2faModal(false);
    setIsProcessing(true);
    setPaymentStage('processing');
    setErrorMessage(null);

    try {
      if (paymentMethod === 'mpesa' && getStoredToken()) {
        await initiateLiveMpesaStk(
          {
            phoneNumber: phoneNumber.replace(/\D/g, ''),
            amount: feeAmount,
            category: 'BIDDING_FEE',
            description: `Bidding Access Lot #${vehicle.lotNumber} (${vehicle.make} ${vehicle.model})`,
          },
          twoFactorToken,
        );
      }

      const res = await initiateBiddingAccessPayment(
        vehicle.id,
        paymentMethod,
        paymentMethod === 'mpesa' ? phoneNumber : cardNumber
      );
      setTransactionRef(res.transactionRef);

      // Simulate provider callback verification (2.2 seconds)
      setTimeout(() => {
        const verifyRes = confirmBiddingAccessPayment(vehicle.id, res.transactionRef);
        if (verifyRes.success) {
          setIsProcessing(false);
          setPaymentStage('confirmed');
          setTimeout(() => {
            onAccessActivated();
            onClose();
          }, 1500);
        } else {
          setIsProcessing(false);
          setPaymentStage('failed');
          setErrorMessage(verifyRes.message);
        }
      }, 2200);
    } catch (err: any) {
      setIsProcessing(false);
      setPaymentStage('failed');
      setErrorMessage(err?.message || 'Payment initiation failed. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col">
        
        {/* Header Bar */}
        <div className="bg-[#0B1F33] text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#1677FF]/20 text-[#1677FF] border border-[#1677FF]/30">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Unlock Lot-Specific Bidding Access
              </h3>
              <p className="text-xs text-slate-300">
                Lot #{vehicle.lotNumber} · {vehicle.auctionHouse}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5">
          
          {/* Target Vehicle Summary Card */}
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#F7F9FC] border border-slate-200">
            <img
              src={vehicle.imageUrl}
              alt={vehicle.model}
              className="w-16 h-12 object-cover rounded-lg border border-slate-200 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[#0B1F33] truncate">
                {vehicle.year} {vehicle.make} {vehicle.model}
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5 font-mono">
                <span>Lot: #{vehicle.lotNumber}</span>
                <span>·</span>
                <span>Event: {vehicle.auctionEventId}</span>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-xs font-bold text-[#00A6A6]">Access Fee</div>
              <div className="text-base font-extrabold text-[#0B1F33] font-mono">
                KES {feeAmount.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Business Rule Banner */}
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-blue-950">
              <Info className="w-4 h-4 text-[#1677FF] shrink-0" />
              <span>Independent Lot Entitlement Rule</span>
            </div>
            <p className="text-[11px] leading-relaxed text-blue-800">
              This payment activates unlimited bidding and bid increases <strong>strictly for Lot #{vehicle.lotNumber}</strong>. Payment for this lot does not grant access to any other lot at {vehicle.auctionHouse} or other auction houses.
            </p>
          </div>

          {/* STAGE: INPUT */}
          {paymentStage === 'input' && (
            <form onSubmit={handleInitiatePayment} className="space-y-4">
              {/* Payment Method Selector */}
              <div>
                <label className="block text-xs font-bold text-[#0B1F33] uppercase tracking-wider mb-2">
                  Select Payment Method
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('mpesa')}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      paymentMethod === 'mpesa'
                        ? 'border-[#00A6A6] bg-[#E6F5F2] text-[#00A6A6] shadow-xs ring-1 ring-[#00A6A6]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-[#00A6A6]" />
                    <span>M-Pesa STK Push</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-[#1677FF] bg-blue-50 text-[#1677FF] shadow-xs ring-1 ring-[#1677FF]'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-[#1677FF]" />
                    <span>Card / Escrow Pay</span>
                  </button>
                </div>
              </div>

              {/* Conditional Inputs */}
              {paymentMethod === 'mpesa' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Safaricom M-Pesa Number
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                    className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono text-[#0B1F33] font-bold focus:outline-none focus:border-[#00A6A6] focus:bg-white transition-colors"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    You will receive an instant STK pop-up prompt on this handset.
                  </span>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Credit / Debit Card (Tokenized)
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    required
                    className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono text-[#0B1F33] font-bold focus:outline-none focus:border-[#1677FF] focus:bg-white transition-colors"
                  />
                </div>
              )}

              {/* Entitlement Breakdown Details */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px] space-y-1.5">
                <div className="flex justify-between text-slate-600">
                  <span>Customer ID:</span>
                  <span className="font-mono font-semibold text-slate-900">David (ID: KE-8812)</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Auction House:</span>
                  <span className="font-semibold text-slate-900">{vehicle.auctionHouse}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Auction Lot ID:</span>
                  <span className="font-mono font-semibold text-slate-900">{vehicle.auctionLotId}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Access Expiry:</span>
                  <span className="text-slate-900">Until lot closure or auction hammer</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-5 py-2.5 rounded-xl bg-[#1677FF] hover:bg-blue-600 text-white text-xs font-bold shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Pay KES {feeAmount.toLocaleString()} &amp; Unlock Bidding</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STAGE: PROCESSING */}
          {paymentStage === 'processing' && (
            <div className="py-8 text-center space-y-4">
              <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                <div className="w-16 h-16 rounded-full border-4 border-slate-200 border-t-[#1677FF] animate-spin" />
                <Smartphone className="w-6 h-6 text-[#1677FF] absolute" />
              </div>

              <div className="space-y-1">
                <h4 className="text-base font-bold text-[#0B1F33]">
                  Awaiting Payment Confirmation
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  STK prompt sent to {phoneNumber}. Enter your M-Pesa PIN. Verifying transaction with payment gateway...
                </p>
                {transactionRef && (
                  <div className="text-[11px] font-mono text-[#00A6A6] pt-1">
                    Ref: {transactionRef}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <Clock className="w-3.5 h-3.5 animate-pulse" />
                <span>Idempotent verification in progress...</span>
              </div>
            </div>
          )}

          {/* STAGE: CONFIRMED */}
          {paymentStage === 'confirmed' && (
            <div className="py-6 text-center space-y-3">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-[#0B1F33]">
                Bidding Access Activated!
              </h4>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Payment verified. You can now place and raise bids on <strong>Lot #{vehicle.lotNumber}</strong> freely until auction closes.
              </p>
            </div>
          )}

          {/* STAGE: FAILED */}
          {paymentStage === 'failed' && (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-rose-700">
                Payment Verification Failed
              </h4>
              <p className="text-xs text-slate-600">
                {errorMessage || 'Payment could not be verified by the provider.'}
              </p>
              <button
                onClick={() => setPaymentStage('input')}
                className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-slate-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

        </div>

      </div>

      <Transaction2faModal
        isOpen={show2faModal}
        action="BIDDING_ACCESS_PAYMENT"
        title="Verify Bidding Access Payment"
        summary={`Authorize ${paymentMethod === 'mpesa' ? 'M-Pesa STK' : 'Card'} payment for Lot #${vehicle.lotNumber} (${vehicle.make} ${vehicle.model}).`}
        amountLabel={`KES ${feeAmount.toLocaleString()}`}
        amountKes={feeAmount}
        onClose={() => setShow2faModal(false)}
        onVerified={(token) => executePayment(token)}
      />
    </div>
  );
};
