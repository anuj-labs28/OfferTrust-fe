import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight, LayoutDashboard, LogOut, LogIn, UserPlus } from 'lucide-react';
import { useAuth, getRoleHomePath } from '@/features/auth/AuthContext';
import { ThemeToggle } from '@/shared/components/ThemeContext';

export const PublicLayout: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors px-3 py-1.5 rounded-lg whitespace-nowrap ${
      isActive
        ? 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-800/70'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <header className="sticky top-0 z-40 glass-card border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                Offer<span className="text-indigo-600 dark:text-indigo-400">Trust</span>
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Verify Offer
            </NavLink>
            <NavLink to="/transparency" className={navLinkClass}>
              Transparency Dashboard
            </NavLink>
            <NavLink to="/organizations" className={navLinkClass}>
              Verified Companies
            </NavLink>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <ThemeToggle />
            {isAuthenticated && user ? (
              <>
                <span className="hidden md:inline-block text-xs font-medium text-slate-600 px-2.5 py-1 rounded-lg bg-slate-100 max-w-[140px] truncate">
                  {user.fullName}
                </span>
                <Link
                  to={getRoleHomePath(user.role)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-semibold transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Register</span>
                  <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
                </Link>
              </>
            )}
          </div>
        </div>
        {/* Mobile Nav Bar */}
        <div className="md:hidden border-t border-slate-200/70 px-4 py-2 flex items-center gap-2 overflow-x-auto bg-white/80">
          <NavLink to="/" end className={navLinkClass}>
            Verify Offer
          </NavLink>
          <NavLink to="/transparency" className={navLinkClass}>
            Transparency
          </NavLink>
          <NavLink to="/organizations" className={navLinkClass}>
            Verified Companies
          </NavLink>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span className="font-semibold text-slate-700 dark:text-slate-200">OfferTrust</span>
            <span>— Transparent & Verified Recruitment Offer Portal</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/transparency" className="hover:text-slate-800">
              Public Benchmarks
            </Link>
            <Link to="/organizations" className="hover:text-slate-800">
              Verified Directory
            </Link>
            <Link to="/login" className="hover:text-slate-800">
              Portal Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
