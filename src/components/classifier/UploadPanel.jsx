import { useEffect, useRef, useState } from 'react';
import { ImageUp, LoaderCircle, RefreshCw, ScanLine, TriangleAlert } from 'lucide-react';

const MAX_MB = 10;
const TIPOS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/avif'];

export default function UploadPanel({ ready, analyzing, onAnalyze }) {
  const inputRef = useRef(null);
  const imgRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const accept = (candidate) => {
    if (!candidate) return;
    if (!TIPOS.includes(candidate.type)) {
      setError('Formato no compatible. Usa una imagen JPG, PNG o WebP.');
      return;
    }
    if (candidate.size > MAX_MB * 1024 * 1024) {
      setError(`La imagen pesa más de ${MAX_MB} MB. Elige una más liviana.`);
      return;
    }
    setError(null);
    setFile(candidate);
    setPreview(URL.createObjectURL(candidate));
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    accept(event.dataTransfer.files?.[0]);
  };

  const classify = () => imgRef.current && onAnalyze(imgRef.current, 'archivo');

  return (
    <div>
      {!preview ? (
        <label
          htmlFor="subir-imagen"
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
            dragging ? 'border-teal-500 bg-teal-50' : 'border-slate-300 bg-slate-50 hover:border-teal-400 hover:bg-teal-50/40'
          }`}
        >
          <span className={`grid size-16 place-items-center rounded-2xl transition-colors ${dragging ? 'bg-teal-600 text-white' : 'bg-white text-teal-700 shadow-sm ring-1 ring-slate-200'}`}>
            <ImageUp className="size-7" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-lg font-semibold text-ink">
              {dragging ? 'Suelta la imagen aquí' : 'Arrastra una foto del residuo'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              o <span className="font-semibold text-teal-700 underline underline-offset-4">elige un archivo</span> · JPG, PNG o WebP hasta {MAX_MB} MB
            </p>
          </div>
          <input
            ref={inputRef}
            id="subir-imagen"
            type="file"
            accept={TIPOS.join(',')}
            className="sr-only"
            onChange={(e) => {
              accept(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </label>
      ) : (
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200">
          <img
            ref={imgRef}
            src={preview}
            alt={`Vista previa: ${file?.name ?? 'imagen subida'}`}
            className="size-full object-contain"
            onLoad={() => ready && classify()}
          />
          {analyzing && (
            <div className="absolute inset-0 grid place-items-center bg-white/40 backdrop-blur-[1px]">
              <span className="animate-scan absolute inset-x-[8%] h-0.5 bg-emerald-500 shadow-[0_0_12px_2px_rgba(16,185,129,0.6)]" aria-hidden="true" />
            </div>
          )}
          <span className="absolute bottom-3 left-3 max-w-[70%] truncate rounded-lg bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-700 shadow-sm">
            {file?.name}
          </span>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800 ring-1 ring-red-200">
          <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}

      {preview && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={classify} disabled={!ready || analyzing} className="btn-primary">
            {analyzing ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <ScanLine className="size-4" aria-hidden="true" />}
            {analyzing ? 'Analizando…' : 'Clasificar de nuevo'}
          </button>
          <button type="button" onClick={() => inputRef.current?.click()} className="btn-secondary">
            <RefreshCw className="size-4" aria-hidden="true" />
            Cambiar imagen
          </button>
          <input
            ref={inputRef}
            type="file"
            accept={TIPOS.join(',')}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              accept(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
      )}
    </div>
  );
}
