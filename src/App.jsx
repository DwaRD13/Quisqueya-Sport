import React, { useState, useMemo, useEffect } from 'react';
import {
  Play,
  Ticket,
  ChevronRight,
  Eye,
  Plus,
  Check,
  MapPin,
  Bot,
  Trophy,
  Newspaper,
} from 'lucide-react';
import {
  LEAGUES,
  TEAMS,
  GAMES,
  VENUES,
  STORE_PRODUCTS,
  STANDINGS_BY_LEAGUE,
} from './data/sportsCatalog';
import { NEWS_2026 } from './data/dataSources2026';
import { SUBSCRIPTION_PLANS } from './data/mockData';
import { getLeagueTheme } from './config/leagueThemes';
import { useLeagueFilter } from './hooks/useLeagueFilter';
import Header from './components/Header';
import OfficialTeamLogo from './components/OfficialTeamLogo';
import SportsImage from './components/SportsImage';
import SportsDataSourceBadge from './components/SportsDataSourceBadge';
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
  const [activeView, setActiveView] = useState('home');
  const { league: activeLeague, setLeague: setActiveLeague } = useLeagueFilter();

  const [selectedTeamId, setSelectedTeamId] = useState('estrellas');
  const [profileTeamId, setProfileTeamId] = useState(null);
  const [ticketGame, setTicketGame] = useState(null);
  const [streamGame, setStreamGame] = useState(GAMES[0]);
  const [userPlan, setUserPlan] = useState('vip');

  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isStreamModalOpen, setIsStreamModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);

  const [reservation, setReservation] = useState(null);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);
  const [merchCart, setMerchCart] = useState([
    {
      cartKey: 'merch-licey-jersey-L',
      id: 'merch-licey-jersey',
      name: 'Jersey Tigres del Licey (Referencia Demo Azul #1)',
      price: 3450,
      size: 'L',
      qty: 1,
    },
  ]);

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

  const theme = useMemo(() => getLeagueTheme(activeLeague), [activeLeague]);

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

  const filteredNews = useMemo(
    () => (activeLeague === 'all' ? NEWS_2026 : NEWS_2026.filter((n) => n.league === activeLeague)),
    [activeLeague]
  );

  const heroGame = useMemo(() => {
    const liveMatch = filteredGames.find((g) => g.status === 'live');
    return liveMatch || filteredGames[0] || GAMES[0];
  }, [filteredGames]);

  const totalCartCount =
    merchCart.reduce((acc, i) => acc + i.qty, 0) +
    (reservation && lockSecondsLeft > 0 ? reservation.seats.length : 0);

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

  // Tabla compacta de inicio (en TODAS muestra LIDOM 2026-27 activa sin mezclar deportes)
  const previewStandingsKey = activeLeague === 'all' ? 'lidom' : activeLeague;
  const previewStandings = STANDINGS_BY_LEAGUE[previewStandingsKey];

  return (
    <div className="min-h-screen bg-[#0b1018] text-slate-100 font-sans pb-24 lg:pb-16">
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

      {/* ==================== VISTA 1: INICIO PERSONALIZADO POR LIGA 2026 ==================== */}
      {activeView === 'home' && (
        <div className="space-y-12">
          {/* HERO DINÁMICO CON FOTOGRAFÍA REAL VERIFICADA DE RECINTO DOMINICANO */}
          <section className="relative w-full min-h-[470px] lg:min-h-[530px] flex items-end overflow-hidden border-b border-slate-800/90">
            <div className="absolute inset-0">
              <SportsImage
                src={theme.heroImage}
                alt={theme.fullName}
                credit={theme.heroCredit}
                showCredit
                accentColor={theme.accentHex}
              />
            </div>
            <div className={`absolute inset-0 bg-gradient-to-r ${theme.heroGradient}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1018] via-[#0b1018]/40 to-transparent" />

            <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-10 pt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold border ${theme.accentSoft}`}
                  >
                    {theme.seasonBadge}
                  </span>
                  <SportsDataSourceBadge status="verified_media" customLabel="Actualizado Dic 2026" />
                </div>

                <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                  {theme.fullName}
                </h1>
                <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
                  {theme.tagline}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {heroGame.ticketSalesStatus === 'open' && (
                    <button
                      onClick={() => handleOpenSeatMap(heroGame)}
                      className={`px-6 py-3 rounded-xl font-extrabold text-sm flex items-center gap-2 shadow-lg transition ${theme.accentButton}`}
                    >
                      <Ticket className="w-4 h-4" />
                      Explorar Boletas y Asientos
                    </button>
                  )}
                  <button
                    onClick={() => setActiveView('sports')}
                    className="px-5 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-white font-bold text-sm flex items-center gap-2 transition"
                  >
                    <Trophy className="w-4 h-4 text-amber-400" />
                    Posiciones y Equipos 2026
                  </button>
                  <button
                    onClick={() => setIsAIOpen(true)}
                    className="px-4 py-3 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-200 font-bold text-sm flex items-center gap-2 transition"
                  >
                    <Bot className="w-4 h-4 text-blue-400" />
                    Asistente IA
                  </button>
                </div>
              </div>

              {/* Tarjeta Mi Equipo con colores institucionales */}
              <div className="lg:col-span-4">
                <div
                  className="rounded-2xl bg-[#121926]/95 backdrop-blur-xl border p-5 space-y-3.5 shadow-2xl"
                  style={{ borderColor: `${selectedTeam.primaryColor}55` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <OfficialTeamLogo team={selectedTeam} size="md" showProvisionalTag={!selectedTeam.logoUrl} />
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-amber-400 font-bold">
                          Tu Equipo • {selectedTeam.leagueName}
                        </div>
                        <div className="text-sm font-extrabold text-white">{selectedTeam.name}</div>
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
                    {selectedTeam.season2026Note || selectedTeam.promoMessage}
                  </p>
                  <button
                    onClick={() => handleOpenTeamProfile(selectedTeam.id)}
                    className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition"
                  >
                    Abrir Perfil de {selectedTeam.shortName}
                    <ChevronRight className="w-4 h-4 text-blue-400" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-12">
            {/* BLOQUE 1: ACTUALIDAD DEPORTIVA VERIFICADA 2026 */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
                    <Newspaper className="w-5 h-5 text-blue-400" />
                    Panorama Deportivo RD 2026 ({currentLeagueObj.shortLabel})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Hitos verificados de LIDOM 2026-27, Súper Liga LNB 2026, LIBEVE 2026 y JCC Santo Domingo 2026
                  </p>
                </div>
                <button
                  onClick={() => setActiveView('sports')}
                  className="text-xs font-bold text-blue-400 hover:underline flex items-center gap-1"
                >
                  Ver fuentes 2026 <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredNews.map((item) => (
                  <article
                    key={item.id}
                    className="sport-card-hover rounded-2xl overflow-hidden bg-[#121926] border border-slate-800 hover:border-slate-600 flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-36">
                        <SportsImage
                          src={item.image}
                          alt={item.title}
                          credit={item.imageCredit}
                          showCredit
                        />
                        <div className="absolute top-2.5 left-2.5">
                          <span className="px-2 py-0.5 rounded bg-slate-950/85 text-[10px] font-bold text-white border border-slate-700">
                            {item.tag}
                          </span>
                        </div>
                      </div>
                      <div className="p-4 space-y-1.5">
                        <h3 className="font-bold text-sm text-white leading-snug line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    </div>
                    <div className="px-4 py-2.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="truncate">{item.sourceName}</span>
                      <SportsDataSourceBadge status={item.verificationLevel} customLabel="2026" />
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* BLOQUE 2: CARTELERA DE PARTIDOS Y BOLETERÍA */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">
                    Cartelera de Eventos y Boletería ({currentLeagueObj.name})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Recintos reales dominicanos con mapa interactivo de asientos y bloqueo de 10 minutos
                  </p>
                </div>
                <button
                  onClick={() => setActiveView('tickets')}
                  className="text-xs font-bold text-blue-400 hover:underline flex items-center gap-1"
                >
                  Ir a Boletería <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredGames.slice(0, 4).map((g) => (
                  <div
                    key={g.id}
                    className="sport-card-hover rounded-2xl overflow-hidden bg-[#121926] border border-slate-800 hover:border-slate-600 flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-video overflow-hidden">
                        <SportsImage
                          src={g.thumbImage}
                          alt={g.title}
                          credit={g.imageCredit}
                          showCredit
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#121926] via-black/20 to-black/30 pointer-events-none" />
                        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              g.status === 'live'
                                ? 'bg-red-600 text-white'
                                : g.status === 'finished'
                                ? 'bg-emerald-600 text-white'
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
                        <span className="flex-1 py-2 text-center rounded-lg bg-slate-900 text-[11px] text-slate-300 font-semibold">
                          {g.status === 'finished' ? 'Finalizado 2026' : 'Reprogramado'}
                        </span>
                      )}
                      {g.status === 'live' && (
                        <button
                          onClick={() => handlePlayGame(g)}
                          className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
                          title="Abrir transmisión"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* BLOQUE 3: EQUIPOS Y SELECCIONES 2026 */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">
                    Equipos y Selecciones Activas 2026 ({filteredTeams.length})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Incluye las 6 franquicias LIDOM, 9 de LNB (con Héroes de Moca y Gigantes SFM), 8 de LIBEVE y Selecciones Nacionales
                  </p>
                </div>
                <button
                  onClick={() => setActiveView('sports')}
                  className="text-xs font-bold text-blue-400 hover:underline flex items-center gap-1"
                >
                  Ver todos <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-stretch gap-4 overflow-x-auto no-scrollbar pb-2">
                {filteredTeams.map((team) => (
                  <div
                    key={team.id}
                    onClick={() => handleOpenTeamProfile(team.id)}
                    className="sport-card-hover shrink-0 w-72 rounded-2xl overflow-hidden bg-[#121926] border border-slate-800 hover:border-slate-600 cursor-pointer flex flex-col justify-between"
                    style={{ borderTop: `3px solid ${team.primaryColor}` }}
                  >
                    <div>
                      <div className="relative h-28 w-full overflow-hidden">
                        {team.coverImage ? (
                          <SportsImage
                            src={team.coverImage}
                            alt={`Foto oficial de ${team.name}`}
                            accentColor={team.primaryColor}
                          />
                        ) : (
                          <div
                            className="w-full h-full"
                            style={{
                              background: `linear-gradient(135deg, ${team.primaryColor}66, ${team.secondaryColor}dd)`,
                            }}
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#121926] via-[#121926]/35 to-transparent pointer-events-none" />
                        <div className="absolute bottom-2 left-3 right-3 flex items-end gap-2.5">
                          <OfficialTeamLogo
                            team={team}
                            size="md"
                            showProvisionalTag={!team.logoUrl}
                            className="ring-2 ring-[#121926]"
                          />
                          <div className="min-w-0 pb-0.5">
                            <div className="text-[10px] font-bold uppercase text-blue-300 truncate">
                              {team.leagueName}
                            </div>
                            <h3 className="font-bold text-sm text-white truncate drop-shadow">
                              {team.name}
                            </h3>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="px-3.5 py-3 flex items-center justify-between text-xs">
                      <span className="text-slate-400 truncate pr-2">{team.stadium}</span>
                      <span className="font-mono font-bold text-emerald-400 shrink-0">
                        {team.record}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* BLOQUE 4: TIENDA + POSICIONES 2026 */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-white">
                    Tienda y Souvenirs ({currentLeagueObj.shortLabel})
                  </h2>
                  <button
                    onClick={() => setActiveView('store')}
                    className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    Ver Tienda Completa <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredProducts.slice(0, 4).map((prod) => (
                    <div
                      key={prod.id}
                      className="rounded-2xl overflow-hidden bg-[#121926] border border-slate-800 flex flex-col justify-between"
                    >
                      <div>
                        <ProductVisual item={prod} className="h-36" />
                        <div className="p-3.5">
                          <div className="text-[10px] font-bold uppercase text-blue-400">
                            {prod.categoryLabel} • {prod.badge}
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

              {/* Posiciones 2026 sin mezclar deportes */}
              <div className="lg:col-span-5 rounded-2xl bg-[#121926] border border-slate-800 p-5 space-y-4 self-start">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="truncate">{previewStandings.label}</span>
                  </h2>
                  <button
                    onClick={() => setActiveView('sports')}
                    className="text-xs font-bold text-blue-400 hover:underline shrink-0"
                  >
                    Ver detalle
                  </button>
                </div>
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase">
                      <th className="py-2">#</th>
                      <th className="py-2">Equipo</th>
                      <th className="py-2 text-right">
                        {previewStandingsKey === 'lidom' ? 'G-P (PCT)' : 'Estado 2026'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {previewStandings.rows.slice(0, 6).map((r) => (
                      <tr
                        key={r.teamId}
                        onClick={() => handleOpenTeamProfile(r.teamId)}
                        className="hover:bg-slate-800/40 cursor-pointer"
                      >
                        <td className="py-2.5 font-mono text-slate-400 pr-2">{r.pos}</td>
                        <td className="py-2.5 font-bold text-white">{r.team}</td>
                        <td className="py-2.5 text-right font-mono text-emerald-400">
                          {previewStandingsKey === 'lidom'
                            ? `${r.g}-${r.p} (${r.pct})`
                            : r.extra1}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <SportsDataSourceBadge status={previewStandings.verificationStatus} />
                  <span className="text-[10px] text-slate-400">Corte Dic 2026</span>
                </div>
              </div>
            </section>

            {/* BLOQUE 5: RECINTOS DEPORTIVOS REALES DE RD */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">
                    Estadios y Pabellones Dominicanos ({filteredVenues.length})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Fotografías auténticas con licencia abierta verificada; los recintos sin foto libre se identifican expresamente sin sustituciones genéricas
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {filteredVenues.slice(0, 6).map((v) => (
                  <div
                    key={v.id}
                    className="rounded-2xl overflow-hidden bg-[#121926] border border-slate-800"
                  >
                    <div className="relative h-40">
                      <SportsImage
                        src={v.image}
                        alt={v.name}
                        fallbackTitle={v.name}
                        credit={v.imageCredit}
                        showCredit={Boolean(v.image)}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#121926] via-black/20 to-transparent pointer-events-none" />
                      <div className="absolute bottom-2.5 left-3.5 right-3.5">
                        <h3 className="font-bold text-sm text-white drop-shadow">{v.name}</h3>
                        <p className="text-[11px] text-slate-200 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-blue-400 shrink-0" /> {v.city}
                        </p>
                      </div>
                    </div>
                    <div className="p-3.5 text-xs text-slate-300 flex items-center justify-between gap-2">
                      <span className="truncate">{v.homeTeams}</span>
                      <SportsDataSourceBadge
                        status={v.photoStatus === 'verified_real' ? 'official' : 'pending'}
                        customLabel={v.photoStatus === 'verified_real' ? 'Foto Real' : 'Pendiente'}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {activeView === 'tickets' && (
        <TicketingView
          activeLeague={activeLeague}
          selectedGame={ticketGame}
          onSelectGame={setTicketGame}
          onLockConfirmed={handleLockConfirmed}
        />
      )}

      {activeView === 'store' && (
        <StoreView activeLeague={activeLeague} onAddMerch={handleAddMerch} />
      )}

      {activeView === 'sports' && (
        <SportsHubView
          activeLeague={activeLeague}
          onSelectTeamProfile={handleOpenTeamProfile}
          onOpenSeatMap={handleOpenSeatMap}
          onPlayGame={handlePlayGame}
        />
      )}

      {activeView === 'team-profile' && (
        <TeamProfileView
          team={profileTeam}
          onBack={() => setActiveView('sports')}
          onOpenSeatMap={handleOpenSeatMap}
          onAddMerch={handleAddMerch}
          onPlayGame={handlePlayGame}
        />
      )}

      {activeView === 'streaming' && (
        <StreamingHubView activeLeague={activeLeague} onPlayGame={handlePlayGame} />
      )}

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
                      : 'bg-[#121926] border-slate-800'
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

      {activeView === 'case' && (
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8">
          <BusinessCaseView
            selectedTeam={selectedTeam}
            onNavigateTab={(tab) => setActiveView(tab === 'bopis' ? 'store' : 'home')}
          />
        </div>
      )}

      {/* Navegación Inferior Móvil */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0b1018]/95 backdrop-blur-xl border-t border-slate-800 px-2 py-2">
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
