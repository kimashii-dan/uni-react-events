import { z } from 'zod';

const tickets = z.number().int('Tickets must be a whole number').min(1, 'At least 1 ticket').max(5, 'At most 5 tickets');
const attendeeName = z.string().trim().min(2, 'Attendee name must be at least 2 characters').max(100);
const note = z.string().trim().max(500, 'Note must be at most 500 characters');

export const createRegistrationSchema = z.object({
  eventId: z.string().min(1, 'eventId is required'),
  tickets,
  attendeeName,
  note: note.optional(),
});

export const updateRegistrationSchema = z
  .object({ tickets: tickets.optional(), attendeeName: attendeeName.optional(), note: note.optional() })
  .refine((v) => v.tickets !== undefined || v.attendeeName !== undefined || v.note !== undefined, 'Nothing to update');
