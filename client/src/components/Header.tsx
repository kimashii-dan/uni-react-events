import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-2 py-1 transition-colors hover:bg-muted ${isActive ? 'text-primary font-semibold' : ''}`;

export default function Header() {
  const { user, status, logout } = useAuth();
  const online = useOnlineStatus();
  const navigate = useNavigate();

  const links = [
    { to: '/', label: 'Home', end: true },
    { to: '/events', label: 'Events' },
    { to: '/about', label: 'About' },
    ...(status === 'authenticated'
      ? [
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/registrations', label: 'Registrations' },
          { to: '/profile', label: 'Profile' },
        ]
      : []),
  ];

  return (
    <header className="z-20 flex w-full justify-center py-4 md:sticky md:top-0">
      <nav
        aria-label="Main"
        className="flex w-11/12 flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl border border-border bg-glass px-5 py-3 shadow-lg backdrop-blur-md md:w-10/12"
      >
        <Link to="/" className="flex items-center gap-2">
          <img src="/logo.svg" alt="" className="size-8" />
          <span className="font-nice text-2xl italic">EventHub</span>
        </Link>
        <ul className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.end} className={linkClass}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span
            role="status"
            className={`badge ${online ? 'bg-accent/15 text-accent' : 'bg-destructive text-destructive-foreground'}`}
          >
            ● {online ? 'Online' : 'Offline'}
          </span>
          {status === 'authenticated' && user && (
            <>
              <span className="font-medium">Hi, {user.name}</span>
              <button
                type="button"
                className="btn btn-outline px-3 py-1"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                Log out
              </button>
            </>
          )}
          {status === 'guest' && (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <Link to="/signup" className="btn btn-primary px-3 py-1">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
