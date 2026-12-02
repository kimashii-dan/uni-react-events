import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import eventRoutes from './routes/events.js';
import registrationRoutes from './routes/registrations.js';
import favoriteRoutes from './routes/favorites.js';
import statsRoutes from './routes/stats.js';
import { errorHandler, notFound } from './middleware/error.js';

try {
  process.loadEnvFile();
} catch {}

const app = express();

app.use(cors({ origin: [process.env.CLIENT_URL, 'http://localhost:5173'].filter((o): o is string => !!o) }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/stats', statsRoutes);
app.use(notFound);
app.use(errorHandler);

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
}

export default app;
