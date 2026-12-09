import React from 'react';
import {
  ArrowLeft,
  MapPin,
  Trophy,
  Calendar,
  Ticket,
  ShoppingBag,
  Users,
  AlertCircle,
  Play,
  Plus,
} from 'lucide-react';
import { GAMES, STANDINGS_BY_LEAGUE, STORE_PRODUCTS, VENUES } from '../data/sportsCatalog';
import TeamLogo from './TeamLogo';
import ProductVisual from './ProductVisual';

export default function TeamProfileView({
  team,
  onBack,
  onOpenSeatMap,
  onAddMerch,
  onPlayGame,
}) {
  if (!team) return null;

  const venue = VENUES.find((v) => v.id === team.stadiumId);
  const teamGames = GAMES.filter(
    (g) => g.homeTeamId === team.id || g.awayTeamId === team.id
  );
  const teamProducts = STORE_PRODUCTS.filter((p) => p.teamId === team.id);
  const leagueStandings = STANDINGS_BY_LEAGUE[team.league];
  const standingRow = leagueStandings?.rows.find((r) => r.teamId === team.id);

  const entityLabel =
    team.entityType === 'national_team'
      ? 'Selección Nacional'
      : team.entityType === 'club'
      ? 'Club Deportivo'
      : 'Franquicia Profesional';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-6 space-y-8">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white transition"
      >
        <ArrowLeft className="w-4 h-4" /> Volver al Directorio de Equipos
      </button>

      {/* Cabecera institucional del equipo */}
      <div
        className="relative rounded-2xl overflow-hidden border border-slate-800 bg-[#151e2b]"
        style={{
          boxShadow: `0 0 0 1px ${team.primaryColor}33`,
        }}
      >
        <div
          className="h-32 sm:h-40 w-full relative"
          style={{
            background: `linear-gradient(120deg, ${team.primaryColor}55, ${team.secondaryColor}cc, #0f141c)`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#151e2b] via-transparent to-transparent" />
        </div>

        <div className="px-6 pb-6 -mt-14 relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <TeamLogo team={team} size="lg" className="ring-4 ring-[#151e2b]" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-600/20 border border-blue-500/40 text-blue-300 text-[10px] font-bold uppercase">
                  {team.leagueName}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-semibold">
                  {entityLabel}
                </span>
                {team.verificationStatus === 'reference_pending' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[10px] font-bold">
                    <AlertCircle className="w-3 h-3" /> Referencia sujeta a verificación oficial
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                {team.name}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-400" />
                  {team.stadium} ({team.city})
                </span>
                <span className="flex items-center gap-1 text-amber-400 font-semibold">
                  <Trophy className="w-3.5 h-3.5" /> {team.titles}
                </span>
              </div>
            </div>
          </div>

          {/* KPIs rápidos */}
          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
              <div className="text-[10px] uppercase text-slate-400 font-bold">Posición (Demo)</div>
              <div className="font-mono text-xl font-black text-white">
                #{standingRow?.pos || '—'}
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
              <div className="text-[10px] uppercase text-slate-400 font-bold">Récord</div>
              <div className="font-mono text-xl font-black text-emerald-400">{team.record}</div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
              <div className="text-[10px] uppercase text-slate-400 font-bold">Racha</div>
              <div className="font-mono text-xl font-black text-amber-400">{team.streak}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Historia, Sede y Jugadores Destacados */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-[#151e2b] border border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Historia e Identidad</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{team.history}</p>
          {venue && (
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-bold uppercase text-emerald-400">
                  Sede Deportiva Oficial / Referencia
                </div>
                <div className="text-sm font-bold text-white">{venue.name}</div>
                <div className="text-xs text-slate-400">
                  {venue.city} • Capacidad ref.: {venue.capacity.toLocaleString()} • {venue.bopisGates}
                </div>
              </div>
              <span className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-semibold text-slate-300 self-start">
                {venue.sections.length} sectores de boletería
              </span>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-[#151e2b] border border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-400" /> Integrantes Destacados
          </h2>
          <div className="space-y-2.5">
            {(team.featuredPlayers || []).map((pl, i) => (
              <div
                key={i}
                className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-bold text-white">{pl.name}</div>
                  <div className="text-[11px] text-slate-400">{pl.pos}</div>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400">{pl.stat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Calendario y Boletas del Equipo */}
      <div className="rounded-2xl bg-[#151e2b] border border-slate-800 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-400" /> Próximos Partidos y Boletas ({teamGames.length})
          </h2>
          <span className="text-[11px] text-amber-400 font-semibold">Calendario Demostrativo</span>
        </div>

        {teamGames.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-900/60 border border-dashed border-slate-800 text-center text-xs text-slate-400">
            No hay partidos programados en la muestra demostrativa actual para {team.name}.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teamGames.map((g) => (
              <div
                key={g.id}
                className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-blue-400">
                    {g.statusLabel}
                  </span>
                  <div className="font-bold text-sm text-white">{g.title}</div>
                  <div className="text-xs text-slate-400">{g.venue}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {g.status === 'live' && (
                    <button
                      onClick={() => onPlayGame(g)}
                      className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" /> En Vivo
                    </button>
                  )}
                  {g.ticketSalesStatus === 'open' && (
                    <button
                      onClick={() => onOpenSeatMap(g)}
                      className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <Ticket className="w-3.5 h-3.5" /> Comprar Boletas
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mercancía Oficial del Equipo */}
      <div className="rounded-2xl bg-[#151e2b] border border-slate-800 p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-emerald-400" /> Mercancía Oficial de {team.shortName}
        </h2>
        {teamProducts.length === 0 ? (
          <p className="text-xs text-slate-400">
            Catálogo oficial de {team.name} en preparación. Explora la Tienda Unificada para ver artículos disponibles.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {teamProducts.map((prod) => (
              <div
                key={prod.id}
                className="rounded-xl overflow-hidden bg-slate-900 border border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <ProductVisual item={prod} className="h-40" />
                  <div className="p-4">
                    <div className="text-[10px] font-bold uppercase text-blue-400">
                      {prod.categoryLabel}
                    </div>
                    <h3 className="text-sm font-bold text-white mt-0.5">{prod.name}</h3>
                  </div>
                </div>
                <div className="px-4 pb-4 flex items-center justify-between">
                  <span className="font-mono font-extrabold text-white">
                    RD$ {prod.price.toLocaleString()}
                  </span>
                  <button
                    onClick={() => onAddMerch(prod, prod.sizes[0])}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Agregar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
