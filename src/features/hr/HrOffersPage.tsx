import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, ShieldCheck, History, AlertTriangle, Briefcase, FileText } from 'lucide-react';
import { offersApi, organizationsApi } from '@/shared/api/endpoints';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/shared/components/ToastContext';
import { extractApiError } from '@/shared/api/client';
import {
  Card,
  StatusBadge,
  Skeleton,
  EmptyState,
  Modal,
  formatCurrency,
  formatDate,
  formatDateTime,
} from '@/shared/components/ui';
import type { OfferResponse, VerificationStatus } from '@/shared/types/api';

export const HrOffersPage: React.FC = () => {
  const { user } = useAuth();
  const isHr = user?.role === 'HR';
  const toast = useToast();
  const queryClient = useQueryClient();

  const [issueOpen, setIssueOpen] = useState(false);
  const [orgOpen, setOrgOpen] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [orgDomain, setOrgDomain] = useState('');
  const [orgRegNo, setOrgRegNo] = useState('');
  const [orgIndustry, setOrgIndustry] = useState('');
  const [orgWebsite, setOrgWebsite] = useState('');
  const [orgPan, setOrgPan] = useState('');
  const [orgGst, setOrgGst] = useState('');
  const [orgAddress, setOrgAddress] = useState('');
  const [verifyOffer, setVerifyOffer] = useState<OfferResponse | null>(null);
  const [verifyStatus, setVerifyStatus] = useState<VerificationStatus>('VERIFIED');
  const [verifyRemarks, setVerifyRemarks] = useState('');
  const [auditOfferId, setAuditOfferId] = useState<number | null>(null);
  const [ocrOffer, setOcrOffer] = useState<OfferResponse | null>(null);

  // Issue form
  const [candidateEmail, setCandidateEmail] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [ctcAmount, setCtcAmount] = useState('');
  const [fixedComponent, setFixedComponent] = useState('');
  const [variableComponent, setVariableComponent] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [workLocation, setWorkLocation] = useState('');
  const [joiningDate, setJoiningDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);

  const { data: offers = [], isLoading, isError, error } = useQuery({
    queryKey: ['org-offers'],
    queryFn: offersApi.getOrganizationOffers,
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['offer-audit', auditOfferId],
    queryFn: () => offersApi.getAuditTrail(auditOfferId!),
    enabled: Boolean(auditOfferId),
  });

  const createOrgMutation = useMutation({
    mutationFn: () =>
      organizationsApi.createOrganization({
        name: orgName.trim(),
        domain: orgDomain.trim(),
        registrationNumber: orgRegNo.trim(),
        industry: orgIndustry.trim(),
        website: orgWebsite.trim() || undefined,
        companyPan: orgPan.trim() || undefined,
        gstNumber: orgGst.trim() || undefined,
        registeredAddress: orgAddress.trim() || undefined,
      }),
    onSuccess: (created) => {
      toast.success('Organization Registered', `${created.name} (ID #${created.id}) is pending verification.`);
      setOrgOpen(false);
      setOrgName('');
      setOrgDomain('');
      setOrgRegNo('');
      setOrgIndustry('');
    },
    onError: (err) => toast.error('Organization registration failed', extractApiError(err)),
  });

  const todayStr = new Date().toISOString().split('T')[0];

  const issueMutation = useMutation({
    mutationFn: () => {
      if (joiningDate && joiningDate < todayStr) {
        throw new Error('Joining date cannot be in the past');
      }
      if (expiryDate && expiryDate < todayStr) {
        throw new Error('Offer expiry date cannot be in the past');
      }
      if (joiningDate && expiryDate && expiryDate < joiningDate) {
        throw new Error('Offer expiry date cannot be earlier than the joining date');
      }
      return offersApi.issueOffer(
        {
          candidateEmail: candidateEmail.trim(),
          roleTitle: roleTitle.trim(),
          ctcAmount: Number(ctcAmount),
          fixedComponent: Number(fixedComponent),
          variableComponent: Number(variableComponent),
          currency,
          workLocation: workLocation.trim(),
          joiningDate,
          expiryDate,
        },
        docFile
      );
    },
    onSuccess: (created) => {
      toast.success('Official Offer Issued', `Code: ${created.offerCode}`);
      setIssueOpen(false);
      setDocFile(null);
      queryClient.invalidateQueries({ queryKey: ['org-offers'] });
    },
    onError: (err) => toast.error('Failed to issue offer', extractApiError(err)),
  });

  const verifyMutation = useMutation({
    mutationFn: () =>
      offersApi.verifyOffer(verifyOffer!.id, {
        verificationStatus: verifyStatus,
        remarks: verifyRemarks.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success('Offer verification updated');
      setVerifyOffer(null);
      setVerifyRemarks('');
      queryClient.invalidateQueries({ queryKey: ['org-offers'] });
    },
    onError: (err) => toast.error('Verification failed', extractApiError(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {isHr ? 'My Issued Offers' : 'Company Offers'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {isHr
              ? 'Issue official verified offers and review candidate-uploaded offer letters.'
              : "Monitor offers issued by your company's HRs and review candidate-uploaded offer letters."}
          </p>
        </div>
        {isHr && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIssueOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" /> Issue Official Offer
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : isError ? (
        <Card className="border-amber-200 bg-amber-50 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-amber-900">Access Restricted</h3>
            <p className="text-xs text-amber-800 mt-1">{extractApiError(error)}</p>
          </div>
        </Card>
      ) : offers.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="w-6 h-6" />}
          title="No organization offers yet"
          description="Issue an official offer letter to a candidate to generate a verifiable OfferTrust code."
        />
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => (
            <Card key={offer.id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800">
                      {offer.offerCode}
                    </span>
                    <StatusBadge status={offer.verificationStatus} />
                    <StatusBadge status={offer.offerStatus} />
                    {offer.candidateSubmitted && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        Candidate Submitted
                      </span>
                    )}
                    {offer.externalCompanyName && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        External: {offer.externalCompanyName}
                      </span>
                    )}
                    {(offer.duplicateFlagged || offer.suspiciousFlagged) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
                        <AlertTriangle className="w-3 h-3" /> Risk {offer.fraudRiskScore}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-2">{offer.roleTitle}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Candidate: <strong>{offer.candidateName}</strong> ({offer.candidateEmail}) ·{' '}
                    {offer.workLocation} · Joining {formatDate(offer.joiningDate)}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-extrabold text-indigo-700">
                    {formatCurrency(offer.ctcAmount, offer.currency)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Fixed {formatCurrency(offer.fixedComponent, offer.currency)} · Var{' '}
                    {formatCurrency(offer.variableComponent, offer.currency)}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-500">
                  {offer.verificationRemarks || (offer.candidateSubmitted ? 'Candidate submitted' : 'HR issued')}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {offer.candidateSubmitted && offer.ocrExtractedText && (
                    <button
                      onClick={() => setOcrOffer(offer)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-orange-200 bg-orange-50 hover:bg-orange-100 text-xs font-semibold text-orange-700"
                    >
                      <FileText className="w-3.5 h-3.5" /> PDF / OCR Info
                    </button>
                  )}
                  <button
                    onClick={() => setAuditOfferId(offer.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                  >
                    <History className="w-3.5 h-3.5" /> Audit
                  </button>
                  <button
                    onClick={() => {
                      setVerifyOffer(offer);
                      setVerifyStatus(offer.verificationStatus);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Verify / Review
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Issue Offer Modal */}
      <Modal
        open={issueOpen}
        onClose={() => setIssueOpen(false)}
        title="Issue Official Offer Letter"
        subtitle="Generates a cryptographically tracked OfferTrust code"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            issueMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Candidate Email *
              </label>
              <input
                type="email"
                required
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                placeholder="candidate@offertrust.io"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Role Title *</label>
              <input
                required
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Backend Engineer"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Total CTC *</label>
              <input
                type="number"
                required
                value={ctcAmount}
                onChange={(e) => setCtcAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Currency *</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Fixed Component *</label>
              <input
                type="number"
                required
                value={fixedComponent}
                onChange={(e) => setFixedComponent(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Variable Component *
              </label>
              <input
                type="number"
                required
                value={variableComponent}
                onChange={(e) => setVariableComponent(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Work Location *</label>
              <input
                required
                value={workLocation}
                onChange={(e) => setWorkLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Joining Date *</label>
              <input
                type="date"
                required
                min={todayStr}
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Expiry Date *</label>
              <input
                type="date"
                required
                min={joiningDate || todayStr}
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Offer Letter PDF (Optional)
              </label>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIssueOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={issueMutation.isPending}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              {issueMutation.isPending ? 'Issuing...' : 'Issue Offer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Verify Offer Modal */}
      <Modal
        open={Boolean(verifyOffer)}
        onClose={() => setVerifyOffer(null)}
        title="Verify / Update Offer Authenticity"
        subtitle={verifyOffer ? `${verifyOffer.offerCode} · ${verifyOffer.candidateName}` : ''}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            verifyMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Verification Status
            </label>
            <select
              value={verifyStatus}
              onChange={(e) => setVerifyStatus(e.target.value as VerificationStatus)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="VERIFIED">VERIFIED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="PENDING_VERIFICATION">PENDING_VERIFICATION</option>
              <option value="EXPIRED">EXPIRED</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Remarks</label>
            <textarea
              rows={2}
              value={verifyRemarks}
              onChange={(e) => setVerifyRemarks(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setVerifyOffer(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={verifyMutation.isPending}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
            >
              Save Decision
            </button>
          </div>
        </form>
      </Modal>

      {/* Register Company Modal */}
      <Modal
        open={orgOpen}
        onClose={() => setOrgOpen(false)}
        title="Register New Organization"
        subtitle="Submit corporate registration details for Platform Admin verification"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createOrgMutation.mutate();
          }}
          className="space-y-3.5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Organization Name *"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              value={orgDomain}
              onChange={(e) => setOrgDomain(e.target.value)}
              placeholder="Domain (e.g. acme.com) *"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              value={orgRegNo}
              onChange={(e) => setOrgRegNo(e.target.value)}
              placeholder="Registration / CIN *"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              value={orgIndustry}
              onChange={(e) => setOrgIndustry(e.target.value)}
              placeholder="Industry *"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={orgWebsite}
              onChange={(e) => setOrgWebsite(e.target.value)}
              placeholder="Website URL"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={orgPan}
              onChange={(e) => setOrgPan(e.target.value)}
              placeholder="Company PAN"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={orgGst}
              onChange={(e) => setOrgGst(e.target.value)}
              placeholder="GST Number"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={orgAddress}
              onChange={(e) => setOrgAddress(e.target.value)}
              placeholder="Registered Address"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOrgOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createOrgMutation.isPending}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              {createOrgMutation.isPending ? 'Submitting...' : 'Register Organization'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Audit Modal */}
      <Modal
        open={Boolean(auditOfferId)}
        onClose={() => setAuditOfferId(null)}
        title="Offer Audit Trail"
      >
        <div className="space-y-2.5">
          {auditLogs.map((log) => (
            <div key={log.id} className="p-3 rounded-xl border border-slate-200 text-xs">
              <div className="flex justify-between font-bold">
                <span>{log.action}</span>
                <span className="text-slate-400 font-normal">{formatDateTime(log.createdAt)}</span>
              </div>
              <p className="text-slate-600 mt-1">
                {log.actorName} ({log.actorRole}) — {log.details}
              </p>
            </div>
          ))}
        </div>
      </Modal>

      {/* Extracted PDF / OCR Info Modal */}
      <Modal
        open={Boolean(ocrOffer)}
        onClose={() => setOcrOffer(null)}
        title="Extracted Offer Letter Details (OCR)"
        subtitle={
          ocrOffer
            ? `${ocrOffer.offerCode} · ${ocrOffer.externalCompanyName || ocrOffer.organizationName}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {ocrOffer && (
          <div className="space-y-3 text-xs">
            {ocrOffer.externalCompanyName && (
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900">
                <strong>Issuing Company:</strong> {ocrOffer.externalCompanyName} — Use the extracted contact details below to validate with the issuing HR before verifying.
              </div>
            )}
            <pre className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 whitespace-pre-wrap font-mono text-[11px] max-h-80 overflow-y-auto">
              {ocrOffer.ocrExtractedText || 'No text extracted from document.'}
            </pre>
          </div>
        )}
      </Modal>
    </div>
  );
};
