import { Router } from 'express';
import { recientes, registrar, resumen, validarClasificacion } from '../store/classificationsStore.js';

const router = Router();

/** GET /api/classifications?limit=8 → conteo acumulado + historial reciente */
router.get('/', (req, res) => {
  const limite = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 10, 1), 50);
  res.set('Cache-Control', 'no-store');
  res.json({ ...resumen(), recientes: recientes(limite) });
});

/** POST /api/classifications  { clase, confianza, fuente, modo } */
router.post('/', (req, res) => {
  const { errores, datos } = validarClasificacion(req.body);
  if (errores.length) {
    return res.status(400).json({ error: 'Datos de clasificación no válidos.', detalles: errores });
  }
  const registro = registrar(datos);
  res.status(201).json({ registro, ...resumen() });
});

export default router;
