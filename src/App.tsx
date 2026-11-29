import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/features/auth/AuthContext';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { ToastProvider } from '@/shared/components/ToastContext';
import { ThemeProvider } from '@/shared/components/ThemeContext';

// Layouts
import { PublicLayout } from '@/features/transparency/PublicLayout';
import { PortalLayout } from '@/shared/components/PortalLayout';

// Public & Auth Pages
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { LandingAndVerifyPage } from '@/features/transparency/LandingAndVerifyPage';
import { TransparencyPage } from '@/features/transparency/TransparencyPage';
import { VerifiedOrganizationsPage } from '@/features/transparency/VerifiedOrganizationsPage';

// Role Portals
import { CandidateOffersPage } from '@/features/candidate/CandidateOffersPage';
import { CandidateProfilePage } from '@/features/candidate/CandidateProfilePage';
import { HrOffersPage } from '@/features/hr/HrOffersPage';
import { HrCandidateCheckPage } from '@/features/hr/HrCandidateCheckPage';
import { HrVerifyCandidatesPage } from '@/features/hr/HrVerifyCandidatesPage';
import { CompanyAdminHrsPage } from '@/features/companyAdmin/CompanyAdminHrsPage';
import { CoordinatorVerifyPage } from '@/features/coordinator/CoordinatorVerifyPage';
import { AnalyticsDashboardPage } from '@/features/admin/AnalyticsDashboardPage';
import { AdminCoordinatorsPage } from '@/features/admin/AdminCoordinatorsPage';
import { OrganizationsManagePage } from '@/features/admin/OrganizationsManagePage';
import { SelfVerificationPanel } from '@/features/verification/SelfVerificationPanel';
import { FraudAndBlacklistPage } from '@/features/fraud/FraudAndBlacklistPage';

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
                <Route path="fraud" element={<FraudAndBlacklistPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
