import { CLASES, CONTENEDORES } from './classes.js';

/**
 * Resumen del análisis de la Fase 1 (Google Colab, Pandas + Matplotlib).
 * Todas las cifras salen del dataset del MINAM 2019–2024 después de la limpieza
 * descrita en el notebook (2024 convertido de porcentaje a toneladas).
 */

export const DATASET = {
  nombre: 'Composición anual de residuos sólidos domiciliarios a nivel distrital, 2019–2024',
  fuente: 'Ministerio del Ambiente (MINAM) — Dirección General de Gestión de Residuos Sólidos',
  portal: 'Plataforma Nacional de Datos Abiertos del Perú',
  url: 'https://www.datosabiertos.gob.pe/dataset/composici%C3%B3n-de-residuos-s%C3%B3lidos-domiciliarios',
  licencia: 'Open Data Commons Attribution (ODC-By)',
  archivo: '1. DataSet Composición Anual de residuos domiciliarios_Distrital_2019_2024.csv',
  filas: 11310,
  columnas: 46,
  distritos: 1891,
  anios: [2019, 2020, 2021, 2022, 2023, 2024],
  subtipos: 33,
  clases: 6,
};

export const NOTEBOOK = {
  titulo: 'Fase1_Analisis_Residuos_Colab.ipynb',
  url: 'https://colab.research.google.com/drive/1tg2RXKpRnb7Wsd_kGf8AXzJgwjTVbUVi?usp=sharing',
  herramientas: ['Python', 'Pandas', 'Matplotlib', 'Google Colab'],
  preguntas: 20,
};

export const KPIS = [
  {
    id: 'generacion',
    valor: '6.30M',
    unidad: 't/año',
    titulo: 'Residuos domiciliarios en 2024',
    detalle: '≈ 17,250 toneladas por día en todo el país.',
  },
  {
    id: 'crecimiento',
    valor: '+15.6%',
    unidad: '2019–2024',
    titulo: 'Crecimiento en 5 años',
    detalle: 'Más rápido que la población urbana (+6.6%).',
  },
  {
    id: 'aprovechable',
    valor: '78.6%',
    unidad: 'aprovechable',
    titulo: 'Se puede recuperar',
    detalle: '56.8% orgánico compostable + 21.8% reciclable inorgánico.',
  },
  {
    id: 'plastico',
    valor: '458 mil t',
    unidad: 'plástico/año',
    titulo: 'Plástico reciclable',
    detalle: 'Frente a 224 mil t de bolsas y 36 mil t de tecnopor no aprovechables.',
  },
];

export const HALLAZGOS = [
  {
    id: 'region',
    titulo: 'La Costa concentra el problema',
    valor: '71.2%',
    texto: 'del volumen nacional se genera en la Costa; Lima y Callao suman 48.5%. Es el lugar natural para el piloto de los módulos.',
  },
  {
    id: 'distrito',
    titulo: 'San Juan de Lurigancho lidera en plástico',
    valor: '21,368 t',
    texto: 'de plástico reciclable al año (58.5 t por día). Los 10 distritos líderes concentran el 25.7% del plástico reciclable del país.',
  },
  {
    id: 'no-aprovechable',
    titulo: 'No todo el plástico se recicla',
    valor: '260 mil t',
    texto: 'de bolsas plásticas (224 mil t) y tecnopor (36 mil t) son no aprovechables según el MINAM y no deben mezclarse con el plástico reciclable.',
  },
];

/** Serie anual nacional (toneladas, población urbana y GPC en kg/hab/día). */
export const SERIE_ANUAL = [
  { anio: 2019, toneladas: 5447333, poblacionUrbana: 26311100, gpc: 0.567 },
  { anio: 2020, toneladas: 5533583, poblacionUrbana: 26716065, gpc: 0.567 },
  { anio: 2021, toneladas: 5750049, poblacionUrbana: 27053962, gpc: 0.582 },
  { anio: 2022, toneladas: 5919001, poblacionUrbana: 27372038, gpc: 0.592 },
  { anio: 2023, toneladas: 6094366, poblacionUrbana: 27709416, gpc: 0.603 },
  { anio: 2024, toneladas: 6296334, poblacionUrbana: 28035463, gpc: 0.615 },
];

