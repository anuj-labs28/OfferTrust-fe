import React, { useState, useEffect } from 'react';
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
  Copy,
  FileText,
  LayoutGrid,
  Sparkles,
  Check,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import { publicApi } from '@/shared/api/endpoints';
import { extractApiError } from '@/shared/api/client';
import { StatusBadge, formatCurrency, formatDate } from '@/shared/components/ui';
import type { OfferResponse, TransparencyStatsResponse } from '@/shared/types/api';

const FEATURE_CARDS = [
  {
    title: 'Offer Verification',
    desc: 'Check any offer letter against the issuing company in seconds.',
    icon: <ShieldCheck className="w-5 h-5" />,
  },
  {
    title: 'Company Identity Check',
    desc: 'Every employer is confirmed via 4-tier KYC before they can issue an offer.',
    icon: <Building2 className="w-5 h-5" />,
  },
  {
    title: 'Duplicate Detection',
    desc: 'Each offer carries a unique SHA-256 hash so copies and forgeries are flagged.',
    icon: <Copy className="w-5 h-5" />,
  },
  {
    title: 'Signed Offer Letters',
    desc: 'Issue, verify, and accept offers digitally with a tamper-proof audit record.',
    icon: <FileText className="w-5 h-5" />,
  },
  {
    title: 'HR Dashboard',
    desc: 'Track every offer from issuance to accepted in one clear view.',
    icon: <LayoutGrid className="w-5 h-5" />,
  },
  {
    title: 'Candidate Wallet',
    desc: 'Keep all your verified offers safe, private, and consent-shareable in one place.',
    icon: <Briefcase className="w-5 h-5" />,
  },
];

const RECRUITMENT_FAQS = [
  {
    q: 'How does OfferTrust stop fake job offers and forged offer letters?',
    a: 'Every official offer letter issued by a verified employer is registered with a unique Offer Code and a SHA-256 document hash. Candidates, HR teams, and placement cells can verify authenticity publicly on OfferTrust—any edited or fake copy fails verification immediately.',
  },
  {
    q: 'How do companies detect candidate offer-shopping without invading privacy?',
    a: 'OfferTrust solves dual-offer hoarding through consent-gated offer checks: authorized HRs can verify how many active offers a candidate holds only after the candidate grants explicit, time-bound consent.',
  },
  {
    q: 'How does OfferTrust prevent fake companies and unauthorized HR impersonators?',
    a: 'No unverified entity can issue offers. Organizations undergo KYC verification by Placement Coordinators or Platform Admins, and every HR recruiter requires two-step approval: primary authorization by their Company Admin followed by secondary verification from a Placement Coordinator.',
  },
  {
    q: 'How are duplicate or tampered offer submissions caught automatically?',
    a: 'Our duplicacy and OCR inspection engine checks every uploaded offer against existing candidate-organization records and SHA-256 hashes. Duplicate or mismatched documents raise the fraud risk score and trigger automatic alerts for Coordinators and Platform Admins.',
  },
  {
    q: 'Is candidate salary and personal offer data protected from unauthorized access?',
    a: 'Yes. Candidates control granular per-organization permissions (offer count vs. compensation visibility) with optional expiry, while public compensation benchmarks remain 100% anonymized with zero PII.',
  },
  {
    q: 'How does OfferTrust reduce offer ghosting and bring transparency to hiring?',
    a: 'Every offer tracks a tamper-proof audit trail from OFFERED to ACCEPTED, DECLINED, WITHDRAWN, or JOINED, paired with anonymized Min, Avg, and Max compensation benchmarks so both employers and candidates commit with clarity.',
  },
];

