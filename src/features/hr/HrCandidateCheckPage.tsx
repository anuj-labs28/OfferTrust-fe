import React, { useState } from 'react';
import { SearchCheck, Lock, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { offersApi } from '@/shared/api/endpoints';
import { extractApiError } from '@/shared/api/client';
import { useToast } from '@/shared/components/ToastContext';
import { Card, StatusBadge, formatCurrency } from '@/shared/components/ui';
import type { CandidateOfferCheckResponse } from '@/shared/types/api';

export const HrCandidateCheckPage: React.FC = () => {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CandidateOfferCheckResponse | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    setResult(null);
    try {
      const data = await offersApi.checkCandidate(email.trim());
      setResult(data);
    } catch (err) {
      const msg = extractApiError(err);
      setErrorMsg(msg);
      toast.error('Candidate check failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Consent-Gated Candidate Check</h1>
        <p className="text-sm text-slate-600 mt-1">
          Verify if a candidate holds active verified offers and view compensation only when consented.
        </p>
      </div>

      <Card>
        <form onSubmit={handleCheck} className="flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter candidate email (e.g. candidate@offertrust.io)"
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            <SearchCheck className="w-4 h-4" />
            {loading ? 'Checking...' : 'Check Candidate'}
          </button>
        </form>
      </Card>

      {errorMsg && (
        <Card className="border-amber-200 bg-amber-50 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-amber-900">Candidate Check Restricted</h3>
            <p className="text-xs text-amber-800 mt-1">{errorMsg}</p>
          </div>
        </Card>
      )}

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Holds Verified Offer</p>
              <div className="mt-2 flex items-center gap-2">
                {result.holdsVerifiedOffer ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-slate-400" />
                )}
                <span className="text-lg font-bold text-slate-900">
                  {result.holdsVerifiedOffer ? 'Yes' : 'No'}
                </span>
              </div>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Verified Offer Count</p>
              <p className="text-2xl font-extrabold text-indigo-700 mt-1.5">
                {result.verifiedOfferCount}
              </p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase text-slate-500">Compensation Shared</p>
              <div className="mt-2 flex items-center gap-2">
                <Lock
                  className={`w-4 h-4 ${
                    result.compensationShared ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                />
                <span className="text-sm font-bold text-slate-900">
                  {result.compensationShared ? 'Authorized by Candidate' : 'Restricted by Privacy'}
                </span>
              </div>
            </Card>
          </div>

          {result.compensationShared && result.authorizedOffers?.length > 0 && (
            <Card className="p-0 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100">
                <h2 className="text-base font-bold text-slate-900">Authorized Offer Breakdown</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[580px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
                    <tr>
                      <th className="px-6 py-3">Offer Code</th>
                      <th className="px-6 py-3">Organization</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Total CTC</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.authorizedOffers.map((o) => (
                      <tr key={o.offerCode}>
                        <td className="px-6 py-3 font-mono text-xs font-bold">{o.offerCode}</td>
                        <td className="px-6 py-3">{o.organizationName}</td>
                        <td className="px-6 py-3">{o.roleTitle}</td>
                        <td className="px-6 py-3 font-bold text-indigo-700">
                          {formatCurrency(o.ctcAmount, o.currency)}
                        </td>
                        <td className="px-6 py-3">
                          <StatusBadge status={o.offerStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
