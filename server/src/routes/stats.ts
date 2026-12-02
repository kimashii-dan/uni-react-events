import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const [totalEvents, upcomingEvents, totals, byCategory, byCity, mine] = await Promise.all([
    prisma.event.count(),
    prisma.event.count({ where: { startsAt: { gt: new Date() } } }),
    prisma.event.aggregate({ _avg: { price: true }, _sum: { seatsTaken: true, capacity: true } }),
    prisma.event.groupBy({ by: ['category'], _count: { _all: true }, orderBy: { category: 'asc' } }),
    prisma.event.groupBy({ by: ['city'], _count: { _all: true }, orderBy: { city: 'asc' } }),
    prisma.registration.findMany({
      where: { userId: req.userId },
      select: { tickets: true, event: { select: { price: true, category: true } } },
    }),
  ]);
  const capacity = totals._sum.capacity ?? 0;
  const myByCategory = new Map<string, number>();
  for (const r of mine) myByCategory.set(r.event.category, (myByCategory.get(r.event.category) ?? 0) + r.tickets);
  res.json({
    totalEvents,
    upcomingEvents,
    avgPrice: Math.round(totals._avg.price ?? 0),
    fillRate: capacity ? Math.round(((totals._sum.seatsTaken ?? 0) / capacity) * 1000) / 10 : 0,
    myRegistrations: mine.length,
    myTickets: mine.reduce((sum, r) => sum + r.tickets, 0),
    mySpent: mine.reduce((sum, r) => sum + r.tickets * r.event.price, 0),
    byCategory: byCategory.map((c) => ({ category: c.category, count: c._count._all })),
    byCity: byCity.map((c) => ({ city: c.city, count: c._count._all })),
    myByCategory: [...myByCategory].map(([category, tickets]) => ({ category, tickets })),
  });
});

export default router;
