import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { AuthProvider } from '@/features/auth/AuthContext';
import { ToastProvider } from '@/shared/components/ToastContext';
import { ThemeProvider } from '@/shared/components/ThemeContext';
import { authApi } from '@/shared/api/endpoints';

vi.mock('@/shared/api/endpoints', () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
    refresh: vi.fn(),
  },
  publicApi: {
    getVerifiedOrganizations: vi.fn().mockResolvedValue([]),
  },
  candidateApi: {
    updateProfile: vi.fn(),
  },
}));

function renderRegister() {
  const qc = new QueryClient();
  return render(
    <QueryClientProvider client={qc}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter>
              <RegisterPage />
            </MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

describe('RegisterPage Strong Password Validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('blocks weak passwords and shows inline error alert', async () => {
    renderRegister();

    fireEvent.change(screen.getByLabelText('Full Name *'), { target: { value: 'Test User' } });
    fireEvent.change(screen.getByLabelText('Email *'), { target: { value: 'test@offertrust.io' } });
    fireEvent.change(screen.getByLabelText('Password *'), { target: { value: 'weakpass' } });

    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        /Password must include an uppercase letter, a number, and a special character\./i
      );
    });
    expect(authApi.register).not.toHaveBeenCalled();
  });

  it('allows COMPANY_ADMIN to register a new company directly without a pre-existing organization', async () => {
    vi.mocked(authApi.register).mockResolvedValueOnce({
      userId: 99,
      fullName: 'Founder User',
      email: 'founder@newco.io',
      role: 'COMPANY_ADMIN',
      accessToken: 'tok',
      refreshToken: 'ref',
      tokenType: 'Bearer',
    });

    renderRegister();

    fireEvent.click(screen.getByRole('button', { name: 'Company Admin' }));
    fireEvent.change(screen.getByLabelText('Full Name *'), { target: { value: 'Founder User' } });
    fireEvent.change(screen.getByLabelText('Email *'), { target: { value: 'founder@newco.io' } });
    fireEvent.change(screen.getByLabelText('Password *'), { target: { value: 'StrongPass@123' } });
    fireEvent.change(screen.getByLabelText('Company Name *'), { target: { value: 'NewCo Labs' } });
    fireEvent.change(screen.getByLabelText('Official Domain *'), { target: { value: 'newco.io' } });
    fireEvent.change(screen.getByLabelText('CIN / Registration No. *'), { target: { value: 'CIN123456' } });

    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    await waitFor(() => {
      expect(authApi.register).toHaveBeenCalledWith(
        expect.objectContaining({
          role: 'COMPANY_ADMIN',
          companyName: 'NewCo Labs',
          companyDomain: 'newco.io',
          registrationNumber: 'CIN123456',
        })
      );
    });
  });
});
