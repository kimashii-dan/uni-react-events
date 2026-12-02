import { useCallback, useMemo, useState } from 'react';
import { useAuth } from './useAuth';
import { useFetch } from './useFetch';
import { registrationsService, type CreateRegistrationInput, type UpdateRegistrationInput } from '../services/registrationsService';

interface ActionState {
  pending: boolean;
  actionError: string | null;
  success: string | null;
}

const IDLE: ActionState = { pending: false, actionError: null, success: null };

export function useRegistrations() {
  const { status, user } = useAuth();
  const userId = status === 'authenticated' && user ? user.id : null;
  const { data, loading, error, reload } = useFetch(userId ? `registrations:${userId}` : null, (signal) =>
    registrationsService.list(signal),
  );
  const [action, setAction] = useState<ActionState>(IDLE);
  const totalTickets = useMemo(() => (data ?? []).reduce((sum, r) => sum + r.tickets, 0), [data]);

  const run = useCallback(
    async (operation: () => Promise<unknown>, successMessage: string) => {
      setAction({ pending: true, actionError: null, success: null });
      try {
        await operation();
        setAction({ pending: false, actionError: null, success: successMessage });
        return true;
      } catch (err) {
        setAction({ pending: false, actionError: err instanceof Error ? err.message : 'Something went wrong', success: null });
        return false;
      } finally {
        reload();
      }
    },
    [reload],
  );

  const create = useCallback(
    (input: CreateRegistrationInput) =>
      run(() => registrationsService.create(input), `Registered for ${input.tickets} ${input.tickets === 1 ? 'ticket' : 'tickets'}`),
    [run],
  );

  const update = useCallback(
    (id: string, input: UpdateRegistrationInput) => run(() => registrationsService.update(id, input), 'Registration updated'),
    [run],
  );

  const remove = useCallback((id: string) => run(() => registrationsService.remove(id), 'Registration cancelled'), [run]);

  const clearMessages = useCallback(() => setAction(IDLE), []);

  return {
    registrations: data ?? [],
    totalTickets,
    loaded: data !== null,
    loading,
    error,
    reload,
    ...action,
    create,
    update,
    remove,
    clearMessages,
  };
}
