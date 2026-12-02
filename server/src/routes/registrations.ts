import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../middleware/error.js';
import { requireAuth } from '../middleware/auth.js';
import { createRegistrationSchema, updateRegistrationSchema } from '../schemas/registrations.js';
import { withSeatsLeft } from './events.js';

type Registration = Prisma.RegistrationGetPayload<{ include: { event: true } }>;

function format(registration: Registration) {
  return { ...registration, event: withSeatsLeft(registration.event) };
}

async function changeSeats(tx: Prisma.TransactionClient, eventId: string, capacity: number, delta: number) {
  const { count } = await tx.event.updateMany({
    where: { id: eventId, seatsTaken: { lte: capacity - delta } },
    data: { seatsTaken: { increment: delta } },
  });
  if (count === 0) throw new HttpError(409, 'Not enough seats');
}

async function findOwn(tx: Prisma.TransactionClient, id: string, userId: string) {
  const registration = await tx.registration.findFirst({ where: { id, userId }, include: { event: true } });
  if (!registration) throw new HttpError(404, 'Registration not found');
  return registration;
}

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const items = await prisma.registration.findMany({
    where: { userId: req.userId },
    include: { event: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(items.map(format));
});

router.get('/:id', async (req, res) => {
  res.json(format(await findOwn(prisma, req.params.id, req.userId)));
});

router.post('/', async (req, res) => {
  const data = createRegistrationSchema.parse(req.body);
  const registration = await prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: data.eventId } });
    if (!event) throw new HttpError(404, 'Event not found');
    if (event.startsAt <= new Date()) throw new HttpError(409, 'Event has already started');
    const existing = await tx.registration.findUnique({
      where: { userId_eventId: { userId: req.userId, eventId: event.id } },
    });
    if (existing) throw new HttpError(409, 'You are already registered for this event');
    await changeSeats(tx, event.id, event.capacity, data.tickets);
    return tx.registration.create({ data: { ...data, userId: req.userId }, include: { event: true } });
  });
  res.status(201).json(format(registration));
});

router.patch('/:id', async (req, res) => {
  const data = updateRegistrationSchema.parse(req.body);
  const registration = await prisma.$transaction(async (tx) => {
    const current = await findOwn(tx, req.params.id, req.userId);
    if (current.event.startsAt <= new Date()) throw new HttpError(409, 'Event has already started');
    if (data.tickets !== undefined && data.tickets !== current.tickets) {
      await changeSeats(tx, current.eventId, current.event.capacity, data.tickets - current.tickets);
    }
    return tx.registration.update({ where: { id: current.id }, data, include: { event: true } });
  });
  res.json(format(registration));
});

router.delete('/:id', async (req, res) => {
  await prisma.$transaction(async (tx) => {
    const current = await findOwn(tx, req.params.id, req.userId);
    await tx.registration.delete({ where: { id: current.id } });
    await tx.event.update({ where: { id: current.eventId }, data: { seatsTaken: { decrement: current.tickets } } });
  });
  res.status(204).end();
});

export default router;
