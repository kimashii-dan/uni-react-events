import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router';
import Button from '../components/Button';
import FormField from '../components/FormField';
import { useAuth } from '../hooks/useAuth';
import { validateSignup, type SignupErrors, type SignupValues } from '../services/authService';

const EMPTY: SignupValues = { name: '', email: '', password: '', confirmPassword: '' };

export default function SignupPage() {
  const { signup, status, error, clearError } = useAuth();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => clearError(), [clearError]);

  if (status === 'authenticated') return <Navigate to="/events" replace />;

  const update = (field: keyof SignupValues) => (e: { target: { value: string } }) =>
    setValues((prev) => ({ ...prev, [field]: e.target.value }));

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nextErrors = validateSignup(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitting(true);
    await signup(values.name.trim(), values.email.trim(), values.password);
    setSubmitting(false);
  }

  return (
    <div className="page-layout items-center">
      <form noValidate onSubmit={handleSubmit} className="card flex w-full max-w-md flex-col gap-5 p-6">
        <div>
          <h1 className="mb-2 font-nice text-4xl italic">Sign up</h1>
          <p className="text-muted-foreground">Create an account to register for events and keep your favorites.</p>
        </div>
        <FormField id="name" label="Name" autoComplete="name" value={values.name} error={errors.name} onChange={update('name')} />
        <FormField id="email" label="Email" type="email" autoComplete="email" value={values.email} error={errors.email} onChange={update('email')} />
        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          error={errors.password}
          onChange={update('password')}
        />
        <p className="-mt-3 text-xs text-muted-foreground">At least 8 characters, with a number and a special character.</p>
        <FormField
          id="confirmPassword"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          error={errors.confirmPassword}
          onChange={update('confirmPassword')}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>
        <p className="text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
