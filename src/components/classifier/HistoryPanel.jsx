import { useEffect } from 'react';
import { Camera, History, ImageUp } from 'lucide-react';
import { api } from '../../lib/api';
import { useApi } from '../../hooks/useApi';
import { CLASS_ORDER, classStyle, formatPct, timeAgo } from '../../lib/wasteClasses';
import ErrorState from '../ui/ErrorState';
import Skeleton from '../ui/Skeleton';

export default function HistoryPanel({ refreshKey, sessionCount }) {
  const { data, loading, error, reload } = useApi(api.classifications);

  useEffect(() => {
    if (refreshKey > 0) reload();
  }, [refreshKey, reload]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-base font-semibold">
          <History className="size-4.5 text-teal-700" aria-hidden="true" />
          Clasificaciones registradas
        </h3>
        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-teal-100">
          {sessionCount} en esta sesión
        </span>
      </div>

      {loading && !data && (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {error && (
        <div className="mt-4">
          <ErrorState compact title="No se pudo cargar el historial" error={error} onRetry={reload} />
        </div>
      )}

      {data && (
        <>
          <p className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-ink tabular-nums">{data.total}</span>
            <span className="text-sm text-slate-500">residuos clasificados en total</span>
          </p>

          <ul className="mt-3 grid grid-cols-5 gap-1.5" aria-label="Conteo por clase">
            {CLASS_ORDER.map((key) => {
              const s = classStyle(key);
              const Icon = s.icon;
              return (
                <li key={key} className="flex flex-col items-center gap-1 rounded-xl px-1 py-2" style={{ backgroundColor: s.soft }} title={s.label}>
                  <Icon className="size-4" style={{ color: s.ink }} aria-hidden="true" />
                  <span className="font-display text-base font-bold tabular-nums" style={{ color: s.ink }}>
                    {data.conteo[key] ?? 0}
                  </span>
                  <span className="sr-only">{s.label}</span>
                </li>
              );
            })}
          </ul>

          <p className="mt-5 text-xs font-semibold tracking-wider text-slate-500 uppercase">Recientes</p>
          <ul className="mt-2 divide-y divide-slate-100">
            {data.recientes.map((r) => {
              const s = classStyle(r.clase);
              const Icon = s.icon;
              const SourceIcon = r.fuente === 'camara' ? Camera : ImageUp;
              return (
                <li key={r.id} className="flex items-center gap-3 py-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg" style={{ backgroundColor: s.soft, color: s.ink }}>
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-800">
                      {s.label} <span className="font-normal text-slate-500 tabular-nums">· {formatPct(r.confianza)}</span>
                    </p>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <SourceIcon className="size-3" aria-hidden="true" />
                      {r.fuente === 'camara' ? 'Cámara' : 'Imagen subida'} · {timeAgo(r.fecha)}
                      {r.ejemplo && <span className="text-slate-400"> · ejemplo</span>}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
