import { useCallback, useEffect, useState } from 'react';
import {
  BrainCircuit,
  Camera,
  CircleCheck,
  FlaskConical,
  Focus,
  ImageUp,
  LoaderCircle,
  Sparkles,
  Square,
  Sun,
  TriangleAlert,
} from 'lucide-react';
import { api } from '../../lib/api';
import { loadClassifier, makeThumbnail, MODEL_CONFIGURED } from '../../services/classifier';
import SectionHeader from '../ui/SectionHeader';
import CameraPanel from './CameraPanel';
import HistoryPanel from './HistoryPanel';
import ResultCard from './ResultCard';
import UploadPanel from './UploadPanel';

const TIPS = [
  { icon: Focus, titulo: 'Un solo residuo', texto: 'Centrado y ocupando la mayor parte del cuadro.' },
  { icon: Sun, titulo: 'Buena luz', texto: 'Evita sombras fuertes y contraluz.' },
  { icon: Square, titulo: 'Fondo liso', texto: 'Una mesa o pared clara ayuda al modelo.' },
];

const TABS = [
  { id: 'camara', label: 'Cámara en tiempo real', short: 'Cámara', icon: Camera },
  { id: 'archivo', label: 'Subir imagen', short: 'Subir imagen', icon: ImageUp },
];

function ModelStatus({ state }) {
  if (state.status === 'loading') {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 ring-1 ring-slate-200" role="status">
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        {MODEL_CONFIGURED && state.progress == null
          ? 'Cargando modelo de Teachable Machine…'
          : `Descargando IA preentrenada…${state.progress != null ? ` ${state.progress}%` : ''}`}
      </span>
    );
  }
  if (state.classifier?.modo === 'modelo') {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200">
        <CircleCheck className="size-4" aria-hidden="true" />
        Modelo del equipo cargado · {state.classifier.labels.length} clases
      </span>
    );
  }
  if (state.classifier?.modo === 'zeroshot') {
    return (
      <span
        className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1.5 text-sm font-medium text-teal-800 ring-1 ring-teal-200"
        title="MobileCLIP compara la foto con descripciones de cada clase. Configura VITE_MODEL_URL para usar el modelo de Teachable Machine del equipo."
      >
        <Sparkles className="size-4" aria-hidden="true" />
        IA preentrenada · MobileCLIP
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-900 ring-1 ring-amber-200"
      title="Configura VITE_MODEL_URL en .env con la URL de tu modelo de Teachable Machine"
    >
      <FlaskConical className="size-4" aria-hidden="true" />
      Modo demo · predicción simulada
    </span>
  );
}

export default function ClassifierSection({ summary }) {
  const [tab, setTab] = useState('camara');
  const [model, setModel] = useState({ status: 'loading', classifier: null, error: null, progress: null });
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);
  const [registerState, setRegisterState] = useState({ status: 'idle', error: null });
  const [historyKey, setHistoryKey] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);

  useEffect(() => {
    let alive = true;
    const onProgress = (progress) => alive && setModel((prev) => ({ ...prev, progress }));
    loadClassifier(onProgress).then(({ classifier, error }) => {
      if (alive) setModel({ status: 'ready', classifier, error, progress: null });
    });
    return () => {
      alive = false;
    };
  }, []);

  const analyze = useCallback(
    async (source, fuente) => {
      if (!model.classifier) return;
      setAnalyzing(true);
      setAnalysisError(null);
      setRegisterState({ status: 'idle', error: null });
      try {
        const thumbnail = makeThumbnail(source);
        const prediction = await model.classifier.predict(source);
        setResult({ ...prediction, thumbnail, fuente });
      } catch (error) {
        console.error(error);
        setAnalysisError('No se pudo analizar la imagen. Intenta con otra foto.');
        setResult(null);
      } finally {
        setAnalyzing(false);
      }
    },
    [model.classifier],
  );

  const register = async () => {
    if (!result) return;
    setRegisterState({ status: 'saving', error: null });
    try {
      await api.registerClassification({
        clase: result.top.key,
        confianza: Number(result.top.prob.toFixed(4)),
        fuente: result.fuente,
        modo: result.modo,
      });
      setRegisterState({ status: 'saved', error: null });
      setSessionCount((n) => n + 1);
      setHistoryKey((n) => n + 1);
    } catch (error) {
      setRegisterState({ status: 'error', error: error.message });
    }
  };

  const reset = () => {
    setResult(null);
    setAnalysisError(null);
    setRegisterState({ status: 'idle', error: null });
  };

  return (
    <section id="clasificador" aria-labelledby="titulo-clasificador" className="border-t border-slate-200/70 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          id="titulo-clasificador"
          eyebrow="Módulo interactivo"
          icon={BrainCircuit}
          title="Clasificador IA de residuos"
          description="Muestra un residuo a la cámara o sube una foto. El modelo indica si es plástico, cartón, vidrio, orgánico o no aprovechable y en qué contenedor depositarlo."
          actions={<ModelStatus state={model} />}
        />

        {model.error && (
          <p role="alert" className="mt-6 flex items-start gap-2 rounded-xl bg-orange-50 px-4 py-3 text-sm text-orange-900 ring-1 ring-orange-200">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              {model.error}{' '}
              {model.classifier?.modo === 'zeroshot'
                ? 'Mientras tanto se usa la IA preentrenada MobileCLIP.'
                : 'Se activó el modo demo (simulación) para que la app siga siendo demostrable.'}
            </span>
          </p>
        )}

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <div className="card p-4 sm:p-5">
            <div role="tablist" aria-label="Modo de entrada" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              {TABS.map((t) => {
                const Icon = t.icon;
                const selected = tab === t.id;
                return (
                  <button
                    key={t.id}
                    id={`tab-${t.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`panel-${t.id}`}
                    onClick={() => setTab(t.id)}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                      selected ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    <span className="sm:hidden">{t.short}</span>
                    <span className="hidden sm:inline">{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-4">
              {tab === 'camara' ? (
                <CameraPanel classifier={model.classifier} analyzing={analyzing} onAnalyze={analyze} />
              ) : (
                <UploadPanel ready={Boolean(model.classifier)} analyzing={analyzing} onAnalyze={analyze} />
              )}
            </div>

            {analysisError && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {analysisError}
              </p>
            )}

            <div className="mt-5 border-t border-slate-100 pt-5">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Para una buena predicción</p>
              <ul className="mt-3 grid gap-3 sm:grid-cols-3">
                {TIPS.map(({ icon: Icon, titulo, texto }) => (
                  <li key={titulo} className="flex gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100">
                    <Icon className="mt-0.5 size-4.5 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>
                      <span className="block text-sm font-semibold text-slate-800">{titulo}</span>
                      <span className="block text-xs leading-relaxed text-slate-500">{texto}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="card overflow-hidden">
              <ResultCard
                result={result}
                analyzing={analyzing}
                classesInfo={summary.data?.clases}
                registerState={registerState}
                onRegister={register}
                onReset={reset}
              />
            </div>
            <HistoryPanel refreshKey={historyKey} sessionCount={sessionCount} />
          </div>
        </div>
      </div>
    </section>
  );
}
