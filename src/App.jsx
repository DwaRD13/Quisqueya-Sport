import React, { useState, useMemo, useEffect } from 'react';
import {
  Play,
  Ticket,
  ChevronRight,
  Sparkles,
  ShieldCheck,
  Eye,
  Plus,
  Check,
  MapPin,
  Bot,
  Trophy,
} from 'lucide-react';
import {
  LEAGUES,
  TEAMS,
  GAMES,
  VENUES,
  STORE_PRODUCTS,
  STANDINGS_BY_LEAGUE,
} from './data/sportsCatalog';
import { SUBSCRIPTION_PLANS } from './data/mockData';
import { useLeagueFilter } from './hooks/useLeagueFilter';
import Header from './components/Header';
import TeamLogo from './components/TeamLogo';
import ProductVisual from './components/ProductVisual';
import TeamProfileModal from './components/TeamProfileModal';
import TeamProfileView from './components/TeamProfileView';
import SportsHubView from './components/SportsHubView';
import TicketingView from './components/TicketingView';
import StoreView from './components/StoreView';
import StreamingHubView from './components/StreamingHubView';
import CombinedCartModal from './components/CombinedCartModal';
import AIAssistantDrawer from './components/AIAssistantDrawer';
import LiveStreamModal from './components/LiveStreamModal';
import BusinessCaseView from './components/BusinessCaseView';

