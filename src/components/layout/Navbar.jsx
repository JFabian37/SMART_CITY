import { useEffect, useState } from 'react';
import { Leaf, Lock, Menu, X } from 'lucide-react';
import { PROJECT } from '../../config/project';

function NavLink({ item, active, onNavigate, mobile = false }) {
  if (item.disabled) {
    return (
      <span
        aria-disabled="true"
        title="Disponible en la siguiente fase del proyecto"
        className={`flex cursor-not-allowed items-center gap-2 rounded-lg text-sm font-medium text-slate-400 ${
          mobile ? 'px-3 py-3' : 'px-3 py-2'
        }`}
      >
        <Lock className="size-3.5" aria-hidden="true" />
        {item.label}
        {item.badge && (
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
            {item.badge}
          </span>
        )}
      </span>
    );
  }

  return (
    <a
      href={`#${item.id}`}
      onClick={onNavigate}
      aria-current={active ? 'true' : undefined}
      className={`relative flex items-center gap-2 rounded-lg text-sm font-medium transition-colors ${
        mobile ? 'px-3 py-3' : 'px-3 py-2'
      } ${active ? 'bg-teal-50 text-teal-800' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
    >
      {item.label}
      {item.badge && (
        <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-emerald-800 uppercase">
          {item.badge}
        </span>
      )}
    </a>
  );
}

export default function Navbar({ items, active }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-200 ${
        scrolled || open
          ? 'border-slate-200/80 bg-white/90 shadow-[0_1px_12px_rgba(15,23,42,0.06)] backdrop-blur-md'
          : 'border-transparent bg-white/60 backdrop-blur-sm'
      }`}
    >
      <nav aria-label="Principal" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#inicio" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="grid size-9 place-items-center rounded-xl bg-teal-700 text-white shadow-sm shadow-teal-700/30">
            <Leaf className="size-5" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-base font-bold text-ink">{PROJECT.nombre}</span>
            <span className="block text-[11px] font-medium tracking-wide text-teal-700">{PROJECT.lema}</span>
          </span>
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {items.map((item) => (
            <NavLink key={item.id} item={item} active={active === item.id} />
          ))}
        </div>

        <button
          type="button"
          className="btn-ghost -mr-2 px-2.5 lg:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {open && (
        <div id="menu-movil" className="animate-fade-in border-t border-slate-200 bg-white px-4 pt-2 pb-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {items.map((item) => (
              <NavLink key={item.id} item={item} active={active === item.id} onNavigate={() => setOpen(false)} mobile />
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
