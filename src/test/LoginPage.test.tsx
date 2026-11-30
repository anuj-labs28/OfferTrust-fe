import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LoginPage } from '@/features/auth/LoginPage';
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
}));

function renderLogin() {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter>
            <LoginPage />
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('toggles password visibility with eye button', () => {
    renderLogin();
    const passInput = screen.getByLabelText('Password') as HTMLInputElement;
    expect(passInput.type).toBe('password');

    const toggleBtn = screen.getByRole('button', { name: /Show password/i });
    fireEvent.click(toggleBtn);
    expect(passInput.type).toBe('text');
  });

  it('displays inline error alert when login fails', async () => {
    vi.mocked(authApi.login).mockRejectedValue(new Error('Invalid credentials'));
    renderLogin();

    fireEvent.change(screen.getByLabelText('Work or Personal Email'), {
      target: { value: 'wrong@offertrust.io' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'WrongPass123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid credentials');
    });
  });

  it('supports one-click demo login', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      userId: 1,
      fullName: 'Platform Admin',
      email: 'admin@offertrust.io',
      role: 'PLATFORM_ADMIN',
      accessToken: 'jwt',
      refreshToken: 'ref',
      tokenType: 'Bearer',
    });

    renderLogin();
    fireEvent.click(screen.getByRole('button', { name: /Super Admin/i }));

    await waitFor(() => {
      expect(authApi.login).toHaveBeenCalledWith({
        email: 'admin@offertrust.io',
        password: 'Admin@123',
      });
    });
  });
});
