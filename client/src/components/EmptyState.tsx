import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  message?: string;
  action?: ReactNode;
}

export default function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-4 py-16 text-center">
      <h2 className="font-nice text-3xl italic">{title}</h2>
      {message && <p className="max-w-md text-muted-foreground">{message}</p>}
      {action}
    </div>
  );
}
