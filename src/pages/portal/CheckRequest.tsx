import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import { PortalLayout } from '@/components/PortalLayout';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Field, Input, Textarea } from '@/components/ui/FormControls';
import { DataNotice } from '@/components/DataNotice';
import { db } from '@/lib/data';
import { formatDate, initials, statusClass, statusLabel, ticketNumber, timeAgo } from '@/lib/helpdesk';
import { STATUS } from '@/config/app';
import { TEXT } from '@/config/text';
import type { Message, Ticket } from '@/types';

const text = TEXT.portal.check;

const byDate = (a: Message, b: Message) => (a.created_at ?? '').localeCompare(b.created_at ?? '');

/**
 * Public page: a customer finds their request by number + email, sees its status and the
 * conversation, and replies. Rule: a customer reply re-opens a pending or closed request.
 *
 * Privacy: this page is open to anyone, so it never loads the ticket list. It asks the server for
 * the tickets of the email typed in (then matches the number) and for that one ticket's messages.
 */
export function CheckRequest() {
  const [params] = useSearchParams();
  const [number, setNumber] = useState(params.get('number') ?? '');
  const [email, setEmail] = useState('');
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [thread, setThread] = useState<Message[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  async function find(e: FormEvent) {
    e.preventDefault();
    const num = number.trim().replace(/^#/, '').toUpperCase();
    const mail = email.trim().toLowerCase();
    setSearching(true);
    setError(null);
    try {
      const mine = await db.find<Ticket>('tickets', { 'requester_email.ieq': mail });
      const match = mine.find((t) => ticketNumber(t.id) === num) ?? null;
      const messages = match ? await db.find<Message>('ticket_messages', { ticket_id: match.id }) : [];
      setTicket(match);
      setThread(messages.sort(byDate));
      setNotFound(!match);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSearching(false);
    }
  }

  async function sendReply(e: FormEvent) {
    e.preventDefault();
    if (!ticket || !reply.trim()) return;
    setSending(true);
    try {
      const message = await db.create<Message>('ticket_messages', {
        ticket_id: ticket.id,
        author_name: ticket.requester_name || ticket.requester_email || text.anonymous,
        body: reply.trim(),
        is_staff: false,
      });
      setThread((prev) => [...prev, message].sort(byDate));
      setReply('');
      if (ticket.status !== STATUS.open) setTicket(await db.update<Ticket>('tickets', ticket.id, { status: STATUS.open }));
    } finally {
      setSending(false);
    }
  }

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-heading">{text.title}</h1>
          <p className="text-muted-foreground mt-1">{text.intro}</p>
        </div>
        <DataNotice error={error} />
        <Card>
          <CardContent>
            <form className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-4 items-end" onSubmit={find}>
              <Field label={text.number}>
                <Input required value={number} onChange={(e) => setNumber(e.target.value)} placeholder={text.numberHint} />
              </Field>
              <Field label={text.email}>
                <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </Field>
              <Button type="submit" disabled={searching}>
                {text.find}
              </Button>
            </form>
            {notFound && <p className="text-sm text-destructive">{text.notFound}</p>}
          </CardContent>
        </Card>

        {ticket && (
          <>
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {text.opened(ticketNumber(ticket.id), formatDate(ticket.created_at))}
                  </p>
                  <h2 className="text-xl font-semibold mt-1">{ticket.subject}</h2>
                </div>
                <Badge className={statusClass(ticket.status)}>{statusLabel(ticket.status)}</Badge>
              </div>
              {ticket.description && <p className="mt-4 whitespace-pre-wrap text-foreground/80">{ticket.description}</p>}
            </Card>

            <Card>
              <CardContent>
                {thread.length === 0 && <p className="text-sm text-muted-foreground">{text.noReplies}</p>}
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
                          {m.is_staff && <span className="ml-2 text-xs text-success">{text.teamTag}</span>}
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
                <Textarea rows={4} value={reply} onChange={(e) => setReply(e.target.value)} placeholder={text.replyHint} />
                <div className="flex justify-end">
                  <Button size="sm" type="submit" className="flex items-center" disabled={sending || !reply.trim()}>
                    <Send className="w-4 h-4 mr-2" />
                    {sending ? text.sending : text.sendReply}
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
