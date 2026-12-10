import React, { useEffect, useState } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import { Shield, Lock, Phone, UserCheck, UserPlus, User, AlertCircle, Loader2, X, CheckCircle2 } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
  onAuthSuccess?: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login',
  onAuthSuccess,
}) => {
  const { loginUser, registerUser } = useTransaction();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('254700000001');
  const [password, setPassword] = useState('Password123!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError(null);
      setSuccess(null);
      if (initialMode === 'register') {
        setPhone('');
        setPassword('');
      } else {
        setPhone('254700000001');
        setPassword('Password123!');
      }
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const demoAccounts = [
    { label: 'Customer', phone: '254700000001', role: 'Buyer (Escrow & Bids)' },
    { label: 'Exporter', phone: '254700000002', role: 'Japan Yard & QISJ' },
    { label: 'Shipping', phone: '254700000003', role: 'RoRo & Bill of Lading' },
    { label: 'Clearing', phone: '254700000004', role: 'KRA Customs & Port' },
    { label: 'Admin Ops', phone: '254700000005', role: 'Verification & Release' },
  ];

  const handleQuickFill = async (accountPhone: string) => {
    setPhone(accountPhone);
    setPassword('Password123!');
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (mode === 'register') {
        const ok = await registerUser({ fullName: fullName.trim(), phone: phone.trim(), password });
        if (ok) {
          setSuccess('Account created & signed in! Loading AutoBid...');
          setTimeout(() => {
            onAuthSuccess?.();
            onClose();
          }, 700);
        } else {
          setError('Account creation failed. Please try again.');
        }
      } else {
        const ok = await loginUser(phone, password);
        if (ok) {
          setSuccess('Authentication successful! Loading role console...');
          setTimeout(() => {
            onAuthSuccess?.();
            onClose();
          }, 800);
        } else {
          setError('Login failed. Please check your credentials.');
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Connection to AutoBid backend failed.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs font-sans">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] overflow-y-auto">
        
        {/* Header */}
        <div className="bg-[#0B1F33] text-white p-6 pb-5 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1677FF]/20 border border-[#1677FF]/40 flex items-center justify-center text-[#1677FF]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {mode === 'register' ? 'Create AutoBid Account' : 'Sign In to AutoBid'}
              </h2>
              <p className="text-xs text-slate-400">
                {mode === 'register' ? 'Customer Bidding & Escrow Registration' : 'Authenticated RBAC Console Gateway'}
              </p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setSuccess(null);
              }}
              className={`py-2 rounded-lg transition-all cursor-pointer ${
                mode === 'login' ? 'bg-white text-[#0B1F33] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
                setSuccess(null);
                if (phone === '254700000001') setPhone('');
                if (password === 'Password123!') setPassword('');
              }}
              className={`py-2 rounded-lg transition-all cursor-pointer ${
                mode === 'register' ? 'bg-white text-[#0B1F33] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Quick Demo Credentials (Sign In mode only) */}
          {mode === 'login' && (
          <div>
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Quick Login Demo Accounts</span>
              <span className="text-[10px] text-[#00A6A6] font-semibold">Postgres Seeded</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.phone}
                  type="button"
                  onClick={() => handleQuickFill(acc.phone)}
                  className={`text-left p-2 rounded-lg border text-xs transition-all ${
                    phone === acc.phone
                      ? 'border-[#1677FF] bg-[#1677FF]/5 text-[#1677FF] font-bold shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-slate-50/70 text-slate-700'
                  }`}
                >
                  <div className="font-semibold text-[11px]">{acc.label}</div>
                  <div className="text-[10px] text-slate-500 truncate">{acc.role}</div>
                </button>
              ))}
            </div>
          </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{success}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Jane Wanjiku"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1677FF] focus:bg-white transition-all"
                  />
                </div>
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="254700000001"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1677FF] focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1677FF] focus:bg-white transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#1677FF] hover:bg-[#1466dc] text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{mode === 'register' ? 'Creating Account...' : 'Verifying Session...'}</span>
                </>
              ) : mode === 'register' ? (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account &amp; Sign In</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Sign In to Console</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-[#00A6A6]" /> Backend JWT (Port 3000)
            </span>
            <span>Seed Password: Password123!</span>
          </div>
        </div>
      </div>
    </div>
  );
};
