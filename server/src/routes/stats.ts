import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const [totalEvents, upcomingEvents, byCategory, byCity, mine] = await Promise.all([
    prisma.event.count(),
    prisma.event.count({ where: { startsAt: { gt: new Date() } } }),
    prisma.event.groupBy({ by: ['category'], _count: { _all: true }, orderBy: { category: 'asc' } }),
    prisma.event.groupBy({ by: ['city'], _count: { _all: true }, orderBy: { city: 'asc' } }),
    prisma.registration.findMany({
      where: { userId: req.userId },
      select: { tickets: true, event: { select: { price: true } } },
    }),
  ]);
  res.json({
    totalEvents,
    upcomingEvents,
    myTickets: mine.reduce((sum, r) => sum + r.tickets, 0),
    mySpent: mine.reduce((sum, r) => sum + r.tickets * r.event.price, 0),
    byCategory: byCategory.map((c) => ({ category: c.category, count: c._count._all })),
    byCity: byCity.map((c) => ({ city: c.city, count: c._count._all })),
  });
});

export default router;
