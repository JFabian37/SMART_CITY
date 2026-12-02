import { Maximize2 } from 'lucide-react';
import ChartImage from './ChartImage';
import { chartTypeStyle } from './chartTypes';

export default function ChartCard({ chart, onOpen }) {
  const type = chartTypeStyle(chart.tipo);
  const TypeIcon = type.icon;

  return (
    <article className="card group flex flex-col overflow-hidden transition-shadow duration-200 hover:shadow-[0_8px_30px_rgba(15,23,42,0.08)]">
      <div className="flex items-center justify-between gap-2 px-4 pt-4">
        <span className="rounded-md bg-slate-900 px-2 py-0.5 font-display text-xs font-bold tracking-wide text-white tabular-nums">
          {chart.codigo}
        </span>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${type.tone}`}>
          <TypeIcon className="size-3.5" aria-hidden="true" />
          {chart.tipoNombre}
        </span>
      </div>

      <h3 className="px-4 pt-3 text-base leading-snug font-semibold">{chart.titulo}</h3>

      <button
        type="button"
        onClick={() => onOpen(chart)}
        className="relative mx-4 mt-3 overflow-hidden rounded-xl ring-1 ring-slate-200 transition-shadow hover:ring-teal-300"
        aria-label={`Ampliar gráfico ${chart.codigo}: ${chart.titulo}`}
      >
        <ChartImage chart={chart} className="aspect-[16/9] w-full" />
        <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2 py-1 text-xs font-semibold text-slate-700 opacity-0 shadow-sm ring-1 ring-slate-200 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          <Maximize2 className="size-3.5" aria-hidden="true" />
          Ampliar
        </span>
      </button>

      <div className="flex flex-1 flex-col px-4 pt-3 pb-4">
        {chart.kpi && (
          <p className="flex items-baseline gap-2">
            <span className="font-display text-lg font-bold text-teal-700 tabular-nums">{chart.kpi.valor}</span>
            <span className="text-xs font-medium text-slate-500">{chart.kpi.etiqueta}</span>
          </p>
        )}
        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-slate-600">{chart.hallazgo}</p>
        <button
          type="button"
          onClick={() => onOpen(chart)}
          className="mt-auto self-start pt-3 text-sm font-semibold text-teal-700 underline-offset-4 hover:text-teal-900 hover:underline"
        >
          Ver interpretación completa
        </button>
      </div>
    </article>
  );
}
