import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider, getRoleHomePath, getRoleLabel } from '@/features/auth/AuthContext';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { setStoredAuth } from '@/shared/api/client';

describe('Auth RBAC & ProtectedRoute', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('maps each role to its correct portal home path and label', () => {
    expect(getRoleHomePath('CANDIDATE')).toBe('/candidate');
    expect(getRoleHomePath('HR')).toBe('/hr');
    expect(getRoleHomePath('COMPANY_ADMIN')).toBe('/company-admin');
    expect(getRoleHomePath('PLACEMENT_COORDINATOR')).toBe('/coordinator');
    expect(getRoleHomePath('PLATFORM_ADMIN')).toBe('/admin');
    expect(getRoleLabel('PLATFORM_ADMIN')).toBe('Platform Super Admin');
  });

  it('redirects unauthenticated users to /login', () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/candidate']}>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route
              path="/candidate"
              element={
                <ProtectedRoute allowedRoles={['CANDIDATE']}>
                  <div>Candidate Portal</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  it('allows authorized role and redirects mismatched role to its own portal', () => {
    setStoredAuth({
      userId: 10,
      fullName: 'Priya HR',
      email: 'hr@acmetech.com',
      role: 'HR',
      accessToken: 'fake-jwt',
      refreshToken: 'fake-refresh',
      tokenType: 'Bearer',
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/hr" element={<div>HR Portal</div>} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['PLATFORM_ADMIN']}>
                  <div>Admin Portal</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByText('HR Portal')).toBeInTheDocument();
  });
});
