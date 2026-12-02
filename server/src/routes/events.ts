import { Router } from 'express';
import type { Event, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../middleware/error.js';
import { eventsQuerySchema } from '../schemas/events.js';

export function withSeatsLeft(event: Event) {
  return { ...event, seatsLeft: event.capacity - event.seatsTaken };
}

const router = Router();

router.get('/', async (req, res) => {
  const q = eventsQuerySchema.parse(req.query);
  const where: Prisma.EventWhereInput = {
    category: q.category,
    city: q.city,
    format: q.format,
    price: { gte: q.minPrice, lte: q.maxPrice },
    startsAt: {
      gte: q.dateFrom ? new Date(q.dateFrom) : undefined,
      lt: q.dateTo ? new Date(Date.parse(q.dateTo) + 24 * 60 * 60 * 1000) : undefined,
    },
  };
  if (q.search) {
    where.OR = (['title', 'description', 'venue'] as const).map((field) => ({
      [field]: { contains: q.search, mode: 'insensitive' },
    }));
  }
  if (q.available === 'true') {
    where.AND = [{ seatsTaken: { lt: prisma.event.fields.capacity } }, { startsAt: { gt: new Date() } }];
  }
  const [total, items] = await prisma.$transaction([
    prisma.event.count({ where }),
    prisma.event.findMany({
      where,
      orderBy: [{ [q.sort]: q.order }, { id: 'asc' }],
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
    }),
  ]);
  res.json({
    items: items.map(withSeatsLeft),
    total,
    page: q.page,
    pageSize: q.pageSize,
    totalPages: Math.ceil(total / q.pageSize),
  });
});

router.get('/:id', async (req, res) => {
  const event = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!event) throw new HttpError(404, 'Event not found');
  res.json(withSeatsLeft(event));
});

export default router;
