import { useMemo, useState } from 'react';
import { ExternalLink, LayoutDashboard, Search, SearchX, X } from 'lucide-react';
import { PROJECT } from '../../config/project';
import { api } from '../../lib/api';
import { useApi } from '../../hooks/useApi';
import ErrorState from '../ui/ErrorState';
import SectionHeader from '../ui/SectionHeader';
import Skeleton from '../ui/Skeleton';
import ChartCard from './ChartCard';
import ChartLightbox from './ChartLightbox';
import { CHART_TYPE_STYLE, normalizeText } from './chartTypes';

function CardSkeleton() {
  return (
    <div className="card p-4">
      <div className="flex justify-between">
        <Skeleton className="h-5 w-10" />
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-5 w-11/12" />
      <Skeleton className="mt-2 h-5 w-2/3" />
      <Skeleton className="mt-4 aspect-[16/9] w-full rounded-xl" />
      <Skeleton className="mt-4 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-4/5" />
    </div>
  );
}

export default function DashboardSection() {
  const { data, loading, error, reload } = useApi(api.charts);
  const [tipo, setTipo] = useState('todos');
  const [query, setQuery] = useState('');
  const [openIndex, setOpenIndex] = useState(null);

  const charts = useMemo(() => data?.graficos ?? [], [data]);

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    return charts.filter((chart) => {
      if (tipo !== 'todos' && chart.tipo !== tipo) return false;
      if (!q) return true;
      return normalizeText([chart.codigo, chart.titulo, chart.hallazgo, chart.categoria, ...chart.temas].join(' ')).includes(q);
    });
  }, [charts, tipo, query]);

  const filters = useMemo(
    () => [{ id: 'todos', nombre: 'Todos', cantidad: charts.length }, ...(data?.tipos ?? [])],
    [charts.length, data],
  );

  const clearFilters = () => {
    setTipo('todos');
    setQuery('');
  };

  return (
    <section id="dashboard" aria-labelledby="titulo-dashboard" className="border-t border-slate-200/70 bg-white/60 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="titulo-dashboard"
          eyebrow="Fase 1 · Google Colab"
          icon={LayoutDashboard}
          title="Dashboard de contexto"
          description="20 preguntas analíticas respondidas con Pandas y Matplotlib sobre el dataset del MINAM 2019–2024. Cada gráfico explica qué significa para el clasificador y los módulos de reciclaje."
          actions={
            <a href={PROJECT.colabUrl} target="_blank" rel="noreferrer" className="btn-secondary">
              Abrir notebook en Colab
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          }
        />

        <div className="sticky top-16 z-20 -mx-4 mt-8 border-b border-slate-200/70 bg-canvas/90 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
          <div className="flex flex-col gap-3">
            <div
              className="-mx-1 flex gap-2 overflow-x-auto px-1 [scrollbar-width:none] lg:flex-wrap lg:overflow-visible [&::-webkit-scrollbar]:hidden"
              role="group"
              aria-label="Filtrar por tipo de gráfico"
            >
              {filters.map((f) => {
                const style = CHART_TYPE_STYLE[f.id] ?? CHART_TYPE_STYLE.todos;
                const Icon = style.icon;
                const selected = tipo === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setTipo(f.id)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                      selected
                        ? 'bg-teal-700 text-white shadow-sm'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {f.nombre}
                    <span
                      className={`rounded-full px-1.5 text-xs tabular-nums ${selected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}
                    >
                      {f.cantidad}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500" aria-live="polite">
                {loading ? (
                  'Cargando catálogo…'
                ) : (
                  <>
                    Mostrando <strong className="text-slate-800 tabular-nums">{filtered.length}</strong> de {charts.length} gráficos
                  </>
                )}
              </p>
            <div className="relative w-full sm:w-80">
              <label htmlFor="buscar-graficos" className="sr-only">
                Buscar gráficos por título o tema
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="buscar-graficos"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar: plástico, Lima, PET…"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          {error && <ErrorState title="No se pudo cargar el catálogo de gráficos" error={error} onRetry={reload} />}

          {loading && (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <SearchX className="size-8 text-slate-400" aria-hidden="true" />
              <p className="font-semibold text-slate-800">Ningún gráfico coincide con «{query}»</p>
              <p className="text-sm text-slate-500">Prueba con otra palabra (por ejemplo, «región» o «tecnopor») o quita los filtros.</p>
              <button type="button" onClick={clearFilters} className="btn-secondary mt-1">
                Quitar filtros
              </button>
            </div>
          )}

          {!loading && !error && filtered.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((chart, i) => (
                <ChartCard key={chart.id} chart={chart} onOpen={() => setOpenIndex(i)} />
              ))}
            </div>
          )}
        </div>
      </div>

      {openIndex !== null && filtered[openIndex] && (
        <ChartLightbox charts={filtered} index={openIndex} onClose={() => setOpenIndex(null)} onNavigate={setOpenIndex} />
      )}
    </section>
  );
}