export const LandingAndVerifyPage: React.FC = () => {
  const [offerCode, setOfferCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<OfferResponse | null>(null);
  const [publicStats, setPublicStats] = useState<TransparencyStatsResponse | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    let active = true;
    publicApi
      .getPublicTransparency?.()
      .then((stats) => {
        if (active && stats) setPublicStats(stats);
      })
      .catch(() => {
        // Non-blocking: hero preview gracefully falls back if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const featuredBenchmark = publicStats?.companyRoleBenchmarks?.[0];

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
      <section className="relative overflow-hidden bg-[#0d1b42] text-white pt-12 pb-28 sm:pt-16 sm:pb-32">
        <img
          src="/hero-bg.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-70 pointer-events-none select-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0d1b42]/75 via-[#13265c]/45 to-[#162d6e]/25 dark:from-[#050507]/80 dark:via-[#050507]/55 dark:to-[#050507]/35 pointer-events-none"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
              Trusted Recruitment Portal
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
              Offers you can trust,{' '}
              <span className="bg-gradient-to-r from-orange-400 via-orange-500 to-amber-300 bg-clip-text text-transparent">
                on both sides of the table.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              OfferTrust connects company HR teams and candidates through verified, one-of-a-kind
              offer letters. No fake offers, no duplicates, no doubt.
            </p>

            {/* Verification Search Box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerify();
              }}
              className="mt-4 max-w-xl flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 shadow-xl"
            >
              <div className="relative flex-1">
                <label htmlFor="verify-offer-code" className="sr-only">
                  Offer Code
                </label>
                <Search
                  aria-hidden="true"
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                />
                <input
                  id="verify-offer-code"
                  type="text"
                  value={offerCode}
                  onChange={(e) => setOfferCode(e.target.value)}
                  placeholder="Enter Offer Code (e.g. OT-2026-DEMO0001)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 font-mono text-sm focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !offerCode.trim()}
                className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 disabled:opacity-60 text-white font-bold text-sm transition-colors shrink-0 shadow-sm"
              >
                {loading ? 'Verifying...' : 'Verify Authenticity'}
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs text-slate-300">
              <span>Try seeded code:</span>
              <button
                type="button"
                onClick={() => handleVerify('OT-2026-DEMO0001')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-mono text-orange-300 border border-white/15 transition-colors"
              >
                <Sparkles className="w-3 h-3" />
                OT-2026-DEMO0001
              </button>
              <Link
                to="/register"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-white/20 hover:bg-white/10 text-white font-semibold transition-colors"
              >
                For employers
              </Link>
            </div>
          </div>

          {/* Floating Offer Letter Preview Card (Reference Visual) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-sm rounded-2xl bg-white text-slate-900 p-6 shadow-2xl border border-slate-200/80">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Offer Letter
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                  Verified
                </span>
              </div>
              <div className="mt-4">
                <p className="text-lg font-extrabold text-slate-900">
                  {result
                    ? result.roleTitle
                    : featuredBenchmark?.roleTitle || 'Verified Offer Role'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Issued by{' '}
                  {result
                    ? result.organizationName
                    : featuredBenchmark?.organizationName || 'Verified Employer'}
                </p>
              </div>
              <div className="mt-5 space-y-2.5 text-xs text-slate-600">
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-400">Benchmark / CTC</span>
                  <span className="font-bold text-slate-800">
                    {result
                      ? formatCurrency(result.ctcAmount, result.currency)
                      : featuredBenchmark
                      ? formatCurrency(featuredBenchmark.avgCtc, featuredBenchmark.currency)
                      : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-400">Verified Offers</span>
                  <span className="font-semibold text-slate-800">
                    {publicStats ? `${publicStats.totalVerifiedOffers} Live` : '—'}
                  </span>
                </div>
              </div>
              <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400">Reference ID</span>
                <span className="font-mono font-semibold text-slate-800">
                  {result ? result.offerCode : 'OT-2026-DEMO0001'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Verification Result Card (when searched) */}
      {(result || errorMsg) && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 -mt-16 relative z-20 mb-10">
          {errorMsg ? (
            <div
              role="alert"
              className="elevated-card p-6 border-rose-200 bg-rose-50 dark:bg-rose-950/40 flex items-start gap-3"
            >
              <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-bold text-rose-900 dark:text-rose-200">
                  Offer Verification Failed
                </h2>
                <p className="text-sm text-rose-700 dark:text-rose-300 mt-1">{errorMsg}</p>
              </div>
            </div>
          ) : (
            result && (
              <div className="elevated-card overflow-hidden border-slate-200 shadow-2xl">
                <div
                  className={`px-6 py-4 border-b flex flex-wrap items-center justify-between gap-3 ${
                    result.verificationStatus === 'VERIFIED'
                      ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200'
                      : 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {result.verificationStatus === 'VERIFIED' ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="w-6 h-6 text-amber-600" />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">{result.offerCode}</span>
                        <StatusBadge status={result.verificationStatus} />
                        <StatusBadge status={result.offerStatus} />
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {result.verificationRemarks || 'Verified through OfferTrust Ledger'}
                      </p>
                    </div>
                  </div>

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
                          <Building2 className="w-3.5 h-3.5 text-orange-600" /> Organization
                        </p>
                        <p className="font-bold text-slate-900 mt-1">{result.organizationName}</p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <p className="text-xs text-slate-500 flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-orange-600" /> Role Title
                        </p>
                        <p className="font-bold text-slate-900 mt-1">{result.roleTitle}</p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <p className="text-xs text-slate-500 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-orange-600" /> Work Location
                        </p>
                        <p className="font-semibold text-slate-800 mt-1">{result.workLocation || '—'}</p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                        <p className="text-xs text-slate-500 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-orange-600" /> Joining / Expiry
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
                  <div className="p-5 rounded-2xl bg-[#0d1b42] text-white flex flex-col justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-orange-300 font-semibold">
                        Verified Total CTC
                      </p>
                      <p className="text-3xl font-extrabold mt-1">
                        {formatCurrency(result.ctcAmount, result.currency)}
                      </p>
                    </div>
                    <div className="space-y-2.5 mt-5 pt-4 border-t border-white/15 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-300">Fixed Component</span>
                        <span className="font-semibold">
                          {formatCurrency(result.fixedComponent, result.currency)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Variable Component</span>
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

      {/* 6-Card Overlapping Feature Grid */}
      <section className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${result || errorMsg ? 'pt-4' : '-mt-16 relative z-10'}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURE_CARDS.map((card) => (
            <div
              key={card.title}
              className="elevated-card group p-6 text-center shadow-lg transition-all duration-200 hover:-translate-y-1 hover:!bg-orange-600 hover:!border-orange-500 hover:shadow-xl hover:shadow-orange-600/25"
            >
              <div className="w-10 h-10 rounded-xl mx-auto flex items-center justify-center mb-3.5 bg-slate-100 dark:bg-zinc-800 text-[#0d1b42] dark:text-orange-400 group-hover:!bg-white/15 group-hover:!text-white transition-colors">
                {card.icon}
              </div>
              <h2 className="text-sm font-bold text-slate-900 group-hover:!text-white transition-colors">
                {card.title}
              </h2>
              <p className="text-xs mt-1.5 leading-relaxed text-slate-500 group-hover:!text-orange-100 transition-colors">
                {card.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Who We Serve Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-600">
              Who we serve
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              Built for the two people every offer depends on.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Hiring only works when both sides can believe what is on the page. OfferTrust gives
              every stakeholder cryptographic proof.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                Get started <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/transparency"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
              >
                Transparency Benchmarks
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Employers & HR Card (Navy) */}
            <div className="rounded-2xl bg-[#0d1b42] text-white p-6 shadow-xl space-y-4">
              <h3 className="text-base font-bold text-white">Employers and HR</h3>
              <ul className="space-y-3 text-xs text-slate-200">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                  <span>Issue verified, one-of-a-kind offer letters</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                  <span>Protect your brand from fake offers & duplicates</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                  <span>Consent-gated candidate offer checks in real time</span>
                </li>
              </ul>
            </div>

            {/* Candidates Card (White) */}
            <div className="elevated-card p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Candidates</h3>
              <ul className="space-y-3 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <span>Confirm an offer is real before you resign</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <span>Know the employer is 4-tier KYC verified</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                  <span>Keep every offer in one secure, private wallet</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Recruitment Trust FAQs */}
      <section aria-labelledby="faq-heading" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-transparent border border-slate-200/80 dark:border-zinc-800/80 p-6 sm:p-10">
          <div className="max-w-3xl mx-auto text-center mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-600">
              Frequently Asked Questions
            </p>
            <h2 id="faq-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              Trusted answers for hiring teams, campuses, and candidates
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              Everything you need to know about cryptographic offer verification, 4-tier KYC, and consent-first privacy.
            </p>
          </div>

          <div className="max-w-4xl mx-auto space-y-3">
            {RECRUITMENT_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl bg-transparent border transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? 'border-orange-500 dark:border-orange-500 shadow-sm shadow-orange-500/10'
                      : 'border-slate-200/90 dark:border-zinc-800 hover:border-orange-500 dark:hover:border-orange-500'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${idx}`}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 bg-transparent hover:bg-orange-50/30 dark:hover:bg-orange-950/10 transition-colors"
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-orange-600 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={`faq-panel-${idx}`}
                      className="px-6 pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-zinc-800 pt-3"
                    >
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Block Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-4xl mx-auto rounded-2xl bg-gradient-to-br from-orange-50/90 via-white to-indigo-50/60 dark:from-zinc-900 dark:via-zinc-900 dark:to-black border border-orange-200/80 dark:border-orange-500/30 p-8 sm:p-10 text-center space-y-5 shadow-xl">
          <div className="w-12 h-12 rounded-2xl mx-auto bg-orange-50 dark:bg-orange-950/40 text-orange-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="space-y-2 max-w-2xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Ready to send or receive an offer with full confidence?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Join verified employers, campus placement coordinators, and candidates on OfferTrust.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-bold shadow-sm transition-colors"
            >
              Get started <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/transparency"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors"
            >
              View Benchmarks
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
