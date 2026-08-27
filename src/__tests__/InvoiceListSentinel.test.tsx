import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi, describe, test, expect, beforeEach, afterEach } from 'vitest';
import InvoiceListSentinel from '@/components/InvoiceListSentinel';

describe('InvoiceListSentinel', () => {
  let mockObserverDisconnect: ReturnType<typeof vi.fn>;
  let mockObserverObserve: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockObserverDisconnect = vi.fn();
    mockObserverObserve = vi.fn();

    global.IntersectionObserver = vi.fn((callback) => ({
      observe: mockObserverObserve,
      disconnect: mockObserverDisconnect,
      unobserve: vi.fn(),
    })) as any;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test('calls observer.disconnect() on unmount', () => {
    const { unmount } = render(
      <InvoiceListSentinel onVisible={vi.fn()} loading={false} allLoaded={false} />
    );

    unmount();

    expect(mockObserverDisconnect).toHaveBeenCalledTimes(1);
  });

  test('observes the sentinel element on mount', () => {
    render(<InvoiceListSentinel onVisible={vi.fn()} loading={false} allLoaded={false} />);

    expect(mockObserverObserve).toHaveBeenCalledTimes(1);
  });

  test('displays loading spinner when loading is true', () => {
    render(<InvoiceListSentinel onVisible={vi.fn()} loading={true} allLoaded={false} />);

    expect(screen.getByText('Loading more invoices…')).toBeInTheDocument();
  });

  test('displays all loaded message when allLoaded is true', () => {
    render(<InvoiceListSentinel onVisible={vi.fn()} loading={false} allLoaded={true} />);

    expect(screen.getByText('All invoices loaded')).toBeInTheDocument();
  });

  test('does not display loading spinner or all loaded message when loading is false and allLoaded is false', () => {
    render(<InvoiceListSentinel onVisible={vi.fn()} loading={false} allLoaded={false} />);

    expect(screen.queryByText('Loading more invoices…')).not.toBeInTheDocument();
    expect(screen.queryByText('All invoices loaded')).not.toBeInTheDocument();
  });

  test('calls onVisible when sentinel enters viewport', () => {
    const onVisible = vi.fn();
    const mockCallback = vi.fn();

    global.IntersectionObserver = vi.fn((callback) => {
      // Simulate intersection
      callback([{ isIntersecting: true } as IntersectionObserverEntry]);
      return {
        observe: vi.fn(),
        disconnect: vi.fn(),
        unobserve: vi.fn(),
      };
    }) as any;

    render(<InvoiceListSentinel onVisible={onVisible} loading={false} allLoaded={false} />);

    expect(onVisible).toHaveBeenCalled();
  });

  test('does not call onVisible when sentinel is not intersecting', () => {
    const onVisible = vi.fn();

    global.IntersectionObserver = vi.fn((callback) => {
      // Simulate no intersection
      callback([{ isIntersecting: false } as IntersectionObserverEntry]);
      return {
        observe: vi.fn(),
        disconnect: vi.fn(),
        unobserve: vi.fn(),
      };
    }) as any;

    render(<InvoiceListSentinel onVisible={onVisible} loading={false} allLoaded={false} />);

    expect(onVisible).not.toHaveBeenCalled();
  });

  test('uses default rootMargin of 300px when not specified', () => {
    const IntersectionObserverSpy = vi.fn((callback) => ({
      observe: vi.fn(),
      disconnect: vi.fn(),
      unobserve: vi.fn(),
    }));

    global.IntersectionObserver = IntersectionObserverSpy as any;

    render(<InvoiceListSentinel onVisible={vi.fn()} loading={false} allLoaded={false} />);

    expect(IntersectionObserverSpy).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({ rootMargin: '300px' })
    );
  });

  test('uses custom rootMargin when specified', () => {
    const IntersectionObserverSpy = vi.fn((callback) => ({
      observe: vi.fn(),
      disconnect: vi.fn(),
      unobserve: vi.fn(),
    }));

    global.IntersectionObserver = IntersectionObserverSpy as any;

    render(
      <InvoiceListSentinel onVisible={vi.fn()} loading={false} allLoaded={false} rootMargin="500px" />
    );

    expect(IntersectionObserverSpy).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({ rootMargin: '500px' })
    );
  });

  test('has aria-live attribute for accessibility', () => {
    const { container } = render(
      <InvoiceListSentinel onVisible={vi.fn()} loading={true} allLoaded={false} />
    );

    const sentinel = container.querySelector('[aria-live="polite"]');
    expect(sentinel).toBeInTheDocument();
  });
});
