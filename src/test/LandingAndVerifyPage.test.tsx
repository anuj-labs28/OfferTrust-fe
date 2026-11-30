import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LandingAndVerifyPage } from '@/features/transparency/LandingAndVerifyPage';
import { publicApi } from '@/shared/api/endpoints';

vi.mock('@/shared/api/endpoints', () => ({
  publicApi: {
    verifyOfferCode: vi.fn(),
  },
}));

describe('LandingAndVerifyPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('verifies seeded offer code and renders offer details & fraud score', async () => {
    vi.mocked(publicApi.verifyOfferCode).mockResolvedValue({
      id: 1,
      offerCode: 'OT-2026-DEMO0001',
      candidateId: 4,
      candidateName: 'Aarav Patel',
      candidateEmail: 'candidate@offertrust.io',
      organizationId: 1,
      organizationName: 'Acme Tech Solutions',
      roleTitle: 'Software Development Engineer I',
      ctcAmount: 1800000,
      fixedComponent: 1500000,
      variableComponent: 300000,
      currency: 'INR',
      workLocation: 'Bengaluru',
      joiningDate: '2026-07-01',
      expiryDate: '2026-12-31',
      offerStatus: 'OFFERED',
      verificationStatus: 'VERIFIED',
      candidateSubmitted: false,
      duplicateFlagged: false,
      suspiciousFlagged: false,
      fraudRiskScore: 0,
      verificationRemarks: 'Seeded verified official offer',
      createdAt: '2026-11-29T00:00:00Z',
      updatedAt: '2026-11-29T00:00:00Z',
    });

    render(
      <MemoryRouter>
        <LandingAndVerifyPage />
      </MemoryRouter>
    );

    const demoBtn = screen.getByRole('button', { name: /OT-2026-DEMO0001/i });
    fireEvent.click(demoBtn);

    await waitFor(() => {
      expect(screen.getByText('Acme Tech Solutions')).toBeInTheDocument();
      expect(screen.getAllByText('Software Development Engineer I').length).toBeGreaterThan(0);
      expect(screen.getByText('0/100')).toBeInTheDocument();
    });
  });

  it('shows error card when offer code verification fails', async () => {
    vi.mocked(publicApi.verifyOfferCode).mockRejectedValue(new Error('Offer not found'));

    render(
      <MemoryRouter>
        <LandingAndVerifyPage />
      </MemoryRouter>
    );

    const input = screen.getByLabelText('Offer Code');
    fireEvent.change(input, { target: { value: 'INVALID-CODE' } });
    fireEvent.click(screen.getByRole('button', { name: /Verify Authenticity/i }));

    await waitFor(() => {
      expect(screen.getByText('Offer Verification Failed')).toBeInTheDocument();
      expect(screen.getByText('Offer not found')).toBeInTheDocument();
    });
  });
});
