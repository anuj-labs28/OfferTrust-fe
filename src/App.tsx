import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/AuthContext';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { ToastProvider } from '@/shared/components/ToastContext';
import { ThemeProvider } from '@/shared/components/ThemeContext';
import { RouteMeta } from '@/shared/components/RouteMeta';
import { Skeleton } from '@/shared/components/ui';

// Layouts (eagerly loaded for instant shell render)
import { PublicLayout } from '@/features/transparency/PublicLayout';
import { PortalLayout } from '@/shared/components/PortalLayout';

// Route-based Code Splitting (Lazy loaded pages)
const LoginPage = lazy(() => import('@/features/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/features/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const LandingAndVerifyPage = lazy(() =>
  import('@/features/transparency/LandingAndVerifyPage').then((m) => ({ default: m.LandingAndVerifyPage }))
);
const TransparencyPage = lazy(() =>
  import('@/features/transparency/TransparencyPage').then((m) => ({ default: m.TransparencyPage }))
);
const VerifiedOrganizationsPage = lazy(() =>
  import('@/features/transparency/VerifiedOrganizationsPage').then((m) => ({
    default: m.VerifiedOrganizationsPage,
  }))
);

const CandidateOffersPage = lazy(() =>
  import('@/features/candidate/CandidateOffersPage').then((m) => ({ default: m.CandidateOffersPage }))
);
const CandidateProfilePage = lazy(() =>
  import('@/features/candidate/CandidateProfilePage').then((m) => ({ default: m.CandidateProfilePage }))
);
const HrOffersPage = lazy(() =>
  import('@/features/hr/HrOffersPage').then((m) => ({ default: m.HrOffersPage }))
);
const HrCandidateCheckPage = lazy(() =>
  import('@/features/hr/HrCandidateCheckPage').then((m) => ({ default: m.HrCandidateCheckPage }))
);
const HrVerifyCandidatesPage = lazy(() =>
  import('@/features/hr/HrVerifyCandidatesPage').then((m) => ({ default: m.HrVerifyCandidatesPage }))
);
const CompanyAdminHrsPage = lazy(() =>
  import('@/features/companyAdmin/CompanyAdminHrsPage').then((m) => ({ default: m.CompanyAdminHrsPage }))
);
const CoordinatorVerifyPage = lazy(() =>
  import('@/features/coordinator/CoordinatorVerifyPage').then((m) => ({ default: m.CoordinatorVerifyPage }))
);
const AnalyticsDashboardPage = lazy(() =>
  import('@/features/admin/AnalyticsDashboardPage').then((m) => ({ default: m.AnalyticsDashboardPage }))
);
const AdminCoordinatorsPage = lazy(() =>
  import('@/features/admin/AdminCoordinatorsPage').then((m) => ({ default: m.AdminCoordinatorsPage }))
);
const OrganizationsManagePage = lazy(() =>
  import('@/features/admin/OrganizationsManagePage').then((m) => ({ default: m.OrganizationsManagePage }))
);
const SelfVerificationPanel = lazy(() =>
  import('@/features/verification/SelfVerificationPanel').then((m) => ({ default: m.SelfVerificationPanel }))
);
const FraudAndBlacklistPage = lazy(() =>
  import('@/features/fraud/FraudAndBlacklistPage').then((m) => ({ default: m.FraudAndBlacklistPage }))
);
const MyProfilePage = lazy(() =>
  import('@/features/profile/MyProfilePage').then((m) => ({ default: m.MyProfilePage }))
);

const PageFallback: React.FC = () => (
  <div className="max-w-5xl mx-auto p-6 space-y-4" role="status" aria-label="Loading page">
    <Skeleton className="h-10 w-64" />
    <Skeleton className="h-40 w-full" />
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <RouteMeta />
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  {/* Public Routes */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<LandingAndVerifyPage />} />
                    <Route path="/transparency" element={<TransparencyPage />} />
                    <Route path="/organizations" element={<VerifiedOrganizationsPage />} />
                  </Route>

                  {/* Auth Routes */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  {/* Candidate Portal */}
                  <Route
                    path="/candidate"
                    element={
                      <ProtectedRoute allowedRoles={['CANDIDATE']}>
                        <PortalLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<CandidateOffersPage />} />
                    <Route path="verification" element={<SelfVerificationPanel />} />
                    <Route path="profile" element={<CandidateProfilePage />} />
                    <Route path="fraud" element={<FraudAndBlacklistPage />} />
                  </Route>

                  {/* HR Portal */}
                  <Route
                    path="/hr"
                    element={
                      <ProtectedRoute allowedRoles={['HR']}>
                        <PortalLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<HrOffersPage />} />
                    <Route path="check-candidate" element={<HrCandidateCheckPage />} />
                    <Route path="candidates" element={<HrVerifyCandidatesPage />} />
                    <Route path="verification" element={<SelfVerificationPanel />} />
                    <Route path="profile" element={<MyProfilePage />} />
                    <Route path="fraud" element={<FraudAndBlacklistPage />} />
                  </Route>

                  {/* Company Admin Portal */}
                  <Route
                    path="/company-admin"
                    element={
                      <ProtectedRoute allowedRoles={['COMPANY_ADMIN']}>
                        <PortalLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<CompanyAdminHrsPage />} />
                    <Route path="offers" element={<HrOffersPage />} />
                    <Route path="candidates" element={<HrVerifyCandidatesPage />} />
                    <Route path="check-candidate" element={<HrCandidateCheckPage />} />
                    <Route path="verification" element={<SelfVerificationPanel />} />
                    <Route path="profile" element={<MyProfilePage />} />
                    <Route path="fraud" element={<FraudAndBlacklistPage />} />
                  </Route>

                  {/* Placement Coordinator Portal */}
                  <Route
                    path="/coordinator"
                    element={
                      <ProtectedRoute allowedRoles={['PLACEMENT_COORDINATOR']}>
                        <PortalLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<AnalyticsDashboardPage />} />
                    <Route path="company-hr" element={<CoordinatorVerifyPage />} />
                    <Route path="organizations" element={<OrganizationsManagePage />} />
                    <Route path="verification" element={<SelfVerificationPanel />} />
                    <Route path="profile" element={<MyProfilePage />} />
                    <Route path="fraud" element={<FraudAndBlacklistPage />} />
                  </Route>

                  {/* Platform Super Admin Portal */}
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute allowedRoles={['PLATFORM_ADMIN']}>
                        <PortalLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<AnalyticsDashboardPage />} />
                    <Route path="coordinators" element={<AdminCoordinatorsPage />} />
                    <Route path="organizations" element={<OrganizationsManagePage />} />
                    <Route path="profile" element={<MyProfilePage />} />
                    <Route path="fraud" element={<FraudAndBlacklistPage />} />
                  </Route>

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
