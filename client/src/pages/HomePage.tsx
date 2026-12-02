import { Link } from 'react-router';

const highlights = [
  { title: 'Discover', text: 'Browse 120 concerts, workshops, meetups and more across six cities.' },
  { title: 'Register', text: 'Book up to five tickets per event while seats last.' },
  { title: 'Track', text: 'Save favorites, manage registrations and follow your stats.' },
];

export default function HomePage() {
  return (
    <div className="page-layout">
      <section className="card flex flex-col items-start gap-6 p-8 md:p-14">
        <span className="badge bg-accent/15 text-accent">Events in Kazakhstan</span>
        <h1 className="page-title max-w-3xl">Find your next event in Almaty, Astana and beyond</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          EventHub brings together concerts, conferences, workshops, sport, theatre, festivals, meetups and exhibitions.
          Search and filter the catalogue, save what you like and register before seats run out.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link to="/events" className="btn btn-primary">
            Browse events
          </Link>
          <Link to="/about" className="btn btn-secondary">
            Learn more
          </Link>
        </div>
      </section>
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {highlights.map((item) => (
          <article key={item.title} className="card flex flex-col gap-2 p-6">
            <h2 className="font-nice text-2xl italic">{item.title}</h2>
            <p className="text-muted-foreground">{item.text}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
