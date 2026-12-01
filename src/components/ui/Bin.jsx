/** Contenedor de residuos dibujado en SVG, del color indicado por la NTP 900.058. */
export default function Bin({ color, className = 'size-14', label }) {
  return (
    <svg viewBox="0 0 64 72" className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <rect x="22" y="2" width="20" height="6" rx="3" fill={color} opacity="0.7" />
      <rect x="6" y="8" width="52" height="10" rx="4" fill={color} />
      <path d="M10 22h44l-4.2 42.4A6 6 0 0 1 43.8 70H20.2a6 6 0 0 1-6-5.6L10 22z" fill={color} />
      <path d="M10 22h44l-.6 6H10.6z" fill="#000" opacity="0.15" />
      <g stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.55">
        <path d="M24 32l1.5 28" />
        <path d="M32 32v28" />
        <path d="M40 32l-1.5 28" />
      </g>
    </svg>
  );
}
