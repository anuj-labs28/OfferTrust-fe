import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Building2, CheckCircle2, Search, ShieldCheck, TrendingUp } from 'lucide-react';
import { publicApi } from '@/shared/api/endpoints';
import { Card, StatCard, Skeleton, EmptyState, formatCurrency } from '@/shared/components/ui';
import { useTheme } from '@/shared/components/ThemeContext';

export const TransparencyPage: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['public-transparency'],
    queryFn: publicApi.getPublicTransparency,
  });

  const filtered = useMemo(() => {
    const list = data?.companyRoleBenchmarks ?? [];
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter(
      (b) =>
        b.organizationName.toLowerCase().includes(q) || b.roleTitle.toLowerCase().includes(q)
    );
  }, [data, search]);

  const chartData = useMemo(
    () =>
      filtered.slice(0, 10).map((b) => ({
        label: `${b.organizationName.split(' ')[0]} · ${b.roleTitle}`,
        Min: Number(b.minCtc),
        Avg: Number(b.avgCtc),
        Max: Number(b.maxCtc),
      })),
    [filtered]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> Zero PII · Verified Data Only
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Public Compensation Transparency
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Aggregated benchmarks from cryptographically verified recruitment offers.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by company or role..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard
            label="Verified Offers"
            value={data?.totalVerifiedOffers ?? 0}
            icon={<CheckCircle2 className="w-5 h-5" />}
            tone="emerald"
          />
          <StatCard
            label="Verified Organizations"
            value={data?.totalVerifiedOrganizations ?? 0}
            icon={<Building2 className="w-5 h-5" />}
            tone="indigo"
          />
          <StatCard
            label="Role Benchmarks"
            value={data?.companyRoleBenchmarks?.length ?? 0}
            icon={<TrendingUp className="w-5 h-5" />}
            tone="amber"
          />
        </div>
      )}

      {/* Chart */}
      <Card>
        <h2 className="text-base font-bold text-slate-900 mb-1">
          Company & Role CTC Comparison (Min / Avg / Max)
        </h2>
        <p className="text-xs text-slate-500 mb-5">Showing up to top 10 matching role benchmarks</p>
        {isLoading ? (
          <Skeleton className="h-72 w-full" />
        ) : chartData.length === 0 ? (
          <EmptyState
            icon={<TrendingUp className="w-6 h-6" />}
            title="No benchmark data found"
            description="Try clearing your search filter or check back once more verified offers are published."
          />
        ) : (
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 12, right: 20, left: 10, bottom: 20 }}>
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="4 4"
                  stroke={isDark ? '#1e293b' : '#e2e8f0'}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: isDark ? '#cbd5e1' : '#475569' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: isDark ? '#94a3b8' : '#64748b' }}
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value, 'INR')}
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: isDark ? '#334155' : '#e2e8f0',
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    color: isDark ? '#f8fafc' : '#0f172a',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="Min"
                  stroke={isDark ? '#64748b' : '#94a3b8'}
                  strokeWidth={1.75}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="Avg"
                  stroke={isDark ? '#818cf8' : '#4f46e5'}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="Max"
                  stroke={isDark ? '#34d399' : '#10b981'}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Searchable Table */}
      <Card className="p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">Verified Compensation Benchmarks</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold">
              <tr>
                <th scope="col" className="px-6 py-3">Organization</th>
                <th scope="col" className="px-6 py-3">Role Title</th>
                <th scope="col" className="px-6 py-3">Verified Offers</th>
                <th scope="col" className="px-6 py-3">Min CTC</th>
                <th scope="col" className="px-6 py-3">Avg CTC</th>
                <th scope="col" className="px-6 py-3">Max CTC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row, idx) => (
                <tr key={`${row.organizationId}-${row.roleTitle}-${idx}`} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-semibold text-slate-900">{row.organizationName}</td>
                  <td className="px-6 py-3.5 text-slate-700">{row.roleTitle}</td>
                  <td className="px-6 py-3.5 font-mono text-slate-600">{row.verifiedOfferCount}</td>
                  <td className="px-6 py-3.5 text-slate-600">{formatCurrency(row.minCtc, row.currency)}</td>
                  <td className="px-6 py-3.5 font-bold text-indigo-700">
                    {formatCurrency(row.avgCtc, row.currency)}
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-emerald-700">
                    {formatCurrency(row.maxCtc, row.currency)}
                  </td>
                </tr>
              ))}
              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-500">
                    No matching benchmarks found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
