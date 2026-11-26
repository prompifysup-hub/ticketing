import React, { useState } from 'react';
import { Menu, Home, Ticket, Settings as SettingsIcon, PlusCircle, Globe } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { APP, AGENT } from '@/config/app';
import { TEXT } from '@/config/text';
import { initials } from '@/lib/helpdesk';
import { HAS_CUSTOMER_PORTAL } from '@/prompify-settings';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  /** Also highlighted on these deeper pages (e.g. a ticket page under Tickets). */
  activeFor?: (path: string) => boolean;
}

const navigation: NavItem[] = [
  { name: TEXT.nav.dashboard, href: '/dashboard', icon: Home },
  {
    name: TEXT.nav.tickets,
    href: '/tickets',
    icon: Ticket,
    activeFor: (path) => path.startsWith('/tickets/') && path !== '/tickets/new',
  },
  { name: TEXT.nav.newTicket, href: '/tickets/new', icon: PlusCircle },
  { name: TEXT.nav.settings, href: '/settings', icon: SettingsIcon },
  // The public support pages, when "Who uses it?" includes customers (src/prompify-settings.ts).
  ...(HAS_CUSTOMER_PORTAL ? [{ name: TEXT.nav.customerPortal, href: '/support', icon: Globe }] : []),
];

/** The staff app frame: top bar with the app name and the signed-in agent, and a collapsible sidebar. */
export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="fixed top-0 w-full bg-secondary text-secondary-foreground z-50">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className="p-1.5 hover:bg-secondary-foreground/10 rounded-lg"
              title={isSidebarOpen ? TEXT.nav.collapse : TEXT.nav.expand}
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold">{APP.name}</h1>
          </div>

          <div className="flex items-center space-x-2 p-1.5">
            <div className="w-8 h-8 bg-accent text-accent-foreground rounded-full flex items-center justify-center text-sm">
              {initials(AGENT.name)}
            </div>
            <span className="text-sm">{AGENT.name}</span>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-14 h-[calc(100vh-3.5rem)] bg-card border-r-1 border-border transition-all duration-300 ${
          isSidebarOpen ? 'w-64' : 'w-16'
        }`}
      >
        <nav className="p-3 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || Boolean(item.activeFor?.(pathname));
            return (
              <Link
                key={item.name}
                to={item.href}
                title={item.name}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {isSidebarOpen && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className={`pt-14 transition-all duration-300 ${isSidebarOpen ? 'pl-64' : 'pl-16'}`}>
        <div className="container mx-auto p-6">{children}</div>
      </main>
    </div>
  );
}
