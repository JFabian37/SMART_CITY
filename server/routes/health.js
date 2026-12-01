import { Router } from 'express';

const router = Router();
const startedAt = Date.now();

router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    servicio: 'EcoClasifica API',
    version: process.env.npm_package_version ?? '1.0.0',
    entorno: process.env.VERCEL ? 'vercel' : 'local',
    uptimeSeg: Math.round((Date.now() - startedAt) / 1000),
    timestamp: new Date().toISOString(),
  });
});

export default router;
