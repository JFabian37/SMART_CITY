import { RefreshCw, ServerCrash } from 'lucide-react';

export default function ErrorState({ title = 'No se pudo cargar la información', error, onRetry, compact = false }) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-red-200 bg-red-50/60 text-center ${
        compact ? 'gap-2 px-4 py-6' : 'gap-3 px-6 py-12'
      }`}
    >
      <span className="grid size-11 place-items-center rounded-full bg-white text-red-600 shadow-sm">
        <ServerCrash className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="font-semibold text-red-900">{title}</p>
        {error?.message && <p className="mt-1 max-w-md text-sm text-red-800/80">{error.message}</p>}
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-1">
          <RefreshCw className="size-4" aria-hidden="true" />
          Reintentar
        </button>
      )}
    </div>
  );
}
