import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/FormControls';
import { CustomFieldInput } from '@/components/CustomFieldInput';
import { sortFields } from '@/lib/custom-fields';
import { useTable } from '@/lib/data';
import { DEFAULT_PRIORITY, DEPARTMENTS, PRIORITIES } from '@/config/app';
import { TEXT } from '@/config/text';
import type { Ticket, TicketField } from '@/types';

/** What the form collects; the page adds status (and priority for public requests) and saves it. */
export type TicketDraft = Pick<
  Ticket,
  'subject' | 'description' | 'department' | 'priority' | 'requester_name' | 'requester_email' | 'custom_fields'
>;

interface TicketFormProps {
  /** 'staff' = the agent's New Ticket page (asks for priority); 'public' = the customer's form (name and email required). */
  variant: 'staff' | 'public';
  submitLabel: string;
  savingLabel: string;
  /** Saves the ticket; throw to show the error under the form. */
  onSubmit: (draft: TicketDraft) => Promise<void>;
}

const emptyForm = () => ({
  subject: '',
  requester_name: '',
  requester_email: '',
  department: DEPARTMENTS[0] ?? '',
  priority: DEFAULT_PRIORITY,
  description: '',
});

/** The ticket form used by the staff New Ticket page and the public Submit a request page. */
export function TicketForm({ variant, submitLabel, savingLabel, onSubmit }: TicketFormProps) {
  const text = TEXT.form[variant];
  const isPublic = variant === 'public';
  const fields = useTable<TicketField>('ticket_fields');
  const [form, setForm] = useState(emptyForm);
  const [custom, setCustom] = useState<Record<string, string | number | null>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof ReturnType<typeof emptyForm>) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit({ ...form, custom_fields: custom });
      setForm(emptyForm());
      setCustom({});
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  const customFields = sortFields(fields.rows);

  return (
    <form className="space-y-4" onSubmit={submit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label={text.name} htmlFor="ticket-name">
          <Input id="ticket-name" required={isPublic} value={form.requester_name} onChange={set('requester_name')} />
        </Field>
        <Field label={text.email} htmlFor="ticket-email">
          <Input
            id="ticket-email"
            type="email"
            required={isPublic}
            value={form.requester_email}
            onChange={set('requester_email')}
            placeholder={TEXT.form.emailHint}
          />
        </Field>
      </div>

      <Field label={text.subject} htmlFor="ticket-subject">
        <Input id="ticket-subject" required value={form.subject} onChange={set('subject')} placeholder={text.subjectHint} />
      </Field>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label={text.department} htmlFor="ticket-department">
          <Select id="ticket-department" value={form.department} onChange={set('department')}>
            {DEPARTMENTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </Select>
        </Field>
        {!isPublic && (
          <Field label={text.priority} htmlFor="ticket-priority">
            <Select id="ticket-priority" value={form.priority} onChange={set('priority')}>
              {PRIORITIES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>
          </Field>
        )}
      </div>

      <Field label={text.description} htmlFor="ticket-description">
        <Textarea
          id="ticket-description"
          rows={6}
          required
          value={form.description}
          onChange={set('description')}
          placeholder={text.descriptionHint}
        />
      </Field>

      {customFields.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {customFields.map((field) => (
            <Field key={field.id} label={field.label}>
              <CustomFieldInput
                field={field}
                value={custom[field.id]}
                onChange={(value) => setCustom((prev) => ({ ...prev, [field.id]: value }))}
              />
            </Field>
          ))}
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button className="w-full" type="submit" disabled={saving}>
        {saving ? savingLabel : submitLabel}
      </Button>
    </form>
  );
}
