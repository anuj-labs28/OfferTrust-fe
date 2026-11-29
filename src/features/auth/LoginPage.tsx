import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, ArrowRight, Sparkles, UserCheck, Eye, EyeOff } from 'lucide-react';
import { useAuth, getRoleHomePath } from './AuthContext';
import { useToast } from '@/shared/components/ToastContext';
import { ThemeToggle } from '@/shared/components/ThemeContext';
import { extractApiError } from '@/shared/api/client';

const DEMO_ACCOUNTS = [
  {
    label: 'Super Admin',
    role: 'PLATFORM_ADMIN',
    email: 'admin@offertrust.io',
    pass: 'Admin@123',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  {
    label: 'Placement Coordinator',
    role: 'PLACEMENT_COORDINATOR',
    email: 'coordinator@offertrust.io',
    pass: 'Coord@123',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    label: 'HR (Acme Tech)',
    role: 'HR',
    email: 'hr@acmetech.com',
    pass: 'HrPass@123',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    label: 'Candidate',
    role: 'CANDIDATE',
    email: 'candidate@offertrust.io',
    pass: 'Cand@123',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
  },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fromPath = (location.state as { from?: { pathname?: string } })?.from?.pathname;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const auth = await login(email.trim(), password);
      toast.success(`Welcome back, ${auth.fullName}`, `Signed in as ${auth.role.replace(/_/g, ' ')}`);
      navigate(fromPath || getRoleHomePath(auth.role), { replace: true });
    } catch (err) {
      const msg = extractApiError(err);
      setErrorMsg(msg);
      toast.error('Sign in failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setLoading(true);
    setErrorMsg(null);
    try {
      const auth = await login(demoEmail, demoPass);
      toast.success(`Signed in as ${auth.fullName}`, auth.role.replace(/_/g, ' '));
      navigate(getRoleHomePath(auth.role), { replace: true });
    } catch (err) {
      const msg = extractApiError(err);
      setErrorMsg(msg);
      toast.error('Demo sign in failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-emerald-50/30 dark:from-slate-950 dark:via-indigo-950/30 dark:to-slate-950 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="fixed top-4 right-4 z-30">
        <ThemeToggle />
      </div>
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Offer<span className="text-indigo-600 dark:text-indigo-400">Trust</span>
          </span>
        </Link>
        <h1 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">Sign in to your portal</h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Verified recruitment offers, multi-tier KYC & fraud protection
        </p>
      </div>

      <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-md space-y-5">
        <div className="elevated-card p-7">
          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
              {errorMsg}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Work or Personal Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              {loading ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            New to OfferTrust?{' '}
            <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Create an account
            </Link>
          </p>
        </div>

        {/* Quick-Fill Demo Login Panel */}
        <div className="elevated-card p-5 bg-slate-900 text-white border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Quick-Fill Demo Accounts (Live Seeded)
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                disabled={loading}
                onClick={() => quickLogin(acc.email, acc.pass)}
                className="text-left p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 hover:border-indigo-500/60 transition-all group"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-white group-hover:text-indigo-300 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                    {acc.label}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-slate-300 mt-1 truncate">{acc.email}</p>
                <p className="text-[11px] font-mono text-emerald-300/90 truncate">Pass: {acc.pass}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
