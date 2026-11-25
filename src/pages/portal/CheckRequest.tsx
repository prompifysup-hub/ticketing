import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import { PortalLayout } from '@/components/PortalLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DataNotice } from '@/components/DataNotice';
import { useTable } from '@/lib/data';
import { formatDate, initials, statusClass, ticketNumber, timeAgo } from '@/lib/helpdesk';
import type { Message, Ticket } from '@/types';

const inputClass = 'w-full bg-muted rounded-lg px-4 py-2.5 text-foreground placeholder-muted-foreground';
const labelClass = 'block text-sm font-medium text-muted-foreground mb-2';

/**
 * Public page: a customer finds their request by number + email, sees its status and the
 * conversation, and replies. A reply re-opens a request that was waiting on the customer.
 */
export function CheckRequest() {
  const [params] = useSearchParams();
  const tickets = useTable<Ticket>('tickets');
  const messages = useTable<Message>('ticket_messages');
  const [number, setNumber] = useState(params.get('number') ?? '');
  const [email, setEmail] = useState('');
  const [foundId, setFoundId] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const ticket = tickets.rows.find((t) => t.id === foundId);
  const thread = messages.rows
    .filter((m) => m.ticket_id === foundId)
    .sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''));

  function find(e: FormEvent) {
    e.preventDefault();
    const num = number.trim().replace(/^#/, '').toUpperCase();
    const mail = email.trim().toLowerCase();
    const match = tickets.rows.find(
      (t) => ticketNumber(t.id) === num && (t.requester_email ?? '').trim().toLowerCase() === mail,
    );
    setFoundId(match?.id ?? null);
    setNotFound(!match);
  }

  async function sendReply(e: FormEvent) {
    e.preventDefault();
    if (!ticket || !reply.trim()) return;
    setSending(true);
    try {
      await messages.create({
        ticket_id: ticket.id,
        author_name: ticket.requester_name || ticket.requester_email || 'Customer',
        body: reply.trim(),
        is_staff: false,
      });
      setReply('');
      if (ticket.status !== 'open') await tickets.update(ticket.id, { status: 'open' });
    } finally {
      setSending(false);
    }
  }

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Check a request</h1>
          <p className="text-muted-foreground mt-1">Enter your request number and the email you used.</p>
        </div>
        <DataNotice error={tickets.error} />
        <Card>
          <CardContent>
            <form className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-4 items-end" onSubmit={find}>
              <div>
                <label className={labelClass}>Request number</label>
                <input required className={inputClass} value={number} onChange={(e) => setNumber(e.target.value)} placeholder="e.g. 3F9A1C" />
              </div>
              <div>
                <label className={labelClass}>Email</label>
                <input required type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <Button type="submit" disabled={tickets.loading}>
                Find
              </Button>
            </form>
            {notFound && (
              <p className="text-sm text-destructive">No request matches that number and email.</p>
            )}
          </CardContent>
        </Card>

        {ticket && (
          <>
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">#{ticketNumber(ticket.id)} · opened {formatDate(ticket.created_at)}</p>
                  <h2 className="text-xl font-semibold mt-1">{ticket.subject}</h2>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusClass(ticket.status)}`}>
                  {ticket.status}
                </span>
              </div>
              {ticket.description && <p className="mt-4 whitespace-pre-wrap text-foreground/80">{ticket.description}</p>}
            </Card>

            <Card>
              <CardContent>
                {thread.length === 0 && <p className="text-sm text-muted-foreground">No replies yet. Our team will answer here.</p>}
                <div className="space-y-6">
                  {thread.map((m) => (
                    <div key={m.id} className="flex items-start space-x-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                          m.is_staff ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground'
                        }`}
                      >
                        {initials(m.author_name)}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">
                          {m.author_name}
                          {m.is_staff && <span className="ml-2 text-xs text-success">Support team</span>}
                        </h3>
                        <p className="text-sm text-muted-foreground">{timeAgo(m.created_at)}</p>
                        <p className="mt-2 whitespace-pre-wrap">{m.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <form className="space-y-4" onSubmit={sendReply}>
                <textarea
                  rows={4}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  className={inputClass}
                  placeholder="Write a reply to our team..."
                />
                <div className="flex justify-end">
                  <Button size="sm" type="submit" className="flex items-center" disabled={sending || !reply.trim()}>
                    <Send className="w-4 h-4 mr-2" />
                    {sending ? 'Sending…' : 'Send reply'}
                  </Button>
                </div>
              </form>
            </Card>
          </>
        )}
      </div>
    </PortalLayout>
  );
}
