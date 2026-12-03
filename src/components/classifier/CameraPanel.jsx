import { useEffect, useState } from 'react';
import { Camera, CameraOff, LoaderCircle, Pause, Play, Power, Radio, ScanLine, ShieldCheck, TriangleAlert } from 'lucide-react';
import { useCamera } from '../../hooks/useCamera';
import { classStyle, formatPct } from '../../lib/wasteClasses';

export default function CameraPanel({ classifier, analyzing, onAnalyze }) {
  const { videoRef, status, error, start, stop, pause, resume } = useCamera();
  const [live, setLive] = useState(false);
  const [livePrediction, setLivePrediction] = useState(null);
  const canLive = Boolean(classifier) && classifier.modo !== 'demo';
  const liveInterval = classifier?.modo === 'zeroshot' ? 1200 : 600;
  const running = status === 'active' || status === 'paused';

  // Clasificación en vivo (solo con modelo real; en demo sería ruido aleatorio)
  useEffect(() => {
    if (!live || !canLive || status !== 'active') {
      setLivePrediction(null);
      return undefined;
    }
    let cancelled = false;
    let busy = false;
    const id = setInterval(async () => {
      if (busy || !videoRef.current) return;
      busy = true;
      try {
        const prediction = await classifier.predict(videoRef.current);
        if (!cancelled) setLivePrediction(prediction.top);
      } finally {
        busy = false;
      }
    }, liveInterval);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [live, canLive, liveInterval, status, classifier, videoRef]);

  const capture = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    pause();
    onAnalyze(canvas, 'camara');
  };

  const liveStyle = livePrediction ? classStyle(livePrediction.key) : null;

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-slate-900 ring-1 ring-slate-900/10 sm:aspect-[4/3]">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`size-full object-cover transition-opacity duration-300 ${running ? 'opacity-100' : 'opacity-0'}`}
        />

        {status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <span className="grid size-16 place-items-center rounded-2xl bg-white/10 text-white ring-1 ring-white/15">
              <Camera className="size-7" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-white">Activa la cámara para clasificar en tiempo real</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-300">
                Muestra un solo residuo, de cerca y con buena luz, sobre un fondo liso.
              </p>
            </div>
            <button type="button" onClick={start} className="btn bg-emerald-500 text-slate-950 hover:bg-emerald-400">
              <Camera className="size-4" aria-hidden="true" />
              Activar cámara
            </button>
            <p className="flex items-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Las imágenes se procesan en tu navegador; no se suben a ningún servidor.
            </p>
          </div>
        )}

        {status === 'starting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-200" role="status">
            <LoaderCircle className="size-8 animate-spin" aria-hidden="true" />
            <p className="text-sm">Esperando permiso de la cámara…</p>
          </div>
        )}

        {status === 'error' && error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center" role="alert">
            <span className="grid size-14 place-items-center rounded-2xl bg-red-500/15 text-red-300 ring-1 ring-red-400/30">
              <CameraOff className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-semibold text-white">{error.titulo}</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-300">{error.detalle}</p>
            </div>
            <button type="button" onClick={start} className="btn bg-white text-slate-900 hover:bg-slate-100">
              Reintentar
            </button>
          </div>
        )}

        {running && (
          <>
            <div className="pointer-events-none absolute inset-[12%] rounded-3xl border-2 border-dashed border-white/50" aria-hidden="true" />
            {status === 'active' && (
              <div className="animate-scan pointer-events-none absolute inset-x-[12%] h-0.5 bg-emerald-400/80 shadow-[0_0_12px_2px_rgba(16,185,129,0.6)]" aria-hidden="true" />
            )}
            <span
              className={`absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur ${
                status === 'active' ? 'bg-red-500/90 text-white' : 'bg-white/90 text-slate-800'
              }`}
            >
              {status === 'active' ? <Radio className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
              {status === 'active' ? 'En vivo' : 'Imagen capturada'}
            </span>
            {livePrediction && liveStyle && (
              <span
                className="absolute top-3 right-3 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold shadow-sm"
                style={{ color: liveStyle.ink }}
                aria-live="polite"
              >
                <span className="size-2.5 rounded-full" style={{ backgroundColor: liveStyle.color }} aria-hidden="true" />
                {livePrediction.label} · {formatPct(livePrediction.prob)}
              </span>
            )}
          </>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {running && (
          <button type="button" onClick={capture} disabled={analyzing || status !== 'active'} className="btn-primary">
            {analyzing ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <ScanLine className="size-4" aria-hidden="true" />}
            Capturar y clasificar
          </button>
        )}
        {status === 'active' && (
          <button type="button" onClick={pause} className="btn-secondary">
            <Pause className="size-4" aria-hidden="true" />
            Pausar
          </button>
        )}
        {status === 'paused' && (
          <button type="button" onClick={resume} className="btn-secondary">
            <Play className="size-4" aria-hidden="true" />
            Reanudar
          </button>
        )}
        {running && (
          <button type="button" onClick={stop} className="btn-ghost">
            <Power className="size-4" aria-hidden="true" />
            Apagar cámara
          </button>
        )}

        {running && (
          <label
            className={`ml-auto inline-flex items-center gap-2 text-sm font-medium ${canLive ? 'cursor-pointer text-slate-700' : 'cursor-not-allowed text-slate-400'}`}
            title={canLive ? `Clasifica el video cada ${liveInterval / 1000} s` : 'No disponible en modo demo'}
          >
            <input
              type="checkbox"
              className="peer sr-only"
              checked={live && canLive}
              disabled={!canLive}
              onChange={(e) => setLive(e.target.checked)}
            />
            <span className="relative h-5 w-9 rounded-full bg-slate-300 transition-colors peer-checked:bg-teal-600 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-600 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4" />
            Clasificación en vivo
          </label>
        )}
      </div>

      {running && !canLive && classifier && (
        <p className="mt-3 flex items-start gap-2 text-xs text-slate-500">
          <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-amber-500" aria-hidden="true" />
          En modo demo la clasificación en vivo está desactivada: captura una imagen para ver el resultado simulado.
        </p>
      )}
    </div>
  );
}
