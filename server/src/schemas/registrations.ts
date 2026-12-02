import { z } from 'zod';

const tickets = z.number().int('Tickets must be a whole number').min(1, 'At least 1 ticket').max(5, 'At most 5 tickets');
const note = z.string().trim().max(500, 'Note must be at most 500 characters');

export const createRegistrationSchema = z.object({
  eventId: z.string().min(1, 'eventId is required'),
  tickets,
  note: note.optional(),
});

export const updateRegistrationSchema = z
  .object({ tickets: tickets.optional(), note: note.optional() })
  .refine((v) => v.tickets !== undefined || v.note !== undefined, 'Nothing to update');
