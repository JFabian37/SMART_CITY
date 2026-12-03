import GuideSection from '../components/layout/GuideSection';

// Parte 3 · Guía de reciclaje (NTP 900.058)
export const section = { id: 'guia', label: 'Guía de reciclaje', order: 40 };

export default function GuiaSection({ summary }) {
  return <GuideSection summary={summary} />;
}
