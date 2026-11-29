import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Lock, Save, ShieldCheck, Plus } from 'lucide-react';
import { candidateApi, publicApi } from '@/shared/api/endpoints';
import { useToast } from '@/shared/components/ToastContext';
import { extractApiError } from '@/shared/api/client';
import { Card, StatusBadge, Skeleton, formatDateTime } from '@/shared/components/ui';
import type { CandidateType } from '@/shared/types/api';

export const CandidateProfilePage: React.FC = () => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['candidate-profile'],
    queryFn: candidateApi.getProfile,
  });

  const { data: consents = [] } = useQuery({
    queryKey: ['candidate-consents'],
    queryFn: candidateApi.getConsents,
  });

  const { data: verifiedOrgs = [] } = useQuery({
    queryKey: ['verified-organizations'],
    queryFn: publicApi.getVerifiedOrganizations,
  });

  const [phone, setPhone] = useState('');
  const [university, setUniversity] = useState('');
  const [degree, setDegree] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [candidateType, setCandidateType] = useState<CandidateType>('FRESHER');
  const [allowHrOfferCountCheck, setAllowHrOfferCountCheck] = useState(true);
  const [allowCompensationSharingDefault, setAllowCompensationSharingDefault] = useState(false);

  // Consent form
  const [consentOrgId, setConsentOrgId] = useState('');
  const [canViewOfferCount, setCanViewOfferCount] = useState(true);
  const [canViewCompensation, setCanViewCompensation] = useState(false);
  const [expiresAt, setExpiresAt] = useState('');

  useEffect(() => {
    if (profile) {
      setPhone(profile.phone || '');
      setUniversity(profile.university || '');
      setDegree(profile.degree || '');
      setGraduationYear(profile.graduationYear ? String(profile.graduationYear) : '');
      setCandidateType(profile.candidateType || 'FRESHER');
      setAllowHrOfferCountCheck(profile.allowHrOfferCountCheck);
      setAllowCompensationSharingDefault(profile.allowCompensationSharingDefault);
    }
  }, [profile]);

  const updateProfileMutation = useMutation({
    mutationFn: () =>
      candidateApi.updateProfile({
        phone: phone.trim() || undefined,
        university: university.trim() || undefined,
        degree: degree.trim() || undefined,
        graduationYear: graduationYear ? Number(graduationYear) : undefined,
        nationalId: nationalId.trim() || undefined,
        candidateType,
        allowHrOfferCountCheck,
        allowCompensationSharingDefault,
      }),
    onSuccess: () => {
      toast.success('Profile updated', 'Your KYC checklist and privacy preferences are saved.');
      queryClient.invalidateQueries({ queryKey: ['candidate-profile'] });
      queryClient.invalidateQueries({ queryKey: ['my-checklist'] });
    },
    onError: (err) => toast.error('Update failed', extractApiError(err)),
  });

  const consentMutation = useMutation({
    mutationFn: () =>
      candidateApi.upsertConsent({
        organizationId: Number(consentOrgId),
        canViewOfferCount,
        canViewCompensation,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
      }),
    onSuccess: () => {
      toast.success('Consent saved');
      setConsentOrgId('');
      setExpiresAt('');
      queryClient.invalidateQueries({ queryKey: ['candidate-consents'] });
    },
    onError: (err) => toast.error('Failed to save consent', extractApiError(err)),
  });

  if (isLoading) {
    return <Skeleton className="h-96" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Profile & Privacy Controls</h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage your Fresher/Experienced status and control what HR teams can inspect.
          </p>
        </div>
        {profile && <StatusBadge status={profile.applicationStatus} />}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Form */}
        <Card>
          <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            Candidate Profile & Default Privacy
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateProfileMutation.mutate();
            }}
            className="space-y-3.5"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Candidate Type</label>
              <div className="grid grid-cols-2 gap-2">
                {(['FRESHER', 'EXPERIENCED'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCandidateType(t)}
                    className={`py-2 rounded-xl text-xs font-semibold border ${
                      candidateType === t
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Freshers never require prior experience documents in their KYC checklist.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">University</label>
                <input
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Degree</label>
                <input
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Graduation Year
                </label>
                <input
                  type="number"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                National ID (Optional update)
              </label>
              <input
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                placeholder="Masked / encrypted on server"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="pt-2 space-y-2.5 border-t border-slate-100">
              <label className="flex items-center justify-between gap-3 text-xs cursor-pointer">
                <span className="font-medium text-slate-700">
                  Allow HR to check verified offer count
                </span>
                <input
                  type="checkbox"
                  checked={allowHrOfferCountCheck}
                  onChange={(e) => setAllowHrOfferCountCheck(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600"
                />
              </label>
              <label className="flex items-center justify-between gap-3 text-xs cursor-pointer">
                <span className="font-medium text-slate-700">
                  Share compensation breakdown by default
                </span>
                <input
                  type="checkbox"
                  checked={allowCompensationSharingDefault}
                  onChange={(e) => setAllowCompensationSharingDefault(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={updateProfileMutation.isPending}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {updateProfileMutation.isPending ? 'Saving...' : 'Save Profile & Privacy'}
            </button>
          </form>
        </Card>

        {/* Organization Consents */}
        <Card className="space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Lock className="w-5 h-5 text-emerald-600" />
              Organization Consent Grants
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Grant specific companies permission to inspect your offer count or CTC details.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              consentMutation.mutate();
            }}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
          >
            <select
              required
              value={consentOrgId}
              onChange={(e) => setConsentOrgId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
            >
              <option value="">Select organization...</option>
              {verifiedOrgs.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={canViewOfferCount}
                  onChange={(e) => setCanViewOfferCount(e.target.checked)}
                  className="accent-indigo-600"
                />
                Can View Offer Count
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={canViewCompensation}
                  onChange={(e) => setCanViewCompensation(e.target.checked)}
                  className="accent-indigo-600"
                />
                Can View Compensation
              </label>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Expires At (Optional)
              </label>
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={consentMutation.isPending}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" /> Grant / Update Consent
            </button>
          </form>

          <div className="space-y-2.5">
            {consents.length === 0 ? (
              <p className="text-xs text-slate-500">No organization-specific consents configured.</p>
            ) : (
              consents.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">{c.organizationName}</p>
                    <p className="text-slate-600 mt-0.5">
                      Offer Count: <strong>{c.canViewOfferCount ? 'Yes' : 'No'}</strong> ·
                      Compensation: <strong>{c.canViewCompensation ? 'Yes' : 'No'}</strong>
                    </p>
                    {c.expiresAt && (
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Expires: {formatDateTime(c.expiresAt)}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
