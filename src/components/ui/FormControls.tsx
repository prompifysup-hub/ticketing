import React from 'react';
import { cn } from '@/lib/utils';

/*
 * The app's form controls. Every input, dropdown, text area and label uses these, so their look
 * (padding, radius, colours, focus ring) is defined once, here.
 */

const control =
  'w-full bg-input text-foreground placeholder-muted-foreground rounded-lg px-[var(--control-padding-x,1rem)] py-[var(--control-padding-y,0.625rem)] border border-transparent ' +
  'focus:outline-none focus:border-primary transition-colors disabled:opacity-60';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => <input ref={ref} className={cn(control, className)} {...props} />,
);
Input.displayName = 'Input';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => <select ref={ref} className={cn(control, className)} {...props} />,
);
Select.displayName = 'Select';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => <textarea ref={ref} className={cn(control, className)} {...props} />,
);
Textarea.displayName = 'Textarea';

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn('block text-sm font-medium text-muted-foreground mb-2', className)} {...props} />;
}

/** A labelled form field: <Field label="Email"><Input … /></Field>. */
export function Field({ label, htmlFor, children, className }: { label: string; htmlFor?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}
