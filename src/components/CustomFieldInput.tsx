import type { TicketField } from '@/types';
import { Input, Select } from '@/components/ui/FormControls';
import { TEXT } from '@/config/text';

interface Props {
  field: TicketField;
  value: string | number | null | undefined;
  onChange: (value: string | number | null) => void;
  onBlur?: () => void;
}

/** One input for a custom ticket field (text, number, date or dropdown). */
export function CustomFieldInput({ field, value, onChange, onBlur }: Props) {
  if (field.field_type === 'select') {
    return (
      <Select value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
        <option value="">{TEXT.form.emptyChoice}</option>
        {(field.options || []).map((option) => (
          <option key={option}>{option}</option>
        ))}
      </Select>
    );
  }
  return (
    <Input
      type={field.field_type === 'number' ? 'number' : field.field_type === 'date' ? 'date' : 'text'}
      value={value ?? ''}
      onChange={(e) =>
        onChange(e.target.value === '' ? null : field.field_type === 'number' ? Number(e.target.value) : e.target.value)
      }
      onBlur={onBlur}
    />
  );
}
