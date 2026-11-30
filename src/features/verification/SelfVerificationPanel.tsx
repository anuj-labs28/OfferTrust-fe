import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FileUp,
  Eye,
  AlertTriangle,
  CheckCircle2,
  History,
  FileText,
} from 'lucide-react';
import { verificationApi } from '@/shared/api/endpoints';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/shared/components/ToastContext';
import { extractApiError } from '@/shared/api/client';
import { Card, StatusBadge, Skeleton, Modal, formatDateTime } from '@/shared/components/ui';
import { OcrDocumentDrawer } from './OcrDocumentDrawer';
import type { DocumentType, VerificationDocumentResponse } from '@/shared/types/api';

export const SelfVerificationPanel: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [uploadType, setUploadType] = useState<DocumentType | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [expiresAt, setExpiresAt] = useState('');
  const [inspectDoc, setInspectDoc] = useState<VerificationDocumentResponse | null>(null);
  const [showAudit, setShowAudit] = useState(false);

  const { data: checklist = [], isLoading: loadingChecklist } = useQuery({
    queryKey: ['my-checklist'],
    queryFn: verificationApi.getMyChecklist,
  });

  const { data: myDocs = [] } = useQuery({
    queryKey: ['my-documents'],
    queryFn: verificationApi.getMyDocuments,
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['my-audit-history', user?.userId],
    queryFn: () => verificationApi.getAuditHistory(user!.userId),
    enabled: Boolean(showAudit && user?.userId),
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!uploadType || !selectedFile) throw new Error('Select a file');
      return verificationApi.uploadDocument(uploadType, selectedFile, expiresAt || undefined);
    },
    onSuccess: () => {
      toast.success('Document uploaded', 'OCR & duplicate checks completed. Queued for manual review.');
      setUploadType(null);
      setSelectedFile(null);
      setExpiresAt('');
      queryClient.invalidateQueries({ queryKey: ['my-checklist'] });
      queryClient.invalidateQueries({ queryKey: ['my-documents'] });
    },
    onError: (err) => toast.error('Upload failed', extractApiError(err)),
  });

  const docById = new Map(myDocs.map((d) => [d.id, d]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">KYC & Document Verification</h1>
          <p className="text-sm text-slate-600 mt-1">
            Role-specific document checklist with SHA-256 integrity & OCR extraction.
          </p>
        </div>
        <button
          onClick={() => setShowAudit(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
        >
          <History className="w-4 h-4 text-indigo-600" />
          View My Audit Trail
        </button>
      </div>

      {user?.role === 'COMPANY_ADMIN' && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <strong>Company KYC Review:</strong> Upload your required company &amp; identity documents below. Once verified by a Placement Coordinator or Platform Admin, your organization status becomes <strong>VERIFIED</strong> and you can authorize HRs and issue official offers.
        </div>
      )}

      {loadingChecklist ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {checklist.map((item) => {
            const doc = item.currentDocumentId ? docById.get(item.currentDocumentId) : undefined;
            const hasFlags = doc && (doc.ocrMismatchFlag || doc.duplicateFlag || doc.suspiciousFlag);

            return (
              <Card key={item.documentType} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      item.currentStatus === 'VERIFIED'
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-indigo-50 text-indigo-600'
                    }`}
                  >
                    {item.currentStatus === 'VERIFIED' ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <FileText className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{item.displayName}</h3>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                          item.required
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.required ? 'Required' : 'Optional'}
                      </span>
                      <StatusBadge status={item.currentStatus} />
                      {hasFlags && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                          <AlertTriangle className="w-3 h-3" /> Flagged
                        </span>
                      )}
                    </div>
                    {item.currentVersion > 0 && (
                      <p className="text-xs text-slate-500 mt-1">
                        Version {item.currentVersion} {item.remarks ? `· ${item.remarks}` : ''}
                      </p>
                    )}
                    {item.rejectionReason && (
                      <p className="text-xs text-rose-600 mt-1 font-medium">
                        Rejection Reason: {item.rejectionReason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {doc && (
                    <button
                      onClick={() => setInspectDoc(doc)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                    >
                      <Eye className="w-3.5 h-3.5" /> Inspect OCR
                    </button>
                  )}
                  <button
                    onClick={() => setUploadType(item.documentType)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                  >
                    <FileUp className="w-3.5 h-3.5" />
                    {item.currentVersion > 0 ? 'Resubmit' : 'Upload'}
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        open={Boolean(uploadType)}
        onClose={() => setUploadType(null)}
        title="Upload Verification Document"
        subtitle={`Document Type: ${uploadType}`}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            uploadMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Select File (PDF, JPG, JPEG, PNG) *
            </label>
            <input
              type="file"
              required
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Expiry Date (Optional)
            </label>
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setUploadType(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploadMutation.isPending || !selectedFile}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold"
            >
              {uploadMutation.isPending ? 'Uploading & Running OCR...' : 'Upload Document'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Audit History Modal */}
      <Modal
        open={showAudit}
        onClose={() => setShowAudit(false)}
        title="My Verification Audit Trail"
      >
        <div className="space-y-2.5">
          {auditLogs.length === 0 ? (
            <p className="text-sm text-slate-500">No audit events recorded yet.</p>
          ) : (
            auditLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-xl border border-slate-200 text-xs">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>{log.action.replace(/_/g, ' ')}</span>
                  <span className="text-slate-400 font-normal">{formatDateTime(log.createdAt)}</span>
                </div>
                <p className="text-slate-600 mt-1">
                  Actor: {log.actorName} ({log.actorRole})
                  {log.previousStatus && log.newStatus && ` · ${log.previousStatus} → ${log.newStatus}`}
                </p>
                {log.remarks && <p className="text-slate-500 mt-0.5 italic">“{log.remarks}”</p>}
              </div>
            ))
          )}
        </div>
      </Modal>

      <OcrDocumentDrawer document={inspectDoc} onClose={() => setInspectDoc(null)} />
    </div>
  );
};
