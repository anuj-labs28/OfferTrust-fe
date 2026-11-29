import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  FileText,
  Hash,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  RotateCcw,
  History,
  Eye,
} from 'lucide-react';
import { verificationApi } from '@/shared/api/endpoints';
import { Drawer, StatusBadge, formatDate, formatDateTime } from '@/shared/components/ui';
import type { DocumentStatus, VerificationDocumentResponse } from '@/shared/types/api';

interface OcrDocumentDrawerProps {
  document: VerificationDocumentResponse | null;
  onClose: () => void;
  onReview?: (
    documentId: number,
    payload: { status: DocumentStatus; remarks?: string; rejectionReason?: string }
  ) => Promise<void>;
}

export const OcrDocumentDrawer: React.FC<OcrDocumentDrawerProps> = ({
  document,
  onClose,
  onReview,
}) => {
  const [tab, setTab] = useState<'ocr' | 'versions' | 'audit'>('ocr');
  const [remarks, setRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data: versions = [] } = useQuery({
    queryKey: ['doc-versions', document?.ownerUserId, document?.documentType],
    queryFn: () =>
      verificationApi.getDocumentVersions(document!.ownerUserId, document!.documentType),
    enabled: Boolean(document && tab === 'versions'),
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['doc-audit', document?.ownerUserId],
    queryFn: () => verificationApi.getAuditHistory(document!.ownerUserId),
    enabled: Boolean(document && tab === 'audit'),
  });

  if (!document) return null;

  let parsedFields: Record<string, unknown> | null = null;
  if (document.ocrExtractedFieldsJson) {
    try {
      parsedFields = JSON.parse(document.ocrExtractedFieldsJson);
    } catch {
      parsedFields = null;
    }
  }

  const handleAction = async (status: DocumentStatus) => {
    if (!onReview) return;
    setSubmitting(true);
    try {
      await onReview(document.id, {
        status,
        remarks: remarks.trim() || undefined,
        rejectionReason: rejectionReason.trim() || undefined,
      });
      setRemarks('');
      setRejectionReason('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer
      open={Boolean(document)}
      onClose={onClose}
      title={`${document.documentDisplayName} (v${document.versionNumber})`}
      subtitle={`Owner: ${document.ownerName} · File: ${document.fileName}`}
    >
      <div className="space-y-5">
        {/* Manual Review Notice */}
        <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 flex items-start gap-2.5 text-xs text-indigo-900">
          <Eye className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Manual Verification Required</p>
            <p className="text-indigo-700 mt-0.5">
              OCR extraction assists reviewers with metadata & anomaly detection. Documents are never
              auto-approved by OCR.
            </p>
          </div>
        </div>

        {/* Flags Banner */}
        {(document.ocrMismatchFlag || document.duplicateFlag || document.suspiciousFlag) && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-1.5">
            <div className="flex items-center gap-2 text-rose-800 font-bold text-xs uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4" /> Automated Risk Flags Detected
            </div>
            <div className="flex flex-wrap gap-2 mt-1">
              {document.ocrMismatchFlag && (
                <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 text-xs font-semibold">
                  OCR Mismatch
                </span>
              )}
              {document.duplicateFlag && (
                <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 text-xs font-semibold">
                  Duplicate SHA-256 Hash
                </span>
              )}
              {document.suspiciousFlag && (
                <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-xs font-semibold">
                  Suspicious Pattern
                </span>
              )}
            </div>
            {document.flagReason && <p className="text-xs text-rose-700">{document.flagReason}</p>}
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
          {(
            [
              { id: 'ocr', label: 'OCR & Metadata', icon: <FileText className="w-3.5 h-3.5" /> },
              { id: 'versions', label: 'Versions', icon: <History className="w-3.5 h-3.5" /> },
              { id: 'audit', label: 'Audit Trail', icon: <AlertTriangle className="w-3.5 h-3.5" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tab === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'ocr' && (
          <div className="space-y-4">
            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500">Current Status</span>
                <div className="mt-1">
                  <StatusBadge status={document.status} />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-slate-500">Uploaded / Expires</span>
                <p className="font-semibold text-slate-800 mt-1">
                  {formatDate(document.createdAt)} · Exp {formatDate(document.expiresAt)}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-600 flex items-center gap-2">
              <Hash className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="truncate">SHA-256: {document.sha256Hash}</span>
            </div>

            {/* Side-by-side OCR Extracted Fields & Raw Text */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Extracted Structured Fields
                </h4>
                {parsedFields ? (
                  <dl className="space-y-2 text-xs">
                    {Object.entries(parsedFields).map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-2 border-b border-slate-100 pb-1">
                        <dt className="text-slate-500 font-medium">{k}</dt>
                        <dd className="font-mono text-slate-900 text-right break-all">
                          {String(v)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="text-xs text-slate-400 italic">
                    {document.ocrExtractedFieldsJson || 'No structured fields extracted.'}
                  </p>
                )}
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-950 text-slate-200">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                  Raw OCR Extracted Text
                </h4>
                <pre className="text-[11px] font-mono whitespace-pre-wrap break-words max-h-60 overflow-y-auto text-emerald-200/90">
                  {document.ocrExtractedText || 'No OCR text available.'}
                </pre>
              </div>
            </div>

            {/* Reviewer Action Panel */}
            {onReview && (
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Manual Reviewer Decision
                </h4>
                <textarea
                  rows={2}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Reviewer remarks (optional)..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <input
                  type="text"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Rejection / resubmission reason (if rejecting)..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={submitting}
                    onClick={() => handleAction('VERIFIED')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Verify Document
                  </button>
                  <button
                    disabled={submitting}
                    onClick={() => handleAction('RESUBMISSION_REQUIRED')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold"
                  >
                    <RotateCcw className="w-4 h-4" /> Request Resubmission
                  </button>
                  <button
                    disabled={submitting}
                    onClick={() => handleAction('REJECTED')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'versions' && (
          <div className="space-y-3">
            {versions.map((v) => (
              <div key={v.id} className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Version {v.versionNumber} {v.currentVersion && '(Current)'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {v.fileName} · {formatDateTime(v.createdAt)}
                  </p>
                </div>
                <StatusBadge status={v.status} />
              </div>
            ))}
          </div>
        )}

        {tab === 'audit' && (
          <div className="space-y-2.5">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-xl border border-slate-200 bg-white text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">{log.action.replace(/_/g, ' ')}</span>
                  <span className="text-slate-400">{formatDateTime(log.createdAt)}</span>
                </div>
                <p className="text-slate-600 mt-1">
                  By <strong>{log.actorName}</strong> ({log.actorRole})
                  {log.previousStatus && log.newStatus && (
                    <> · {log.previousStatus} → {log.newStatus}</>
                  )}
                </p>
                {log.remarks && <p className="text-slate-500 mt-0.5 italic">“{log.remarks}”</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </Drawer>
  );
};
