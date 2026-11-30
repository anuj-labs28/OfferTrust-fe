import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ClipboardCheck, Eye, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';
import { verificationApi } from '@/shared/api/endpoints';
import { useToast } from '@/shared/components/ToastContext';
import { extractApiError } from '@/shared/api/client';
import { Card, StatusBadge, Skeleton, EmptyState, Modal, Drawer } from '@/shared/components/ui';
import { OcrDocumentDrawer } from '@/features/verification/OcrDocumentDrawer';
import type {
  ApplicationStatus,
  DocumentStatus,
  HrApplicationResponse,
  VerificationDocumentResponse,
} from '@/shared/types/api';

export const CoordinatorVerifyPage: React.FC = () => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [inspectDoc, setInspectDoc] = useState<VerificationDocumentResponse | null>(null);
  const [docsDrawerUser, setDocsDrawerUser] = useState<HrApplicationResponse | null>(null);
  const [reviewUser, setReviewUser] = useState<HrApplicationResponse | null>(null);
  const [status, setStatus] = useState<ApplicationStatus>('APPROVED');
  const [remarks, setRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  const { data: apps = [], isLoading, isError, error } = useQuery({
    queryKey: ['coordinator-company-hr'],
    queryFn: verificationApi.getCompanyAdminAndHr,
  });

  const docReviewMutation = useMutation({
    mutationFn: ({
      documentId,
      payload,
    }: {
      documentId: number;
      payload: { status: DocumentStatus; remarks?: string; rejectionReason?: string };
    }) => verificationApi.reviewCompanyOrHrDocument(documentId, payload),
    onSuccess: () => {
      toast.success('Document reviewed');
      queryClient.invalidateQueries({ queryKey: ['coordinator-company-hr'] });
    },
    onError: (err) => toast.error('Document review failed', extractApiError(err)),
  });

  const appReviewMutation = useMutation({
    mutationFn: () =>
      verificationApi.reviewCompanyOrHrApplication(reviewUser!.userId, {
        status,
        remarks: remarks.trim() || undefined,
        rejectionReason: rejectionReason.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success('Application reviewed');
      setReviewUser(null);
      setRemarks('');
      setRejectionReason('');
      queryClient.invalidateQueries({ queryKey: ['coordinator-company-hr'] });
    },
    onError: (err) => toast.error('Review failed', extractApiError(err)),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Verify Company Admins & HRs (Tier 2)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Review corporate & recruiter KYC documents before granting them platform verification.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-48" />
      ) : isError ? (
        <Card className="border-amber-200 bg-amber-50 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-amber-900">Verification Access Restricted</h3>
            <p className="text-xs text-amber-800 mt-1">{extractApiError(error)}</p>
          </div>
        </Card>
      ) : apps.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="w-6 h-6" />}
          title="No Company Admin or HR applications"
          description="Pending Company Admin and HR registrations will appear here."
        />
      ) : (
        <div className="space-y-4">
          {apps.map((app) => (
            <Card key={app.userId} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{app.fullName}</h3>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                      {app.role}
                    </span>
                    <StatusBadge status={app.applicationStatus} />
                    {app.role === 'HR' && (
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                          app.companyAuthorized
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {app.companyAuthorized
                          ? 'Company Admin Authorized'
                          : 'Awaiting Company Admin Approval'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {app.email} · {app.organizationName} ({app.organizationStatus}) ·{' '}
                    {app.designation || 'Recruiter'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setDocsDrawerUser(app)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                  >
                    <FileText className="w-3.5 h-3.5 text-indigo-600" />
                    Review Documents ({app.documents.length})
                  </button>
                  <button
                    onClick={() => {
                      setReviewUser(app);
                      setStatus(app.applicationStatus);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Update Status
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-3 border-t border-slate-100">
                {app.documents.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No documents uploaded yet.</p>
                ) : (
                  app.documents.map((doc) => {
                    const flagged = doc.ocrMismatchFlag || doc.duplicateFlag || doc.suspiciousFlag;
                    return (
                      <div
                        key={doc.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {doc.documentDisplayName}
                            </p>
                            {flagged && <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                          </div>
                          <StatusBadge status={doc.status} className="mt-1" />
                        </div>
                        <button
                          onClick={() => setInspectDoc(doc)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold"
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
        open={Boolean(docsDrawerUser)}
        onClose={() => setDocsDrawerUser(null)}
        title={`Submitted Documents — ${docsDrawerUser?.fullName || ''}`}
        subtitle={`${docsDrawerUser?.role || ''} · ${docsDrawerUser?.organizationName || ''}`}
      >
        {docsDrawerUser && docsDrawerUser.documents.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-6 h-6" />}
            title="No documents submitted yet"
            description="This user has not uploaded any KYC verification documents yet."
          />
        ) : (
          <div className="space-y-3">
            {docsDrawerUser?.documents.map((doc) => {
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
        open={Boolean(reviewUser)}
        onClose={() => setReviewUser(null)}
        title="Review Company Admin / HR"
        subtitle={reviewUser ? `${reviewUser.fullName} · ${reviewUser.organizationName}` : ''}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            appReviewMutation.mutate();
          }}
          className="space-y-4"
        >
          {reviewUser?.role === 'HR' && !reviewUser.companyAuthorized && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <strong>Step 1 Pending:</strong> Company Admin must authorize this HR member first before you can approve them.
            </div>
          )}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="PENDING">PENDING</option>
            <option
              value="APPROVED"
              disabled={reviewUser?.role === 'HR' && !reviewUser.companyAuthorized}
            >
              APPROVED
              {reviewUser?.role === 'HR' && !reviewUser.companyAuthorized
                ? ' (Requires Company Admin first)'
                : ''}
            </option>
            <option value="RESUBMISSION_REQUIRED">RESUBMISSION_REQUIRED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="SUSPENDED">SUSPENDED</option>
          </select>
          <textarea
            rows={2}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Remarks..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="text"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Rejection reason (optional)..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewUser(null)}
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
