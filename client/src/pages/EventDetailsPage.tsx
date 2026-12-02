import { useEffect, type ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import FavoriteButton from '../components/FavoriteButton';
import Loader from '../components/Loader';
import RegistrationForm from '../components/RegistrationForm';
import { useAuth } from '../hooks/useAuth';
import { useFetch } from '../hooks/useFetch';
import { useRegistrations } from '../hooks/useRegistrations';
import { ApiError } from '../services/api';
import { eventsService, formatDateTime, formatPrice, isPast } from '../services/eventsService';

export default function EventDetailsPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const { status } = useAuth();
  const { data: event, error, reload } = useFetch(`events/${id}`, (signal) => eventsService.get(id, signal));
  const { registrations, loaded, pending, actionError, success, create, clearMessages } = useRegistrations();

  useEffect(() => clearMessages(), [id, clearMessages]);

  if (error instanceof ApiError && error.status === 404) {
    return (
      <EmptyState
        title="Event not found"
        message="This event does not exist or was removed."
        action={
          <Link to="/events" className="btn btn-primary">
            Back to events
          </Link>
        }
      />
    );
  }
  if (error) return <div className="page-layout"><ErrorMessage error={error} onRetry={reload} /></div>;
  if (!event || event.id !== id) return <Loader />;

  const past = isPast(event);
  const soldOut = event.seatsLeft <= 0;
  const mine = registrations.find((r) => r.eventId === event.id);
  const details = [
    { label: 'Category', value: event.category, capitalize: true },
    { label: 'City', value: event.city },
    { label: 'Venue', value: event.venue },
    { label: 'Format', value: event.format, capitalize: true },
    { label: 'Date & time', value: formatDateTime(event.startsAt) },
    { label: 'Price', value: formatPrice(event.price) },
    { label: 'Seats', value: `${event.seatsLeft} left of ${event.capacity}` },
  ];

  async function handleRegister(values: { tickets: number; note: string }) {
    await create({ eventId: id, tickets: values.tickets, note: values.note || undefined });
    reload();
  }

  let panel: ReactNode;
  if (status === 'authenticated' && mine) {
    panel = (
      <div className="flex flex-col gap-3">
        {success && (
          <p role="status" className="rounded-md bg-accent/15 px-3 py-2 text-sm font-medium text-accent">
            {success}
          </p>
        )}
        <p>
          You have <strong>{mine.tickets}</strong> {mine.tickets === 1 ? 'ticket' : 'tickets'} for this event
          {' '}({formatPrice(mine.tickets * event.price)}).
        </p>
        <Link to="/registrations" className="btn btn-secondary w-fit">
          Manage registrations
        </Link>
      </div>
    );
  } else if (past) {
    panel = <p className="text-muted-foreground">This event has ended. Registration is closed.</p>;
  } else if (soldOut) {
    panel = (
      <div className="flex flex-col gap-2">
        {actionError && (
          <p role="alert" className="text-sm text-destructive">
            {actionError}
          </p>
        )}
        <p className="font-medium text-destructive">Sold out. No seats left.</p>
      </div>
    );
  } else if (status === 'guest') {
    panel = (
      <p>
        <Link to="/login" state={{ from: location }} className="text-accent hover:underline">
          Log in
        </Link>{' '}
        to register for this event.
      </p>
    );
  } else if (status === 'loading' || !loaded) {
    panel = <p className="text-muted-foreground">Checking your registrations…</p>;
  } else {
    panel = (
      <RegistrationForm
        key={event.id}
        idPrefix="register"
        seatsAvailable={event.seatsLeft}
        price={event.price}
        submitLabel="Register"
        pending={pending}
        serverError={actionError}
        onSubmit={handleRegister}
      />
    );
  }

  return (
    <div className="page-layout">
      <Link to="/events" className="w-fit text-sm text-muted-foreground hover:text-primary">
        ← All events
      </Link>
      <article className="card grid grid-cols-1 overflow-hidden lg:grid-cols-2">
        <img src={event.imageUrl} alt={event.title} className="aspect-video size-full bg-muted object-cover lg:aspect-auto" />
        <div className="flex flex-col gap-5 p-6 md:p-8">
          <div className="flex flex-wrap gap-2">
            <span className="badge bg-primary/10 text-primary capitalize">{event.category}</span>
            {soldOut && <span className="badge bg-destructive text-destructive-foreground">Sold out</span>}
            {past && <span className="badge bg-muted text-muted-foreground">Ended</span>}
          </div>
          <h1 className="page-title">{event.title}</h1>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
            {details.map((item) => (
              <div key={item.label}>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{item.label}</dt>
                <dd className={`font-medium ${item.capitalize ? 'capitalize' : ''}`}>{item.value}</dd>
              </div>
            ))}
          </dl>
          <FavoriteButton eventId={event.id} variant="full" className="w-fit" />
        </div>
      </article>
      <section aria-labelledby="registration-title" className="card flex flex-col gap-4 p-6 md:p-8">
        <h2 id="registration-title" className="text-xl font-semibold">
          Registration
        </h2>
        {panel}
      </section>
      <section className="card flex flex-col gap-3 p-6 md:p-8">
        <h2 className="text-xl font-semibold">About this event</h2>
        <p className="leading-relaxed whitespace-pre-line text-muted-foreground">{event.description}</p>
      </section>
    </div>
  );
}
