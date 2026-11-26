import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { PortalLayout } from '@/components/PortalLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TicketForm } from '@/components/TicketForm';
import { useTable } from '@/lib/data';
import { ticketNumber } from '@/lib/helpdesk';
import { DEFAULT_PRIORITY, STATUS } from '@/config/app';
import { TEXT } from '@/config/text';
import type { Ticket } from '@/types';

const text = TEXT.portal.submit;

/** Public page: a customer opens a support request. Creates an open ticket with the default priority. */
export function SubmitRequest() {
  const tickets = useTable<Ticket>('tickets');
  const [created, setCreated] = useState<Ticket | null>(null);

  if (created) {
    return (
      <PortalLayout>
        <Card className="text-center py-10 space-y-4">
          <CheckCircle className="w-12 h-12 text-success mx-auto" />
          <h1 className="text-2xl font-heading">{text.doneTitle}</h1>
          <p className="text-muted-foreground">
            {text.doneBefore}
            <span className="font-semibold text-foreground">#{ticketNumber(created.id)}</span>.{text.doneAfter}
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to={`/support/status?number=${ticketNumber(created.id)}`}>
              <Button>{text.checkThis}</Button>
            </Link>
            <Button variant="secondary" onClick={() => setCreated(null)}>
              {text.another}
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
          <h1 className="text-2xl font-heading">{text.title}</h1>
          <p className="text-muted-foreground mt-1">{text.intro}</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{text.cardTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <TicketForm
              variant="public"
              submitLabel={text.send}
              savingLabel={text.sending}
              onSubmit={async (draft) => {
                setCreated(await tickets.create({ ...draft, status: STATUS.open, priority: DEFAULT_PRIORITY }));
              }}
            />
          </CardContent>
        </Card>
      </div>
    </PortalLayout>
  );
}
