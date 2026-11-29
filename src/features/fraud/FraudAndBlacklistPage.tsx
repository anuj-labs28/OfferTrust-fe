import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertOctagon, Ban, Flag, Scale } from 'lucide-react';
import { fraudApi } from '@/shared/api/endpoints';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/shared/components/ToastContext';
import { extractApiError } from '@/shared/api/client';
import { Card, StatusBadge, Skeleton, Modal, formatDateTime } from '@/shared/components/ui';
import type { BlacklistTargetType, FraudReportResponse, FraudReportStatus } from '@/shared/types/api';

export const FraudAndBlacklistPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const isInvestigator =
    user?.role === 'PLATFORM_ADMIN' || user?.role === 'PLACEMENT_COORDINATOR';
  const isAdmin = user?.role === 'PLATFORM_ADMIN';

  // Submit Fraud Report Modal
  const [reportOpen, setReportOpen] = useState(false);
  const [targetType, setTargetType] = useState<BlacklistTargetType>('COMPANY');
  const [targetEntityId, setTargetEntityId] = useState('');
  const [offerId, setOfferId] = useState('');
  const [reason, setReason] = useState('');
  const [evidenceDetails, setEvidenceDetails] = useState('');

  // Review Report Modal (Admin)
  const [reviewReport, setReviewReport] = useState<FraudReportResponse | null>(null);
  const [reportStatus, setReportStatus] = useState<FraudReportStatus>('UNDER_INVESTIGATION');
  const [blacklistTarget, setBlacklistTarget] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState('');

  // Submit Appeal Modal
  const [appealBlacklistId, setAppealBlacklistId] = useState<number | null>(null);
  const [appealExplanation, setAppealExplanation] = useState('');

  // Admin Review Appeal Modal
  const [reviewAppealOpen, setReviewAppealOpen] = useState(false);
  const [appealIdToReview, setAppealIdToReview] = useState('');
  const [appealDecision, setAppealDecision] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [decisionNotes, setDecisionNotes] = useState('');

  const { data: blacklist = [], isLoading: loadingBlacklist } = useQuery({
    queryKey: ['fraud-blacklist'],
    queryFn: fraudApi.getBlacklist,
  });

  const { data: reports = [], isLoading: loadingReports } = useQuery({
    queryKey: ['fraud-reports'],
    queryFn: fraudApi.getReports,
    enabled: isInvestigator,
  });

  const submitReportMutation = useMutation({
    mutationFn: () =>
      fraudApi.submitReport({
        offerId: offerId ? Number(offerId) : undefined,
        targetType,
        targetEntityId: Number(targetEntityId),
        reason: reason.trim(),
        evidenceDetails: evidenceDetails.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success('Fraud report submitted');
      setReportOpen(false);
      setReason('');
      setEvidenceDetails('');
      queryClient.invalidateQueries({ queryKey: ['fraud-reports'] });
    },
    onError: (err) => toast.error('Report failed', extractApiError(err)),
  });

  const reviewReportMutation = useMutation({
    mutationFn: () =>
      fraudApi.reviewReport(reviewReport!.id, {
        status: reportStatus,
        blacklistTarget,
        resolutionNotes: resolutionNotes.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success('Fraud report reviewed');
      setReviewReport(null);
      setResolutionNotes('');
      queryClient.invalidateQueries({ queryKey: ['fraud-reports'] });
      queryClient.invalidateQueries({ queryKey: ['fraud-blacklist'] });
    },
    onError: (err) => toast.error('Review failed', extractApiError(err)),
  });

  const appealMutation = useMutation({
    mutationFn: () =>
      fraudApi.submitAppeal({
        blacklistEntryId: appealBlacklistId!,
        explanation: appealExplanation.trim(),
      }),
    onSuccess: (res) => {
      toast.success('Appeal submitted', `Appeal ID #${res.id}`);
      setAppealBlacklistId(null);
      setAppealExplanation('');
    },
    onError: (err) => toast.error('Appeal failed', extractApiError(err)),
  });

  const reviewAppealMutation = useMutation({
    mutationFn: () =>
      fraudApi.reviewAppeal(Number(appealIdToReview), {
        status: appealDecision,
        decisionNotes: decisionNotes.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success('Appeal decision recorded');
      setReviewAppealOpen(false);
      setAppealIdToReview('');
      setDecisionNotes('');
      queryClient.invalidateQueries({ queryKey: ['fraud-blacklist'] });
    },
    onError: (err) => toast.error('Appeal review failed', extractApiError(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Fraud Reporting, Blacklist & Appeals
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Report suspicious offers or entities, inspect active blacklist entries, and manage appeals.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <button
              onClick={() => setReviewAppealOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Scale className="w-4 h-4 text-indigo-600" /> Review Appeal by ID
            </button>
          )}
          <button
            onClick={() => setReportOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
          >
            <Flag className="w-4 h-4" /> Report Fraud
          </button>
        </div>
      </div>

      {/* Fraud Reports (Admin & Coordinator) */}
      {isInvestigator && (
        <Card className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-rose-600" /> Submitted Fraud Reports
          </h2>
          {loadingReports ? (
            <Skeleton className="h-32" />
          ) : reports.length === 0 ? (
            <p className="text-sm text-slate-500">No fraud reports submitted.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-wrap items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-700">
                        Report #{r.id}
                      </span>
                      <StatusBadge status={r.status} />
                      <span className="text-xs font-semibold text-slate-600">
                        {r.targetType} #{r.targetEntityId}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 mt-1.5">{r.reason}</p>
                    {r.evidenceDetails && (
                      <p className="text-xs text-slate-600 mt-0.5">{r.evidenceDetails}</p>
                    )}
                    <p className="text-[11px] text-slate-400 mt-1">
                      Reported by {r.reportedByName} · {formatDateTime(r.createdAt)}
                    </p>
                  </div>
                  {isAdmin && (
                    <button
                      onClick={() => {
                        setReviewReport(r);
                        setReportStatus(r.status);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                    >
                      Investigate / Resolve
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Active Blacklist */}
      <Card className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Ban className="w-5 h-5 text-slate-800" /> Active Blacklist Registry
        </h2>
        {loadingBlacklist ? (
          <Skeleton className="h-32" />
        ) : blacklist.length === 0 ? (
          <p className="text-sm text-slate-500">No active blacklist entries.</p>
        ) : (
          <div className="space-y-3">
            {blacklist.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-rose-900">
                      Entry #{b.id}
                    </span>
                    <StatusBadge status="BLACKLISTED" />
                    <span className="text-xs font-semibold text-slate-700">
                      {b.targetType} · {b.targetLabel} (ID #{b.targetEntityId})
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1">{b.reason}</p>
                </div>
                <button
                  onClick={() => setAppealBlacklistId(b.id)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                >
                  Submit Appeal
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Submit Report Modal */}
      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report Fraudulent Offer or Entity"
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitReportMutation.mutate();
          }}
          className="space-y-3.5"
        >
          <select
            value={targetType}
            onChange={(e) => setTargetType(e.target.value as BlacklistTargetType)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="COMPANY">COMPANY</option>
            <option value="HR">HR</option>
            <option value="CANDIDATE">CANDIDATE</option>
          </select>
          <input
            type="number"
            required
            value={targetEntityId}
            onChange={(e) => setTargetEntityId(e.target.value)}
            placeholder="Target Entity ID *"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            type="number"
            value={offerId}
            onChange={(e) => setOfferId(e.target.value)}
            placeholder="Related Offer ID (Optional)"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason for report *"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <textarea
            rows={3}
            value={evidenceDetails}
            onChange={(e) => setEvidenceDetails(e.target.value)}
            placeholder="Evidence details..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitReportMutation.isPending}
              className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
            >
              Submit Report
            </button>
          </div>
        </form>
      </Modal>

      {/* Review Report Modal (Admin) */}
      <Modal
        open={Boolean(reviewReport)}
        onClose={() => setReviewReport(null)}
        title={`Review Fraud Report #${reviewReport?.id}`}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            reviewReportMutation.mutate();
          }}
          className="space-y-3.5"
        >
          <select
            value={reportStatus}
            onChange={(e) => setReportStatus(e.target.value as FraudReportStatus)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="OPEN">OPEN</option>
            <option value="UNDER_INVESTIGATION">UNDER_INVESTIGATION</option>
            <option value="SUBSTANTIATED">SUBSTANTIATED</option>
            <option value="DISMISSED">DISMISSED</option>
          </select>
          <label className="flex items-center gap-2 text-xs font-semibold text-rose-700">
            <input
              type="checkbox"
              checked={blacklistTarget}
              onChange={(e) => setBlacklistTarget(e.target.checked)}
              className="accent-rose-600"
            />
            Blacklist target entity immediately
          </label>
          <textarea
            rows={2}
            value={resolutionNotes}
            onChange={(e) => setResolutionNotes(e.target.value)}
            placeholder="Resolution notes..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewReport(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={reviewReportMutation.isPending}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              Save Resolution
            </button>
          </div>
        </form>
      </Modal>

      {/* Submit Appeal Modal */}
      <Modal
        open={Boolean(appealBlacklistId)}
        onClose={() => setAppealBlacklistId(null)}
        title={`Submit Appeal for Blacklist Entry #${appealBlacklistId}`}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            appealMutation.mutate();
          }}
          className="space-y-3.5"
        >
          <textarea
            rows={3}
            required
            value={appealExplanation}
            onChange={(e) => setAppealExplanation(e.target.value)}
            placeholder="Explain why this blacklist entry should be lifted..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAppealBlacklistId(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={appealMutation.isPending}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              Submit Appeal
            </button>
          </div>
        </form>
      </Modal>

      {/* Review Appeal Modal (Admin) */}
      <Modal
        open={reviewAppealOpen}
        onClose={() => setReviewAppealOpen(false)}
        title="Review Blacklist Appeal"
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            reviewAppealMutation.mutate();
          }}
          className="space-y-3.5"
        >
          <input
            type="number"
            required
            value={appealIdToReview}
            onChange={(e) => setAppealIdToReview(e.target.value)}
            placeholder="Appeal ID *"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <select
            value={appealDecision}
            onChange={(e) => setAppealDecision(e.target.value as 'APPROVED' | 'REJECTED')}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
          </select>
          <textarea
            rows={2}
            value={decisionNotes}
            onChange={(e) => setDecisionNotes(e.target.value)}
            placeholder="Decision notes..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewAppealOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={reviewAppealMutation.isPending}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              Submit Decision
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
