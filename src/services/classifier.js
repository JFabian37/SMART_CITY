import { CLASS_ORDER, classStyle } from '../lib/wasteClasses';

/**
 * Servicio de clasificación de imágenes. Usa el primer motor que funcione:
 *
 * 1. 'modelo'   → modelo propio de Teachable Machine (VITE_MODEL_URL) con TensorFlow.js.
 * 2. 'zeroshot' → IA preentrenada MobileCLIP (transformers.js): compara la foto con
 *                 descripciones de cada clase (src/services/clip-prompts.json), sin entrenamiento.
 * 3. 'demo'     → solo si no hay internet para descargar MobileCLIP: simulación por colores,
 *                 claramente marcada en la interfaz.
 *
 * predict(fuente) acepta <img>, <video> o <canvas> y devuelve:
 *   { modo, top: { key, label, prob }, probabilidades: [{ key, label, prob }], ms }
 */

const RAW_URL = (import.meta.env.VITE_MODEL_URL ?? '').trim();

export function normalizeModelUrl(url) {
  if (!url || url.includes('[')) return '';
  let base = url.replace(/(model|metadata)\.json$/i, '');
  if (!base.endsWith('/')) base += '/';
  // Permite rutas relativas como /modelo/ (modelo descargado dentro de public/)
  return new URL(base, window.location.origin).href;
}

export const MODEL_URL = normalizeModelUrl(RAW_URL);
export const MODEL_CONFIGURED = Boolean(MODEL_URL);

const strip = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Relaciona el nombre de una clase de Teachable Machine con las clases de la app. */
export function matchClassKey(label) {
  const t = strip(label);
  if (/(no[\s_-]*aprov|no[\s_-]*recicl|bolsa|tecnopor|teknopor|unicel|basura|general|trash|waste)/.test(t)) {
    return 'no_aprovechable';
  }
  if (/(plast|pet|botella|plastic)/.test(t)) return 'plastico';
  if (/(carton|papel|cardboard|paper|caja)/.test(t)) return 'carton';
  if (/(vidrio|glass|frasco|cristal)/.test(t)) return 'vidrio';
  if (/(organ|comida|aliment|fruta|verdura|food|bio|compost)/.test(t)) return 'organico';
  return null;
}

/* ---------- Utilidades de imagen ---------- */

function sourceSize(source) {
  return {
    width: source.videoWidth || source.naturalWidth || source.width,
    height: source.videoHeight || source.naturalHeight || source.height,
  };
}

/** Recorta el cuadrado central (como hace Teachable Machine) y lo escala a size × size. */
function drawSquare(source, size, canvas = document.createElement('canvas')) {
  const { width, height } = sourceSize(source);
  if (!width || !height) throw new Error('La imagen aún no está lista.');
  const side = Math.min(width, height);
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, (width - side) / 2, (height - side) / 2, side, side, 0, 0, size, size);
  return canvas;
}

/** Miniatura JPEG para mostrar el resultado y el historial. */
export function makeThumbnail(source, size = 320) {
  return drawSquare(source, size).toDataURL('image/jpeg', 0.82);
}

function aggregate(labels, probs) {
  const byKey = Object.fromEntries(CLASS_ORDER.map((key) => [key, 0]));
  const extras = [];
  labels.forEach((label, i) => {
    const key = matchClassKey(label);
    if (key) byKey[key] += probs[i];
    else extras.push({ key: `extra:${label}`, label, prob: probs[i] });
  });
  const probabilidades = [
    ...CLASS_ORDER.map((key) => ({ key, label: classStyle(key).label, prob: byKey[key] })),
    ...extras,
  ].sort((a, b) => b.prob - a.prob);
  return { top: probabilidades[0], probabilidades };
}

/* ---------- Modo demo ---------- */

