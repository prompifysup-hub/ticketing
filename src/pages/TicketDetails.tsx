import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send, Trash2 } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Label, Select, Textarea } from '@/components/ui/FormControls';
import { DataNotice } from '@/components/DataNotice';
import { CustomFieldInput } from '@/components/CustomFieldInput';
import { sortFields } from '@/lib/custom-fields';
import { useTable } from '@/lib/data';
import {
  formatDate,
  initials,
  priorityClass,
  priorityLabel,
  statusClass,
  statusLabel,
  ticketNumber,
  timeAgo,
} from '@/lib/helpdesk';
import { AGENT, PRIORITIES, STATUS, STATUSES } from '@/config/app';
import { TEXT } from '@/config/text';
import type { Message, Ticket, TicketField } from '@/types';

const text = TEXT.ticket;

/** One ticket (/tickets/:id): status, priority, custom fields, the conversation, reply and delete. */
export function TicketDetails() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const tickets = useTable<Ticket>('tickets');
  const messages = useTable<Message>('ticket_messages');
  const fields = useTable<TicketField>('ticket_fields');
  const [drafts, setDrafts] = useState<Record<string, string | number | null>>({});
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const ticket = tickets.rows.find((t) => t.id === id);
  const thread = messages.rows
    .filter((m) => m.ticket_id === id)
    .sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''));

  async function sendReply(e: FormEvent) {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    try {
      await messages.create({ ticket_id: id, author_name: AGENT.name, body: reply.trim(), is_staff: true });
      setReply('');
      // Rule: a staff reply moves an open ticket to pending (waiting for the customer).
      if (ticket?.status === STATUS.open) await tickets.update(id, { status: STATUS.pending });
    } finally {
      setSending(false);
    }
  }

  async function deleteTicket() {
    if (!confirm(text.confirmDelete)) return;
    await Promise.all(thread.map((m) => messages.remove(m.id)));
    await tickets.remove(id);
    navigate('/tickets');
  }

  if (!ticket) {
    return (
      <Layout>
        <div className="space-y-6">
          <DataNotice error={tickets.error} />
          <p className="text-muted-foreground">{tickets.loading ? text.loading : text.notFound}</p>
          <Link to="/tickets" className="text-primary text-sm">
            {text.backToList}
          </Link>
        </div>
      </Layout>
    );
  }

  const conversation = [
    {
      id: 'original',
      author: ticket.requester_name || text.anonymousCustomer,
      staff: false,
      body: ticket.description ?? '',
      at: ticket.created_at,
    },
    ...thread.map((m) => ({ id: m.id, author: m.author_name, staff: !!m.is_staff, body: m.body, at: m.created_at })),
  ];

  const customFields = sortFields(fields.rows);

  return (
    <Layout>
      <div className="space-y-6">
        <Link to="/tickets" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-1" />
          {text.back}
        </Link>

        <div className="flex justify-between items-start gap-4">
          <div>
            <h1 className="text-2xl font-heading">{ticket.subject}</h1>
            <p className="text-muted-foreground">
              {text.number(ticketNumber(ticket.id))} · {text.createdOn(formatDate(ticket.created_at))}
              {ticket.department && <> · {ticket.department}</>}
              {ticket.requester_email && <> · {ticket.requester_email}</>}
            </p>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            <Badge className={priorityClass(ticket.priority)}>{priorityLabel(ticket.priority)}</Badge>
            <Badge className={statusClass(ticket.status)}>{statusLabel(ticket.status)}</Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Select
            className="w-auto px-3 py-2 text-sm"
            value={ticket.status}
            onChange={(e) => tickets.update(id, { status: e.target.value })}
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {text.statusPrefix}: {s.label}
              </option>
            ))}
          </Select>
          <Select
            className="w-auto px-3 py-2 text-sm"
            value={ticket.priority}
            onChange={(e) => tickets.update(id, { priority: e.target.value })}
          >
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {text.priorityPrefix}: {p.label}
              </option>
            ))}
          </Select>
          <Button variant="secondary" size="sm" className="flex items-center ml-auto" onClick={deleteTicket}>
            <Trash2 className="w-4 h-4 mr-2" />
            {text.delete}
          </Button>
        </div>

        {customFields.length > 0 && (
          <Card>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {customFields.map((field) => {
                  const saved = ticket.custom_fields?.[field.id] ?? null;
                  const value = field.id in drafts ? drafts[field.id] : saved;
                  const persist = (next: string | number | null) => {
                    if (next === saved) return;
                    tickets.update(id, { custom_fields: { ...(ticket.custom_fields || {}), [field.id]: next } });
                  };
                  return (
                    <div key={field.id}>
                      <Label>{field.label}</Label>
                      <CustomFieldInput
                        field={field}
                        value={value}
                        onChange={(next) => {
                          setDrafts((prev) => ({ ...prev, [field.id]: next }));
                          // Dropdowns and dates save straight away; text and numbers when you leave the box.
                          if (field.field_type === 'select' || field.field_type === 'date') persist(next);
                        }}
                        onBlur={() => persist(value)}
                      />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent>
            <div className="space-y-6">
              {conversation.map((m) => (
                <div key={m.id} className="flex items-start space-x-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      m.staff ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground'
                    }`}
                  >
                    {initials(m.author)}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">
                      {m.author}
                      {m.staff && <span className="ml-2 text-xs text-success">{text.staffTag}</span>}
                    </h3>
                    <p className="text-sm text-muted-foreground">{timeAgo(m.at)}</p>
                    <p className="mt-2 whitespace-pre-wrap">{m.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <form className="space-y-4" onSubmit={sendReply}>
              <Textarea rows={4} value={reply} onChange={(e) => setReply(e.target.value)} placeholder={text.replyHint} />
              <div className="flex justify-end items-center">
                <Button size="sm" type="submit" className="flex items-center" disabled={sending || !reply.trim()}>
                  <Send className="w-4 h-4 mr-2" />
                  {sending ? text.sending : text.sendReply}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
