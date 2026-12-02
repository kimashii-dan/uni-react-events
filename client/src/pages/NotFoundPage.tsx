import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <div className="page-layout items-center text-center">
      <p className="text-7xl font-medium text-destructive">404</p>
      <h1 className="page-title">Page not found</h1>
      <p className="text-muted-foreground">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Go home
      </Link>
    </div>
  );
}
