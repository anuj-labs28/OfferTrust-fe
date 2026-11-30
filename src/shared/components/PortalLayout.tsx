import React, { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  LogOut,
  Menu,
  X,
  Check,
  ExternalLink,
  UserCheck,
  UserCircle2,
  FileText,
  Briefcase,
  Building2,
  Users,
  BarChart3,
  AlertOctagon,
  Lock,
  SearchCheck,
  ClipboardCheck,
} from 'lucide-react';
import { useAuth, getRoleLabel } from '@/features/auth/AuthContext';
import { notificationsApi } from '@/shared/api/endpoints';
import { Drawer, formatDateTime, cn } from '@/shared/components/ui';
import { ThemeToggle } from '@/shared/components/ThemeContext';
import { OfferTrustLogo } from '@/shared/components/OfferTrustLogo';
import type { Role } from '@/shared/types/api';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

function getNavItems(role: Role): NavItem[] {
  switch (role) {
    case 'CANDIDATE':
      return [
        { to: '/candidate', label: 'My Offers', icon: <Briefcase className="w-4 h-4" />, end: true },
        { to: '/candidate/verification', label: 'KYC & Documents', icon: <FileText className="w-4 h-4" /> },
        { to: '/candidate/profile', label: 'Profile & Privacy', icon: <Lock className="w-4 h-4" /> },
        { to: '/candidate/fraud', label: 'Fraud & Appeals', icon: <AlertOctagon className="w-4 h-4" /> },
      ];
    case 'HR':
      return [
        { to: '/hr', label: 'Organization Offers', icon: <Briefcase className="w-4 h-4" />, end: true },
        { to: '/hr/check-candidate', label: 'Check Candidate', icon: <SearchCheck className="w-4 h-4" /> },
        { to: '/hr/candidates', label: 'Verify Candidates', icon: <UserCheck className="w-4 h-4" /> },
        { to: '/hr/verification', label: 'My HR Documents', icon: <FileText className="w-4 h-4" /> },
        { to: '/hr/profile', label: 'My Profile', icon: <UserCircle2 className="w-4 h-4" /> },
        { to: '/hr/fraud', label: 'Fraud & Appeals', icon: <AlertOctagon className="w-4 h-4" /> },
      ];
    case 'COMPANY_ADMIN':
      return [
        { to: '/company-admin', label: 'Authorize HRs', icon: <Users className="w-4 h-4" />, end: true },
        { to: '/company-admin/offers', label: 'Company Offers', icon: <Briefcase className="w-4 h-4" /> },
        { to: '/company-admin/candidates', label: 'Verify Candidates', icon: <UserCheck className="w-4 h-4" /> },
        { to: '/company-admin/check-candidate', label: 'Check Candidate', icon: <SearchCheck className="w-4 h-4" /> },
        { to: '/company-admin/verification', label: 'My KYC Docs', icon: <FileText className="w-4 h-4" /> },
        { to: '/company-admin/profile', label: 'My Profile', icon: <UserCircle2 className="w-4 h-4" /> },
        { to: '/company-admin/fraud', label: 'Fraud & Appeals', icon: <AlertOctagon className="w-4 h-4" /> },
      ];
    case 'PLACEMENT_COORDINATOR':
      return [
        { to: '/coordinator', label: 'Analytics Overview', icon: <BarChart3 className="w-4 h-4" />, end: true },
        { to: '/coordinator/company-hr', label: 'Verify Company & HR', icon: <ClipboardCheck className="w-4 h-4" /> },
        { to: '/coordinator/organizations', label: 'Organizations', icon: <Building2 className="w-4 h-4" /> },
        { to: '/coordinator/verification', label: 'My Coordinator Docs', icon: <FileText className="w-4 h-4" /> },
        { to: '/coordinator/profile', label: 'My Profile', icon: <UserCircle2 className="w-4 h-4" /> },
        { to: '/coordinator/fraud', label: 'Fraud Reports', icon: <AlertOctagon className="w-4 h-4" /> },
      ];
    case 'PLATFORM_ADMIN':
      return [
        { to: '/admin', label: 'Platform Analytics', icon: <BarChart3 className="w-4 h-4" />, end: true },
        { to: '/admin/coordinators', label: 'Verify Coordinators', icon: <UserCheck className="w-4 h-4" /> },
        { to: '/admin/organizations', label: 'Organizations', icon: <Building2 className="w-4 h-4" /> },
        { to: '/admin/profile', label: 'My Profile', icon: <UserCircle2 className="w-4 h-4" /> },
        { to: '/admin/fraud', label: 'Fraud & Blacklist', icon: <AlertOctagon className="w-4 h-4" /> },
      ];
    default:
      return [];
  }
}

