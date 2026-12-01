import { ExternalLink, Leaf } from 'lucide-react';
import { PROJECT } from '../../config/project';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <p className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-teal-700 text-white">
              <Leaf className="size-5" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold text-ink">{PROJECT.nombre}</span>
          </p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
            {PROJECT.titulo} en el Perú. Trabajo final del curso {PROJECT.curso} · {PROJECT.institucion} {PROJECT.anio}.
          </p>
          <p className="mt-3 text-sm text-slate-600">
            <span className="font-medium text-slate-800">Integrantes:</span> {PROJECT.integrantes.join(' · ')}
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-900">Recursos</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a className="inline-flex items-center gap-1 text-slate-600 hover:text-teal-700" href={PROJECT.colabUrl} target="_blank" rel="noreferrer">
                Notebook Fase 1 (Google Colab) <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-1 text-slate-600 hover:text-teal-700" href={PROJECT.datasetUrl} target="_blank" rel="noreferrer">
                Dataset MINAM 2019–2024 <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a className="text-slate-600 hover:text-teal-700" href="/api/health" target="_blank" rel="noreferrer">
                Estado de la API
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-900">Fuentes</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Datos: Ministerio del Ambiente (MINAM), Plataforma Nacional de Datos Abiertos. Licencia Open Data Commons
            Attribution (ODC-By).
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Contenedores: NTP 900.058:2019, código de colores para el almacenamiento de residuos sólidos (INACAL).
          </p>
        </div>
      </div>
      <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-500">
        React + Vite · Tailwind CSS · Express · Vercel — {PROJECT.institucion} {PROJECT.anio}
      </div>
    </footer>
  );
}
