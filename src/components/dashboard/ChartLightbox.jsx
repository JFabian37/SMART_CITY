import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Cpu, Lightbulb, Quote, X } from 'lucide-react';
import ChartImage from './ChartImage';
import { chartTypeStyle } from './chartTypes';

/**
 * Lightbox accesible: Esc cierra, ← / → navegan, el foco queda atrapado
 * dentro del diálogo y vuelve al elemento que lo abrió al cerrar.
 */
export default function ChartLightbox({ charts, index, onClose, onNavigate }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const chart = charts[index];
  const total = charts.length;

  const goPrev = () => onNavigate((index - 1 + total) % total);
  const goNext = () => onNavigate((index + 1) % total);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      else if (event.key === 'ArrowLeft') goPrev();
      else if (event.key === 'ArrowRight') goNext();
      else if (event.key === 'Tab') {
        const focusables = dialogRef.current?.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
        if (!focusables?.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!chart) return null;
  const type = chartTypeStyle(chart.tipo);
  const TypeIcon = type.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="presentation">
      <div className="animate-fade-in absolute inset-0 bg-slate-950/75 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lightbox-titulo"
        className="animate-fade-in relative flex max-h-[94vh] w-full max-w-7xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <span className="rounded-md bg-slate-900 px-2 py-0.5 font-display text-xs font-bold text-white">{chart.codigo}</span>
            <span className={`hidden items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 sm:inline-flex ${type.tone}`}>
              <TypeIcon className="size-3.5" aria-hidden="true" />
              {chart.tipoNombre}
            </span>
            <span className="truncate text-xs text-slate-500">{chart.categoria}</span>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className="btn-ghost px-2.5" aria-label="Cerrar (Esc)">
            <X className="size-5" />
          </button>
        </header>

        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[1fr_380px] lg:overflow-hidden">
          <div className="flex items-center justify-center bg-[#fcfcfb] p-3 sm:p-6 lg:overflow-auto">
            <ChartImage key={chart.id} chart={chart} eager className="max-h-[70vh] w-full" />
          </div>

          <aside className="flex flex-col gap-5 border-t border-slate-200 p-5 sm:p-6 lg:overflow-y-auto lg:border-t-0 lg:border-l">
            <div>
              <h2 id="lightbox-titulo" className="text-xl leading-snug font-semibold">
                {chart.titulo}
              </h2>
              {chart.kpi && (
                <p className="mt-3 inline-flex items-baseline gap-2 rounded-xl bg-teal-50 px-3 py-2 ring-1 ring-teal-100">
                  <span className="font-display text-2xl font-bold text-teal-800 tabular-nums">{chart.kpi.valor}</span>
                  <span className="text-sm text-teal-900/80">{chart.kpi.etiqueta}</span>
                </p>
              )}
            </div>

            <section>
              <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <Lightbulb className="size-4 text-amber-500" aria-hidden="true" />
                Hallazgo
              </h3>
              <p className="mt-2 text-sm leading-relaxed font-medium text-slate-800">{chart.hallazgo}</p>
            </section>

            <section>
              <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <Quote className="size-4 text-slate-400" aria-hidden="true" />
                Interpretación (notebook Fase 1)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{chart.conclusion}</p>
            </section>

            <section className="rounded-2xl bg-slate-900 p-4 text-slate-100">
              <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-emerald-300 uppercase">
                <Cpu className="size-4" aria-hidden="true" />
                Implicancia para el clasificador y los módulos
              </h3>
              <p className="mt-2 text-sm leading-relaxed">{chart.implicanciaML}</p>
            </section>
          </aside>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:px-6">
          <button type="button" onClick={goPrev} className="btn-secondary" aria-label="Gráfico anterior (flecha izquierda)">
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Anterior</span>
          </button>
          <p className="text-center text-sm text-slate-500" aria-live="polite">
            <span className="font-semibold text-slate-800 tabular-nums">{index + 1}</span> de {total}
            <span className="hidden md:inline"> · Usa ← → para navegar y Esc para cerrar</span>
          </p>
          <button type="button" onClick={goNext} className="btn-secondary" aria-label="Gráfico siguiente (flecha derecha)">
            <span className="hidden sm:inline">Siguiente</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </div>
  );
}
