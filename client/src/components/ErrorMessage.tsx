import Button from './Button';
import OfflinePage from '../pages/OfflinePage';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { ApiError } from '../services/api';

interface ErrorMessageProps {
  error: Error;
  onRetry?: () => void;
}

export default function ErrorMessage({ error, onRetry }: ErrorMessageProps) {
  const online = useOnlineStatus();
  if (!online && error instanceof ApiError && error.status === 0) return <OfflinePage onRetry={onRetry} />;

  return (
    <div role="alert" className="card flex w-full flex-col items-center gap-4 p-8 text-center">
      <h2 className="font-nice text-3xl italic text-destructive">Something went wrong</h2>
      <p className="text-muted-foreground">{error.message}</p>
      {onRetry && <Button onClick={onRetry}>Try again</Button>}
    </div>
  );
}