function rgbToHsv(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

function createDemoClassifier() {
  const canvas = document.createElement('canvas');

  return {
    modo: 'demo',
    labels: CLASS_ORDER.map((key) => classStyle(key).label),
    async predict(source) {
      const start = performance.now();
      const { data } = drawSquare(source, 40, canvas).getContext('2d').getImageData(0, 0, 40, 40);

      let r = 0;
      let g = 0;
      let b = 0;
      let hash = 2166136261;
      const n = data.length / 4;
      for (let i = 0; i < data.length; i += 4) {
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        if (i % 28 === 0) hash = Math.imul(hash ^ (data[i] + data[i + 1] * 3 + data[i + 2] * 7), 16777619);
      }
      const { h, s, v } = rgbToHsv(r / n / 255, g / n / 255, b / n / 255);
      const seed = Math.abs(hash);

      // Heurística de color (solo para la demostración, no es el modelo real)
      let topKey;
      if (h >= 70 && h <= 170 && s > 0.18) topKey = 'organico';
      else if (h >= 18 && h <= 48 && s > 0.22 && v > 0.3) topKey = 'carton';
      else if (h >= 190 && h <= 250 && s > 0.18) topKey = 'plastico';
      else if (v < 0.22) topKey = 'no_aprovechable';
      else if (s < 0.14 && v > 0.62) topKey = seed % 2 ? 'vidrio' : 'plastico';
      else topKey = CLASS_ORDER[seed % CLASS_ORDER.length];

      const topProb = 0.62 + (seed % 31) / 100;
      const rest = CLASS_ORDER.filter((k) => k !== topKey);
      let lcg = seed || 1;
      const weights = rest.map(() => {
        lcg = (Math.imul(lcg, 1103515245) + 12345) >>> 0;
        return 1 + (lcg % 9);
      });
      const sum = weights.reduce((a, w) => a + w, 0);
      const probs = Object.fromEntries([[topKey, topProb], ...rest.map((k, i) => [k, ((1 - topProb) * weights[i]) / sum])]);

      await new Promise((resolve) => setTimeout(resolve, 450));
      const result = aggregate(CLASS_ORDER, CLASS_ORDER.map((k) => probs[k]));
      return { modo: 'demo', ...result, ms: Math.round(performance.now() - start) };
    },
  };
}

/* ---------- Modelo real (Teachable Machine / TensorFlow.js) ---------- */

async function createModelClassifier(baseUrl) {
  const [tf, metadata] = await Promise.all([
    import('@tensorflow/tfjs'),
    fetch(`${baseUrl}metadata.json`).then((res) => {
      if (!res.ok) throw new Error(`No se encontró metadata.json (HTTP ${res.status}).`);
      return res.json();
    }),
  ]);

  const model = await tf.loadLayersModel(`${baseUrl}model.json`);
  const inputShape = model.inputs[0].shape;
  const size = metadata.imageSize ?? inputShape[1] ?? 224;
  const labels = metadata.labels ?? [];
  if (!labels.length) throw new Error('metadata.json no contiene la lista de clases (labels).');

  const canvas = document.createElement('canvas');

  // Calentamiento: la primera inferencia en WebGL es lenta
  tf.tidy(() => model.predict(tf.zeros([1, size, size, 3])));

  return {
    modo: 'modelo',
    labels,
    async predict(source) {
      const start = performance.now();
      drawSquare(source, size, canvas);
      const output = tf.tidy(() => {
        const img = tf.browser.fromPixels(canvas).toFloat();
        const normalized = img.div(127.5).sub(1); // mismo preprocesamiento que Teachable Machine
        return model.predict(normalized.expandDims(0));
      });
      const probs = Array.from(await output.data());
      output.dispose();
      const result = aggregate(labels, probs);
      return { modo: 'modelo', ...result, ms: Math.round(performance.now() - start) };
    },
  };
}

/* ---------- IA preentrenada: MobileCLIP zero-shot (transformers.js) ---------- */

async function createZeroShotClassifier(onProgress) {
  const [{ AutoProcessor, CLIPVisionModelWithProjection, RawImage, env }, { default: data }] = await Promise.all([
    import('@huggingface/transformers'),
    import('./clip-prompts.json'),
  ]);
  env.allowLocalModels = false;

  // Progreso de descarga (solo la primera vez; luego queda en la caché del navegador)
  const files = {};
  const progress_callback = (event) => {
    if (event.status !== 'progress' || !event.total) return;
    files[event.file] = { loaded: event.loaded, total: event.total };
    const all = Object.values(files);
    const pct = (100 * all.reduce((a, f) => a + f.loaded, 0)) / all.reduce((a, f) => a + f.total, 0);
    onProgress?.(Math.min(99, Math.round(pct)));
  };

  const processor = await AutoProcessor.from_pretrained(data.modelo, { progress_callback });
  // fp32: la versión cuantizada (q8) de MobileCLIP da resultados erróneos.
  const model = await CLIPVisionModelWithProjection.from_pretrained(data.modelo, { dtype: 'fp32', device: 'wasm', progress_callback });

  const textEmbeds = data.prompts.map((p) => Float32Array.from(p.embedding));
  const canvas = document.createElement('canvas');

  return {
    modo: 'zeroshot',
    labels: CLASS_ORDER.map((key) => classStyle(key).label),
    async predict(source) {
      const start = performance.now();
      drawSquare(source, 256, canvas);
      const inputs = await processor(RawImage.fromCanvas(canvas));
      const { image_embeds: output } = await model(inputs);
      const image = output.data;
      const norm = Math.hypot(...image);

      const logits = textEmbeds.map((text) => {
        let dot = 0;
        for (let i = 0; i < text.length; i += 1) dot += text[i] * image[i];
        return (data.logitScale * dot) / norm;
      });
      const max = Math.max(...logits);
      const exps = logits.map((l) => Math.exp(l - max));
      const sum = exps.reduce((a, b) => a + b, 0);

      const byClass = Object.fromEntries(CLASS_ORDER.map((key) => [key, 0]));
      data.prompts.forEach((p, i) => {
        byClass[p.clase] += exps[i] / sum;
      });
      const best = data.prompts[exps.indexOf(Math.max(...exps))];
      const result = aggregate(CLASS_ORDER, CLASS_ORDER.map((key) => byClass[key]));
      return { modo: 'zeroshot', ...result, detalle: best.texto, ms: Math.round(performance.now() - start) };
    },
  };
}

let loading = null;

/**
 * Devuelve { classifier, error }. Prueba modelo propio → MobileCLIP → demo,
 * y explica en `error` por qué no se pudo usar el motor preferido.
 */
export function loadClassifier(onProgress) {
  if (!loading) {
    loading = (async () => {
      let error = null;
      if (MODEL_CONFIGURED) {
        try {
          return { classifier: await createModelClassifier(MODEL_URL), error: null };
        } catch (err) {
          console.error('[EcoClasifica] No se pudo cargar el modelo de Teachable Machine:', err);
          error = `No se pudo cargar el modelo desde ${MODEL_URL}. ${err.message ?? ''}`.trim();
        }
      }
      try {
        return { classifier: await createZeroShotClassifier(onProgress), error };
      } catch (err) {
        console.error('[EcoClasifica] No se pudo cargar MobileCLIP:', err);
        return {
          classifier: createDemoClassifier(),
          error: `${error ? `${error} ` : ''}Tampoco se pudo descargar la IA preentrenada (¿sin internet?).`,
        };
      }
    })();
  }
  return loading;
}
