import express from 'express';
import cors from 'cors';
import healthRouter from './routes/health.js';
import summaryRouter from './routes/summary.js';
import chartsRouter from './routes/charts.js';
import classificationsRouter from './routes/classifications.js';

/**
 * App Express compartida:
 *  - en local la levanta server/dev.js (puerto 3001, Vite le hace proxy de /api)
 *  - en Vercel la exporta api/index.js como Serverless Function
 */
export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const origenes = (process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.use(cors({ origin: origenes.length ? origenes : true }));
  app.use(express.json({ limit: '16kb' }));

  app.use('/api/health', healthRouter);
  app.use('/api/summary', summaryRouter);
  app.use('/api/charts', chartsRouter);
  app.use('/api/classifications', classificationsRouter);

  app.use('/api', (req, res) => {
    res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido.' });
    }
    console.error(err);
    res.status(err.status ?? 500).json({ error: 'Error interno del servidor.' });
  });

  return app;
}

const app = createApp();
export default app;
