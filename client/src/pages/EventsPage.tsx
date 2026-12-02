import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import EventCard from '../components/EventCard';
import FiltersPanel from '../components/FiltersPanel';
import Loader from '../components/Loader';
import Pagination from '../components/Pagination';
import SearchInput from '../components/SearchInput';
import { useEventsQuery } from '../hooks/useEventsQuery';
import { useFetch } from '../hooks/useFetch';
import { eventsService } from '../services/eventsService';

export default function EventsPage() {
  const { query, key, setParams, reset } = useEventsQuery();
  const { data, loading, error, reload } = useFetch(key, (signal) => eventsService.list(query, signal));

  return (
    <div className="page-layout">
      <div className="flex flex-col gap-2">
        <h1 className="page-title">Events</h1>
        <p className="text-muted-foreground">Search, filter and sort events across Kazakhstan.</p>
      </div>
      <SearchInput
        id="search"
        label="Search events"
        placeholder="Search by title, description or venue"
        value={query.search}
        onSearch={(search) => setParams({ search })}
      />
      <FiltersPanel query={query} onChange={setParams} onReset={reset} />
      {error ? (
        <ErrorMessage error={error} onRetry={reload} />
      ) : !data ? (
        <Loader />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="No events found"
          message="Try a different search or fewer filters."
          action={
            <Button variant="secondary" onClick={reset}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <section aria-busy={loading} aria-label="Results" className={`flex flex-col gap-6 transition-opacity ${loading ? 'opacity-50' : ''}`}>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {data.total} {data.total === 1 ? 'event' : 'events'} found
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={(page) => {
              setParams({ page });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </section>
      )}
    </div>
  );
}
