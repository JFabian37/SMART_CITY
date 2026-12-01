import {
  ArrowRight,
  Factory,
  LayoutDashboard,
  MapPin,
  NotebookPen,
  Recycle,
  ScanLine,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Trash2,
  Users,
} from 'lucide-react';
import { PROJECT } from '../../config/project';
import { classStyle, formatTons } from '../../lib/wasteClasses';
import ErrorState from '../ui/ErrorState';
import Skeleton from '../ui/Skeleton';

const KPI_ICON = { generacion: Trash2, crecimiento: TrendingUp, aprovechable: Recycle, plastico: ShoppingBag };
const KPI_TONE = {
  generacion: 'bg-slate-900 text-white',
  crecimiento: 'bg-amber-100 text-amber-800',
  aprovechable: 'bg-emerald-100 text-emerald-800',
  plastico: 'bg-blue-100 text-blue-800',
};
const FINDING_ICON = { region: MapPin, distrito: Factory, 'no-aprovechable': ShoppingBag };

function CompositionCard({ data }) {
  const total = data.reduce((acc, c) => acc + c.toneladas, 0);
  return (
    <figure className="card relative overflow-hidden p-5 sm:p-6">
      <figcaption>
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Composición nacional · 2024</p>
        <p className="mt-1 font-display text-lg font-semibold text-ink">¿Qué contiene la basura domiciliaria del Perú?</p>
      </figcaption>

      <div
        className="mt-5 flex h-12 w-full overflow-hidden rounded-xl ring-1 ring-slate-900/5"
        role="img"
        aria-label={data.map((c) => `${c.nombre} ${c.pct}%`).join(', ')}
      >
        {data.map((c) => (
          <div
            key={c.id}
            title={`${c.nombre}: ${c.pct}%`}
            className="h-full border-r-2 border-white last:border-r-0"
            style={{ width: `${c.pct}%`, backgroundColor: classStyle(c.id).color }}
          />
        ))}
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        {data.map((c) => (
          <li key={c.id} className="flex items-start gap-2.5">
            <span className="mt-1 size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: classStyle(c.id).color }} />
            <span className="min-w-0">
              <span className="block font-medium text-slate-800">
                {c.nombre} <span className="font-display font-semibold text-ink tabular-nums">{c.pct}%</span>
              </span>
              <span className="block text-xs text-slate-500 tabular-nums">{formatTons(c.toneladas)} t</span>
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
        Total con tipo asignado: <strong className="text-slate-700 tabular-nums">{formatTons(total)} t</strong>. Las
        cuatro clases del clasificador (plástico, cartón, vidrio y orgánico) están muy desbalanceadas.
      </p>
    </figure>
  );
}

function KpiCard({ kpi }) {
  const Icon = KPI_ICON[kpi.id] ?? Sparkles;
  return (
    <article className="card flex flex-col p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-600">{kpi.titulo}</p>
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${KPI_TONE[kpi.id] ?? 'bg-teal-100 text-teal-800'}`}>
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
        <span className="font-display text-3xl font-bold text-ink tabular-nums sm:text-[2rem]">{kpi.valor}</span>
        <span className="text-sm font-medium text-slate-500">{kpi.unidad}</span>
      </p>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{kpi.detalle}</p>
    </article>
  );
}

function KpiSkeleton() {
  return (
    <div className="card p-5">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-4 h-8 w-28" />
      <Skeleton className="mt-3 h-4 w-full" />
    </div>
  );
}

/** Botón principal: lleva a la sección más útil que esté instalada. */
function primaryCta(sections = []) {
  const has = (id) => sections.some((s) => s.id === id);
  if (has('clasificador')) return { href: '#clasificador', label: 'Probar el clasificador', icon: ScanLine };
  if (has('dashboard')) return { href: '#dashboard', label: 'Explorar el dashboard', icon: LayoutDashboard };
  return null;
}

export default function Hero({ summary, sections }) {
  const { data, loading, error, reload } = summary;
  const cta = primaryCta(sections);
  const CtaIcon = cta?.icon;

  return (
    <section id="inicio" aria-labelledby="titulo-inicio" className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-20">
      <div className="grid-backdrop pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-emerald-300/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <div className="animate-fade-in">
            <p className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-3 py-1 text-xs font-semibold text-teal-800 shadow-sm">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Trabajo final · {PROJECT.curso} · {PROJECT.institucion}
            </p>
            <h1 id="titulo-inicio" className="mt-5 text-4xl leading-[1.08] font-bold sm:text-5xl lg:text-[3.4rem]">
              {PROJECT.titulo.split(' para ')[0]}{' '}
              <span className="text-teal-700">para módulos de reciclaje</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
              En 2024 el Perú generó <strong className="text-slate-900">6.30 millones de toneladas</strong> de residuos
              domiciliarios, y casi 4 de cada 5 kg podrían aprovecharse. El problema es que se mezclan en la fuente.
              EcoClasifica usa visión por computadora para separar <strong className="text-slate-900">plástico, cartón,
              vidrio y orgánico</strong> en los módulos de reciclaje de una Smart City.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              {cta && (
                <a href={cta.href} className="btn-primary">
                  <CtaIcon className="size-4" aria-hidden="true" />
                  {cta.label}
                </a>
              )}
              <a href={PROJECT.colabUrl} target="_blank" rel="noreferrer" className="btn-secondary">
                <NotebookPen className="size-4 text-amber-600" aria-hidden="true" />
                Ver notebook en Google Colab
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-6 flex items-center gap-2 text-sm text-slate-500">
              <Users className="size-4" aria-hidden="true" />
              <span>
                <span className="font-medium text-slate-700">Integrantes:</span> {PROJECT.integrantes.join(' · ')}
              </span>
            </p>
          </div>

          <div className="animate-fade-in [animation-delay:120ms]">
            {loading && (
              <div className="card p-6">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="mt-3 h-6 w-72" />
                <Skeleton className="mt-6 h-12 w-full" />
                <div className="mt-6 grid grid-cols-2 gap-4">
                  {Array.from({ length: 6 }, (_, i) => (
                    <Skeleton key={i} className="h-9" />
                  ))}
                </div>
              </div>
            )}
            {error && <ErrorState error={error} onRetry={reload} compact />}
            {data && <CompositionCard data={data.composicion2024} />}
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite" aria-busy={loading}>
          {loading && Array.from({ length: 4 }, (_, i) => <KpiSkeleton key={i} />)}
          {data?.kpis.map((kpi) => <KpiCard key={kpi.id} kpi={kpi} />)}
        </div>

        {data && (
          <div className="mt-10">
            <h2 className="text-xl font-semibold sm:text-2xl">Resumen del problema</h2>
            <p className="mt-1 text-slate-600">Tres hallazgos de la Fase 1 que orientan dónde y cómo instalar los módulos.</p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {data.hallazgos.map((h) => {
                const Icon = FINDING_ICON[h.id] ?? MapPin;
                return (
                  <article key={h.id} className="card flex gap-4 p-5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-teal-100">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold">{h.titulo}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        <strong className="font-display text-base text-ink">{h.valor}</strong> {h.texto}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
