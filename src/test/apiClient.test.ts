import { describe, it, expect, beforeEach } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';
import { extractApiError, getStoredAuth, setStoredAuth } from '@/shared/api/client';

describe('API Client Helpers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('stores and retrieves auth payload cleanly', () => {
    expect(getStoredAuth()).toBeNull();
    setStoredAuth({
      userId: 1,
      fullName: 'Platform Admin',
      email: 'admin@offertrust.io',
      role: 'PLATFORM_ADMIN',
      accessToken: 'jwt-123',
      refreshToken: 'ref-123',
      tokenType: 'Bearer',
    });
    expect(getStoredAuth()?.email).toBe('admin@offertrust.io');
    setStoredAuth(null);
    expect(getStoredAuth()).toBeNull();
  });

  it('extracts backend error messages and 429 rate-limit alerts', () => {
    const axiosErr = new AxiosError('Request failed', '403', undefined, undefined, {
      status: 403,
      statusText: 'Forbidden',
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: { success: false, message: 'HR is not yet authorized by Company Admin' },
    });
    expect(extractApiError(axiosErr)).toBe('HR is not yet authorized by Company Admin');

    const rateErr = new AxiosError('Too many', '429', undefined, undefined, {
      status: 429,
      statusText: 'Too Many Requests',
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: {},
    });
    expect(extractApiError(rateErr)).toContain('Too many requests');
  });
});
