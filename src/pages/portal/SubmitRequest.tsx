import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { PortalLayout } from '@/components/PortalLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useTable } from '@/lib/data';
import { DEPARTMENTS, ticketNumber } from '@/lib/helpdesk';
import type { Ticket, TicketField } from '@/types';
import { CustomFieldInput, sortFields } from '@/components/CustomFieldInput';

const inputClass = 'w-full bg-muted rounded-lg px-4 py-2.5 text-foreground placeholder-muted-foreground';
const labelClass = 'block text-sm font-medium text-muted-foreground mb-2';
const empty = { requester_name: '', requester_email: '', subject: '', department: DEPARTMENTS[0], description: '' };

/** Public page: a customer opens a support request. Creates an open, medium-priority ticket. */
export function SubmitRequest() {
  const tickets = useTable<Ticket>('tickets');
  const fields = useTable<TicketField>('ticket_fields');
  const [form, setForm] = useState(empty);
  const [custom, setCustom] = useState<Record<string, string | number | null>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<Ticket | null>(null);

  const set = (field: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const row = await tickets.create({ ...form, status: 'open', priority: 'medium', custom_fields: custom });
      setCreated(row);
      setForm(empty);
      setCustom({});
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  if (created) {
    return (
      <PortalLayout>
        <Card className="text-center py-10 space-y-4">
          <CheckCircle className="w-12 h-12 text-success mx-auto" />
          <h1 className="text-2xl font-bold">Thanks, we have your request</h1>
          <p className="text-muted-foreground">
            Your request number is <span className="font-semibold text-foreground">#{ticketNumber(created.id)}</span>.
            Keep it to check on progress and reply to our team.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to={`/support/status?number=${ticketNumber(created.id)}`}>
              <Button>Check this request</Button>
            </Link>
            <Button variant="secondary" onClick={() => setCreated(null)}>
              Submit another
            </Button>
          </div>
        </Card>
      </PortalLayout>
    );
  }

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">How can we help?</h1>
          <p className="text-muted-foreground mt-1">Tell us what you need and our team will get back to you.</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Your request</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={submit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Your name</label>
                  <input required className={inputClass} value={form.requester_name} onChange={set('requester_name')} />
                </div>
                <div>
                  <label className={labelClass}>Email</label>
                  <input
                    required
                    type="email"
                    className={inputClass}
                    value={form.requester_email}
                    onChange={set('requester_email')}
                    placeholder="name@example.com"
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Subject</label>
                <input required className={inputClass} value={form.subject} onChange={set('subject')} />
              </div>
              <div>
                <label className={labelClass}>Topic</label>
                <select className={inputClass} value={form.department} onChange={set('department')}>
                  {DEPARTMENTS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Details</label>
                <textarea
                  rows={6}
                  required
                  className={inputClass}
                  value={form.description}
                  onChange={set('description')}
                  placeholder="What happened, and what do you need from us?"
                />
              </div>
              {sortFields(fields.rows).length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sortFields(fields.rows).map((field) => (
                    <div key={field.id}>
                      <label className={labelClass}>{field.label}</label>
                      <CustomFieldInput
                        field={field}
                        value={custom[field.id]}
                        onChange={(value) => setCustom((prev) => ({ ...prev, [field.id]: value }))}
                      />
                    </div>
                  ))}
                </div>
              )}
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button className="w-full" type="submit" disabled={saving}>
                {saving ? 'Sending…' : 'Send request'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
