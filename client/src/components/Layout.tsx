import { Suspense } from 'react';
import { Link, Outlet, ScrollRestoration } from 'react-router';
import Header from './Header';
import Loader from './Loader';

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="flex justify-center gap-2 py-8 text-sm text-muted-foreground">
        <span>© {new Date().getFullYear()} EventHub</span>
        <span>·</span>
        <Link to="/about" className="hover:text-primary">
          About
        </Link>
      </footer>
      <ScrollRestoration />
    </div>
  );
}
