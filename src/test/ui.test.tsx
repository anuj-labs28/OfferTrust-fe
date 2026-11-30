import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { StatusBadge, formatCurrency, Modal, StatCard, EmptyState } from '@/shared/components/ui';

describe('Shared UI Components', () => {
  it('renders StatusBadge with formatted label', () => {
    render(<StatusBadge status="PENDING_VERIFICATION" />);
    expect(screen.getByText('PENDING VERIFICATION')).toBeInTheDocument();
  });

  it('formats INR and USD currency values accurately', () => {
    expect(formatCurrency(1800000, 'INR')).toContain('18,00,000');
    expect(formatCurrency(120000, 'USD')).toContain('$120,000');
    expect(formatCurrency(null, 'INR')).toBe('—');
  });

  it('renders Modal with accessible dialog attributes and closes on Escape', () => {
    const onClose = vi.fn();
    render(
      <Modal open={true} onClose={onClose} title="Test Dialog" subtitle="Verify details">
        <p>Dialog Body</p>
      </Modal>
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Test Dialog')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders StatCard and EmptyState', () => {
    render(
      <div>
        <StatCard label="Verified Offers" value={42} icon={<span>icon</span>} />
        <EmptyState icon={<span>empty</span>} title="Nothing here" description="Try again later" />
      </div>
    );
    expect(screen.getByText('Verified Offers')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });
});
