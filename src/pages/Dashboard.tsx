import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket as TicketIcon, Inbox, MessageSquare, Clock, CheckCircle } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Select } from '@/components/ui/FormControls';
import { TicketList } from '@/components/TicketList';
import { DataNotice } from '@/components/DataNotice';
import { useTable } from '@/lib/data';
import { byNewest, countByTicket, timeAgo } from '@/lib/helpdesk';
import { DASHBOARD_LIST_SIZE, DASHBOARD_RANGES, DEFAULT_RANGE_DAYS, STATUS } from '@/config/app';
import { TEXT } from '@/config/text';
import type { Message, Ticket } from '@/types';

const text = TEXT.dashboard;

/** Staff home (/dashboard): stats for a date range, recent replies and pending tickets. */
export function Dashboard() {
  const tickets = useTable<Ticket>('tickets');
  const messages = useTable<Message>('ticket_messages');
  const [days, setDays] = useState(DEFAULT_RANGE_DAYS);

  const inRange = useMemo(() => {
    if (!days) return tickets.rows;
    const since = Date.now() - days * 24 * 60 * 60 * 1000;
    return tickets.rows.filter((t) => !t.created_at || new Date(t.created_at).getTime() >= since);
  }, [tickets.rows, days]);

  const open = inRange.filter((t) => t.status === STATUS.open).length;
  const pending = inRange.filter((t) => t.status === STATUS.pending).length;
  const closed = inRange.filter((t) => t.status === STATUS.closed).length;
  const resolutionRate = inRange.length ? Math.round((closed / inRange.length) * 100) : 0;

  const stats = [
    { title: text.total, value: inRange.length, icon: <TicketIcon className="w-6 h-6 text-primary" /> },
    { title: text.open, value: open, icon: <Inbox className="w-6 h-6 text-success" /> },
    { title: text.pending, value: pending, icon: <Clock className="w-6 h-6 text-warning" /> },
    { title: text.resolutionRate, value: resolutionRate, icon: <CheckCircle className="w-6 h-6 text-accent-strong" /> },
  ];

  const ticketById = useMemo(() => Object.fromEntries(tickets.rows.map((t) => [t.id, t])), [tickets.rows]);
  const recentActivity = [...messages.rows].sort(byNewest).slice(0, DASHBOARD_LIST_SIZE);
  const pendingTickets = inRange
    .filter((t) => t.status === STATUS.pending)
    .sort(byNewest)
    .slice(0, DASHBOARD_LIST_SIZE);
  const replyCounts = countByTicket(messages.rows);

  return (
    <Layout>
      <div className="space-y-6">
        <DataNotice error={tickets.error} />

        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-heading">{text.title}</h1>
          <Select className="w-auto px-3 py-2 text-sm" value={days} onChange={(e) => setDays(Number(e.target.value))}>
            {DASHBOARD_RANGES.map((d) => (
              <option key={d} value={d}>
                {text.range(d)}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <StatsCard key={stat.title} {...stat} />
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{text.recentActivity}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.length === 0 && <p className="text-muted-foreground text-sm">{text.noReplies}</p>}
                {recentActivity.map((m) => (
                  <Link
                    key={m.id}
                    to={`/tickets/${m.ticket_id}`}
                    className="flex items-center space-x-3 text-sm hover:opacity-80"
                  >
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {text.replied(m.author_name, ticketById[m.ticket_id]?.subject ?? text.unknownTicket)}
                      </p>
                      <p className="text-muted-foreground">{timeAgo(m.created_at)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{text.pendingTickets}</CardTitle>
            </CardHeader>
            <CardContent>
              <TicketList tickets={pendingTickets} replyCounts={replyCounts} emptyText={text.noPending} />
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
