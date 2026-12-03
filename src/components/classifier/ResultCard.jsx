import {
  CircleCheck,
  FlaskConical,
  Info,
  Lightbulb,
  LoaderCircle,
  RotateCcw,
  Save,
  ScanSearch,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import Bin from '../ui/Bin';
import { BIN_STYLE, BIN_TITLE, CLASS_BIN, classStyle, formatPct } from '../../lib/wasteClasses';

const LOW_CONFIDENCE = 0.6;

function EmptyResult() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-12 text-center">
      <div className="flex items-end gap-2" aria-hidden="true">
        <Bin color={BIN_STYLE.verde.hex} className="h-12 w-11" />
        <Bin color={BIN_STYLE.marron.hex} className="h-14 w-12" />
        <Bin color={BIN_STYLE.negro.hex} className="h-12 w-11" />
      </div>
      <div>
        <p className="font-display text-lg font-semibold text-ink">Aún no hay una predicción</p>
        <p className="mx-auto mt-1 max-w-xs text-sm text-slate-500">
          Captura con la cámara o sube una foto: aquí verás la clase, la confianza y el contenedor correcto.
        </p>
      </div>
    </div>
  );
}

function Analyzing() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center" role="status">
      <span className="relative grid size-14 place-items-center rounded-2xl bg-teal-50 text-teal-700">
        <ScanSearch className="size-6" aria-hidden="true" />
        <LoaderCircle className="absolute -inset-1 size-16 animate-spin text-teal-500/40" aria-hidden="true" />
      </span>
      <p className="font-medium text-slate-700">Analizando la imagen…</p>
    </div>
  );
}

export default function ResultCard({ result, analyzing, classesInfo, registerState, onRegister, onReset }) {
  if (analyzing) return <Analyzing />;
  if (!result) return <EmptyResult />;

  const { top, probabilidades, modo, thumbnail } = result;
  const known = !top.key.startsWith('extra:');
  const style = classStyle(top.key);
  const Icon = style.icon;
  const info = classesInfo?.find((c) => c.id === top.key);
  const binId = info?.contenedor?.id ?? CLASS_BIN[top.key];
  const bin = binId ? BIN_STYLE[binId] : null;
  const lowConfidence = top.prob < LOW_CONFIDENCE;

  return (
    <div className="animate-fade-in p-5 sm:p-6" aria-live="polite">
      <div className="flex items-start gap-4">
        {thumbnail && (
          <img src={thumbnail} alt="Imagen clasificada" className="size-20 shrink-0 rounded-xl object-cover ring-1 ring-slate-200" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Clase predicha</p>
          <p className="mt-1 flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg" style={{ backgroundColor: style.soft, color: style.ink }}>
              <Icon className="size-4.5" aria-hidden="true" />
            </span>
            <span className="truncate font-display text-2xl font-bold" style={{ color: style.ink }}>
              {top.label}
            </span>
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Confianza <strong className="font-display text-base text-ink tabular-nums">{formatPct(top.prob)}</strong>
            {result.ms != null && <span className="text-slate-400"> · {result.ms} ms</span>}
          </p>
        </div>
      </div>

      {modo === 'demo' && (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900 ring-1 ring-amber-200">
          <FlaskConical className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Resultado simulado (modo demo sin conexión). Conéctate a internet para usar la IA preentrenada o configura
          VITE_MODEL_URL con el modelo de Teachable Machine.
        </p>
      )}

      {modo === 'zeroshot' && (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-teal-50 px-3 py-2 text-xs leading-relaxed text-teal-900 ring-1 ring-teal-200">
          <Sparkles className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>
            IA preentrenada MobileCLIP (zero-shot)
            {result.detalle && (
              <>
                {' '}
                · lo más parecido: <em>“{result.detalle}”</em>
              </>
            )}
            .
          </span>
        </p>
      )}

      {lowConfidence && (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-orange-50 px-3 py-2 text-xs leading-relaxed text-orange-900 ring-1 ring-orange-200">
          <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Confianza baja: acerca el residuo, mejora la luz o usa un fondo liso y vuelve a intentarlo.
        </p>
      )}

      {bin && known && (
        <div className="mt-5 flex items-center gap-4 rounded-2xl p-4 ring-1" style={{ backgroundColor: bin.soft, '--tw-ring-color': `${bin.hex}33` }}>
          <Bin color={bin.hex} className="h-16 w-14 shrink-0" />
          <div>
            <p className="text-xs font-semibold tracking-wider uppercase" style={{ color: bin.ink }}>
              Contenedor según NTP 900.058
            </p>
            <p className="font-display text-xl font-bold" style={{ color: bin.ink }}>
              {bin.label} · {BIN_TITLE[binId]}
            </p>
            <p className="text-sm text-slate-700">{info?.contenedor?.descripcion}</p>
          </div>
        </div>
      )}

      {info?.recomendacion && (
        <p className="mt-4 flex gap-3 rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 ring-1 ring-slate-200">
          <Lightbulb className="mt-0.5 size-4.5 shrink-0 text-amber-500" aria-hidden="true" />
          <span>
            <strong className="text-slate-900">Recomendación: </strong>
            {info.recomendacion}
          </span>
        </p>
      )}

      {!known && (
        <p className="mt-4 flex gap-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 ring-1 ring-slate-200">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          La clase «{top.label}» del modelo no corresponde a ninguna clase de la app. Revisa los nombres en Teachable Machine.
        </p>
      )}

      <div className="mt-5">
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Probabilidad por clase</p>
        <ul className="mt-3 space-y-2.5">
          {probabilidades.map((p) => {
            const s = classStyle(p.key.startsWith('extra:') ? null : p.key);
            const isTop = p.key === top.key;
            return (
              <li key={p.key}>
                <div className="flex justify-between text-sm">
                  <span className={isTop ? 'font-semibold text-slate-900' : 'text-slate-600'}>{p.label}</span>
                  <span className={`tabular-nums ${isTop ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>{formatPct(p.prob)}</span>
                </div>
                <div
                  className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-label={p.label}
                  aria-valuenow={Math.round(p.prob * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full transition-[width] duration-500 ease-out"
                    style={{ width: `${Math.max(p.prob * 100, 1)}%`, backgroundColor: s.color, opacity: isTop ? 1 : 0.55 }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
        {registerState.status === 'saved' ? (
          <span className="btn bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200">
            <CircleCheck className="size-4" aria-hidden="true" />
            Registrado en el historial
          </span>
        ) : (
          <button
            type="button"
            onClick={onRegister}
            disabled={!known || registerState.status === 'saving'}
            className="btn-primary"
          >
            {registerState.status === 'saving' ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            Registrar clasificación
          </button>
        )}
        <button type="button" onClick={onReset} className="btn-ghost">
          <RotateCcw className="size-4" aria-hidden="true" />
          Nueva clasificación
        </button>
      </div>
      {registerState.status === 'error' && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {registerState.error}
        </p>
      )}
    </div>
  );
}
