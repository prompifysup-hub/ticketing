import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  className?: string;
}

/** One number on the dashboard, with a label and an icon. */
export function StatsCard({ title, value, icon, className }: StatsCardProps) {
  return (
    <Card className={cn('hover:bg-muted/60 transition-colors', className)}>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
          </div>
          <div className="p-3 bg-muted/50 rounded-lg">{icon}</div>
        </div>
      </CardContent>
    </Card>
  );
}