/** Composición nacional 2024 en las 6 clases MINAM usadas en el notebook. */
export const COMPOSICION_2024 = [
  { id: 'organico', nombre: 'Orgánico', toneladas: 3567803, pct: 56.8 },
  { id: 'no_aprovechable', nombre: 'No aprovechables', toneladas: 1347224, pct: 21.4 },
  { id: 'otros_reciclables', nombre: 'Otros reciclables', toneladas: 477716, pct: 7.6 },
  { id: 'plastico', nombre: 'Plástico', toneladas: 458146, pct: 7.3 },
  { id: 'carton', nombre: 'Cartón', toneladas: 255165, pct: 4.1 },
  { id: 'vidrio', nombre: 'Vidrio', toneladas: 176415, pct: 2.8 },
];

export const REGIONES_2024 = [
  { id: 'costa', nombre: 'Costa', toneladas: 4483421, pct: 71.2, gpc: 0.642, pctOrganico: 55.2 },
  { id: 'sierra', nombre: 'Sierra', toneladas: 1198696, pct: 19.0, gpc: 0.533, pctOrganico: 56.3 },
  { id: 'selva', nombre: 'Selva', toneladas: 614217, pct: 9.8, gpc: 0.616, pctOrganico: 69.5 },
];

export const LIMPIEZA = [
  {
    id: 'nulos',
    titulo: 'Nulos y duplicados',
    antes: '11,310 filas',
    despues: '0 nulos · 0 duplicados',
    detalle: 'No hubo filas que eliminar; se dejó la regla dropna + drop_duplicates por si el MINAM publica una versión con vacíos.',
  },
  {
    id: 'columnas',
    titulo: 'Columnas de control',
    antes: '46 columnas',
    despues: '44 columnas',
    detalle: 'Se eliminaron FECHA_CORTE (fecha de publicación con formatos mezclados) y N_SEC (correlativo).',
  },
  {
    id: 'textos',
    titulo: 'Textos y región natural',
    antes: '"LIMA Y CALLAO" solo en 2023',
    despues: '3 regiones: Costa, Sierra, Selva',
    detalle: 'Se quitaron espacios sobrantes en 16 nombres de distrito y se unificó "LIMA Y CALLAO" (50 distritos en 2023) como Costa.',
  },
  {
    id: 'unidades',
    titulo: 'Normalización 2024',
    antes: 'Composición en %',
    despues: 'Composición en toneladas',
    detalle: 'En 2024 los 33 subtipos venían en porcentaje. Se convirtieron con t = % / 100 × QRESIDUOS_DOM.',
  },
  {
    id: 'ubigeo',
    titulo: 'UBIGEO estandarizado',
    antes: '10101 (número)',
    despues: '"010101" (código)',
    detalle: 'Código INEI de 6 dígitos como texto: no pierde el cero inicial y no se suma como cantidad.',
  },
  {
    id: 'clases',
    titulo: '33 subtipos → 6 clases',
    antes: '33 columnas QRESIDUOS_*',
    despues: '6 clases MINAM',
    detalle: 'Orgánico, Plástico, Cartón, Vidrio, Otros reciclables y No aprovechables, siguiendo la clasificación del MINAM.',
  },
];

