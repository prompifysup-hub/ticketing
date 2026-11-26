import { TEXT } from '@/config/text';
import type { TicketField } from '@/types';

/** The kinds of custom ticket field a business can add in Settings (labels in src/config/text.ts). */
export const FIELD_TYPES: { value: TicketField['field_type']; label: string }[] = [
  { value: 'text', label: TEXT.settings.types.text },
  { value: 'number', label: TEXT.settings.types.number },
  { value: 'date', label: TEXT.settings.types.date },
  { value: 'select', label: TEXT.settings.types.select },
];

/** Fields ordered as set in Settings. */
export const sortFields = (fields: TicketField[]) =>
  [...fields].sort((a, b) => (a.position ?? 0) - (b.position ?? 0) || (a.created_at ?? '').localeCompare(b.created_at ?? ''));