export default function App() {
  // Navegación principal y Selector Dinámico de Ligas (sincronizado con ?league=)
  const [activeView, setActiveView] = useState('home'); // 'home' | 'tickets' | 'store' | 'sports' | 'team-profile' | 'streaming' | 'plans' | 'case'
  const { league: activeLeague, setLeague: setActiveLeague } = useLeagueFilter();

  // Equipo favorito y perfil de equipo abierto
  const [selectedTeamId, setSelectedTeamId] = useState('aguilas');
  const [profileTeamId, setProfileTeamId] = useState(null);
  const [ticketGame, setTicketGame] = useState(null);
  const [streamGame, setStreamGame] = useState(GAMES[0]);
  const [userPlan, setUserPlan] = useState('vip');

  // Modales y Drawers
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isStreamModalOpen, setIsStreamModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);

  // Carrito Combinado: Reserva temporal de boletas (10 min) + Mercancía Oficial
  const [reservation, setReservation] = useState(null);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);
  const [merchCart, setMerchCart] = useState([
    {
      cartKey: 'merch-aguilas-jersey-L',
      id: 'merch-aguilas-jersey',
      name: 'Jersey Oficial Águilas Cibaeñas 2026 (Amarilla #22)',
      price: 3450,
      size: 'L',
      qty: 1,
    },
  ]);

  // Temporizador regresivo del bloqueo temporal de asientos (liberación automática al expirar)
  useEffect(() => {
    if (!reservation || reservation.status !== 'active') {
      setLockSecondsLeft(0);
      return;
    }
    const updateRemaining = () => {
      const diff = Math.max(0, Math.floor((reservation.expiresAt - Date.now()) / 1000));
      setLockSecondsLeft(diff);
      if (diff === 0) {
        setReservation((prev) => (prev ? { ...prev, status: 'expired' } : null));
      }
    };
    updateRemaining();
    const interval = setInterval(updateRemaining, 1000);
    return () => clearInterval(interval);
  }, [reservation]);

  const selectedTeam = useMemo(
    () => TEAMS.find((t) => t.id === selectedTeamId) || TEAMS[0],
    [selectedTeamId]
  );

  const profileTeam = useMemo(
    () => TEAMS.find((t) => t.id === profileTeamId) || null,
    [profileTeamId]
  );

  const currentLeagueObj = useMemo(
    () => LEAGUES.find((l) => l.id === activeLeague) || LEAGUES[0],
    [activeLeague]
  );

  // Contenido filtrado dinámicamente por el Selector de Ligas
  const filteredGames = useMemo(
    () => (activeLeague === 'all' ? GAMES : GAMES.filter((g) => g.league === activeLeague)),
    [activeLeague]
  );

  const filteredTeams = useMemo(
    () => (activeLeague === 'all' ? TEAMS : TEAMS.filter((t) => t.league === activeLeague)),
    [activeLeague]
  );

  const filteredProducts = useMemo(
    () =>
      activeLeague === 'all'
        ? STORE_PRODUCTS
        : STORE_PRODUCTS.filter((p) => p.league === activeLeague),
    [activeLeague]
  );

  const filteredVenues = useMemo(
    () => (activeLeague === 'all' ? VENUES : VENUES.filter((v) => v.league === activeLeague)),
    [activeLeague]
  );

  const heroGame = useMemo(() => {
    const liveMatch = filteredGames.find((g) => g.status === 'live');
    return liveMatch || filteredGames[0] || GAMES[0];
  }, [filteredGames]);

  const totalCartCount =
    merchCart.reduce((acc, i) => acc + i.qty, 0) +
    (reservation && lockSecondsLeft > 0 ? reservation.seats.length : 0);

  // Acciones de dominio
  const handleAddMerch = (product, size = 'M') => {
    const cartKey = `${product.id}-${size}`;
    setMerchCart((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) => (i.cartKey === cartKey ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          cartKey,
          id: product.id,
          name: product.name,
          price: product.price,
          size,
          qty: 1,
        },
      ];
    });
  };

  const handleRemoveMerch = (cartKey) => {
    setMerchCart((prev) => prev.filter((i) => i.cartKey !== cartKey));
  };

  const handleLockConfirmed = (newReservation) => {
    setReservation(newReservation);
    setIsCartOpen(true);
  };

  const handleOpenSeatMap = (game) => {
    setTicketGame(game);
    setActiveView('tickets');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTeamProfile = (teamId) => {
    setProfileTeamId(teamId);
    setActiveView('team-profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayGame = (game) => {
    setStreamGame(game);
    setIsStreamModalOpen(true);
  };

  const handleCompleteOrder = () => {
    setReservation(null);
    setMerchCart([]);
  };

  const mobileNav = [
    { id: 'home', label: 'Inicio' },
    { id: 'tickets', label: 'Boletas' },
    { id: 'store', label: 'Tienda' },
    { id: 'sports', label: 'Deportes' },
    { id: 'streaming', label: 'Video' },
  ];

  // Tabla compacta en inicio (sin mezclar disciplinas en TODAS)
  const previewStandingsKey = activeLeague === 'all' ? 'lidom' : activeLeague;
  const previewStandings = STANDINGS_BY_LEAGUE[previewStandingsKey];

  return (
    <div className="min-h-screen bg-[#0f141c] text-slate-100 font-sans pb-24 lg:pb-16">
      <Header
        activeView={activeView}
        onNavigate={(view) => {
          if (view !== 'tickets') setTicketGame(null);
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        activeLeague={activeLeague}
        onLeagueChange={(lg) => setActiveLeague(lg)}
        selectedTeam={selectedTeam}
        onOpenTeamModal={() => setIsTeamModalOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAI={() => setIsAIOpen(true)}
        totalCartCount={totalCartCount}
        lockSecondsLeft={lockSecondsLeft}
      />

      {/* ==================== VISTA 1: INICIO MULTIDEPORTE ==================== */}
      {activeView === 'home' && (
        <div className="space-y-12">
          {/* HERO BANNER DINÁMICO SEGÚN LIGA ACTIVA */}
          <section className="relative w-full min-h-[460px] lg:min-h-[520px] flex items-end overflow-hidden border-b border-slate-800">
            <img
              src={heroGame.backdropImage}
              alt={heroGame.title}
              className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0f141c] via-[#0f141c]/85 to-[#0f141c]/25" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f141c] via-[#0f141c]/30 to-transparent" />

            <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-10 pt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold uppercase ${
                      heroGame.status === 'live'
                        ? 'bg-red-600 text-white shadow'
                        : 'bg-blue-600 text-white'
                    }`}
                  >
                    {heroGame.status === 'live' && (
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    )}
                    {heroGame.statusLabel}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-blue-500/20 border border-blue-400/30 text-xs font-bold text-blue-300">
                    {heroGame.leagueLabel}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-500/30 text-[11px] font-bold text-amber-300">
                    Datos Demostrativos
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                  {heroGame.title}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                  {heroGame.subtitle} •{' '}
                  <span className="text-emerald-400 font-semibold">{heroGame.venue}</span>
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {heroGame.ticketSalesStatus === 'open' && (
                    <button
                      onClick={() => handleOpenSeatMap(heroGame)}
                      className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-600/25 transition"
                    >
                      <Ticket className="w-4 h-4" />
                      Comprar Boletas (Mapa de Asientos)
                    </button>
                  )}
                  <button
                    onClick={() => handlePlayGame(heroGame)}
                    className="px-5 py-3 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700 text-white font-bold text-sm flex items-center gap-2 transition"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    Ver Transmisión / Hub Video
                  </button>
                  <button
                    onClick={() => setIsAIOpen(true)}
                    className="px-4 py-3 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/40 text-blue-200 font-bold text-sm flex items-center gap-2 transition"
                  >
                    <Bot className="w-4 h-4 text-blue-400" />
                    Pedir al Asistente IA
                  </button>
                </div>
              </div>

              {/* Tarjeta Mi Equipo */}
              <div className="lg:col-span-4">
                <div className="rounded-2xl bg-[#151e2b]/95 backdrop-blur-xl border border-slate-700/80 p-5 space-y-3.5 shadow-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <TeamLogo team={selectedTeam} size="md" />
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-amber-400 font-bold">
                          Tu Equipo Favorito
                        </div>
                        <div className="text-sm font-bold text-white">{selectedTeam.name}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsTeamModalOpen(true)}
                      className="text-xs text-blue-400 hover:underline font-semibold"
                    >
                      Cambiar
                    </button>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {selectedTeam.promoMessage}
                  </p>
                  <button
                    onClick={() => handleOpenTeamProfile(selectedTeam.id)}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition"
                  >
                    Ver Perfil Completo de {selectedTeam.shortName}
                    <ChevronRight className="w-4 h-4 text-blue-400" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
            {/* BLOQUE 1: CARTELERA DE PARTIDOS Y BOLETAS */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">
                    Partidos Destacados y Boletas ({currentLeagueObj.name})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Compra entradas con mapa interactivo o abre la transmisión en vivo
                  </p>
                </div>
                <button
                  onClick={() => setActiveView('tickets')}
                  className="text-xs font-bold text-blue-400 hover:underline flex items-center gap-1"
                >
                  Ver toda la boletería <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredGames.slice(0, 4).map((g) => (
                  <div
                    key={g.id}
                    className="sport-card-hover rounded-xl overflow-hidden bg-[#151e2b] border border-slate-800 hover:border-slate-600 flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-video overflow-hidden">
                        <img
                          src={g.thumbImage}
                          alt={g.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#151e2b] via-black/25 to-black/40" />
                        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              g.status === 'live'
                                ? 'bg-red-600 text-white'
                                : g.status === 'postponed_rain'
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-950/85 text-slate-200'
                            }`}
                          >
                            {g.status === 'live' ? 'EN VIVO' : g.dateLabel}
                          </span>
                          {g.status === 'live' && (
                            <span className="px-2 py-0.5 rounded bg-slate-950/80 text-[10px] text-slate-200 flex items-center gap-1">
                              <Eye className="w-3 h-3 text-red-400" /> {g.viewers}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="p-3.5 space-y-1">
                        <div className="text-[10px] font-bold uppercase text-blue-400">
                          {g.leagueLabel}
                        </div>
                        <h3 className="font-bold text-sm text-white line-clamp-1">{g.title}</h3>
                        <p className="text-[11px] text-slate-400 truncate">{g.venue}</p>
                      </div>
                    </div>
                    <div className="px-3.5 pb-3.5 flex items-center gap-2">
                      {g.ticketSalesStatus === 'open' ? (
                        <button
                          onClick={() => handleOpenSeatMap(g)}
                          className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1"
                        >
                          <Ticket className="w-3.5 h-3.5" /> Boletas
                        </button>
                      ) : (
                        <span className="flex-1 py-2 text-center rounded-lg bg-slate-900 text-[11px] text-amber-400 font-semibold">
                          {g.statusLabel}
                        </span>
                      )}
                      {g.status === 'live' && (
                        <button
                          onClick={() => handlePlayGame(g)}
                          className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
                          title="Ver en vivo"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* BLOQUE 2: EQUIPOS Y SELECCIONES FILTRADOS */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">
                    Equipos y Selecciones ({filteredTeams.length})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Haz clic en cualquier equipo para abrir su perfil completo con sede, calendario, posiciones y tienda
                  </p>
                </div>
                <button
                  onClick={() => setActiveView('sports')}
                  className="text-xs font-bold text-blue-400 hover:underline flex items-center gap-1"
                >
                  Directorio y Posiciones <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-stretch gap-3.5 overflow-x-auto no-scrollbar pb-2">
                {filteredTeams.map((team) => (
                  <div
                    key={team.id}
                    onClick={() => handleOpenTeamProfile(team.id)}
                    className="sport-card-hover shrink-0 w-64 rounded-xl bg-[#151e2b] border border-slate-800 hover:border-blue-500/60 p-4 cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <TeamLogo team={team} size="md" />
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase text-blue-400">
                          {team.leagueName}
                        </div>
                        <h3 className="font-bold text-sm text-white truncate">{team.name}</h3>
                        <p className="text-[11px] text-slate-400 truncate">{team.city}</p>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-400 truncate pr-2">{team.stadium}</span>
                      <span className="font-mono font-bold text-emerald-400 shrink-0">
                        {team.record}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* BLOQUE 3: TIENDA OFICIAL + POSICIONES COMPACTAS */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-white">
                    Mercancía Oficial ({currentLeagueObj.shortLabel})
                  </h2>
                  <button
                    onClick={() => setActiveView('store')}
                    className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    Ir a la Tienda <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredProducts.slice(0, 4).map((prod) => (
                    <div
                      key={prod.id}
                      className="rounded-xl overflow-hidden bg-[#151e2b] border border-slate-800 flex flex-col justify-between"
                    >
                      <div>
                        <ProductVisual item={prod} className="h-36" />
                        <div className="p-3.5">
                          <div className="text-[10px] font-bold uppercase text-blue-400">
                            {prod.categoryLabel}
                          </div>
                          <h3 className="text-xs font-bold text-white line-clamp-1 mt-0.5">
                            {prod.name}
                          </h3>
                        </div>
                      </div>
                      <div className="px-3.5 pb-3.5 flex items-center justify-between">
                        <span className="font-mono font-extrabold text-sm text-white">
                          RD$ {prod.price.toLocaleString()}
                        </span>
                        <button
                          onClick={() => handleAddMerch(prod, prod.sizes[0])}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> Carrito
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Posiciones compactas (sin mezclar deportes) */}
              <div className="lg:col-span-5 rounded-2xl bg-[#151e2b] border border-slate-800 p-5 space-y-4 self-start">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    {previewStandings.label.split(' (')[0]}
                  </h2>
                  <button
                    onClick={() => setActiveView('sports')}
                    className="text-xs font-bold text-blue-400 hover:underline"
                  >
                    Ver todas
                  </button>
                </div>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase">
                      <th className="py-2">#</th>
                      <th className="py-2">Equipo</th>
                      <th className="py-2 text-center">G-P</th>
                      <th className="py-2 text-center">PCT</th>
                      <th className="py-2 text-center">Racha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {previewStandings.rows.map((r) => (
                      <tr
                        key={r.teamId}
                        onClick={() => handleOpenTeamProfile(r.teamId)}
                        className="hover:bg-slate-800/40 cursor-pointer"
                      >
                        <td className="py-2.5 font-mono text-slate-400">{r.pos}</td>
                        <td className="py-2.5 font-bold text-white">{r.team}</td>
                        <td className="py-2.5 text-center font-mono text-emerald-400">
                          {r.g}-{r.p}
                        </td>
                        <td className="py-2.5 text-center font-mono font-bold">{r.pct}</td>
                        <td className="py-2.5 text-center font-mono text-amber-400">{r.racha}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="text-[10px] text-slate-400 flex items-center justify-between pt-1">
                  <span>Datos demostrativos</span>
                  <span>Clasificación independiente por disciplina</span>
                </div>
              </div>
            </section>

            {/* BLOQUE 4: SEDES DESTACADAS */}
            <section className="space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                Estadios y Arenas ({filteredVenues.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {filteredVenues.slice(0, 3).map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl overflow-hidden bg-[#151e2b] border border-slate-800"
                  >
                    <div className="relative h-36">
                      <img src={v.image} alt={v.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#151e2b] via-black/30 to-transparent" />
                      <div className="absolute bottom-3 inset-x-3.5">
                        <h3 className="font-bold text-sm text-white">{v.name}</h3>
                        <p className="text-[11px] text-slate-300 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-blue-400" /> {v.city}
                        </p>
                      </div>
                    </div>
                    <div className="p-3.5 text-xs text-slate-300">
                      <strong className="text-white">Sede de:</strong> {v.homeTeams}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ==================== VISTA 2: BOLETERÍA INTELIGENTE ==================== */}
      {activeView === 'tickets' && (
        <TicketingView
          activeLeague={activeLeague}
          selectedGame={ticketGame}
          onSelectGame={setTicketGame}
          onLockConfirmed={handleLockConfirmed}
        />
      )}

      {/* ==================== VISTA 3: TIENDA UNIFICADA ==================== */}
      {activeView === 'store' && (
        <StoreView activeLeague={activeLeague} onAddMerch={handleAddMerch} />
      )}

      {/* ==================== VISTA 4: DEPORTES, CALENDARIO Y POSICIONES ==================== */}
      {activeView === 'sports' && (
        <SportsHubView
          activeLeague={activeLeague}
          onSelectTeamProfile={handleOpenTeamProfile}
          onOpenSeatMap={handleOpenSeatMap}
          onPlayGame={handlePlayGame}
        />
      )}

      {/* ==================== VISTA 5: PERFIL DE EQUIPO ==================== */}
      {activeView === 'team-profile' && (
        <TeamProfileView
          team={profileTeam}
          onBack={() => setActiveView('sports')}
          onOpenSeatMap={handleOpenSeatMap}
          onAddMerch={handleAddMerch}
          onPlayGame={handlePlayGame}
        />
      )}

      {/* ==================== VISTA 6: HUB MULTIMEDIA & STREAMING ==================== */}
      {activeView === 'streaming' && (
        <StreamingHubView activeLeague={activeLeague} onPlayGame={handlePlayGame} />
      )}

      {/* ==================== VISTA 7: PLANES SVOD & PPV (Preservado) ==================== */}
      {activeView === 'plans' && (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="px-3 py-1 rounded-full bg-blue-500/15 text-blue-300 text-xs font-bold uppercase">
              Monetización Mixta SVOD + PPV
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
              Planes de Suscripción y Pago Por Evento
            </h1>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const isSelected = userPlan === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-6 border flex flex-col justify-between ${
                    plan.highlighted
                      ? 'bg-[#172334] border-blue-500 ring-1 ring-blue-500'
                      : 'bg-[#151e2b] border-slate-800'
                  }`}
                >
                  <div>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300">
                      {plan.badge}
                    </span>
                    <h2 className="text-xl font-bold text-white mt-3">{plan.name}</h2>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold text-white">{plan.price}</span>
                      <span className="text-xs text-slate-400">{plan.period}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">{plan.description}</p>
                    <ul className="mt-5 space-y-2.5 text-xs text-slate-200">
                      {plan.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    onClick={() => setUserPlan(plan.id)}
                    className={`w-full mt-6 py-3 rounded-xl font-bold text-xs transition ${
                      isSelected
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    {isSelected ? 'Plan Activo en tu Cuenta' : `Seleccionar ${plan.name}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== VISTA 8: ECOSISTEMA / CASO DE NEGOCIO (Preservado) ==================== */}
      {activeView === 'case' && (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8">
          <BusinessCaseView
            selectedTeam={selectedTeam}
            onNavigateTab={(tab) => setActiveView(tab === 'bopis' ? 'store' : 'home')}
          />
        </div>
      )}

      {/* Navegación Inferior Móvil */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0f141c]/95 backdrop-blur-xl border-t border-slate-800 px-2 py-2">
        <div className="grid grid-cols-5 gap-1">
          {mobileNav.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`py-2 px-1 rounded-lg text-[11px] font-bold truncate transition ${
                activeView === item.id ? 'text-white bg-blue-600' : 'text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Modales y Drawers */}
      <TeamProfileModal
        isOpen={isTeamModalOpen}
        onClose={() => setIsTeamModalOpen(false)}
        selectedTeamId={selectedTeamId}
        onSelectTeam={(id) => setSelectedTeamId(id)}
      />

      <CombinedCartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        reservation={reservation}
        lockSecondsLeft={lockSecondsLeft}
        onReleaseReservation={() => setReservation(null)}
        merchCart={merchCart}
        onRemoveMerch={handleRemoveMerch}
        onCompleteOrder={handleCompleteOrder}
      />

      <AIAssistantDrawer
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
        onLockFromAssistant={handleLockConfirmed}
      />

      <LiveStreamModal
        isOpen={isStreamModalOpen}
        onClose={() => setIsStreamModalOpen(false)}
        game={streamGame}
        selectedTeam={selectedTeam}
        onAddToCart={(item) => handleAddMerch(item, 'Única')}
        onOpenBopis={() => {
          setIsStreamModalOpen(false);
          setIsCartOpen(true);
        }}
        totalCartItems={totalCartCount}
      />
    </div>
  );
}
