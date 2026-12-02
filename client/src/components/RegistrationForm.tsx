import { useState, type FormEvent } from 'react';
import Button from './Button';
import FormField from './FormField';
import { formatPrice } from '../services/eventsService';
import {
  MAX_NOTE_LENGTH,
  MAX_TICKETS,
  validateRegistration,
  type RegistrationFormErrors,
} from '../services/registrationsService';

interface RegistrationFormProps {
  idPrefix: string;
  initialTickets?: number;
  initialNote?: string;
  seatsAvailable: number;
  price: number;
  submitLabel: string;
  pending: boolean;
  serverError?: string | null;
  onSubmit: (values: { tickets: number; note: string }) => void;
  onCancel?: () => void;
}

export default function RegistrationForm({
  idPrefix,
  initialTickets = 1,
  initialNote = '',
  seatsAvailable,
  price,
  submitLabel,
  pending,
  serverError,
  onSubmit,
  onCancel,
}: RegistrationFormProps) {
  const [tickets, setTickets] = useState(String(initialTickets));
  const [note, setNote] = useState(initialNote);
  const [errors, setErrors] = useState<RegistrationFormErrors>({});
  const noteId = `${idPrefix}-note`;
  const count = Number(tickets);
  const validCount = /^\d+$/.test(tickets) && count >= 1 && count <= MAX_TICKETS;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nextErrors = validateRegistration({ tickets, note }, seatsAvailable);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit({ tickets: count, note: note.trim() });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
      <FormField
        id={`${idPrefix}-tickets`}
        label={`Tickets (1–${MAX_TICKETS})`}
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_TICKETS}
        value={tickets}
        error={errors.tickets}
        onChange={(e) => setTickets(e.target.value)}
      />
      <div className="field">
        <label htmlFor={noteId} className="text-sm font-medium">
          Note (optional)
        </label>
        <textarea
          id={noteId}
          rows={3}
          className="input resize-y"
          value={note}
          placeholder="Anything the organizer should know"
          aria-invalid={errors.note ? true : undefined}
          aria-describedby={errors.note ? `${noteId}-error` : `${noteId}-count`}
          onChange={(e) => setNote(e.target.value)}
        />
        <div className="flex w-full justify-between gap-3 text-sm">
          {errors.note ? (
            <p id={`${noteId}-error`} className="text-destructive">
              {errors.note}
            </p>
          ) : (
            <span />
          )}
          <span id={`${noteId}-count`} className={note.length > MAX_NOTE_LENGTH ? 'text-destructive' : 'text-muted-foreground'}>
            {note.length}/{MAX_NOTE_LENGTH}
          </span>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Total: <span className="font-semibold text-highlight">{validCount ? formatPrice(count * price) : '—'}</span>
      </p>
      {serverError && (
        <p role="alert" className="text-sm text-destructive">
          {serverError}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? 'Saving…' : submitLabel}
        </Button>
        {onCancel && (
          <Button variant="outline" onClick={onCancel} disabled={pending}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
