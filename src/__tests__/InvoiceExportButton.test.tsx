import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import InvoiceExportButton from '@/components/InvoiceExportButton';
import type { Invoice } from '@stellar-split/sdk';

const mockInvoice: Invoice = {
  id: 'test-invoice-123',
  creator: 'GBBD47UZQ5DSJYNF4H46ZCT5GX6MCLJJWHCCTV4GMSD5SJWATLVL547Z',
  status: 'PENDING',
  token: 'USDC',
  recipients: [
    { address: 'GTEST1', amount: BigInt(1000000) },
    { address: 'GTEST2', amount: BigInt(2000000) },
  ],
  payments: [],
  funded: BigInt(0),
  deadline: 0,
};

// Mock the toast hook
vi.mock('@/hooks/useToast', () => ({
  useToast: () => ({
    addToast: vi.fn(),
  }),
}));

describe('InvoiceExportButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders export button with initial text', () => {
    render(<InvoiceExportButton invoice={mockInvoice} total={BigInt(3000000)} />);

    expect(screen.getByRole('button')).toHaveTextContent('↓ Export PDF');
  });

  test('button is not disabled initially', () => {
    render(<InvoiceExportButton invoice={mockInvoice} total={BigInt(3000000)} />);

    const button = screen.getByRole('button');
    expect(button).not.toBeDisabled();
  });

  test('applies correct styling to button', () => {
    render(<InvoiceExportButton invoice={mockInvoice} total={BigInt(3000000)} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('px-3', 'py-1.5', 'rounded-lg', 'bg-gray-700');
  });

  test('button has focus-visible ring on focus', () => {
    render(<InvoiceExportButton invoice={mockInvoice} total={BigInt(3000000)} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('focus-visible:ring-2', 'focus-visible:ring-indigo-500');
  });

  test('maintains disabled state opacity styling', () => {
    render(<InvoiceExportButton invoice={mockInvoice} total={BigInt(3000000)} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('disabled:opacity-50');
  });

  test('button renders with proper button type', () => {
    render(<InvoiceExportButton invoice={mockInvoice} total={BigInt(3000000)} />);

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('type', 'button');
  });

  test('button contains spinner icon', () => {
    render(<InvoiceExportButton invoice={mockInvoice} total={BigInt(3000000)} />);

    const svg = screen.getByRole('button').querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  test('has aria-hidden attribute on spinner icon', () => {
    render(<InvoiceExportButton invoice={mockInvoice} total={BigInt(3000000)} />);

    const svg = screen.getByRole('button').querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  test('renders with flex layout for content', () => {
    render(<InvoiceExportButton invoice={mockInvoice} total={BigInt(3000000)} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('flex', 'items-center', 'gap-2');
  });

  test('applies hover styling classes', () => {
    render(<InvoiceExportButton invoice={mockInvoice} total={BigInt(3000000)} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('hover:bg-gray-600');
  });

  test('applies text styling for small font', () => {
    render(<InvoiceExportButton invoice={mockInvoice} total={BigInt(3000000)} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('text-sm', 'font-semibold');
  });

  test('applies transition-colors for smooth state changes', () => {
    render(<InvoiceExportButton invoice={mockInvoice} total={BigInt(3000000)} />);

    const button = screen.getByRole('button');
    expect(button).toHaveClass('transition-colors');
  });
});
