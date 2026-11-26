import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { TicketForm } from '@/components/TicketForm';
import { useTable } from '@/lib/data';
import { STATUS } from '@/config/app';
import { TEXT } from '@/config/text';
import type { Ticket } from '@/types';

const text = TEXT.newTicket;

/** Staff page: create a ticket on a customer's behalf, then open it. */
export function NewTicket() {
  const navigate = useNavigate();
  const tickets = useTable<Ticket>('tickets');

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-2xl font-heading">{text.title}</h1>
        <Card>
          <CardHeader>
            <CardTitle>{text.cardTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <TicketForm
              variant="staff"
              submitLabel={text.submit}
              savingLabel={text.saving}
              onSubmit={async (draft) => {
                const row = await tickets.create({ ...draft, status: STATUS.open });
                navigate(`/tickets/${row.id}`);
              }}
            />
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
