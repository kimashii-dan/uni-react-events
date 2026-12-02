import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import Button from '../components/Button';
import FormField from '../components/FormField';
import { useAuth } from '../hooks/useAuth';

interface FromState {
  from?: { pathname: string; search: string };
}

export default function LoginPage() {
  const { login, status, error, clearError } = useAuth();
  const location = useLocation();
  const from = (location.state as FromState | null)?.from;
  const target = from ? `${from.pathname}${from.search}` : '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => clearError(), [clearError]);

  if (status === 'authenticated') return <Navigate to={target} replace />;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nextErrors = {
      email: email.trim() ? undefined : 'Email is required',
      password: password ? undefined : 'Password is required',
    };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;
    setSubmitting(true);
    await login(email.trim(), password);
    setSubmitting(false);
  }

  return (
    <div className="page-layout items-center">
      <form noValidate onSubmit={handleSubmit} className="card flex w-full max-w-md flex-col gap-5 p-6">
        <div>
          <h1 className="mb-2 font-nice text-4xl italic">Log in</h1>
          <p className="text-muted-foreground">Welcome back. Log in to manage your registrations.</p>
        </div>
        <FormField id="email" label="Email" type="email" autoComplete="email" value={email} error={errors.email} onChange={(e) => setEmail(e.target.value)} />
        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          error={errors.password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </Button>
        <p className="text-sm">
          No account yet?{' '}
          <Link to="/signup" state={location.state} className="text-accent hover:underline">
            Sign up
          </Link>
        </p>
      </form>
    </div>
  );
}
