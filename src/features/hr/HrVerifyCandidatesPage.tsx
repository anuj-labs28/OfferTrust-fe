import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserCheck, Eye, AlertTriangle, CheckCircle2, XCircle, RotateCcw, FileText } from 'lucide-react';
import { verificationApi } from '@/shared/api/endpoints';
import { useToast } from '@/shared/components/ToastContext';
import { extractApiError } from '@/shared/api/client';
import { Card, StatusBadge, Skeleton, EmptyState, Modal, Drawer } from '@/shared/components/ui';
import { OcrDocumentDrawer } from '@/features/verification/OcrDocumentDrawer';
import type {
  ApplicationStatus,
  CandidateApplicationResponse,
  DocumentStatus,
  VerificationDocumentResponse,
} from '@/shared/types/api';

export const HrVerifyCandidatesPage: React.FC = () => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [inspectDoc, setInspectDoc] = useState<VerificationDocumentResponse | null>(null);
  const [docsDrawerCand, setDocsDrawerCand] = useState<CandidateApplicationResponse | null>(null);
  const [reviewCandidate, setReviewCandidate] = useState<CandidateApplicationResponse | null>(null);
  const [appStatus, setAppStatus] = useState<ApplicationStatus>('APPROVED');
  const [remarks, setRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  const { data: candidates = [], isLoading, isError, error } = useQuery({
    queryKey: ['hr-candidates'],
    queryFn: verificationApi.getCandidates,
  });

  const docReviewMutation = useMutation({
    mutationFn: ({
      documentId,
      payload,
    }: {
      documentId: number;
      payload: { status: DocumentStatus; remarks?: string; rejectionReason?: string };
    }) => verificationApi.reviewCandidateDocument(documentId, payload),
    onSuccess: () => {
      toast.success('Candidate document reviewed');
      queryClient.invalidateQueries({ queryKey: ['hr-candidates'] });
    },
    onError: (err) => toast.error('Document review failed', extractApiError(err)),
  });

  const appReviewMutation = useMutation({
    mutationFn: () =>
      verificationApi.reviewCandidateApplication(reviewCandidate!.userId, {
        status: appStatus,
        remarks: remarks.trim() || undefined,
        rejectionReason: rejectionReason.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success('Candidate application updated');
      setReviewCandidate(null);
      setRemarks('');
      setRejectionReason('');
      queryClient.invalidateQueries({ queryKey: ['hr-candidates'] });
    },
    onError: (err) => toast.error('Application review failed', extractApiError(err)),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Verify Candidates (Tier 4)</h1>
        <p className="text-sm text-slate-600 mt-1">
          Inspect candidate KYC documents with OCR assistance and approve or reject applications.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : isError ? (
        <Card className="border-amber-200 bg-amber-50 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-amber-900">Access Restricted</h3>
            <p className="text-xs text-amber-800 mt-1">{extractApiError(error)}</p>
          </div>
        </Card>
      ) : candidates.length === 0 ? (
        <EmptyState
          icon={<UserCheck className="w-6 h-6" />}
          title="No candidate applications found"
          description="Candidates registered on OfferTrust will appear here for KYC review."
        />
      ) : (
        <div className="space-y-4">
          {candidates.map((cand) => (
            <Card key={cand.userId} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{cand.fullName}</h3>
                    <StatusBadge status={cand.applicationStatus} />
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {cand.candidateType}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {cand.email} {cand.phone ? `· ${cand.phone}` : ''}{' '}
                    {cand.university ? `· ${cand.university}` : ''}{' '}
                    {cand.degree ? `(${cand.degree})` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setDocsDrawerCand(cand)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                  >
                    <FileText className="w-3.5 h-3.5 text-indigo-600" />
                    Review Documents ({cand.documents.length})
                  </button>
                  <button
                    onClick={() => {
                      setReviewCandidate(cand);
                      setAppStatus(cand.applicationStatus);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Update Status
                  </button>
                </div>
              </div>

              {/* Documents list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-3 border-t border-slate-100">
                {cand.documents.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No documents uploaded yet.</p>
                ) : (
                  cand.documents.map((doc) => {
                    const flagged = doc.ocrMismatchFlag || doc.duplicateFlag || doc.suspiciousFlag;
                    return (
                      <div
                        key={doc.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {doc.documentDisplayName}
                            </p>
                            {flagged && <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                          </div>
                          <div className="mt-1">
                            <StatusBadge status={doc.status} />
                          </div>
                        </div>
                        <button
                          onClick={() => setInspectDoc(doc)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" /> Inspect OCR
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Drawer
        open={Boolean(docsDrawerCand)}
        onClose={() => setDocsDrawerCand(null)}
        title={`Submitted Documents — ${docsDrawerCand?.fullName || ''}`}
        subtitle={`${docsDrawerCand?.candidateType || ''} · ${docsDrawerCand?.email || ''}`}
      >
        {docsDrawerCand && docsDrawerCand.documents.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-6 h-6" />}
            title="No documents submitted yet"
            description="This candidate has not uploaded any KYC verification documents yet."
          />
        ) : (
          <div className="space-y-3">
            {docsDrawerCand?.documents.map((doc) => {
              const flagged = doc.ocrMismatchFlag || doc.duplicateFlag || doc.suspiciousFlag;
              return (
                <div
                  key={doc.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">{doc.documentDisplayName}</p>
                      {flagged && <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {doc.fileName} · v{doc.versionNumber}
                    </p>
                    <div className="mt-1.5">
                      <StatusBadge status={doc.status} />
                    </div>
                  </div>
                  <button
                    onClick={() => setInspectDoc(doc)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                  >
                    <Eye className="w-3.5 h-3.5" /> Inspect OCR & Review
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Drawer>

      <OcrDocumentDrawer
        document={inspectDoc}
        onClose={() => setInspectDoc(null)}
        onReview={async (docId, payload) => {
          await docReviewMutation.mutateAsync({ documentId: docId, payload });
        }}
      />

      <Modal
        open={Boolean(reviewCandidate)}
        onClose={() => setReviewCandidate(null)}
        title="Review Candidate Application"
        subtitle={reviewCandidate ? `${reviewCandidate.fullName} (${reviewCandidate.email})` : ''}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            appReviewMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { s: 'APPROVED', label: 'Approve', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
                {
                  s: 'RESUBMISSION_REQUIRED',
                  label: 'Resubmit',
                  icon: <RotateCcw className="w-3.5 h-3.5" />,
                },
                { s: 'REJECTED', label: 'Reject', icon: <XCircle className="w-3.5 h-3.5" /> },
              ] as const
            ).map((btn) => (
              <button
                key={btn.s}
                type="button"
                onClick={() => setAppStatus(btn.s)}
                className={`py-2 px-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1 ${
                  appStatus === btn.s
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {btn.icon}
                {btn.label}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Verification remarks..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Rejection reason (if rejecting/resubmitting)..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewCandidate(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={appReviewMutation.isPending}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              Save Decision
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