export const AGRUPACION = [
  { id: 'organico', nombre: 'Orgánico', subtipos: ['Restos de alimentos', 'Maleza y poda', 'Otros orgánicos'] },
  { id: 'plastico', nombre: 'Plástico', subtipos: ['PET', 'PEAD', 'PEBD', 'PP', 'PS', 'PVC'] },
  { id: 'carton', nombre: 'Cartón', subtipos: ['Cartón blanco', 'Cartón marrón', 'Cartón mixto'] },
  { id: 'vidrio', nombre: 'Vidrio', subtipos: ['Vidrio transparente', 'Vidrio de color', 'Otros vidrios'] },
  {
    id: 'otros_reciclables',
    nombre: 'Otros reciclables',
    subtipos: ['Papel blanco', 'Papel periódico', 'Papel mixto', 'Tetra brik', 'Latas', 'Metales ferrosos', 'Aluminio', 'Otros metales'],
  },
  {
    id: 'no_aprovechable',
    nombre: 'No aprovechables',
    subtipos: [
      'Bolsas plásticas', 'Tecnopor', 'Inertes', 'Textiles', 'Caucho y cuero',
      'Envolturas de snacks', 'Medicamentos', 'Otros no categorizados', 'Sanitarios', 'Pilas',
    ],
  },
];

export const CALIDAD_DATOS = [
  'En 2019–2020 algunos subtipos no aprovechables (pilas, sanitarios, tecnopor) tienen saltos de 10 a 20 veces; el total de la clase sí es coherente, por eso el análisis se hace por clases y los subtipos se miran en 2024.',
  'En 2024, 628 distritos (33%) comparten exactamente la misma GPC (0.45 kg/hab/día): son valores de referencia regionales para distritos sin estudio propio.',
  'QRESIDUOS_DOM = GPC × población urbana × 365 / 1000: la generación domiciliaria se estima solo para la población urbana.',
];

export const JUSTIFICACION_MODELO = {
  desbalance: [
    { id: 'organico', nombre: 'Orgánico', pct: 56.8 },
    { id: 'plastico', nombre: 'Plástico', pct: 7.3 },
    { id: 'carton', nombre: 'Cartón', pct: 4.1 },
    { id: 'vidrio', nombre: 'Vidrio', pct: 2.8 },
  ],
  separacionCritica: [
    { nombre: 'Bolsas plásticas', toneladas: 224300 },
    { nombre: 'Tecnopor', toneladas: 36400 },
  ],
  materialesPrioritarios: [
    { nombre: 'PET (botellas)', toneladas: 176000 },
    { nombre: 'Latas', toneladas: 131000 },
    { nombre: 'Cartón marrón', toneladas: 117000 },
    { nombre: 'Papel blanco', toneladas: 108000 },
    { nombre: 'Vidrio transparente', toneladas: 96000 },
  ],
  conclusiones: [
    'Las clases están desbalanceadas (56.8% orgánico frente a 7.3% plástico): el dataset de imágenes debe tener una cantidad parecida de fotos por clase o usar pesos por clase al entrenar.',
    'Bolsas plásticas y tecnopor son plástico, pero el MINAM los considera no aprovechables: el modelo necesita una clase "No aprovechable" para no mandarlos al contenedor verde.',
    'PET, latas, cartón marrón, papel blanco y vidrio transparente son los reciclables más abundantes: deben tener más ejemplos en el entrenamiento.',
  ],
};

export function buildSummary() {
  return {
    proyecto: {
      nombre: 'EcoClasifica',
      tema: 'Smart City (Sostenibilidad) — Clasificador de residuos sólidos para módulos de reciclaje',
      curso: 'Taller de Desarrollo de Aplicaciones con Machine Learning — SENATI',
    },
    dataset: DATASET,
    notebook: NOTEBOOK,
    kpis: KPIS,
    hallazgos: HALLAZGOS,
    serieAnual: SERIE_ANUAL,
    composicion2024: COMPOSICION_2024,
    regiones2024: REGIONES_2024,
    limpieza: LIMPIEZA,
    agrupacion: AGRUPACION,
    calidadDatos: CALIDAD_DATOS,
    justificacionModelo: JUSTIFICACION_MODELO,
    clases: CLASES.map((clase) => ({ ...clase, contenedor: CONTENEDORES[clase.contenedor] })),
    contenedores: Object.values(CONTENEDORES),
    norma: {
      codigo: 'NTP 900.058:2019',
      nombre: 'Gestión de residuos. Código de colores para el almacenamiento de residuos sólidos',
      entidad: 'INACAL',
      ambito: 'Ámbito municipal',
    },
  };
}
