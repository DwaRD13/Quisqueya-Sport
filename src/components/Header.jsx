import React from 'react';
import {
  Sparkles,
  ShoppingCart,
  Clock,
  ChevronDown,
  Bot,
  Briefcase,
} from 'lucide-react';
import LeagueSelector from './LeagueSelector';
import TeamLogo from './TeamLogo';

export default function Header({
  activeView,
  onNavigate,
  activeLeague,
  onLeagueChange,
  selectedTeam,
  onOpenTeamModal,
  onOpenCart,
  onOpenAI,
  totalCartCount,
  lockSecondsLeft,
}) {
  const navItems = [
    { id: 'home', label: 'Inicio' },
    { id: 'tickets', label: 'Boletas' },
    { id: 'store', label: 'Tienda Oficial' },
    { id: 'sports', label: 'Deportes y Stats' },
    { id: 'streaming', label: 'Streaming' },
    { id: 'plans', label: 'Planes' },
  ];

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0f141c]/95 backdrop-blur-xl border-b border-slate-800/80">
      {/* Nivel 1: Navegación Principal */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-6">
          <button
            onClick={() => {
              onNavigate('home');
              onLeagueChange('all');
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-red-600 flex items-center justify-center font-condensed font-bold text-lg text-white shadow-md">
              QS
            </div>
            <div className="leading-tight">
              <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white">
                Quisqueya
              </span>
              <span className="font-extrabold text-lg sm:text-xl tracking-tight text-blue-400">
                Sport
              </span>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-5">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`text-sm transition ${
                    isActive
                      ? 'font-bold text-white border-b-2 border-blue-500 py-1'
                      : 'font-medium text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Acciones Derecha */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Botón Asistente IA */}
          <button
            onClick={onOpenAI}
            className="px-3 py-1.5 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/40 text-blue-300 text-xs font-bold flex items-center gap-1.5 transition"
            title="Asistente Inteligente de Compra de Boletas"
          >
            <Bot className="w-4 h-4 text-blue-400" />
            <span className="hidden sm:inline">Asistente IA</span>
          </button>

          {/* Carrito Combinado + Indicador de Bloqueo de Asientos */}
          <button
            onClick={onOpenCart}
            className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-bold flex items-center gap-2 transition"
          >
            <ShoppingCart className="w-4 h-4 text-emerald-400" />
            {lockSecondsLeft > 0 && (
              <span
                className={`font-mono text-[11px] px-1.5 py-0.5 rounded flex items-center gap-1 ${
                  lockSecondsLeft < 120
                    ? 'bg-red-600 text-white animate-pulse'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                <Clock className="w-3 h-3" />
                {formatTimer(lockSecondsLeft)}
              </span>
            )}
            <span className="hidden md:inline">Carrito</span>
            <span className="px-1.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-extrabold">
              {totalCartCount}
            </span>
          </button>

          {/* Caso de Negocio / Ecosistema (preservado) */}
          <button
            onClick={() => onNavigate('case')}
            className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
              activeView === 'case'
                ? 'bg-red-600/20 border-red-500 text-red-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
            title="Ecosistema y Caso de Negocio (6 Pilares)"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Ecosistema</span>
          </button>

          {/* Selector Mi Equipo */}
          <button
            onClick={onOpenTeamModal}
            className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 transition"
            title="Cambiar tu equipo favorito"
          >
            <TeamLogo team={selectedTeam} size="xs" />
            <div className="text-left hidden sm:block">
              <div className="text-[10px] text-slate-400 leading-none">Mi Equipo</div>
              <div className="text-xs font-bold text-white leading-tight">
                {selectedTeam?.shortName}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Nivel 2: Selector Dinámico de Ligas */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-2 border-t border-slate-800/70 flex items-center justify-between gap-4">
        <LeagueSelector activeLeague={activeLeague} onChange={onLeagueChange} />
        <div className="hidden xl:flex items-center gap-2 text-xs text-slate-400 shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>
            Datos demostrativos activos •{' '}
            <strong className="text-slate-200">{selectedTeam?.name}</strong>
          </span>
        </div>
      </div>
    </header>
  );
}
