/**
 * Clases del clasificador (4 + 1) y contenedores según la NTP 900.058:2019
 * (código de colores para el almacenamiento de residuos sólidos, ámbito municipal).
 * Las toneladas y porcentajes son de 2024, calculados en el notebook de la Fase 1
 * a partir del dataset del MINAM (composición convertida de % a toneladas).
 */

export const CONTENEDORES = {
  verde: {
    id: 'verde',
    nombre: 'Verde',
    titulo: 'Aprovechables',
    hex: '#16A34A',
    descripcion: 'Residuos reciclables limpios y secos.',
    ejemplos: ['Botellas y envases de plástico', 'Cartón y papel', 'Botellas y frascos de vidrio', 'Latas y metales', 'Tetra brik'],
  },
  marron: {
    id: 'marron',
    nombre: 'Marrón',
    titulo: 'Orgánicos',
    hex: '#7C4A1E',
    descripcion: 'Residuos biodegradables que pueden convertirse en compost.',
    ejemplos: ['Restos de frutas y verduras', 'Cáscaras de huevo', 'Borra de café e infusiones', 'Restos de poda y maleza'],
  },
  negro: {
    id: 'negro',
    nombre: 'Negro',
    titulo: 'No aprovechables',
    hex: '#1F2937',
    descripcion: 'Residuos que no se pueden reciclar ni compostar y van al relleno sanitario.',
    ejemplos: ['Bolsas plásticas', 'Tecnopor', 'Envolturas de snacks', 'Papel higiénico y pañales', 'Servilletas usadas'],
  },
  rojo: {
    id: 'rojo',
    nombre: 'Rojo',
    titulo: 'Peligrosos',
    hex: '#DC2626',
    descripcion: 'Residuos que requieren manejo especial; no los mezcles con el resto.',
    ejemplos: ['Pilas y baterías', 'Medicamentos vencidos', 'Focos y fluorescentes', 'Envases de aerosoles e insecticidas'],
  },
};

export const CLASES = [
  {
    id: 'plastico',
    nombre: 'Plástico',
    contenedor: 'verde',
    descripcion: 'Plásticos reciclables: PET, PEAD, PEBD, PP, PS y PVC.',
    ejemplos: ['Botellas PET de agua y gaseosa', 'Envases de yogur, shampoo o detergente (PEAD)', 'Tapas y táperes de PP', 'Film de embalaje limpio (PEBD)'],
    consejos: [
      'Vacía y enjuaga el envase.',
      'Aplasta las botellas PET para ahorrar espacio.',
      'Retira restos de comida: el plástico sucio contamina el lote.',
      'Las bolsas plásticas y el tecnopor NO van aquí.',
    ],
    recomendacion: 'Enjuaga y aplasta el envase PET antes de depositarlo en el contenedor verde.',
    toneladas2024: 458146,
    pct2024: 7.3,
  },
  {
    id: 'carton',
    nombre: 'Cartón',
    contenedor: 'verde',
    descripcion: 'Cartón blanco, marrón y mixto.',
    ejemplos: ['Cajas de cartón marrón', 'Cajas de cereal o de zapatos', 'Tubos de papel higiénico', 'Empaques de delivery limpios'],
    consejos: [
      'Desarma y aplana las cajas.',
      'Mantenlo seco: el cartón mojado o con grasa ya no se recicla.',
      'Retira cintas adhesivas y grapas si puedes.',
      'Una caja de pizza con grasa va al contenedor negro.',
    ],
    recomendacion: 'Desarma y aplana la caja; si está mojada o con grasa, va al contenedor negro.',
    toneladas2024: 255165,
    pct2024: 4.1,
  },
  {
    id: 'vidrio',
    nombre: 'Vidrio',
    contenedor: 'verde',
    descripcion: 'Vidrio de envases: transparente, de color y otros.',
    ejemplos: ['Botellas de vidrio', 'Frascos de mermelada o conservas', 'Envases de perfume vacíos'],
    consejos: [
      'Vacía y enjuaga el envase.',
      'Retira tapas metálicas o de plástico.',
      'Espejos, focos, vidrio de ventana y cerámica no son vidrio de envase.',
      'Si está roto, envuélvelo en papel para evitar cortes.',
    ],
    recomendacion: 'Enjuaga los envases y retira las tapas; si el vidrio está roto, envuélvelo en papel antes de depositarlo en el contenedor verde.',
    toneladas2024: 176415,
    pct2024: 2.8,
  },
  {
    id: 'organico',
    nombre: 'Orgánico',
    contenedor: 'marron',
    descripcion: 'Restos de alimentos, maleza y otros orgánicos compostables.',
    ejemplos: ['Cáscaras de frutas y verduras', 'Cáscaras de huevo', 'Borra de café', 'Restos de poda'],
    consejos: [
      'Sepáralo sin bolsa plástica: usa un balde o una bolsa compostable.',
      'Escurre los líquidos antes de desecharlo.',
      'Es materia prima para compost y biohuertos municipales.',
      'Consulta a tu municipio si recibe restos de carne y huesos.',
    ],
    recomendacion: 'Deposítalo en el contenedor marrón, sin bolsa plástica: es materia prima para compost.',
    toneladas2024: 3567803,
    pct2024: 56.8,
  },
  {
    id: 'no_aprovechable',
    nombre: 'No aprovechable',
    contenedor: 'negro',
    descripcion: 'Lo que el MINAM no considera aprovechable: bolsas plásticas, tecnopor, sanitarios, envolturas, etc.',
    ejemplos: ['Bolsas plásticas', 'Tecnopor (vasos, platos, bandejas)', 'Envolturas de snacks', 'Papel higiénico, pañales y servilletas'],
    consejos: [
      'Bolsas plásticas y tecnopor van aquí aunque sean plástico.',
      'Pilas y medicamentos son peligrosos: llévalos a un punto de acopio (contenedor rojo).',
      'Reduce: usa bolsas reutilizables y evita el tecnopor.',
      'Envuelve el vidrio roto o los objetos cortantes.',
    ],
    recomendacion: 'Las bolsas plásticas y el tecnopor van en el contenedor negro de no aprovechables.',
    toneladas2024: 1347224,
    pct2024: 21.4,
  },
];

export const CLASS_IDS = CLASES.map((clase) => clase.id);