export const PortalLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const navItems = user ? getNavItems(user.role) : [];

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: notificationsApi.getUnreadCount,
    refetchInterval: 30000,
    enabled: Boolean(user),
  });

  const { data: notifications = [], isLoading: notifsLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationsApi.getAll,
    enabled: notifOpen && Boolean(user),
  });

  const markReadMutation = useMutation({
    mutationFn: notificationsApi.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const unread = notifications.filter((n) => !n.read);
      await Promise.all(unread.map((n) => notificationsApi.markAsRead(n.id)));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-unread'] });
    },
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full min-h-0 bg-[#0d1b42] text-slate-200">
      <div className="h-16 px-5 shrink-0 flex items-center justify-between border-b border-white/10">
        <Link to="/" className="flex items-center">
          <OfferTrustLogo size="md" />
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-4 shrink-0 border-b border-white/10">
        <div className="p-3 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xs font-semibold text-orange-400 uppercase tracking-wider">
            {user ? getRoleLabel(user.role) : ''}
          </p>
          <p className="text-sm font-bold text-white mt-0.5 truncate">{user?.fullName}</p>
          <p className="text-xs text-slate-300 truncate">{user?.email}</p>
        </div>
      </div>

      <nav className="flex-1 min-h-0 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all',
                isActive
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              )
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}

        <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-1">
          <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
            Public Portal
          </p>
          <Link
            to="/"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-slate-400 hover:bg-slate-900 hover:text-white"
          >
            <span>Verify Offer Code</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/transparency"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-slate-400 hover:bg-slate-900 hover:text-white"
          >
            <span>Transparency Benchmarks</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      <div className="p-3 shrink-0 border-t border-slate-800/80">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-950/50 hover:text-rose-200 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen overflow-hidden flex bg-slate-50 dark:bg-slate-950 transition-colors">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[120] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-indigo-600 focus:text-white focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen">{sidebarContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full shadow-2xl">{sidebarContent}</div>
          <div className="flex-1 bg-slate-900/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="shrink-0 z-30 h-16 bg-[#0d1b42] text-slate-200 border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={sidebarOpen}
              className="lg:hidden p-2 rounded-xl text-slate-200 hover:bg-white/10"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-semibold text-white hidden sm:inline">
              {user ? getRoleLabel(user.role) : ''} Workspace
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs">
              <span className="font-semibold text-white">{user?.fullName}</span>
              <span className="text-slate-400">·</span>
              <span className="font-medium text-orange-400">{user ? getRoleLabel(user.role) : ''}</span>
            </div>

            <button
              onClick={() => setNotifOpen(true)}
              className="relative p-2 rounded-xl text-slate-200 hover:bg-white/10 transition-colors"
              aria-label="Open notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-orange-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
          <Outlet />
        </main>
      </div>

      {/* Notifications Drawer */}
      <Drawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title="Notifications"
        subtitle="Real-time verification, offer, and compliance alerts"
      >
        {notifsLoading ? (
          <p className="text-sm text-slate-500">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-sm">
            No notifications yet. You are all caught up!
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.some((n) => !n.read) && (
              <div className="flex justify-end pb-1">
                <button
                  onClick={() => markAllReadMutation.mutate()}
                  disabled={markAllReadMutation.isPending}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  {markAllReadMutation.isPending ? 'Marking...' : 'Mark all as read'}
                </button>
              </div>
            )}
            {notifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  'p-4 rounded-xl border transition-colors',
                  n.read ? 'bg-white border-slate-200' : 'bg-indigo-50/60 border-indigo-200'
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{n.title}</p>
                    <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                    <p className="text-[11px] text-slate-400 mt-2">{formatDateTime(n.createdAt)}</p>
                  </div>
                  {!n.read && (
                    <button
                      onClick={() => markReadMutation.mutate(n.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" /> Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </div>
  );
};
