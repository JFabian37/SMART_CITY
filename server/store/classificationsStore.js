import { CLASS_IDS, CLASES, CONTENEDORES } from '../data/classes.js';

/**
 * Almacenamiento EN MEMORIA de las clasificaciones (demo).
 * - En local dura mientras el servidor esté encendido.
 * - En Vercel cada instancia serverless tiene su propia memoria y se reinicia en
 *   los "cold starts". Para persistir de verdad basta con reemplazar estas
 *   funciones por consultas a una BD (Postgres, MySQL, MongoDB…) sin tocar las rutas.
 */

const MAX_REGISTROS = 500;
const FUENTES = ['camara', 'archivo'];
const MODOS = ['modelo', 'zeroshot', 'demo'];
const CONTENEDOR_DE = Object.fromEntries(CLASES.map((c) => [c.id, c.contenedor]));

let secuencia = 0;
const nuevoId = () => `cls_${Date.now().toString(36)}_${(++secuencia).toString(36)}`;

/** Datos iniciales realistas: proporción parecida a la composición real, últimas 8 horas. */
function crearSemilla() {
  const patron = [
    ['organico', 0.94, 'camara'], ['plastico', 0.91, 'camara'], ['plastico', 0.88, 'archivo'],
    ['carton', 0.86, 'camara'], ['organico', 0.97, 'camara'], ['no_aprovechable', 0.79, 'camara'],
    ['vidrio', 0.93, 'archivo'], ['plastico', 0.84, 'camara'], ['organico', 0.89, 'archivo'],
    ['carton', 0.92, 'camara'], ['no_aprovechable', 0.83, 'camara'], ['organico', 0.95, 'camara'],
    ['plastico', 0.9, 'camara'], ['vidrio', 0.81, 'camara'], ['organico', 0.87, 'camara'],
    ['no_aprovechable', 0.76, 'archivo'], ['carton', 0.8, 'camara'], ['plastico', 0.96, 'camara'],
    ['organico', 0.92, 'archivo'], ['organico', 0.9, 'camara'], ['plastico', 0.85, 'camara'],
    ['no_aprovechable', 0.88, 'camara'], ['carton', 0.89, 'archivo'], ['organico', 0.93, 'camara'],
  ];
  const ahora = Date.now();
  return patron.map(([clase, confianza, fuente], i) => ({
    id: `seed_${String(i + 1).padStart(2, '0')}`,
    clase,
    contenedor: CONTENEDOR_DE[clase],
    confianza,
    fuente,
    modo: 'demo',
    ejemplo: true, // dato inicial de demostración, no viene de un usuario real
    fecha: new Date(ahora - (patron.length - i) * 19 * 60 * 1000).toISOString(),
  }));
}

let registros = crearSemilla();

export function validarClasificacion(body) {
  const errores = [];
  const { clase, confianza, fuente = 'archivo', modo = 'demo' } = body ?? {};

  if (!CLASS_IDS.includes(clase)) errores.push(`"clase" debe ser una de: ${CLASS_IDS.join(', ')}.`);
  const valor = Number(confianza);
  if (!Number.isFinite(valor) || valor < 0 || valor > 1) errores.push('"confianza" debe ser un número entre 0 y 1.');
  if (!FUENTES.includes(fuente)) errores.push(`"fuente" debe ser una de: ${FUENTES.join(', ')}.`);
  if (!MODOS.includes(modo)) errores.push(`"modo" debe ser uno de: ${MODOS.join(', ')}.`);

  return { errores, datos: { clase, confianza: Math.round(valor * 1000) / 1000, fuente, modo } };
}

export function registrar(datos) {
  const registro = {
    id: nuevoId(),
    ...datos,
    contenedor: CONTENEDOR_DE[datos.clase],
    fecha: new Date().toISOString(),
  };
  registros.push(registro);
  if (registros.length > MAX_REGISTROS) registros = registros.slice(-MAX_REGISTROS);
  return registro;
}

export function resumen() {
  const conteo = Object.fromEntries(CLASS_IDS.map((id) => [id, 0]));
  const porContenedor = Object.fromEntries(Object.keys(CONTENEDORES).map((id) => [id, 0]));
  let sumaConfianza = 0;

  for (const r of registros) {
    conteo[r.clase] += 1;
    porContenedor[r.contenedor] += 1;
    sumaConfianza += r.confianza;
  }

  return {
    total: registros.length,
    conteo,
    porContenedor,
    confianzaPromedio: registros.length ? Math.round((sumaConfianza / registros.length) * 1000) / 1000 : 0,
  };
}

export function recientes(limite = 10) {
  return registros.slice(-limite).reverse();
}
