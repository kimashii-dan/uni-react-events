import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../middleware/error.js';
import { requireAuth } from '../middleware/auth.js';
import { withSeatsLeft } from './events.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const items = await prisma.favorite.findMany({
    where: { userId: req.userId },
    include: { event: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(items.map((f) => ({ ...f, event: withSeatsLeft(f.event) })));
});

router.post('/:eventId', async (req, res) => {
  const { eventId } = req.params;
  if (!(await prisma.event.findUnique({ where: { id: eventId } }))) throw new HttpError(404, 'Event not found');
  const favorite = await prisma.favorite.upsert({
    where: { userId_eventId: { userId: req.userId, eventId } },
    create: { userId: req.userId, eventId },
    update: {},
  });
  res.status(201).json(favorite);
});

router.delete('/:eventId', async (req, res) => {
  await prisma.favorite.deleteMany({ where: { userId: req.userId, eventId: req.params.eventId } });
  res.status(204).end();
});

export default router;
