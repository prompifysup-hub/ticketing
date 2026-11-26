import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/FormControls';
import { TicketList } from '@/components/TicketList';
import { DataNotice } from '@/components/DataNotice';
import { useTable } from '@/lib/data';
import { byNewest, countByTicket } from '@/lib/helpdesk';
import { STATUSES } from '@/config/app';
import { TEXT } from '@/config/text';
import type { Message, Ticket } from '@/types';

const text = TEXT.queue;

/**
 * The ticket queue (/tickets): status tabs (All + every status in STATUSES, kept in the address as
 * ?status=open so a tab can be linked to) and a search over the ticket and its custom field values.
 */
export function TicketQueue() {
  const tickets = useTable<Ticket>('tickets');
  const messages = useTable<Message>('ticket_messages');
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const status = params.get('status') ?? '';

  const countFor = (s: string) => tickets.rows.filter((t) => !s || t.status === s).length;
  const q = query.trim().toLowerCase();
  const visible = tickets.rows
    .filter((t) => !status || t.status === status)
    .filter(
      (t) =>
        !q ||
        [
          t.subject,
          t.description,
          t.requester_name,
          t.requester_email,
          t.department,
          ...Object.values(t.custom_fields || {}).map((v) => (v === null ? null : String(v))),
        ].some((v) => v?.toLowerCase().includes(q)),
    )
    .sort(byNewest);

  const tabs = [{ value: '', label: text.all }, ...STATUSES];

  return (
    <Layout>
      <div className="space-y-6">
        <DataNotice error={tickets.error} />

        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-heading">{text.title}</h1>
          <Link to="/tickets/new">
            <Button className="flex items-center">
              <Plus className="w-4 h-4 mr-2" />
              {text.newTicket}
            </Button>
          </Link>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.value || 'all'}
              role="tab"
              aria-selected={status === tab.value}
              onClick={() => setParams(tab.value ? { status: tab.value } : {})}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                status === tab.value
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              {tab.label} <span className="opacity-70">({countFor(tab.value)})</span>
            </button>
          ))}
        </div>

        <Card>
          <CardHeader className="flex items-center justify-between gap-4">
            <CardTitle>{tickets.loading ? text.loading : text.count(visible.length)}</CardTitle>
            <div className="relative w-full max-w-xs">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9 py-2 text-sm"
                placeholder={text.search}
              />
            </div>
          </CardHeader>
          <CardContent>
            <TicketList
              tickets={visible}
              replyCounts={countByTicket(messages.rows)}
              emptyText={q ? text.noMatches : text.empty}
            />
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
