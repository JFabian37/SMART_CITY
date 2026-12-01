import { Router } from 'express';
import { buildSummary } from '../data/summary.js';

const router = Router();
const summary = buildSummary();

router.get('/', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=300, s-maxage=3600');
  res.json(summary);
});

export default router;
