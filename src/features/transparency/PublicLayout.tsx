import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, LogOut, LogIn, UserPlus } from 'lucide-react';
import { useAuth, getRoleHomePath } from '@/features/auth/AuthContext';
import { ThemeToggle } from '@/shared/components/ThemeContext';
import { OfferTrustLogo } from '@/shared/components/OfferTrustLogo';

export const PublicLayout: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-[15px] font-medium transition-colors px-3.5 py-2 rounded-lg whitespace-nowrap ${
      isActive
        ? 'text-white bg-white/10'
        : 'text-slate-300 hover:text-white hover:bg-white/10'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[120] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-orange-600 focus:text-white focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#0d1b42]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center shrink-0">
            <OfferTrustLogo size="lg" />
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Verify an offer
            </NavLink>
            <NavLink to="/transparency" className={navLinkClass}>
              Transparency
            </NavLink>
            <NavLink to="/organizations" className={navLinkClass}>
              Verified Companies
            </NavLink>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <ThemeToggle />
            {isAuthenticated && user ? (
              <>
                <span className="hidden md:inline-block text-xs font-medium text-slate-200 px-2.5 py-1 rounded-lg bg-white/10 max-w-[140px] truncate">
                  {user.fullName}
                </span>
                <Link
                  to={getRoleHomePath(user.role)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl border border-rose-400/30 bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 text-xs sm:text-sm font-semibold transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-xs sm:text-sm font-semibold text-white transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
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
        <div className="md:hidden border-t border-white/10 px-4 py-2 flex items-center gap-2 overflow-x-auto bg-[#0b1739]">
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

      <main id="main-content" tabIndex={-1} className="flex-1 pt-[120px] md:pt-20">
        <Outlet />
      </main>

      <footer className="bg-[#0d1b42] text-slate-300 border-t border-white/10 py-10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="md:col-span-2 space-y-2.5">
            <OfferTrustLogo size="sm" />
            <p className="text-slate-400 max-w-sm leading-relaxed">
              The trusted recruitment portal for cryptographically verified offers between companies,
              placement coordinators, and candidates.
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Product</p>
            <div className="flex flex-col gap-1.5">
              <Link to="/" className="hover:text-white transition-colors">Verify an offer</Link>
              <Link to="/transparency" className="hover:text-white transition-colors">Public Benchmarks</Link>
              <Link to="/organizations" className="hover:text-white transition-colors">Verified Companies</Link>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Portal</p>
            <div className="flex flex-col gap-1.5">
              <Link to="/login" className="hover:text-white transition-colors">Login</Link>
              <Link to="/register" className="hover:text-white transition-colors">Get Started</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
