import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OcrDocumentDrawer } from '@/features/verification/OcrDocumentDrawer';
import type { VerificationDocumentResponse } from '@/shared/types/api';

const sampleDoc: VerificationDocumentResponse = {
  id: 99,
  ownerUserId: 5,
  ownerName: 'Aarav Patel',
  targetRole: 'CANDIDATE',
  documentType: 'GOVERNMENT_ID',
  documentDisplayName: 'Government ID',
  versionNumber: 1,
  currentVersion: true,
  fileName: 'aadhaar.pdf',
  contentType: 'application/pdf',
  fileSizeBytes: 20480,
  sha256Hash: 'abc123def456',
  ocrExtractedText: 'Name: Aarav Patel\nID: XXXX-1234',
  ocrExtractedFieldsJson: JSON.stringify({ fullName: 'Aarav Patel', docNumber: 'XXXX-1234' }),
  ocrMismatchFlag: true,
  duplicateFlag: true,
  suspiciousFlag: false,
  flagReason: 'Name mismatch & duplicate hash detected',
  status: 'PENDING_REVIEW',
  createdAt: '2026-11-29T10:00:00Z',
};

describe('OcrDocumentDrawer', () => {
  it('renders manual review warning, risk flags, and OCR extracted fields', async () => {
    const onReview = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();
    const qc = new QueryClient();

    render(
      <QueryClientProvider client={qc}>
        <OcrDocumentDrawer document={sampleDoc} onClose={onClose} onReview={onReview} />
      </QueryClientProvider>
    );

    expect(screen.getByText('Manual Verification Required')).toBeInTheDocument();
    expect(screen.getByText('OCR Mismatch')).toBeInTheDocument();
    expect(screen.getByText('Duplicate SHA-256 Hash')).toBeInTheDocument();
    expect(screen.getByText('XXXX-1234')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Verify Document/i }));

    await waitFor(() => {
      expect(onReview).toHaveBeenCalledWith(99, {
        status: 'VERIFIED',
        remarks: undefined,
        rejectionReason: undefined,
      });
    });
  });
});
