import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import InvoiceTimeline, { type InvoiceEvent } from '@/components/InvoiceTimeline';

// Mock RelativeTime component
vi.mock('@/components/ui/RelativeTime', () => ({
  default: ({ iso, className }: any) => <span className={className}>{iso}</span>,
}));

// Mock WalletAddress component
vi.mock('@/components/WalletAddress', () => ({
  default: ({ address }: any) => <span>{address}</span>,
}));

const mockEvents: InvoiceEvent[] = [
  {
    type: 'Created',
    description: 'Invoice created',
    timestamp: Math.floor(Date.now() / 1000),
  },
  {
    type: 'PaymentReceived',
    description: 'Payment received from payer',
    actor: 'GTEST_PAYER',
    timestamp: Math.floor(Date.now() / 1000) - 3600,
  },
  {
    type: 'Funded',
    description: 'Invoice fully funded',
    txHash: 'abc123def456789',
    timestamp: Math.floor(Date.now() / 1000) - 7200,
  },
];

describe('InvoiceTimeline', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('displays loading state initially', () => {
    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn(() => new Promise(() => {})), // Never resolves
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    // Should show loading skeleton
    expect(screen.getByText(/Loading/i, { exact: false })).toBeInTheDocument();
  });

  test('displays "No events yet" message when events are empty', async () => {
    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({ events: [] }),
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(screen.getByText('No events yet.')).toBeInTheDocument();
    });
  });

  test('renders timeline events correctly', async () => {
    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({ events: mockEvents }),
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(screen.getByText(/Created/i)).toBeInTheDocument();
      expect(screen.getByText(/Payment Received/i)).toBeInTheDocument();
      expect(screen.getByText(/Funded/i)).toBeInTheDocument();
    });
  });

  test('displays event descriptions', async () => {
    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({ events: mockEvents }),
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(screen.getByText('Invoice created')).toBeInTheDocument();
      expect(screen.getByText('Payment received from payer')).toBeInTheDocument();
      expect(screen.getByText('Invoice fully funded')).toBeInTheDocument();
    });
  });

  test('expands and collapses details when event has actor or txHash', async () => {
    const user = userEvent.setup();

    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({ events: mockEvents }),
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(screen.getByText(/Payment Received/i)).toBeInTheDocument();
    });

    // Find and click the expand button for the PaymentReceived event
    const buttons = screen.getAllByRole('button');
    const expandButton = buttons.find(btn => btn.textContent?.includes('Payment Received'));

    expect(expandButton).toBeInTheDocument();

    // Click to expand
    await user.click(expandButton!);

    // Actor details should be visible
    await waitFor(() => {
      expect(screen.getByText('GTEST_PAYER')).toBeInTheDocument();
    });
  });

  test('does not show expand button for events without actor or txHash', async () => {
    const eventsNoDetails: InvoiceEvent[] = [
      {
        type: 'Created',
        description: 'Invoice created',
        timestamp: Math.floor(Date.now() / 1000),
      },
    ];

    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({ events: eventsNoDetails }),
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      const button = screen.getByRole('button', { name: /Created/i });
      expect(button).toBeDisabled();
    });
  });

  test('displays actor information when expanded', async () => {
    const user = userEvent.setup();

    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({ events: mockEvents }),
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(screen.getByText(/Payment Received/i)).toBeInTheDocument();
    });

    const buttons = screen.getAllByRole('button');
    const expandButton = buttons.find(btn => btn.textContent?.includes('Payment Received'));

    await user.click(expandButton!);

    await waitFor(() => {
      expect(screen.getByText('GTEST_PAYER')).toBeInTheDocument();
    });
  });

  test('displays transaction hash link when available', async () => {
    const user = userEvent.setup();

    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({ events: mockEvents }),
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(screen.getByText(/Funded/i)).toBeInTheDocument();
    });

    const buttons = screen.getAllByRole('button');
    const expandButton = buttons.find(btn => btn.textContent?.includes('Funded'));

    await user.click(expandButton!);

    await waitFor(() => {
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href', expect.stringContaining('abc123'));
      expect(link).toHaveAttribute('target', '_blank');
    });
  });

  test('shows chevron icon that rotates when expanded', async () => {
    const user = userEvent.setup();

    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({ events: mockEvents }),
      },
    }));

    const { container } = render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(screen.getByText(/Payment Received/i)).toBeInTheDocument();
    });

    const buttons = screen.getAllByRole('button');
    const expandButton = buttons.find(btn => btn.textContent?.includes('Payment Received'));

    // Initially collapsed (0deg)
    let chevron = expandButton?.querySelector('span');
    expect(chevron?.style.transform).toMatch(/rotate\(0deg\)/);

    // Click to expand
    await user.click(expandButton!);

    // Now it should be rotated
    await waitFor(() => {
      chevron = expandButton?.querySelector('span');
      expect(chevron?.style.transform).toMatch(/rotate\(180deg\)/);
    });
  });

  test('animates expand/collapse with max-height transition', async () => {
    const user = userEvent.setup();

    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({ events: mockEvents }),
      },
    }));

    const { container } = render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(screen.getByText(/Payment Received/i)).toBeInTheDocument();
    });

    const details = container.querySelector('.timeline-entry-details');
    expect(details).toHaveStyle('transition: max-height 300ms cubic-bezier(0.4, 0, 0.2, 1)');
  });

  test('includes inline styles for animation that respect prefers-reduced-motion', async () => {
    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({ events: mockEvents }),
      },
    }));

    const { container } = render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      const style = container.querySelector('style');
      expect(style?.textContent).toContain('prefers-reduced-motion');
    });
  });

  test('displays event type with proper formatting', async () => {
    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({
          events: [
            {
              type: 'DisputeRaised',
              description: 'Dispute was raised',
              timestamp: Math.floor(Date.now() / 1000),
            },
          ],
        }),
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(screen.getByText(/Dispute Raised/i)).toBeInTheDocument();
    });
  });

  test('displays event icons', async () => {
    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({
          events: [
            {
              type: 'Funded',
              description: 'Fully funded',
              timestamp: Math.floor(Date.now() / 1000),
            },
          ],
        }),
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(screen.getByText(/✅/)).toBeInTheDocument(); // Funded icon
    });
  });

  test('shows "Load older events" button when nextCursor is available', async () => {
    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi
          .fn()
          .mockResolvedValue({ events: mockEvents, nextCursor: 'cursor123' }),
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Load older events/i })).toBeInTheDocument();
    });
  });

  test('does not show "Load older events" button when there are no more pages', async () => {
    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: vi.fn().mockResolvedValue({ events: mockEvents }),
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: /Load older events/i })
      ).not.toBeInTheDocument();
    });
  });

  test('loads older events when "Load older events" button is clicked', async () => {
    const user = userEvent.setup();
    const mockGetEvents = vi
      .fn()
      .mockResolvedValueOnce({ events: mockEvents, nextCursor: 'cursor123' })
      .mockResolvedValueOnce({
        events: [
          {
            type: 'Archived',
            description: 'Invoice archived',
            timestamp: Math.floor(Date.now() / 1000) - 86400,
          },
        ],
      });

    vi.doMock('@/lib/stellar', () => ({
      splitClient: {
        getInvoiceEvents: mockGetEvents,
      },
    }));

    render(<InvoiceTimeline invoiceId="test-invoice" />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Load older events/i })).toBeInTheDocument();
    });

    const loadButton = screen.getByRole('button', { name: /Load older events/i });
    await user.click(loadButton);

    await waitFor(() => {
      expect(mockGetEvents).toHaveBeenCalledWith('test-invoice', 'cursor123');
    });
  });
});
