import { Link } from 'react-router';

const features = [
  'Search with debounce, five filters, sorting and pagination, all kept in the URL',
  'Event details with live seat availability',
  'Registrations with limited seats, editable and cancellable',
  'Favorites for guests (saved on this device) and for signed-in users (saved to your account)',
  'Dashboard with statistics by category and city',
  'Installable app that keeps working offline for events you already viewed',
];

export default function AboutPage() {
  return (
    <div className="page-layout max-w-3xl">
      <h1 className="page-title">About EventHub</h1>
      <p className="text-lg text-muted-foreground">
        EventHub is an event discovery and registration app for Kazakhstan. It runs on a React front end and a Node.js API
        with a PostgreSQL database.
      </p>
      <section className="card flex flex-col gap-3 p-6">
        <h2 className="text-xl font-semibold">What you can do</h2>
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          {features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </section>
      <div>
        <Link to="/events" className="btn btn-primary">
          Start exploring
        </Link>
      </div>
    </div>
  );
}
