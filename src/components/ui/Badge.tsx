import React from 'react';
import { cn } from '@/lib/utils';

/** A small rounded label, e.g. a status or priority. Pass its colour classes (statusClass…). */
export function Badge({ className, children }: { className?: string; children: React.ReactNode }) {
  return <span className={cn('px-3 py-1 rounded-[var(--radius-badge,9999px)] text-sm whitespace-nowrap', className)}>{children}</span>;
}
