import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LifeBuoy } from 'lucide-react';
import { APP } from '@/config/app';
import { TEXT } from '@/config/text';

const text = TEXT.portal;

/** Public layout for customers: no sidebar, just the support pages and a link to the staff area. */
export function PortalLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const tab = (to: string, label: string) => (
    <Link
      to={to}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
        pathname === to
          ? 'bg-accent text-accent-foreground'
          : 'text-secondary-foreground/75 hover:text-secondary-foreground hover:bg-secondary-foreground/10'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="bg-secondary text-secondary-foreground">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/support" className="flex items-center space-x-2">
            <LifeBuoy className="w-5 h-5" />
            <span className="text-lg font-semibold">{APP.name}</span>
          </Link>
          <nav className="flex items-center space-x-1">
            {tab('/support', text.submitTab)}
            {tab('/support/status', text.checkTab)}
          </nav>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-8">{children}</main>
      <footer className="max-w-3xl mx-auto px-4 pb-8 text-center text-sm text-muted-foreground space-y-2">
        {APP.supportEmail && (
          <p>
            <a href={`mailto:${APP.supportEmail}`} className="hover:text-foreground">
              {text.contact(APP.supportEmail)}
            </a>
          </p>
        )}
        <p>
          <Link to="/dashboard" className="hover:text-foreground">
            {text.staffArea}
          </Link>
        </p>
      </footer>
    </div>
  );
}
