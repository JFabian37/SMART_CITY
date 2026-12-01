import Hero from '../components/layout/Hero';

// Parte 1 · Inicio: hero, KPIs 2024 y resumen del problema
export const section = { id: 'inicio', label: 'Inicio', order: 0 };

export default function InicioSection({ summary, sections }) {
  return <Hero summary={summary} sections={sections} />;
}
