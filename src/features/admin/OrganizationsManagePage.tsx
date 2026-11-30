import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, Plus, ShieldCheck } from 'lucide-react';
import { organizationsApi } from '@/shared/api/endpoints';
import { useAuth } from '@/features/auth/AuthContext';
import { useToast } from '@/shared/components/ToastContext';
import { extractApiError } from '@/shared/api/client';
import { Card, StatusBadge, Skeleton, Modal } from '@/shared/components/ui';
import type { OrganizationStatus } from '@/shared/types/api';

export const OrganizationsManagePage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const canVerifyOrg =
    user?.role === 'PLATFORM_ADMIN' || user?.role === 'PLACEMENT_COORDINATOR';
  const canCreateOrg =
    user?.role === 'PLATFORM_ADMIN' || user?.role === 'HR' || user?.role === 'COMPANY_ADMIN';

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [companyPan, setCompanyPan] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [registeredAddress, setRegisteredAddress] = useState('');

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ['all-organizations'],
    queryFn: organizationsApi.getAllOrganizations,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      organizationsApi.createOrganization({
        name: name.trim(),
        domain: domain.trim(),
        registrationNumber: registrationNumber.trim(),
        industry: industry.trim(),
        website: website.trim() || undefined,
        companyPan: companyPan.trim() || undefined,
        gstNumber: gstNumber.trim() || undefined,
        registeredAddress: registeredAddress.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success('Organization registered');
      setCreateOpen(false);
      queryClient.invalidateQueries({ queryKey: ['all-organizations'] });
    },
    onError: (err) => toast.error('Creation failed', extractApiError(err)),
  });

  const verifyMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrganizationStatus }) =>
      organizationsApi.verifyOrganization(id, status),
    onSuccess: () => {
      toast.success('Organization status updated');
      queryClient.invalidateQueries({ queryKey: ['all-organizations'] });
    },
    onError: (err) => toast.error('Update failed', extractApiError(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Organizations Registry</h1>
          <p className="text-sm text-slate-600 mt-1">
            Inspect corporate entities and manage verification status.
          </p>
        </div>
        {canCreateOrg && (
          <button
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Register Organization
          </button>
        )}
      </div>

      {isLoading ? (
        <Skeleton className="h-48" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orgs.map((org) => (
            <Card key={org.id} className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{org.name}</h3>
                    <p className="text-xs font-mono text-slate-500">
                      {org.domain} · ID #{org.id}
                    </p>
                  </div>
                </div>
                <StatusBadge status={org.status} />
              </div>

              <div className="text-xs text-slate-600 space-y-1">
                <p>
                  Reg: <strong>{org.registrationNumber}</strong> · Industry: {org.industry}
                </p>
                {(org.companyPan || org.gstNumber) && (
                  <p>
                    PAN: {org.companyPan || '—'} · GST: {org.gstNumber || '—'}
                  </p>
                )}
                {org.registeredAddress && <p>Address: {org.registeredAddress}</p>}
              </div>

              {canVerifyOrg && (
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 mr-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> Set Status:
                  </span>
                  {(['VERIFIED', 'PENDING', 'SUSPENDED', 'BLACKLISTED'] as const).map((st) => (
                    <button
                      key={st}
                      disabled={org.status === st || verifyMutation.isPending}
                      onClick={() => verifyMutation.mutate({ id: org.id, status: st })}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                        org.status === st
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Register Organization"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-3.5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Organization Name *"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="Domain (e.g. acme.com) *"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
              placeholder="Registration / CIN *"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="Industry *"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="Website URL"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={companyPan}
              onChange={(e) => setCompanyPan(e.target.value)}
              placeholder="Company PAN"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
              placeholder="GST Number"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={registeredAddress}
              onChange={(e) => setRegisteredAddress(e.target.value)}
              placeholder="Registered Address"
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              Register
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
