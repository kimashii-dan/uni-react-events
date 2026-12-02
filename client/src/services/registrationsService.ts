import { request } from './api';
import { cache } from './cache';
import type { Registration } from '../types';

export interface CreateRegistrationInput {
  eventId: string;
  tickets: number;
  note?: string;
}

export interface UpdateRegistrationInput {
  tickets?: number;
  note?: string;
}

export interface RegistrationFormValues {
  tickets: string;
  note: string;
}

export type RegistrationFormErrors = Partial<Record<keyof RegistrationFormValues, string>>;

export const MAX_TICKETS = 5;
export const MAX_NOTE_LENGTH = 500;

export function validateRegistration(values: RegistrationFormValues, seatsAvailable: number): RegistrationFormErrors {
  const errors: RegistrationFormErrors = {};
  const tickets = Number(values.tickets);
  if (!/^\d+$/.test(values.tickets)) errors.tickets = 'Enter a whole number of tickets';
  else if (tickets < 1) errors.tickets = 'At least 1 ticket';
  else if (tickets > MAX_TICKETS) errors.tickets = `At most ${MAX_TICKETS} tickets per registration`;
  else if (tickets > seatsAvailable) errors.tickets = `Only ${seatsAvailable} ${seatsAvailable === 1 ? 'seat' : 'seats'} available`;
  if (values.note.trim().length > MAX_NOTE_LENGTH) errors.note = `Note must be at most ${MAX_NOTE_LENGTH} characters`;
  return errors;
}

async function invalidating<T>(operation: Promise<T>): Promise<T> {
  try {
    return await operation;
  } finally {
    cache.invalidate('events');
  }
}

export const registrationsService = {
  list(signal?: AbortSignal) {
    return request<Registration[]>('/registrations', { signal });
  },
  create(input: CreateRegistrationInput) {
    return invalidating(request<Registration>('/registrations', { method: 'POST', body: input }));
  },
  update(id: string, input: UpdateRegistrationInput) {
    return invalidating(request<Registration>(`/registrations/${encodeURIComponent(id)}`, { method: 'PATCH', body: input }));
  },
  remove(id: string) {
    return invalidating(request<void>(`/registrations/${encodeURIComponent(id)}`, { method: 'DELETE' }));
  },
};
