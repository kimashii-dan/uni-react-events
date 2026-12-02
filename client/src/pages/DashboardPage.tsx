import { useMemo } from 'react';
import BarChart from '../components/BarChart';
import ErrorMessage from '../components/ErrorMessage';
import Loader from '../components/Loader';
import StatCard from '../components/StatCard';
import { useAuth } from '../hooks/useAuth';
import { useFetch } from '../hooks/useFetch';
import { formatPrice } from '../services/eventsService';
import { statsService } from '../services/statsService';

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: stats, error, reload } = useFetch(user ? `stats:${user.id}` : null, (signal) => statsService.get(signal));

  const charts = useMemo(() => {
    if (!stats) return null;
    return {
      byCategory: stats.byCategory.map((c) => ({ label: c.category, value: c.count, to: `/events?category=${c.category}` })),
      byCity: stats.byCity.map((c) => ({ label: c.city, value: c.count, to: `/events?city=${c.city}` })),
    };
  }, [stats]);

  return (
    <div className="page-layout">
      <div className="flex flex-col gap-2">
        <h1 className="page-title">Dashboard</h1>
        {user && <p className="text-muted-foreground">Welcome back, {user.name}. Here is what is happening on EventHub.</p>}
      </div>
      {error ? (
        <ErrorMessage error={error} onRetry={reload} />
      ) : !stats || !charts ? (
        <Loader />
      ) : (
        <>
          <section aria-label="Statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total events" value={stats.totalEvents} hint="In the catalogue" />
            <StatCard label="Upcoming events" value={stats.upcomingEvents} hint="Not started yet" />
            <StatCard label="My tickets" value={stats.myTickets} hint="Across all registrations" />
            <StatCard label="My spending" value={formatPrice(stats.mySpent)} hint="Tickets × price" />
          </section>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <BarChart title="Events by category" data={charts.byCategory} />
            <BarChart title="Events by city" data={charts.byCity} />
          </div>
        </>
      )}
    </div>
  );
}
