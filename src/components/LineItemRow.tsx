'use client';

import React from 'react';
import type { Invoice } from '@stellar-split/sdk';
import { truncateAddress } from '@stellar-split/sdk';
import AmountDisplay from '@/components/invoice/AmountDisplay';

export interface LineItemRowProps {
  type: 'payment' | 'recipient';
  address: string;
  amount: bigint;
  onEdit?: (address: string, amount: bigint) => void;
  onDelete?: (address: string) => void;
  isDragging?: boolean;
  onDragStart?: (e: React.DragEvent<HTMLTableRowElement>) => void;
  onDragOver?: (e: React.DragEvent<HTMLTableRowElement>) => void;
  onDrop?: (e: React.DragEvent<HTMLTableRowElement>) => void;
  onDragEnd?: (e: React.DragEvent<HTMLTableRowElement>) => void;
}

export default function LineItemRow({
  type,
  address,
  amount,
  onEdit,
  onDelete,
  isDragging = false,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: LineItemRowProps) {
  return (
    <tr
      className={`${isDragging ? 'opacity-50' : ''} hover:bg-gray-700/30 transition-colors ${
        onDragStart ? 'cursor-move' : ''
      }`}
      draggable={!!onDragStart}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
    >
      <td
        className="px-4 py-2 font-mono text-gray-300 truncate max-w-[200px]"
        title={address}
      >
        {truncateAddress(address)}
      </td>
      <td className="px-4 py-2 text-right text-indigo-300 font-medium">
        <AmountDisplay amount={amount} inline />
      </td>
      {(onEdit || onDelete) && (
        <td className="px-4 py-2 text-right">
          <div className="flex gap-2 justify-end">
            {onEdit && (
              <button
                onClick={() => onEdit(address, amount)}
                className="text-xs text-indigo-400 hover:text-indigo-300"
                aria-label={`Edit ${type} ${truncateAddress(address)}`}
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(address)}
                className="text-xs text-red-400 hover:text-red-300"
                aria-label={`Delete ${type} ${truncateAddress(address)}`}
              >
                Delete
              </button>
            )}
          </div>
        </td>
      )}
    </tr>
  );
}
