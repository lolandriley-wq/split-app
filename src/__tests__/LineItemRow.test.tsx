import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, test, expect } from 'vitest';
import LineItemRow from '@/components/LineItemRow';

// Mock AmountDisplay to avoid complex dependencies
vi.mock('@/components/invoice/AmountDisplay', () => ({
  default: ({ amount, inline }: any) => <span>{amount.toString()}</span>,
}));

describe('LineItemRow', () => {
  const testAddress = 'GBBD47UZQ5DSJYNF4H46ZCT5GX6MCLJJWHCCTV4GMSD5SJWATLVL547Z';
  const testAmount = BigInt(1000000);

  test('renders payment line item with correct data', () => {
    render(
      <table>
        <tbody>
          <LineItemRow type="payment" address={testAddress} amount={testAmount} />
        </tbody>
      </table>
    );

    expect(screen.getByTitle(testAddress)).toBeInTheDocument();
    expect(screen.getByText(testAmount.toString())).toBeInTheDocument();
  });

  test('renders recipient line item with correct data', () => {
    render(
      <table>
        <tbody>
          <LineItemRow type="recipient" address={testAddress} amount={testAmount} />
        </tbody>
      </table>
    );

    expect(screen.getByTitle(testAddress)).toBeInTheDocument();
    expect(screen.getByText(testAmount.toString())).toBeInTheDocument();
  });

  test('truncates address correctly', () => {
    render(
      <table>
        <tbody>
          <LineItemRow type="payment" address={testAddress} amount={testAmount} />
        </tbody>
      </table>
    );

    const addressElement = screen.getByTitle(testAddress);
    expect(addressElement).toBeInTheDocument();
    // The element should have max-w-[200px] truncate class
    expect(addressElement).toHaveClass('truncate', 'max-w-[200px]');
  });

  test('displays edit button when onEdit handler is provided', () => {
    const onEdit = vi.fn();

    render(
      <table>
        <tbody>
          <LineItemRow type="payment" address={testAddress} amount={testAmount} onEdit={onEdit} />
        </tbody>
      </table>
    );

    expect(screen.getByRole('button', { name: /Edit payment/i })).toBeInTheDocument();
  });

  test('displays delete button when onDelete handler is provided', () => {
    const onDelete = vi.fn();

    render(
      <table>
        <tbody>
          <LineItemRow
            type="payment"
            address={testAddress}
            amount={testAmount}
            onDelete={onDelete}
          />
        </tbody>
      </table>
    );

    expect(screen.getByRole('button', { name: /Delete payment/i })).toBeInTheDocument();
  });

  test('does not display action buttons when no handlers are provided', () => {
    render(
      <table>
        <tbody>
          <LineItemRow type="payment" address={testAddress} amount={testAmount} />
        </tbody>
      </table>
    );

    expect(screen.queryByText('Edit')).not.toBeInTheDocument();
    expect(screen.queryByText('Delete')).not.toBeInTheDocument();
  });

  test('calls onEdit with correct arguments when edit button is clicked', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();

    render(
      <table>
        <tbody>
          <LineItemRow type="payment" address={testAddress} amount={testAmount} onEdit={onEdit} />
        </tbody>
      </table>
    );

    const editButton = screen.getByRole('button', { name: /Edit payment/i });
    await user.click(editButton);

    expect(onEdit).toHaveBeenCalledWith(testAddress, testAmount);
  });

  test('calls onDelete with correct arguments when delete button is clicked', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    render(
      <table>
        <tbody>
          <LineItemRow
            type="payment"
            address={testAddress}
            amount={testAmount}
            onDelete={onDelete}
          />
        </tbody>
      </table>
    );

    const deleteButton = screen.getByRole('button', { name: /Delete payment/i });
    await user.click(deleteButton);

    expect(onDelete).toHaveBeenCalledWith(testAddress);
  });

  test('applies dragging opacity when isDragging is true', () => {
    const { container } = render(
      <table>
        <tbody>
          <LineItemRow type="payment" address={testAddress} amount={testAmount} isDragging={true} />
        </tbody>
      </table>
    );

    const row = container.querySelector('tr');
    expect(row).toHaveClass('opacity-50');
  });

  test('does not apply dragging opacity when isDragging is false', () => {
    const { container } = render(
      <table>
        <tbody>
          <LineItemRow type="payment" address={testAddress} amount={testAmount} isDragging={false} />
        </tbody>
      </table>
    );

    const row = container.querySelector('tr');
    expect(row).not.toHaveClass('opacity-50');
  });

  test('applies cursor-move class when dragging is enabled', () => {
    const { container } = render(
      <table>
        <tbody>
          <LineItemRow
            type="payment"
            address={testAddress}
            amount={testAmount}
            onDragStart={vi.fn()}
          />
        </tbody>
      </table>
    );

    const row = container.querySelector('tr');
    expect(row).toHaveClass('cursor-move');
  });

  test('makes row draggable when drag handlers are provided', () => {
    const { container } = render(
      <table>
        <tbody>
          <LineItemRow
            type="payment"
            address={testAddress}
            amount={testAmount}
            onDragStart={vi.fn()}
          />
        </tbody>
      </table>
    );

    const row = container.querySelector('tr');
    expect(row).toHaveAttribute('draggable', 'true');
  });

  test('is not draggable when no drag handlers are provided', () => {
    const { container } = render(
      <table>
        <tbody>
          <LineItemRow type="payment" address={testAddress} amount={testAmount} />
        </tbody>
      </table>
    );

    const row = container.querySelector('tr');
    expect(row).toHaveAttribute('draggable', 'false');
  });

  test('calls onDragStart when drag starts', async () => {
    const onDragStart = vi.fn();

    const { container } = render(
      <table>
        <tbody>
          <LineItemRow
            type="payment"
            address={testAddress}
            amount={testAmount}
            onDragStart={onDragStart}
          />
        </tbody>
      </table>
    );

    const row = container.querySelector('tr') as HTMLElement;
    const dragEvent = new DragEvent('dragstart', { bubbles: true });
    row.dispatchEvent(dragEvent);

    expect(onDragStart).toHaveBeenCalled();
  });

  test('applies correct styling to address cell', () => {
    const { container } = render(
      <table>
        <tbody>
          <LineItemRow type="payment" address={testAddress} amount={testAmount} />
        </tbody>
      </table>
    );

    const addressCell = container.querySelector('td');
    expect(addressCell).toHaveClass('font-mono', 'text-gray-300', 'truncate');
  });

  test('applies correct styling to amount cell', () => {
    const { container } = render(
      <table>
        <tbody>
          <LineItemRow type="payment" address={testAddress} amount={testAmount} />
        </tbody>
      </table>
    );

    const cells = container.querySelectorAll('td');
    const amountCell = cells[1];
    expect(amountCell).toHaveClass('text-right', 'text-indigo-300');
  });

  test('renders different aria-labels for payment and recipient types', () => {
    const onEdit = vi.fn();

    const { rerender } = render(
      <table>
        <tbody>
          <LineItemRow type="payment" address={testAddress} amount={testAmount} onEdit={onEdit} />
        </tbody>
      </table>
    );

    expect(screen.getByRole('button', { name: /Edit payment/i })).toBeInTheDocument();

    rerender(
      <table>
        <tbody>
          <LineItemRow type="recipient" address={testAddress} amount={testAmount} onEdit={onEdit} />
        </tbody>
      </table>
    );

    expect(screen.getByRole('button', { name: /Edit recipient/i })).toBeInTheDocument();
  });
});
