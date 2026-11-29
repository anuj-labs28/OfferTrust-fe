import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  ShieldAlert,
  Ban,
} from 'lucide-react';
import { publicApi } from '@/shared/api/endpoints';
import { Card, StatCard, Skeleton } from '@/shared/components/ui';
import { useTheme } from '@/shared/components/ThemeContext';

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

export const AnalyticsDashboardPage: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [chartMode, setChartMode] = useState<'curve' | 'donut'>('curve');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: publicApi.getAdminDashboard,
  });

  const statusChartData = data?.offersByStatus
    ? Object.entries(data.offersByStatus).map(([status, count]) => ({
        status: status.replace(/_/g, ' '),
        count,
      }))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Trust & Placement Analytics</h1>
        <p className="text-sm text-slate-600 mt-1">
          Real-time overview of offer verification, duplicate risk flags, fraud reports, and blacklist status.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Offers"
              value={data?.totalOffers ?? 0}
              icon={<Briefcase className="w-5 h-5" />}
              tone="indigo"
            />
            <StatCard
              label="Verified Offers"
              value={data?.verifiedOffers ?? 0}
              icon={<CheckCircle2 className="w-5 h-5" />}
              tone="emerald"
            />
            <StatCard
              label="Pending Verification"
              value={data?.pendingVerificationOffers ?? 0}
              icon={<Clock className="w-5 h-5" />}
              tone="amber"
            />
            <StatCard
              label="Rejected Offers"
              value={data?.rejectedOffers ?? 0}
              icon={<XCircle className="w-5 h-5" />}
              tone="rose"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Duplicate Flagged"
              value={data?.duplicateFlaggedOffers ?? 0}
              icon={<AlertTriangle className="w-5 h-5" />}
              tone="amber"
            />
            <StatCard
              label="Open Fraud Reports"
              value={data?.totalOpenFraudReports ?? 0}
              icon={<ShieldAlert className="w-5 h-5" />}
              tone="rose"
            />
            <StatCard
              label="Active Blacklist"
              value={data?.activeBlacklistCount ?? 0}
              icon={<Ban className="w-5 h-5" />}
              tone="slate"
            />
          </div>

          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Offers by Lifecycle Status</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Canonical distribution across offer lifecycle stages
                </p>
              </div>
              <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setChartMode('curve')}
                  className={`px-3 py-1 rounded-lg transition-colors ${
                    chartMode === 'curve'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Line / Area
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('donut')}
                  className={`px-3 py-1 rounded-lg transition-colors ${
                    chartMode === 'donut'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Donut
                </button>
              </div>
            </div>

            {statusChartData.length === 0 ? (
              <p className="text-sm text-slate-500">No offer status distribution available yet.</p>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {chartMode === 'curve' ? (
                    <AreaChart
                      data={statusChartData}
                      margin={{ top: 12, right: 20, left: -10, bottom: 5 }}
                    >
                      <defs>
                        <linearGradient id="offerStatusFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        vertical={false}
                        strokeDasharray="4 4"
                        stroke={isDark ? '#1e293b' : '#e2e8f0'}
                      />
                      <XAxis
                        dataKey="status"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: isDark ? '#cbd5e1' : '#475569', fontWeight: 500 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#64748b' }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          borderColor: isDark ? '#334155' : '#e2e8f0',
                          backgroundColor: isDark ? '#0f172a' : '#ffffff',
                          color: isDark ? '#f8fafc' : '#0f172a',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke={isDark ? '#818cf8' : '#4f46e5'}
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#offerStatusFill)"
                        dot={{ r: 5, fill: isDark ? '#818cf8' : '#4f46e5', strokeWidth: 2, stroke: isDark ? '#0f172a' : '#ffffff' }}
                        activeDot={{ r: 7 }}
                      />
                    </AreaChart>
                  ) : (
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={100}
                        paddingAngle={4}
                      >
                        {statusChartData.map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          borderColor: isDark ? '#334155' : '#e2e8f0',
                          backgroundColor: isDark ? '#0f172a' : '#ffffff',
                          color: isDark ? '#f8fafc' : '#0f172a',
                        }}
                      />
                      <Legend />
                    </PieChart>
                  )}
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
};
