import ClassifierSection from '../components/classifier/ClassifierSection';

// Parte 4 · Clasificador IA
export const section = { id: 'clasificador', label: 'Clasificador IA', badge: 'IA', order: 10 };

export default function ClasificadorSection({ summary }) {
  return <ClassifierSection summary={summary} />;
}
