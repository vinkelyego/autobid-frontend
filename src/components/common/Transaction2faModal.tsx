import React, { useEffect, useState } from 'react';
import { Lock, RefreshCw, ShieldCheck, Smartphone, X } from 'lucide-react';
import {
  requestTransaction2fa,
  Transaction2faChallenge,
  verifyTransaction2fa,
} from '../../lib/auth';

interface Transaction2faModalProps {
  isOpen: boolean;
  action: string;
  title: string;
  summary: string;
  amountLabel?: string;
  amountKes?: number;
  onClose: () => void;
  onVerified: (twoFactorToken: string) => void;
}

export function Transaction2faModal({
  isOpen,
  action,
  title,
  summary,
  amountLabel,
  amountKes,
  onClose,
  onVerified,
}: Transaction2faModalProps) {
  const [challenge, setChallenge] = useState<Transaction2faChallenge | null>(null);
  const [code, setCode] = useState('');
  const [isLoadingChallenge, setIsLoadingChallenge] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(300);

  const loadChallenge = async () => {
    setIsLoadingChallenge(true);
    setError(null);
    setCode('');
    try {
      const next = await requestTransaction2fa({
        action,
        summary,
        amountKes,
      });
      setChallenge(next);
      setSecondsLeft(next.expiresInSeconds || 300);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Could not generate 2FA verification code.',
      );
    } finally {
      setIsLoadingChallenge(false);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      setChallenge(null);
      setCode('');
      setError(null);
      return;
    }
    loadChallenge();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, action, summary]);

  useEffect(() => {
    if (!isOpen || !challenge || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, challenge, secondsLeft]);

  if (!isOpen) return null;

  const formatCountdown = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge) return;
    const sanitized = code.replace(/\D/g, '').slice(0, 6);
    if (sanitized.length !== 6) {
      setError('Enter the 6-digit verification code.');
      return;
    }

    setIsVerifying(true);
    setError(null);
    try {
      const res = await verifyTransaction2fa({
        challengeId: challenge.challengeId,
        code: sanitized,
      });
      onVerified(res.twoFactorToken);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Verification failed. Please check the code and try again.',
      );
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/70 p-3 sm:p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Two-Factor Transaction Verification"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between bg-slate-900 px-4 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold leading-tight">{title}</h3>
              <p className="text-[11px] text-slate-300">2FA Transaction Authorization</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
            aria-label="Close 2FA modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-700">{summary}</p>
            {amountLabel && (
              <p className="mt-1 text-sm font-bold text-slate-900">{amountLabel}</p>
            )}
          </div>

          {isLoadingChallenge ? (
            <div className="flex items-center justify-center gap-2 py-6 text-xs font-medium text-slate-500">
              <RefreshCw className="h-4 w-4 animate-spin text-emerald-600" />
              Generating 6-digit security code...
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="h-3.5 w-3.5 text-slate-500" />
                  Sent to <strong className="text-slate-800">{challenge?.destination || 'your phone'}</strong>
                </span>
                <span className="font-mono font-semibold text-slate-700">
                  {formatCountdown(secondsLeft)}
                </span>
              </div>

              {challenge?.devOtpPreview && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
                  <div className="flex items-center justify-between gap-2">
                    <span>
                      Sandbox OTP Preview:{' '}
                      <strong className="font-mono text-sm tracking-widest">
                        {challenge.devOtpPreview}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setCode(challenge.devOtpPreview || '')}
                      className="rounded-md bg-amber-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
                    >
                      Fill Code
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="tx-2fa-otp"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Enter 6-digit verification code
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="tx-2fa-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-center font-mono text-lg font-bold tracking-[0.4em] text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={loadChallenge}
              disabled={isLoadingChallenge || isVerifying}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Resend Code
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isVerifying}
                className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoadingChallenge || isVerifying || code.length !== 6 || secondsLeft <= 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                {isVerifying ? 'Verifying...' : 'Authorize Transaction'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
