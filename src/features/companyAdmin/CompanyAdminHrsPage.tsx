import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, ShieldCheck, Eye } from 'lucide-react';
import { verificationApi } from '@/shared/api/endpoints';
import { useToast } from '@/shared/components/ToastContext';
import { extractApiError } from '@/shared/api/client';
import { Card, StatusBadge, Skeleton, EmptyState, Modal } from '@/shared/components/ui';
import { OcrDocumentDrawer } from '@/features/verification/OcrDocumentDrawer';
import type { HrApplicationResponse, VerificationDocumentResponse } from '@/shared/types/api';

export const CompanyAdminHrsPage: React.FC = () => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [selectedHr, setSelectedHr] = useState<HrApplicationResponse | null>(null);
  const [inspectDoc, setInspectDoc] = useState<VerificationDocumentResponse | null>(null);
  const [companyAuthorized, setCompanyAuthorized] = useState(true);
  const [canSearchCandidates, setCanSearchCandidates] = useState(true);
  const [canUploadOfferLetters, setCanUploadOfferLetters] = useState(true);
  const [remarks, setRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  const { data: hrs = [], isLoading } = useQuery({
    queryKey: ['company-admin-hrs'],
    queryFn: verificationApi.getCompanyHrs,
  });

  const authMutation = useMutation({
    mutationFn: () =>
      verificationApi.authorizeCompanyHr(selectedHr!.userId, {
        companyAuthorized,
        canSearchCandidates,
        canUploadOfferLetters,
        remarks: remarks.trim() || undefined,
        rejectionReason: rejectionReason.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success('HR authorization updated');
      setSelectedHr(null);
      setRemarks('');
      setRejectionReason('');
      queryClient.invalidateQueries({ queryKey: ['company-admin-hrs'] });
    },
    onError: (err) => toast.error('Authorization failed', extractApiError(err)),
  });

  const openAuthModal = (hr: HrApplicationResponse) => {
    setSelectedHr(hr);
    setCompanyAuthorized(hr.companyAuthorized);
    setCanSearchCandidates(hr.canSearchCandidates);
    setCanUploadOfferLetters(hr.canUploadOfferLetters);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Authorize Company HRs (Tier 3)</h1>
        <p className="text-sm text-slate-600 mt-1">
          Grant or revoke recruiter permissions to search candidates and issue official offer letters.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-48" />
      ) : hrs.length === 0 ? (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title="No HR requests for your company"
          description="HR recruiters registering under your organization will appear here."
        />
      ) : (
        <div className="space-y-4">
          {hrs.map((hr) => (
            <Card key={hr.userId} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{hr.fullName}</h3>
                    <StatusBadge status={hr.applicationStatus} />
                    {hr.companyAuthorized && <StatusBadge status="AUTHORIZED" />}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {hr.email} · {hr.designation || 'HR'} · {hr.organizationName}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2 text-[11px]">
                    <span
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        hr.canSearchCandidates
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      Search Candidates: {hr.canSearchCandidates ? 'Enabled' : 'Disabled'}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        hr.canUploadOfferLetters
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      Issue Offers: {hr.canUploadOfferLetters ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => openAuthModal(hr)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  <ShieldCheck className="w-4 h-4" /> Manage Authorization
                </button>
              </div>

              {hr.documents.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-3 border-t border-slate-100">
                  {hr.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 truncate">
                          {doc.documentDisplayName}
                        </p>
                        <StatusBadge status={doc.status} className="mt-1" />
                      </div>
                      <button
                        onClick={() => setInspectDoc(doc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" /> OCR
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedHr)}
        onClose={() => setSelectedHr(null)}
        title="HR Authorization Permissions"
        subtitle={selectedHr ? `${selectedHr.fullName} (${selectedHr.email})` : ''}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            authMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="space-y-2.5 text-sm">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-semibold text-slate-800">Company Authorized</span>
              <input
                type="checkbox"
                checked={companyAuthorized}
                onChange={(e) => setCompanyAuthorized(e.target.checked)}
                className="w-4 h-4 accent-indigo-600"
              />
            </label>
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-semibold text-slate-800">Can Search Candidates</span>
              <input
                type="checkbox"
                checked={canSearchCandidates}
                onChange={(e) => setCanSearchCandidates(e.target.checked)}
                className="w-4 h-4 accent-indigo-600"
              />
            </label>
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-semibold text-slate-800">Can Issue / Upload Offer Letters</span>
              <input
                type="checkbox"
                checked={canUploadOfferLetters}
                onChange={(e) => setCanUploadOfferLetters(e.target.checked)}
                className="w-4 h-4 accent-indigo-600"
              />
            </label>
          </div>
          <textarea
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Authorization remarks..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Revocation / rejection reason (optional)..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSelectedHr(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={authMutation.isPending}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              Update Authorization
            </button>
          </div>
        </form>
      </Modal>

      <OcrDocumentDrawer document={inspectDoc} onClose={() => setInspectDoc(null)} />
    </div>
  );
};
