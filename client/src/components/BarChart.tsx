import { Link } from 'react-router';
import type { BarDatum } from '../services/statsService';

interface BarChartProps {
  title: string;
  data: BarDatum[];
}

export default function BarChart({ title, data }: BarChartProps) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <section className="card flex flex-col gap-4 p-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="flex flex-col gap-2">
        {data.map((d) => (
          <li key={d.label}>
            <Link
              to={d.to}
              aria-label={`${d.label}: ${d.value} events, show events`}
              className="group grid grid-cols-[6.5rem_1fr_2rem] items-center gap-3 rounded-md p-1 transition-colors hover:bg-muted"
            >
              <span className="truncate text-sm font-medium capitalize">{d.label}</span>
              <span className="h-6 overflow-hidden rounded-md bg-muted inset-shadow-soft">
                <span
                  className="block h-full rounded-md bg-primary shadow-sm transition-all group-hover:brightness-110"
                  style={{ width: `${(d.value / max) * 100}%` }}
                />
              </span>
              <span className="text-right text-sm font-semibold">{d.value}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">Click a bar to see those events.</p>
    </section>
  );
}
