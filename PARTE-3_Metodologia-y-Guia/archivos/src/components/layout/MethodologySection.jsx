import {
  ArrowRight,
  BrainCircuit,
  CircleAlert,
  Columns3,
  Database,
  ExternalLink,
  Eraser,
  Hash,
  Layers,
  Percent,
  Scale,
  ShoppingBag,
  Target,
  Type,
} from 'lucide-react';
import { classStyle, formatTons } from '../../lib/wasteClasses';
import ErrorState from '../ui/ErrorState';
import SectionHeader from '../ui/SectionHeader';
import Skeleton from '../ui/Skeleton';

const STEP_ICON = { nulos: Eraser, columnas: Columns3, textos: Type, unidades: Percent, ubigeo: Hash, clases: Layers };

function DatasetFacts({ dataset }) {
  const facts = [
    { label: 'registros', value: dataset.filas.toLocaleString('es-PE') },
    { label: 'columnas', value: dataset.columnas },
    { label: 'distritos', value: dataset.distritos.toLocaleString('es-PE') },
    { label: 'años', value: `${dataset.anios[0]}–${dataset.anios.at(-1)}` },
    { label: 'subtipos → clases', value: `${dataset.subtipos} → ${dataset.clases}` },
  ];

  return (
    <div className="card flex flex-col overflow-hidden lg:col-span-2">
      <div className="flex flex-1 items-start gap-4 p-5 sm:p-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-slate-900 text-white">
          <Database className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-lg leading-snug font-semibold">{dataset.nombre}</h3>
          <p className="mt-1 text-sm text-slate-600">
            {dataset.fuente}. {dataset.portal} · Licencia {dataset.licencia}.
          </p>
          <a
            href={dataset.url}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-900"
          >
            Ver dataset en datosabiertos.gob.pe <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
      <dl className="grid grid-cols-2 border-t border-slate-100 sm:grid-cols-5">
        {facts.map((f) => (
          <div key={f.label} className="border-slate-100 px-5 py-4 not-last:border-r max-sm:odd:border-r max-sm:not-last:border-b">
            <dt className="text-xs font-medium text-slate-500">{f.label}</dt>
            <dd className="mt-1 font-display text-xl font-bold text-ink tabular-nums">{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function CleaningPipeline({ steps }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {steps.map((step, i) => {
        const Icon = STEP_ICON[step.id] ?? Layers;
        return (
          <li key={step.id} className="card relative flex flex-col p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-lg bg-teal-50 text-teal-700 ring-1 ring-teal-100">
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-slate-400 tabular-nums">Paso {i + 1}</span>
            </div>
            <h4 className="mt-3 font-display text-base font-semibold text-ink">{step.titulo}</h4>
            <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-medium">
              <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-600">{step.antes}</span>
              <ArrowRight className="size-3.5 text-slate-400" aria-hidden="true" />
              <span className="rounded-md bg-emerald-50 px-2 py-1 text-emerald-800 ring-1 ring-emerald-100">{step.despues}</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{step.detalle}</p>
          </li>
        );
      })}
    </ol>
  );
}

function Grouping({ groups }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((g) => {
        const style = classStyle(g.id);
        return (
          <div key={g.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="flex items-center gap-2 font-semibold" style={{ color: style.ink }}>
              <span className="size-3 rounded-sm" style={{ backgroundColor: style.color }} aria-hidden="true" />
              {g.nombre}
              <span className="ml-auto text-xs font-medium text-slate-400">{g.subtipos.length} subtipos</span>
            </p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {g.subtipos.map((s) => (
                <li key={s} className="rounded-md px-2 py-0.5 text-xs" style={{ backgroundColor: style.soft, color: style.ink }}>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function ModelJustification({ data }) {
  const max = Math.max(...data.desbalance.map((d) => d.pct));
  const separacionTotal = data.separacionCritica.reduce((acc, s) => acc + s.toneladas, 0);
  return (
    <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-slate-100 sm:p-8">
      <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-emerald-500/20 blur-3xl" aria-hidden="true" />
      <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-emerald-300 uppercase">
        <BrainCircuit className="size-4" aria-hidden="true" />
        De los datos al modelo
      </p>
      <h3 className="mt-3 max-w-3xl text-2xl font-semibold text-white sm:text-3xl">
        Cómo estos datos justifican el diseño del clasificador
      </h3>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
          <p className="flex items-center gap-2 font-semibold text-white">
            <Scale className="size-4.5 text-emerald-300" aria-hidden="true" />
            Desbalance de clases
          </p>
          <ul className="mt-4 space-y-3">
            {data.desbalance.map((d) => (
              <li key={d.id}>
                <div className="flex justify-between text-sm">
                  <span>{d.nombre}</span>
                  <span className="font-display font-semibold text-white tabular-nums">{d.pct}%</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-white/10">
                  <div className="h-2 rounded-full" style={{ width: `${(d.pct / max) * 100}%`, backgroundColor: classStyle(d.id).color }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">{data.conclusiones[0]}</p>
        </div>

        <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
          <p className="flex items-center gap-2 font-semibold text-white">
            <ShoppingBag className="size-4.5 text-rose-300" aria-hidden="true" />
            Separación crítica
          </p>
          <p className="mt-4 font-display text-4xl font-bold text-white tabular-nums">
            {Math.round(separacionTotal / 1000)} mil t
          </p>
          <ul className="mt-2 space-y-1 text-sm text-slate-300">
            {data.separacionCritica.map((s) => (
              <li key={s.nombre} className="flex justify-between">
                <span>{s.nombre}</span>
                <span className="tabular-nums">{formatTons(s.toneladas)} t</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex gap-2 rounded-xl bg-rose-500/10 p-3 text-sm leading-relaxed text-rose-100 ring-1 ring-rose-400/20">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {data.conclusiones[1]}
          </p>
        </div>

        <div className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
          <p className="flex items-center gap-2 font-semibold text-white">
            <Target className="size-4.5 text-sky-300" aria-hidden="true" />
            Prioridad de entrenamiento
          </p>
          <ol className="mt-4 space-y-2">
            {data.materialesPrioritarios.map((m, i) => (
              <li key={m.nombre} className="flex items-center gap-3 text-sm">
                <span className="grid size-6 place-items-center rounded-full bg-white/10 text-xs font-bold text-white tabular-nums">{i + 1}</span>
                <span className="flex-1">{m.nombre}</span>
                <span className="text-slate-400 tabular-nums">{Math.round(m.toneladas / 1000)} mil t</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">{data.conclusiones[2]}</p>
        </div>
      </div>
    </div>
  );
}

export default function MethodologySection({ summary }) {
  const { data, loading, error, reload } = summary;

  return (
    <section id="metodologia" aria-labelledby="titulo-metodologia" className="border-t border-slate-200/70 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="titulo-metodologia"
          eyebrow="Metodología"
          icon={Database}
          title="Dataset, limpieza y hallazgos clave"
          description="Qué datos usamos, qué problemas encontramos en Google Colab y cómo los resolvimos antes de graficar."
        />

        {error && (
          <div className="mt-8">
            <ErrorState error={error} onRetry={reload} />
          </div>
        )}

        {loading && (
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            <Skeleton className="h-48 lg:col-span-2" />
            <Skeleton className="h-48" />
          </div>
        )}

        {data && (
          <>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              <DatasetFacts dataset={data.dataset} />
              <div className="card p-5 sm:p-6">
                <h3 className="flex items-center gap-2 font-semibold">
                  <CircleAlert className="size-4.5 text-amber-500" aria-hidden="true" />
                  Calidad de datos a tener en cuenta
                </h3>
                <ul className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
                  {data.calidadDatos.map((nota) => (
                    <li key={nota} className="border-l-2 border-amber-200 pl-3">
                      {nota}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <h3 className="mt-14 text-xl font-semibold sm:text-2xl">Limpieza realizada en Colab</h3>
            <p className="mt-1 text-slate-600">Seis pasos, cada uno con su evidencia en el notebook.</p>
            <div className="mt-5">
              <CleaningPipeline steps={data.limpieza} />
            </div>

            <h3 className="mt-14 text-xl font-semibold sm:text-2xl">33 subtipos del MINAM agrupados en 6 clases</h3>
            <p className="mt-1 text-slate-600">
              Bolsas plásticas y tecnopor son plástico, pero el MINAM los considera no aprovechables: por eso no entran en la clase Plástico.
            </p>
            <div className="mt-5">
              <Grouping groups={data.agrupacion} />
            </div>

            <div className="mt-14">
              <ModelJustification data={data.justificacionModelo} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
