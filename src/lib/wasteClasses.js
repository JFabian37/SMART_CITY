import { Apple, CupSoda, Layers, Package, Trash2, Wine } from 'lucide-react';

/**
 * Presentación de cada clase: color (igual al notebook), tinta para texto
 * con contraste AA sobre el fondo suave, e ícono.
 */
export const CLASS_ORDER = ['plastico', 'carton', 'vidrio', 'organico', 'no_aprovechable'];

export const CLASS_STYLE = {
  plastico: { label: 'Plástico', color: '#2a78d6', ink: '#1d5fae', soft: '#eaf2fc', icon: CupSoda },
  carton: { label: 'Cartón', color: '#eb6834', ink: '#a8411a', soft: '#fdf0ea', icon: Package },
  vidrio: { label: 'Vidrio', color: '#1baf7a', ink: '#0d7350', soft: '#e7f7f0', icon: Wine },
  organico: { label: 'Orgánico', color: '#008300', ink: '#006b00', soft: '#e6f4e6', icon: Apple },
  no_aprovechable: { label: 'No aprovechable', color: '#898781', ink: '#57534e', soft: '#f2f2f0', icon: Trash2 },
  otros_reciclables: { label: 'Otros reciclables', color: '#6250d6', ink: '#4a3bb0', soft: '#efedfb', icon: Layers },
};

export const FALLBACK_STYLE = { label: 'Otra clase', color: '#64748b', ink: '#475569', soft: '#f1f5f9', icon: Layers };

export const classStyle = (id) => CLASS_STYLE[id] ?? FALLBACK_STYLE;

/** Contenedores según NTP 900.058:2019 (ámbito municipal). */
export const BIN_STYLE = {
  verde: { label: 'Verde', hex: '#16a34a', ink: '#15803d', soft: '#dcfce7' },
  marron: { label: 'Marrón', hex: '#7c4a1e', ink: '#7c4a1e', soft: '#f3e8dc' },
  negro: { label: 'Negro', hex: '#1f2937', ink: '#1f2937', soft: '#e5e7eb' },
  rojo: { label: 'Rojo', hex: '#dc2626', ink: '#b91c1c', soft: '#fee2e2' },
};

/** Contenedor de cada clase del clasificador (respaldo si /api/summary no cargó). */
export const CLASS_BIN = {
  plastico: 'verde',
  carton: 'verde',
  vidrio: 'verde',
  organico: 'marron',
  no_aprovechable: 'negro',
};

export const BIN_TITLE = { verde: 'Aprovechables', marron: 'Orgánicos', negro: 'No aprovechables', rojo: 'Peligrosos' };

export const formatPct = (p) => `${(p * 100).toFixed(p >= 0.995 || p < 0.001 ? 0 : 1)}%`;

export function timeAgo(iso) {
  const seconds = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' });
  const abs = Math.abs(seconds);
  if (abs < 60) return 'hace un momento';
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), 'hour');
  return rtf.format(Math.round(seconds / 86400), 'day');
}

export const formatTons =(t) => new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 }).format(t);
