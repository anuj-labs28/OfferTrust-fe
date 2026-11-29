import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Building2, Globe, Search, CheckCircle2, MapPin } from 'lucide-react';
import { publicApi } from '@/shared/api/endpoints';
import { Card, StatusBadge, Skeleton, EmptyState } from '@/shared/components/ui';

export const VerifiedOrganizationsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ['verified-organizations'],
    queryFn: publicApi.getVerifiedOrganizations,
  });

  const filtered = useMemo(() => {
    if (!search.trim()) return orgs;
    const q = search.toLowerCase();
    return orgs.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        o.domain.toLowerCase().includes(q) ||
        (o.industry || '').toLowerCase().includes(q)
    );
  }, [orgs, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Verified Organizations Directory
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Employers vetted via corporate registration, domain, and multi-tier KYC verification.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, domain, industry..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 className="w-6 h-6" />}
          title="No verified organizations found"
          description="Try adjusting your search query."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((org) => (
            <Card key={org.id} className="flex flex-col justify-between hover:border-indigo-200 transition-colors">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <StatusBadge status={org.status} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-3 flex items-center gap-1.5">
                  {org.name}
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                </h3>
                <p className="text-xs font-medium text-indigo-600 mt-0.5">{org.industry || 'Technology'}</p>
                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-mono">{org.domain}</span>
                  </p>
                  {org.registeredAddress && (
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{org.registeredAddress}</span>
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Reg: {org.registrationNumber}</span>
                {org.website && (
                  <a
                    href={org.website}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-indigo-600 hover:underline"
                  >
                    Website ↗
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
