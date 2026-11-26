import { Link } from 'react-router-dom';
import { Clock, MessageSquare } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { formatShortDate, priorityClass, priorityLabel, statusClass, statusLabel } from '@/lib/helpdesk';
import { TEXT } from '@/config/text';
import type { Ticket } from '@/types';

interface TicketListProps {
  tickets: Ticket[];
  /** Number of replies per ticket id. */
  replyCounts?: Record<string, number>;
  emptyText?: string;
}

/** Ticket cards: subject, description, priority and status, date, replies, department, requester. */
export function TicketList({ tickets, replyCounts = {}, emptyText = TEXT.queue.empty }: TicketListProps) {
  if (tickets.length === 0) {
    return <p className="text-muted-foreground text-sm">{emptyText}</p>;
  }

  return (
    <div className="space-y-4">
      {tickets.map((ticket) => (
        <Link
          key={ticket.id}
          to={`/tickets/${ticket.id}`}
          className="block bg-card rounded-lg p-4 hover:bg-muted/60 transition-colors"
        >
          <div className="flex items-start justify-between">
            <div className="min-w-0">
              <h3 className="text-lg font-semibold">{ticket.subject}</h3>
              {ticket.description && <p className="text-muted-foreground mt-1 line-clamp-2">{ticket.description}</p>}
            </div>
            <div className="flex items-center space-x-2 shrink-0 ml-4">
              <Badge className={priorityClass(ticket.priority)}>{priorityLabel(ticket.priority)}</Badge>
              <Badge className={statusClass(ticket.status)}>{statusLabel(ticket.status)}</Badge>
            </div>
          </div>

          <div className="flex items-center space-x-4 mt-4 text-sm text-muted-foreground">
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              {formatShortDate(ticket.created_at)}
            </div>
            <div className="flex items-center">
              <MessageSquare className="w-4 h-4 mr-1" />
              {TEXT.queue.replies(replyCounts[ticket.id] ?? 0)}
            </div>
            {ticket.department && <div>{ticket.department}</div>}
            {ticket.requester_name && <div>{ticket.requester_name}</div>}
          </div>
        </Link>
      ))}
    </div>
  );
}
