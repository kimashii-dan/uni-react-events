export default function OfflinePage({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="page-layout items-center text-center">
      <h1 className="page-title">You are offline</h1>
      <p className="max-w-md text-muted-foreground">
        This page needs a connection. Events you opened before are still available. Reconnect and try again.
      </p>
      <button type="button" className="btn btn-primary" onClick={onRetry ?? (() => window.location.reload())}>
        Try again
      </button>
    </div>
  );
}
