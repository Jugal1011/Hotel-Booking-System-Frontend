import React from 'react';
import { BOOKING_STATUS_META } from '../lib/format';
import type { BookingStatus } from '../types/api';

export const StatusBadge: React.FC<{ status: BookingStatus }> = ({ status }) => {
  const meta = BOOKING_STATUS_META[status] ?? {
    label: status,
    bg: 'bg-stone-100 border-stone-200',
    text: 'text-stone-700',
    dot: 'bg-stone-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.bg} ${meta.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
};
