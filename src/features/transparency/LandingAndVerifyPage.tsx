import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Briefcase,
  MapPin,
  Calendar,
  Hash,
  BarChart3,
  Lock,
  Sparkles,
} from 'lucide-react';
import { publicApi } from '@/shared/api/endpoints';
import { extractApiError } from '@/shared/api/client';
import { StatusBadge, formatCurrency, formatDate } from '@/shared/components/ui';
import type { OfferResponse } from '@/shared/types/api';

export const LandingAndVerifyPage: React.FC = () => {
  const [offerCode, setOfferCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<OfferResponse | null>(null);

  const handleVerify = async (codeToVerify?: string) => {
    const code = (codeToVerify ?? offerCode).trim();
    if (!code) return;
    if (codeToVerify) setOfferCode(codeToVerify);
    setLoading(true);
    setErrorMsg(null);
    setResult(null);
    try {
      const data = await publicApi.verifyOfferCode(code);
      setResult(data);
    } catch (err) {
      setErrorMsg(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-950 via-slate-900 to-slate-900 text-white py-16 sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.22),transparent_50%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.16),transparent_50%)]" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-xs font-semibold mb-6">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Cryptographically Hashed & Multi-Tier Verified Recruitment Offers
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Verify Any Job Offer in Seconds.
            <span className="block text-emerald-400 mt-1">Eliminate Fake Offers & Offer Fraud.</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto">
            Enter a unique OfferTrust code to instantly inspect employer authenticity, CTC breakdown,
            duplicate flags, and fraud risk score.
          </p>

          {/* Verification Search Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerify();
            }}
            className="mt-8 max-w-2xl mx-auto flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-2xl"
          >
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={offerCode}
                onChange={(e) => setOfferCode(e.target.value)}
                placeholder="Enter Offer Code (e.g. OT-2026-DEMO0001)"
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 font-mono text-sm focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !offerCode.trim()}
              className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-sm transition-colors shrink-0"
            >
              {loading ? 'Verifying...' : 'Verify Authenticity'}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
            <span>Try seeded demo code:</span>
            <button
              type="button"
              onClick={() => handleVerify('OT-2026-DEMO0001')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-mono text-emerald-300 border border-white/10 transition-colors"
            >
              <Sparkles className="w-3 h-3" />
              OT-2026-DEMO0001
            </button>
            <span className="mx-1 text-slate-500">|</span>
            <Link
              to="/login"
              className="px-3 py-1 rounded-lg bg-indigo-500/30 hover:bg-indigo-500/50 text-white font-semibold border border-indigo-400/30 transition-colors"
            >
              Login to Portal
            </Link>
            <Link
              to="/register"
              className="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 font-semibold border border-emerald-400/30 transition-colors"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Verification Result Section */}
      {(result || errorMsg) && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 -mt-8 relative z-10 mb-12">
          {errorMsg ? (
            <div className="elevated-card p-6 border-rose-200 bg-rose-50 flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-rose-900">Offer Verification Failed</h3>
                <p className="text-sm text-rose-700 mt-1">{errorMsg}</p>
              </div>
            </div>
          ) : (
            result && (
              <div className="elevated-card overflow-hidden border-slate-200 shadow-xl">
                <div
                  className={`px-6 py-4 border-b flex flex-wrap items-center justify-between gap-3 ${
                    result.verificationStatus === 'VERIFIED'
                      ? 'bg-emerald-50/90 border-emerald-200'
                      : 'bg-amber-50/90 border-amber-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {result.verificationStatus === 'VERIFIED' ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="w-6 h-6 text-amber-600" />
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">{result.offerCode}</span>
                        <StatusBadge status={result.verificationStatus} />
                        <StatusBadge status={result.offerStatus} />
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {result.verificationRemarks || 'Verified through OfferTrust Ledger'}
                      </p>
                    </div>
                  </div>

                  {/* Fraud Risk Score */}
                  <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-200">
                    <span className="text-xs font-semibold text-slate-500">Fraud Risk Score</span>
                    <span
                      className={`text-base font-extrabold ${
                        result.fraudRiskScore <= 20
                          ? 'text-emerald-600'
                          : result.fraudRiskScore <= 60
                          ? 'text-amber-600'
                          : 'text-rose-600'
                      }`}
                    >
                      {result.fraudRiskScore}/100
                    </span>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <p className="text-xs text-slate-500 flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-indigo-600" /> Organization
                        </p>
                        <p className="font-bold text-slate-900 mt-1">{result.organizationName}</p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <p className="text-xs text-slate-500 flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-indigo-600" /> Role Title
                        </p>
                        <p className="font-bold text-slate-900 mt-1">{result.roleTitle}</p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <p className="text-xs text-slate-500 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-indigo-600" /> Work Location
                        </p>
                        <p className="font-semibold text-slate-800 mt-1">{result.workLocation || '—'}</p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <p className="text-xs text-slate-500 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-indigo-600" /> Joining / Expiry
                        </p>
                        <p className="font-semibold text-slate-800 mt-1">
                          {formatDate(result.joiningDate)} · Exp {formatDate(result.expiryDate)}
                        </p>
                      </div>
                    </div>

                    {(result.duplicateFlagged || result.suspiciousFlagged) && (
                      <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5">
                        <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        <div className="text-xs text-rose-800">
                          <p className="font-bold">Risk Flags Detected</p>
                          <p className="mt-0.5">
                            {result.duplicateFlagged && 'Duplicate offer signature detected. '}
                            {result.suspiciousFlagged && 'Marked suspicious by automated checks. '}
                            {result.fraudRiskRemarks}
                          </p>
                        </div>
                      </div>
                    )}

                    {result.documentHash && (
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 font-mono bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                        <Hash className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">SHA-256: {result.documentHash}</span>
                      </div>
                    )}
                  </div>

                  {/* CTC Breakdown */}
                  <div className="p-5 rounded-2xl bg-indigo-950 text-white flex flex-col justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-indigo-200 font-semibold">
                        Verified Total CTC
                      </p>
                      <p className="text-3xl font-extrabold mt-1">
                        {formatCurrency(result.ctcAmount, result.currency)}
                      </p>
                    </div>
                    <div className="space-y-2.5 mt-5 pt-4 border-t border-indigo-800/80 text-sm">
                      <div className="flex justify-between">
                        <span className="text-indigo-200">Fixed Component</span>
                        <span className="font-semibold">
                          {formatCurrency(result.fixedComponent, result.currency)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-indigo-200">Variable Component</span>
                        <span className="font-semibold">
                          {formatCurrency(result.variableComponent, result.currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          )}
        </section>
      )}

      {/* Trust Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="elevated-card p-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">4-Tier Trust & KYC Chain</h3>
            <p className="text-sm text-slate-600 mt-1.5">
              Platform Admins verify Placement Coordinators, who verify Companies & HR, who verify
              Candidates — with OCR & SHA-256 duplicate detection.
            </p>
          </div>
          <div className="elevated-card p-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Anonymized Pay Transparency</h3>
            <p className="text-sm text-slate-600 mt-1.5">
              Explore verified compensation ranges across companies and roles with zero PII exposure.
            </p>
            <Link
              to="/transparency"
              className="inline-block mt-3 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Explore Transparency Dashboard →
            </Link>
          </div>
          <div className="elevated-card p-6">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Consent-Gated Privacy</h3>
            <p className="text-sm text-slate-600 mt-1.5">
              Candidates control which organizations can check offer counts or view compensation
              breakdowns with granular, expiring consents.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
