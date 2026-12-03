import MethodologySection from '../components/layout/MethodologySection';

// Parte 3 · Metodología y dataset
export const section = { id: 'metodologia', label: 'Metodología', order: 30 };

export default function MetodologiaSection({ summary }) {
  return <MethodologySection summary={summary} />;
}
