import { Link } from 'react-router';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import { useAuth } from '../hooks/useAuth';
import { useFavorites } from '../hooks/useFavorites';
import { useFetch } from '../hooks/useFetch';
import { useRegistrations } from '../hooks/useRegistrations';
import { formatDate, formatDateTime, formatPrice } from '../services/eventsService';
import { favoritesService } from '../services/favoritesService';

export default function ProfilePage() {
  const { user } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const favorites = useFetch(user ? `favorites:${user.id}` : null, (signal) => favoritesService.list(signal));
  const { registrations, loaded, error: registrationsError, reload: reloadRegistrations } = useRegistrations();

  if (!user) return <Loader />;

  const visibleFavorites = (favorites.data ?? []).filter((f) => isFavorite(f.eventId));
  const recent = registrations.slice(0, 5);

  return (
    <div className="page-layout">
      <h1 className="page-title">Profile</h1>

      <section aria-labelledby="account-title" className="card grid grid-cols-1 gap-4 p-6 sm:grid-cols-3">
        <h2 id="account-title" className="sr-only">
          Account
        </h2>
        {[
          { label: 'Name', value: user.name },
          { label: 'Email', value: user.email },
          { label: 'Member since', value: formatDate(user.createdAt) },
        ].map((item) => (
          <div key={item.label}>
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{item.label}</p>
            <p className="font-medium break-all">{item.value}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="favorites-title" className="flex flex-col gap-4">
        <h2 id="favorites-title" className="font-nice text-3xl italic">
          Favorites
        </h2>
        {favorites.error ? (
          <ErrorMessage error={favorites.error} onRetry={favorites.reload} />
        ) : !favorites.data ? (
          <Loader />
        ) : visibleFavorites.length === 0 ? (
          <EmptyState
            title="No favorites yet"
            message="Tap the heart on any event to save it here."
            action={
              <Link to="/events" className="btn btn-primary">
                Browse events
              </Link>
            }
          />
        ) : (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleFavorites.map((f) => (
              <li key={f.id} className="card flex items-center gap-4 overflow-hidden pr-4">
                <img src={f.event.imageUrl} alt="" loading="lazy" className="h-24 w-24 shrink-0 bg-muted object-cover sm:w-32" />
                <div className="flex min-w-0 flex-1 flex-col gap-1 py-3">
                  <Link to={`/events/${f.event.id}`} className="line-clamp-2 font-medium hover:text-primary">
                    {f.event.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">{formatDateTime(f.event.startsAt)}</p>
                  <p className="text-sm font-semibold">{formatPrice(f.event.price)}</p>
                </div>
                <Button variant="outline" className="px-3 py-1 text-sm" onClick={() => void toggle(f.eventId)}>
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="recent-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="recent-title" className="font-nice text-3xl italic">
            Recent registrations
          </h2>
          <Link to="/registrations" className="text-sm text-accent hover:underline">
            Manage registrations →
          </Link>
        </div>
        {registrationsError ? (
          <ErrorMessage error={registrationsError} onRetry={reloadRegistrations} />
        ) : !loaded ? (
          <Loader />
        ) : recent.length === 0 ? (
          <p className="text-muted-foreground">You have not registered for any events yet.</p>
        ) : (
          <ul className="card divide-y divide-border">
            {recent.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                <Link to={`/events/${r.event.id}`} className="font-medium hover:text-primary">
                  {r.event.title}
                </Link>
                <span className="text-sm text-muted-foreground">
                  {formatDateTime(r.event.startsAt)} · {r.tickets} {r.tickets === 1 ? 'ticket' : 'tickets'} ·{' '}
                  {formatPrice(r.tickets * r.event.price)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
