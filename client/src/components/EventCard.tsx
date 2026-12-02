import { Link } from 'react-router';
import FavoriteButton from './FavoriteButton';
import { formatDateTime, formatPrice, isPast } from '../services/eventsService';
import type { Event } from '../types';

export default function EventCard({ event }: { event: Event }) {
  const past = isPast(event);
  const soldOut = event.seatsLeft <= 0;

  return (
    <article className="card relative flex h-full flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-1">
      <Link to={`/events/${event.id}`} className="flex flex-1 flex-col">
        <div className="relative aspect-video w-full overflow-hidden bg-muted">
          <img src={event.imageUrl} alt="" loading="lazy" className="size-full object-cover" />
          <span
            className={`badge absolute top-2 left-2 shadow-sm ${
              past ? 'bg-muted text-muted-foreground' : soldOut ? 'bg-destructive text-destructive-foreground' : 'bg-accent text-accent-foreground'
            }`}
          >
            {past ? 'Ended' : soldOut ? 'Sold out' : 'Available'}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          <span className="badge w-fit bg-primary/10 text-primary capitalize">{event.category}</span>
          <h2 className="line-clamp-2 text-xl font-medium">{event.title}</h2>
          <p className="text-sm text-muted-foreground">{formatDateTime(event.startsAt)}</p>
          <p className="text-sm text-muted-foreground">
            {event.city} · {event.venue}
          </p>
          <div className="mt-auto flex items-end justify-between pt-3">
            <span className="text-2xl font-semibold text-highlight">{formatPrice(event.price)}</span>
            <span className="text-sm text-muted-foreground">{soldOut ? 'No seats left' : `${event.seatsLeft} seats left`}</span>
          </div>
        </div>
      </Link>
      <FavoriteButton eventId={event.id} className="absolute top-2 right-2" />
    </article>
  );
}
