import { Link, useLocation, useParams } from 'react-router';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import FavoriteButton from '../components/FavoriteButton';
import Loader from '../components/Loader';
import { useAuth } from '../hooks/useAuth';
import { useFetch } from '../hooks/useFetch';
import { ApiError } from '../services/api';
import { eventsService, formatDateTime, formatPrice, isPast } from '../services/eventsService';

export default function EventDetailsPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const { status } = useAuth();
  const { data: event, loading, error, reload } = useFetch(`events/${id}`, (signal) => eventsService.get(id, signal));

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
  if (loading || !event) return <Loader />;

  const past = isPast(event);
  const soldOut = event.seatsLeft <= 0;
  const details = [
    { label: 'Category', value: event.category, capitalize: true },
    { label: 'City', value: event.city },
    { label: 'Venue', value: event.venue },
    { label: 'Format', value: event.format, capitalize: true },
    { label: 'Date & time', value: formatDateTime(event.startsAt) },
    { label: 'Price', value: formatPrice(event.price) },
    { label: 'Seats', value: `${event.seatsLeft} left of ${event.capacity}` },
  ];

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
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {details.map((item) => (
              <div key={item.label}>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{item.label}</dt>
                <dd className={`font-medium ${item.capitalize ? 'capitalize' : ''}`}>{item.value}</dd>
              </div>
            ))}
          </dl>
          <FavoriteButton eventId={event.id} variant="full" className="w-fit" />
          {status === 'guest' && !past && !soldOut && (
            <p className="text-sm">
              <Link to="/login" state={{ from: location }} className="text-accent hover:underline">
                Log in
              </Link>{' '}
              to register for this event.
            </p>
          )}
        </div>
      </article>
      <section className="card flex flex-col gap-3 p-6 md:p-8">
        <h2 className="text-xl font-semibold">About this event</h2>
        <p className="leading-relaxed whitespace-pre-line text-muted-foreground">{event.description}</p>
      </section>
    </div>
  );
}
