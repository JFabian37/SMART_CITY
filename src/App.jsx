import Footer from './components/layout/Footer';
import Navbar from './components/layout/Navbar';
import { useActiveSection } from './hooks/useActiveSection';
import { useApi } from './hooks/useApi';
import { api } from './lib/api';

/**
 * Arquitectura modular: cada archivo de src/sections/ es una sección de la página.
 * Exporta `section` ({ id, label, order, badge? }) y su componente por defecto.
 * Para agregar una sección nueva basta con crear el archivo: aparece sola en la
 * página y en el navbar, sin tocar este componente.
 */
const modules = import.meta.glob('./sections/*.jsx', { eager: true });

const SECTIONS = Object.values(modules)
  .filter((mod) => mod.section?.id && mod.default)
  .map((mod) => ({ ...mod.section, Component: mod.default }))
  .sort((a, b) => a.order - b.order);

const SECTION_IDS = SECTIONS.map((s) => s.id);

export default function App() {
  const summary = useApi(api.summary);
  const active = useActiveSection(SECTION_IDS);

  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg"
      >
        Saltar al contenido
      </a>
      <Navbar items={SECTIONS} active={active} />
      <main id="contenido">
        {SECTIONS.map(({ id, Component }) => (
          <Component key={id} summary={summary} sections={SECTIONS} />
        ))}
      </main>
      <Footer />
    </>
  );
}
