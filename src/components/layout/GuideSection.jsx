import { ArrowRight, BookOpenCheck, CircleCheck, CircleX } from 'lucide-react';
import { BIN_STYLE, classStyle } from '../../lib/wasteClasses';
import Bin from '../ui/Bin';
import ErrorState from '../ui/ErrorState';
import SectionHeader from '../ui/SectionHeader';
import Skeleton from '../ui/Skeleton';

/** Errores frecuentes al separar residuos en casa. */
const ERRORES_COMUNES = [
  { residuo: 'Bolsas plásticas', creencia: 'Son plástico, van al verde', contenedor: 'negro', motivo: 'El MINAM las considera no aprovechables (224 mil t en 2024).' },
  { residuo: 'Tecnopor (vasos, bandejas)', creencia: 'Es plástico reciclable', contenedor: 'negro', motivo: 'También es no aprovechable según el MINAM.' },
  { residuo: 'Caja de pizza con grasa', creencia: 'Es cartón', contenedor: 'negro', motivo: 'La grasa contamina el cartón y ya no se puede reciclar.' },
  { residuo: 'Botella PET con líquido', creencia: 'Va así nomás', contenedor: 'verde', motivo: 'Sí es aprovechable, pero vacíala, enjuágala y aplástala antes.' },
  { residuo: 'Pilas y medicamentos', creencia: 'Van con la basura común', contenedor: 'rojo', motivo: 'Son peligrosos: llévalos a un punto de acopio.' },
  { residuo: 'Cáscaras dentro de bolsa plástica', creencia: 'Así se botan los orgánicos', contenedor: 'marron', motivo: 'Sepáralos sin bolsa plástica para poder compostarlos.' },
];

export default function GuideSection({ summary }) {
  const { data, loading, error, reload } = summary;

  return (
    <section id="guia" aria-labelledby="titulo-guia" className="border-t border-slate-200/70 bg-white/60 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="titulo-guia"
          eyebrow="NTP 900.058:2019 · MINAM"
          icon={BookOpenCheck}
          title="Guía de reciclaje"
          description="Código de colores para el almacenamiento de residuos sólidos del ámbito municipal (INACAL) y cómo preparar cada clase que reconoce el clasificador."
        />

        {error && (
          <div className="mt-8">
            <ErrorState error={error} onRetry={reload} />
          </div>
        )}

        {loading && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        )}

        {data && (
          <>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.contenedores.map((c) => {
                const bin = BIN_STYLE[c.id];
                return (
                  <article key={c.id} className="card flex flex-col overflow-hidden">
                    <div className="flex items-center gap-4 p-5" style={{ backgroundColor: bin.soft }}>
                      <Bin color={bin.hex} className="h-16 w-14 shrink-0" label={`Contenedor ${c.nombre}`} />
                      <div>
                        <p className="text-xs font-semibold tracking-wider uppercase" style={{ color: bin.ink }}>
                          {c.nombre}
                        </p>
                        <h3 className="text-xl font-semibold">{c.titulo}</h3>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-sm text-slate-600">{c.descripcion}</p>
                      <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
                        {c.ejemplos.map((e) => (
                          <li key={e} className="flex gap-2">
                            <span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ backgroundColor: bin.hex }} aria-hidden="true" />
                            {e}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>

            <h3 className="mt-14 text-xl font-semibold sm:text-2xl">Cómo preparar cada residuo</h3>
            <p className="mt-1 text-slate-600">Las 4 + 1 clases del clasificador, con su contenedor y consejos prácticos.</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              {data.clases.map((clase) => {
                const s = classStyle(clase.id);
                const Icon = s.icon;
                const bin = BIN_STYLE[clase.contenedor.id];
                return (
                  <article key={clase.id} className="card flex flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="grid size-10 place-items-center rounded-xl" style={{ backgroundColor: s.soft, color: s.ink }}>
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                        style={{ backgroundColor: bin.soft, color: bin.ink }}
                      >
                        <span className="size-2 rounded-full" style={{ backgroundColor: bin.hex }} aria-hidden="true" />
                        {clase.contenedor.nombre}
                      </span>
                    </div>
                    <h4 className="mt-3 font-display text-lg font-semibold" style={{ color: s.ink }}>
                      {clase.nombre}
                    </h4>
                    <p className="mt-1 text-xs text-slate-500 tabular-nums">
                      {clase.pct2024}% de los residuos · {Math.round(clase.toneladas2024 / 1000).toLocaleString('es-PE')} mil t en 2024
                    </p>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700">
                      {clase.consejos.map((consejo) => (
                        <li key={consejo} className="flex gap-2">
                          <CircleCheck className="mt-0.5 size-4 shrink-0" style={{ color: s.color }} aria-hidden="true" />
                          {consejo}
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>

            <h3 className="mt-14 text-xl font-semibold sm:text-2xl">Errores frecuentes</h3>
            <p className="mt-1 text-slate-600">Lo que más confunde al separar en casa y dónde va realmente.</p>
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {ERRORES_COMUNES.map((e) => {
                const bin = BIN_STYLE[e.contenedor];
                return (
                  <li key={e.residuo} className="card flex items-start gap-4 p-4">
                    <Bin color={bin.hex} className="h-11 w-10 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold text-slate-900">
                        {e.residuo}
                        <ArrowRight className="size-4 text-slate-400" aria-hidden="true" />
                        <span className="rounded-full px-2 py-0.5 text-xs" style={{ backgroundColor: bin.soft, color: bin.ink }}>
                          Contenedor {bin.label.toLowerCase()}
                        </span>
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 line-through decoration-slate-300">
                        <CircleX className="size-3.5 shrink-0 text-red-400" aria-hidden="true" />
                        {e.creencia}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">{e.motivo}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="mt-8 text-xs text-slate-500">
              Fuentes: {data.norma.codigo} «{data.norma.nombre}» ({data.norma.entidad}), {data.norma.ambito.toLowerCase()}; clasificación de
              aprovechables y no aprovechables del dataset del MINAM.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
