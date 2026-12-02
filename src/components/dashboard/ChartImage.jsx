import { useState } from 'react';
import { ImageOff } from 'lucide-react';

/**
 * Imagen del gráfico con carga diferida y un placeholder elegante
 * si el PNG todavía no se copió a public/graficos/.
 */
export default function ChartImage({ chart, className = '', eager = false }) {
  const [status, setStatus] = useState('loading');

  if (status === 'error') {
    return (
      <div className={`flex flex-col items-center justify-center gap-2 bg-[repeating-linear-gradient(135deg,#f8fafc_0_10px,#f1f5f9_10px_20px)] p-6 text-center ${className}`}>
        <span className="grid size-10 place-items-center rounded-full bg-white text-slate-400 shadow-sm ring-1 ring-slate-200">
          <ImageOff className="size-5" aria-hidden="true" />
        </span>
        <p className="text-sm font-medium text-slate-600">Gráfico no disponible</p>
        <p className="max-w-[16rem] text-xs break-all text-slate-500">
          Copia <code className="rounded bg-white px-1 py-0.5 text-[11px] text-slate-700">{chart.archivo}</code> en{' '}
          <code className="rounded bg-white px-1 py-0.5 text-[11px] text-slate-700">public/graficos/</code>
        </p>
      </div>
    );
  }

  return (
    <div className={`relative bg-[#fcfcfb] ${className}`}>
      {status === 'loading' && <div className="absolute inset-0 animate-pulse bg-slate-100" aria-hidden="true" />}
      <img
        src={chart.imagen}
        alt={`${chart.codigo}: ${chart.titulo}`}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
        className={`size-full object-contain transition-opacity duration-300 ${status === 'ready' ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
