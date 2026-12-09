import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bot, CalendarDays, Clock, Home, Menu, PlayCircle, Search, ShoppingBag, ShoppingCart, Ticket, UserRound, X } from 'lucide-react';
import { useAuth } from '../features/account/auth.jsx';
import { useCart } from '../features/store/cart.jsx';
import { useSeatLock } from '../features/multileague/SeatLockContext.jsx';
import { SNAPSHOT, formatDay } from '../features/games/games.js';

const NAV = [
  { to: '/partidos', label: 'Partidos' },
  { to: '/posiciones', label: 'Posiciones' },
  { to: '/equipos', label: 'Equipos' },
  { to: '/ligas', label: 'Ligas 2026' },
  { to: '/boletas', label: 'Boletas' },
  { to: '/videos', label: 'Videos' },
  { to: '/tienda', label: 'Tienda' },
  { to: '/estadios', label: 'Estadios' },
  { to: '/planes', label: 'Planes' },
];
const ALL_MENU = [
  { to: '/', label: 'Inicio', end: true },
  ...NAV,
  { to: '/streaming', label: 'Streaming HLS' },
  { to: '/ecosistema', label: 'Ecosistema' },
];
const MOBILE = [
  { to: '/', label: 'Inicio', icon: Home, end: true },
  { to: '/partidos', label: 'Partidos', icon: CalendarDays },
  { to: '/boletas', label: 'Boletas', icon: Ticket },
  { to: '/videos', label: 'Videos', icon: PlayCircle },
  { to: '/tienda', label: 'Tienda', icon: ShoppingBag },
];

function SearchBox({ className = '' }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  return (
    <form role="search" className={`relative ${className}`} onSubmit={(e) => { e.preventDefault(); navigate(`/buscar?q=${encodeURIComponent(q.trim())}`); }}>
      <label htmlFor="site-search" className="sr-only">Buscar</label>
      <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
      <input id="site-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar equipo, partido o producto" className="h-11 w-full rounded-full border border-edge bg-dugout pl-10 pr-4 text-sm placeholder:text-faint" />
    </form>
  );
}

export default function Layout() {
  const { count } = useCart();
  const { user } = useAuth();
  const { lockSecondsLeft, lockedSeatsCount, openAI, openCombinedCart } = useSeatLock();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [pathname]);

  const lockTimer = lockSecondsLeft > 0
    ? `${String(Math.floor(lockSecondsLeft / 60)).padStart(2, '0')}:${String(lockSecondsLeft % 60).padStart(2, '0')}`
    : null;

  return (
    <div className="min-h-screen pb-24 xl:pb-0 print:min-h-0 print:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-flag focus:px-4 focus:py-2">Saltar al contenido</a>
      <header className="sticky top-0 z-40 print:hidden border-b border-line bg-night/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú de navegación'}
            aria-expanded={menuOpen}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-edge text-chalk hover:border-muted xl:hidden"
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
          <Link to="/" className="font-display text-2xl font-extrabold uppercase tracking-wide">Quisqueya<span className="text-red">Sport</span></Link>
          <nav aria-label="Principal" className="hidden flex-1 gap-0.5 xl:flex">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => `rounded-full px-2.5 py-2 text-sm font-semibold whitespace-nowrap ${isActive ? 'bg-line text-chalk' : 'text-muted hover:text-chalk'}`}>{n.label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <SearchBox className="hidden w-52 md:block xl:w-40" />
            <button
              type="button"
              onClick={openAI}
              aria-label="Abrir Asistente IA"
              className="flex h-11 items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-600/15 px-3.5 text-sm font-semibold text-blue-200 transition hover:bg-blue-600/25"
            >
              <Bot size={18} aria-hidden="true" className="text-blue-400" />
              <span className="hidden lg:inline">IA</span>
            </button>
            {lockTimer && (
              <button
                type="button"
                onClick={openCombinedCart}
                aria-label={`Reserva activa de ${lockedSeatsCount} boletas, tiempo restante ${lockTimer}`}
                className="flex h-11 items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 text-xs font-bold text-amber-300 transition hover:bg-amber-500/25"
              >
                <Clock size={15} aria-hidden="true" />
                <span className="font-mono">{lockTimer}</span>
                <span>({lockedSeatsCount})</span>
              </button>
            )}
            <Link to={user ? '/cuenta' : '/ingresar'} aria-label={user ? `Mi cuenta, ${user.name}` : 'Ingresar'} className="flex h-11 items-center gap-2 rounded-full border border-edge px-3.5 text-sm font-semibold hover:border-muted">
              <UserRound size={18} aria-hidden="true" /><span className="hidden sm:inline">{user ? user.name.split(' ')[0] : 'Ingresar'}</span>
            </Link>
            <Link to="/carrito" aria-label={`Carrito, ${count} artículos`} className="flex h-11 min-w-11 items-center gap-1.5 rounded-full bg-red px-3.5 text-sm font-bold text-white">
              <ShoppingCart size={18} aria-hidden="true" />{count}
            </Link>
          </div>
          <SearchBox className="w-full md:hidden" />
        </div>
        {menuOpen && (
          <nav aria-label="Menú completo" className="border-t border-line bg-night/95 px-4 py-3 xl:hidden">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {ALL_MENU.map((n) => (
                <NavLink
                  key={n.to}
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      isActive ? 'bg-line text-chalk' : 'bg-dugout/60 text-muted hover:bg-dugout hover:text-chalk'
                    }`
                  }
                >
                  {n.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main id="main" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 print:max-w-none print:p-0"><Outlet /></main>

      <footer className="border-t border-line print:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 px-4 py-8 text-sm text-muted sm:px-6">
          <span>© 2026 Quisqueya Sport · Datos LIDOM: <a className="underline" href={SNAPSHOT.source} target="_blank" rel="noreferrer">pelotainvernal.com</a> ({formatDay(SNAPSHOT.fetchedAt)})</span>
          <nav aria-label="Pie" className="flex flex-wrap gap-4">
            <Link to="/posiciones" className="hover:text-chalk">Posiciones LIDOM</Link>
            <Link to="/ligas" className="hover:text-chalk">Centro Multi-Liga</Link>
            <Link to="/boletas" className="hover:text-chalk">Boletería</Link>
            <Link to="/streaming" className="hover:text-chalk">Streaming HLS</Link>
            <Link to="/planes" className="hover:text-chalk">Planes</Link>
            <Link to="/ecosistema" className="hover:text-chalk">Ecosistema</Link>
            <Link to="/estadios" className="hover:text-chalk">Estadios</Link>
          </nav>
        </div>
      </footer>

      <nav aria-label="Navegación móvil" className="print:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-night/95 backdrop-blur-xl xl:hidden">
        {MOBILE.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${isActive ? 'text-red' : 'text-muted'}`}>
            <Icon size={20} aria-hidden="true" />{label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
