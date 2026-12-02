import { useState } from 'react';
import { Link } from 'react-router';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import RegistrationForm from '../components/RegistrationForm';
import { useRegistrations } from '../hooks/useRegistrations';
import { formatDateTime, formatPrice, isPast } from '../services/eventsService';

export default function RegistrationsPage() {
  const { registrations, loaded, loading, error, reload, pending, actionError, success, update, remove, clearMessages } =
    useRegistrations();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  function startEdit(id: string) {
    clearMessages();
    setConfirmingId(null);
    setEditingId(id);
  }

  function startDelete(id: string) {
    clearMessages();
    setEditingId(null);
    setConfirmingId(id);
  }

  async function handleUpdate(id: string, values: { tickets: number; note: string }) {
    if (await update(id, values)) setEditingId(null);
  }

  async function handleDelete(id: string) {
    await remove(id);
    setConfirmingId(null);
  }

  const totalTickets = registrations.reduce((sum, r) => sum + r.tickets, 0);

  return (
    <div className="page-layout">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="page-title">My registrations</h1>
          {loaded && (
            <p className="text-muted-foreground">
              {registrations.length} {registrations.length === 1 ? 'registration' : 'registrations'} · {totalTickets}{' '}
              {totalTickets === 1 ? 'ticket' : 'tickets'}
            </p>
          )}
        </div>
        <Link to="/events" className="btn btn-primary">
          Find events
        </Link>
      </div>

      {success && (
        <p role="status" className="rounded-md bg-accent/15 px-4 py-3 font-medium text-accent">
          {success}
        </p>
      )}
      {actionError && !editingId && (
        <p role="alert" className="rounded-md bg-destructive/15 px-4 py-3 font-medium text-destructive">
          {actionError}
        </p>
      )}

      {error ? (
        <ErrorMessage error={error} onRetry={reload} />
      ) : !loaded ? (
        <Loader />
      ) : registrations.length === 0 ? (
        <EmptyState
          title="No registrations yet"
          message="Find an event you like and register from its page."
          action={
            <Link to="/events" className="btn btn-primary">
              Browse events
            </Link>
          }
        />
      ) : (
        <ul aria-busy={loading} className={`flex flex-col gap-4 transition-opacity ${loading ? 'opacity-60' : ''}`}>
          {registrations.map((r) => {
            const ended = isPast(r.event);
            return (
              <li key={r.id} className="card flex flex-col gap-4 overflow-hidden sm:flex-row">
                <img src={r.event.imageUrl} alt="" loading="lazy" className="aspect-video w-full bg-muted object-cover sm:w-56" />
                <div className="flex flex-1 flex-col gap-3 p-5 sm:pl-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <Link to={`/events/${r.event.id}`} className="text-xl font-medium hover:text-primary">
                      {r.event.title}
                    </Link>
                    {ended && <span className="badge bg-muted text-muted-foreground">Ended</span>}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatDateTime(r.event.startsAt)} · {r.event.city} · {r.event.venue}
                  </p>

                  {editingId === r.id ? (
                    <RegistrationForm
                      idPrefix={`edit-${r.id}`}
                      initialTickets={r.tickets}
                      initialNote={r.note ?? ''}
                      seatsAvailable={r.tickets + r.event.seatsLeft}
                      price={r.event.price}
                      submitLabel="Save changes"
                      pending={pending}
                      serverError={actionError}
                      onSubmit={(values) => void handleUpdate(r.id, values)}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <>
                      <p>
                        {r.tickets} × {formatPrice(r.event.price)} ={' '}
                        <span className="font-semibold text-highlight">{formatPrice(r.tickets * r.event.price)}</span>
                      </p>
                      {r.note && <p className="text-sm text-muted-foreground italic">“{r.note}”</p>}
                      {confirmingId === r.id ? (
                        <div role="group" aria-label="Confirm cancellation" className="flex flex-wrap items-center gap-3 rounded-md bg-destructive/10 p-3">
                          <span className="text-sm font-medium">Cancel this registration?</span>
                          <Button variant="danger" disabled={pending} onClick={() => void handleDelete(r.id)}>
                            {pending ? 'Cancelling…' : 'Yes, cancel'}
                          </Button>
                          <Button variant="outline" disabled={pending} onClick={() => setConfirmingId(null)}>
                            Keep
                          </Button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-3">
                          {!ended && (
                            <Button variant="secondary" onClick={() => startEdit(r.id)}>
                              Edit
                            </Button>
                          )}
                          <Button variant="outline" onClick={() => startDelete(r.id)}>
                            Delete
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
