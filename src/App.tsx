import { Routes, Route, Navigate } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { TicketQueue } from './pages/TicketQueue';
import { TicketDetails } from './pages/TicketDetails';
import { Settings } from './pages/Settings';
import { NewTicket } from './pages/NewTicket';
import { SubmitRequest } from './pages/portal/SubmitRequest';
import { CheckRequest } from './pages/portal/CheckRequest';
import { AUDIENCE, HAS_CUSTOMER_PORTAL } from './prompify-settings';

function App() {
  // Customer-facing helpdesks open on the public support page; staff-first ones on the dashboard.
  const home = AUDIENCE === 'customers' ? '/support' : '/dashboard';

  return (
    <Routes>
      {/* Staff app */}
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/tickets" element={<TicketQueue />} />
      <Route path="/tickets/new" element={<NewTicket />} />
      <Route path="/tickets/:id" element={<TicketDetails />} />
      <Route path="/settings" element={<Settings />} />
      {/* Public customer pages (src/prompify-settings.ts) */}
      {HAS_CUSTOMER_PORTAL && <Route path="/support" element={<SubmitRequest />} />}
      {HAS_CUSTOMER_PORTAL && <Route path="/support/status" element={<CheckRequest />} />}
      <Route path="*" element={<Navigate to={home} />} />
    </Routes>
  );
}

export default App;
