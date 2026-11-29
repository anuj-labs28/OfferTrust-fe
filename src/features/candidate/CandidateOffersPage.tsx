import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Briefcase,
  Upload,
  History,
  AlertTriangle,
  Building2,
  MapPin,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { offersApi, publicApi } from '@/shared/api/endpoints';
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
import type { OfferResponse, OfferStatus } from '@/shared/types/api';

export const CandidateOffersPage: React.FC = () => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [auditOfferId, setAuditOfferId] = useState<number | null>(null);
  const [statusOffer, setStatusOffer] = useState<OfferResponse | null>(null);
  const [newStatus, setNewStatus] = useState<OfferStatus>('ACCEPTED');
  const [statusRemarks, setStatusRemarks] = useState('');

  // Upload form state
  const [orgId, setOrgId] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [ctcAmount, setCtcAmount] = useState('');
  const [fixedComponent, setFixedComponent] = useState('');
  const [variableComponent, setVariableComponent] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [workLocation, setWorkLocation] = useState('');
  const [joiningDate, setJoiningDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);

  const { data: offers = [], isLoading } = useQuery({
    queryKey: ['my-offers'],
    queryFn: offersApi.getMyOffers,
  });

  const { data: verifiedOrgs = [] } = useQuery({
    queryKey: ['verified-organizations'],
    queryFn: publicApi.getVerifiedOrganizations,
    enabled: uploadOpen,
  });

  const { data: auditLogs = [] } = useQuery({
    queryKey: ['offer-audit', auditOfferId],
    queryFn: () => offersApi.getAuditTrail(auditOfferId!),
    enabled: Boolean(auditOfferId),
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!docFile) throw new Error('Offer document is required');
      return offersApi.uploadCandidateOffer(
        {
          organizationId: Number(orgId),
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
    onSuccess: () => {
      toast.success('Offer uploaded', 'Submitted for verification by HR/Admin.');
      setUploadOpen(false);
      setDocFile(null);
      queryClient.invalidateQueries({ queryKey: ['my-offers'] });
    },
    onError: (err) => toast.error('Offer upload failed', extractApiError(err)),
  });

  const statusMutation = useMutation({
    mutationFn: async () => {
      if (!statusOffer) return;
      return offersApi.updateStatus(statusOffer.id, {
        offerStatus: newStatus,
        remarks: statusRemarks.trim() || undefined,
      });
    },
    onSuccess: () => {
      toast.success('Offer status updated');
      setStatusOffer(null);
      setStatusRemarks('');
      queryClient.invalidateQueries({ queryKey: ['my-offers'] });
    },
    onError: (err) => toast.error('Status update failed', extractApiError(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Recruitment Offers</h1>
          <p className="text-sm text-slate-600 mt-1">
            Track verified offers, upload external offer letters, and manage acceptance status.
          </p>
        </div>
        <button
          onClick={() => setUploadOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm"
        >
          <Upload className="w-4 h-4" />
          Upload Offer Letter
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : offers.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="w-6 h-6" />}
          title="No offers yet"
          description="Official offers issued by verified companies or offers you upload will appear here."
          action={
            <button
              onClick={() => setUploadOpen(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              Upload Your First Offer
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {offers.map((offer) => (
            <Card key={offer.id} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800">
                      {offer.offerCode}
                    </span>
                    <StatusBadge status={offer.verificationStatus} />
                    <StatusBadge status={offer.offerStatus} />
                    {(offer.duplicateFlagged || offer.suspiciousFlagged) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
                        <AlertTriangle className="w-3 h-3" /> Risk Score {offer.fraudRiskScore}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-2">{offer.roleTitle}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 mt-1">
                    <span className="flex items-center gap-1 font-medium text-slate-800">
                      <Building2 className="w-3.5 h-3.5 text-indigo-600" /> {offer.organizationName}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> {offer.workLocation}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" /> Joining{' '}
                      {formatDate(offer.joiningDate)}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-500">Total CTC</p>
                  <p className="text-xl font-extrabold text-indigo-700">
                    {formatCurrency(offer.ctcAmount, offer.currency)}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Fixed {formatCurrency(offer.fixedComponent, offer.currency)} · Var{' '}
                    {formatCurrency(offer.variableComponent, offer.currency)}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  {offer.verificationRemarks || 'Awaiting verification'}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setAuditOfferId(offer.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                  >
                    <History className="w-3.5 h-3.5" /> Audit Trail
                  </button>
                  <button
                    onClick={() => {
                      setStatusOffer(offer);
                      setNewStatus(offer.offerStatus);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Update Status
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Upload Offer Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Offer Letter for Verification"
        subtitle="Provide offer details and attach the official PDF/PNG/JPG offer letter"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            uploadMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Organization *</label>
              <select
                required
                value={orgId}
                onChange={(e) => setOrgId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="">Select company...</option>
                {verifiedOrgs.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Role Title *</label>
              <input
                required
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Software Engineer I"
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
                placeholder="1800000"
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
                placeholder="1500000"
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
                placeholder="300000"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Work Location *</label>
              <input
                required
                value={workLocation}
                onChange={(e) => setWorkLocation(e.target.value)}
                placeholder="Bengaluru"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Joining Date *</label>
              <input
                type="date"
                required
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
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Offer Letter (PDF/PNG/JPG) *
              </label>
              <input
                type="file"
                required
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploadMutation.isPending}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold"
            >
              {uploadMutation.isPending ? 'Uploading...' : 'Submit Offer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Status Modal */}
      <Modal
        open={Boolean(statusOffer)}
        onClose={() => setStatusOffer(null)}
        title="Update Offer Status"
        subtitle={statusOffer ? `${statusOffer.offerCode} · ${statusOffer.roleTitle}` : ''}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            statusMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Offer Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as OfferStatus)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="OFFERED">OFFERED</option>
              <option value="ACCEPTED">ACCEPTED</option>
              <option value="DECLINED">DECLINED</option>
              <option value="WITHDRAWN">WITHDRAWN</option>
              <option value="JOINED">JOINED</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Remarks</label>
            <textarea
              rows={2}
              value={statusRemarks}
              onChange={(e) => setStatusRemarks(e.target.value)}
              placeholder="Optional remarks..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setStatusOffer(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={statusMutation.isPending}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              Save Status
            </button>
          </div>
        </form>
      </Modal>

      {/* Audit Trail Modal */}
      <Modal
        open={Boolean(auditOfferId)}
        onClose={() => setAuditOfferId(null)}
        title="Offer Digital Audit Trail"
      >
        <div className="space-y-2.5">
          {auditLogs.length === 0 ? (
            <p className="text-sm text-slate-500">No audit trail events recorded yet.</p>
          ) : (
            auditLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-xl border border-slate-200 text-xs">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>{log.action}</span>
                  <span className="text-slate-400 font-normal">{formatDateTime(log.createdAt)}</span>
                </div>
                <p className="text-slate-600 mt-1">
                  {log.actorName} ({log.actorRole}) — {log.details}
                </p>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
};
