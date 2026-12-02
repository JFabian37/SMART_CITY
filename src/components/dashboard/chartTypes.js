import { ChartBar, ChartColumnBig, ChartLine, ChartPie, ChartScatter, LayoutGrid } from 'lucide-react';

/** Ícono y color de acento por tipo de gráfico. */
export const CHART_TYPE_STYLE = {
  todos: { icon: LayoutGrid, label: 'Todos', tone: 'text-slate-700 bg-slate-100 ring-slate-200' },
  lineas: { icon: ChartLine, label: 'Líneas', tone: 'text-sky-800 bg-sky-50 ring-sky-200' },
  anillos: { icon: ChartPie, label: 'Anillos', tone: 'text-violet-800 bg-violet-50 ring-violet-200' },
  'barras-verticales': { icon: ChartColumnBig, label: 'Barras verticales', tone: 'text-amber-800 bg-amber-50 ring-amber-200' },
  'barras-horizontales': { icon: ChartBar, label: 'Barras horizontales', tone: 'text-rose-800 bg-rose-50 ring-rose-200' },
  'dispersion-histogramas': {
    icon: ChartScatter,
    label: 'Dispersión e histogramas',
    tone: 'text-emerald-800 bg-emerald-50 ring-emerald-200',
  },
};

export const chartTypeStyle = (tipo) => CHART_TYPE_STYLE[tipo] ?? CHART_TYPE_STYLE.todos;

export const normalizeText = (texto) =>
  String(texto ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
