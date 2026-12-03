/**
 * Genera src/services/clip-prompts.json: los embeddings de texto de MobileCLIP para
 * las descripciones de cada clase. Así el navegador solo descarga el codificador de
 * imágenes y compara la foto contra estos vectores (clasificación zero-shot).
 *
 * Uso: node scripts/generar-embeddings-clip.mjs
 * (solo hace falta volver a ejecutarlo si cambias las descripciones)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AutoTokenizer, CLIPTextModelWithProjection } from '@huggingface/transformers';

export const MODEL_ID = 'Xenova/mobileclip_s0';

// Descripciones en inglés (CLIP se entrenó con textos en inglés). Varias por clase.
export const PROMPTS = {
  plastico: [
    'a plastic bottle', 'an empty PET plastic water bottle', 'a crushed plastic soda bottle',
    'a plastic container', 'a plastic yogurt cup', 'a plastic detergent bottle', 'a plastic shampoo bottle',
    'a clear plastic cup', 'a plastic soda cup with lid and straw',
  ],
  carton: [
    'a cardboard box', 'a flattened cardboard box', 'a brown corrugated cardboard', 'a cereal box',
    'an egg carton', 'a paper bag', 'crumpled paper', 'a stack of newspapers',
  ],
  vidrio: [
    'a glass bottle', 'a glass jar', 'a green glass beer bottle', 'a wine bottle', 'broken glass',
    'sheets of glass', 'a stack of glass panes', 'a drinking glass',
  ],
  organico: [
    'food scraps', 'fruit peels', 'a banana peel', 'vegetable waste', 'an apple core', 'eggshells',
    'coffee grounds', 'leaves and garden waste', 'leftover food', 'rotten fruit',
  ],
  no_aprovechable: [
    'a plastic shopping bag', 'a crumpled plastic bag', 'a styrofoam cup', 'a styrofoam food container',
    'a snack wrapper', 'an empty chip bag', 'used tissue paper', 'a dirty diaper', 'cigarette butts',
  ],
};

const plantilla = (texto) => `a photo of ${texto}.`;

async function main() {
  const tokenizer = await AutoTokenizer.from_pretrained(MODEL_ID);
  const textModel = await CLIPTextModelWithProjection.from_pretrained(MODEL_ID, { dtype: 'fp32' });

  const prompts = Object.entries(PROMPTS).flatMap(([clase, textos]) => textos.map((texto) => ({ clase, texto })));
  const inputs = tokenizer(prompts.map((p) => plantilla(p.texto)), { padding: 'max_length', truncation: true });
  const { text_embeds: embeds } = await textModel(inputs);
  const dim = embeds.dims[1];
  const data = embeds.data;

  const salida = prompts.map((p, i) => {
    const v = Array.from(data.slice(i * dim, (i + 1) * dim));
    const norma = Math.hypot(...v);
    return { clase: p.clase, texto: p.texto, embedding: v.map((x) => Number((x / norma).toFixed(6))) };
  });

  const destino = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/services/clip-prompts.json');
  fs.writeFileSync(destino, JSON.stringify({ modelo: MODEL_ID, dimension: dim, logitScale: 100, prompts: salida }));
  console.log(`OK: ${salida.length} descripciones (${dim} dimensiones) → ${path.relative(process.cwd(), destino)}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
