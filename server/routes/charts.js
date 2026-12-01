import { Router } from 'express';
import { CHARTS, TIPOS } from '../data/charts.js';

const router = Router();

const normalizar = (texto) =>
  String(texto ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();

/**
 * GET /api/charts?tipo=lineas&q=plastico
 * Sin parámetros devuelve los 20 gráficos.
 */
router.get('/', (req, res) => {
  const { tipo, q } = req.query;

  if (tipo && tipo !== 'todos' && !TIPOS.some((t) => t.id === tipo)) {
    return res.status(400).json({ error: `Tipo de gráfico no válido: ${tipo}`, tiposValidos: TIPOS.map((t) => t.id) });
  }

  const consulta = normalizar(q);
  const graficos = CHARTS.filter((chart) => {
    if (tipo && tipo !== 'todos' && chart.tipo !== tipo) return false;
    if (!consulta) return true;
    const texto = normalizar([chart.codigo, chart.titulo, chart.hallazgo, chart.categoria, ...chart.temas].join(' '));
    return texto.includes(consulta);
  });

  res.set('Cache-Control', 'public, max-age=300, s-maxage=3600');
  res.json({
    total: graficos.length,
    tipos: TIPOS.map((t) => ({ ...t, cantidad: CHARTS.filter((c) => c.tipo === t.id).length })),
    graficos,
  });
});

router.get('/:id', (req, res) => {
  const chart = CHARTS.find((c) => c.id.toLowerCase() === req.params.id.toLowerCase());
  if (!chart) return res.status(404).json({ error: `No existe el gráfico ${req.params.id}` });
  res.json(chart);
});

export default router;
