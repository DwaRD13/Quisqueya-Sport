import React from 'react';
import {
  ArrowLeft,
  MapPin,
  Trophy,
  Calendar,
  Ticket,
  ShoppingBag,
  Users,
  Play,
  Plus,
  Camera,
} from 'lucide-react';
import { GAMES, STANDINGS_BY_LEAGUE, STORE_PRODUCTS, VENUES } from '../data/sportsCatalog';
import OfficialTeamLogo from './OfficialTeamLogo';
import SportsImage from './SportsImage';
import SportsDataSourceBadge from './SportsDataSourceBadge';

export default function TeamProfileView({
  team,
  onBack,
  onOpenSeatMap,
  onAddMerch,
  onPlayGame,
}) {
  if (!team) return null;

  const venue = VENUES.find((v) => v.id === team.stadiumId);
  const lidomRow = STANDINGS_BY_LEAGUE.lidom?.rows.find((r) => r.teamId === team.id);
  const displayRecord = lidomRow ? `${lidomRow.g}-${lidomRow.p} (${lidomRow.pct})` : team.record;
  const teamGames = GAMES.filter(
    (g) => g.homeTeamId === team.id || g.awayTeamId === team.id
  );
  const teamProducts = STORE_PRODUCTS.filter((p) => p.teamId === team.id);

  const entityLabel =
    team.entityType === 'national_team'
      ? 'Selección Nacional'
      : team.entityType === 'club'
      ? 'Club Deportivo'
      : 'Franquicia Profesional';

  const heroPhoto = team.coverImage || venue?.image || null;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-6 space-y-8">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white transition"
      >
        <ArrowLeft className="w-4 h-4" /> Volver al Directorio de Equipos
      </button>

      {/* Cabecera Institucional con Fotografía Real o Fondo Temático del Club */}
      <div
        className="relative rounded-2xl overflow-hidden border bg-[#151e2b]"
        style={{ borderColor: `${team.primaryColor}55` }}
      >
        <div className="relative h-48 sm:h-60 w-full overflow-hidden">
          {heroPhoto ? (
            <SportsImage
              src={heroPhoto}
              alt={`${team.name} — ${team.stadium}`}
              credit={venue?.imageCredit}
              showCredit
              accentColor={team.primaryColor}
            />
          ) : (
            <div
              className="w-full h-full"
              style={{
                background: `linear-gradient(125deg, ${team.primaryColor}55, ${team.secondaryColor}dd, #0f141c)`,
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#151e2b] via-[#151e2b]/65 to-transparent" />
        </div>

        <div className="px-6 pb-6 -mt-16 relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <OfficialTeamLogo
              team={team}
              size="xl"
              showProvisionalTag={!team.logoUrl}
              className="ring-4 ring-[#151e2b]"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase text-white"
                  style={{ backgroundColor: team.primaryColor }}
                >
                  {team.leagueName}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-semibold">
                  {entityLabel}
                </span>
                <SportsDataSourceBadge status={team.verificationStatus} />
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

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
              <div className="text-[10px] uppercase text-slate-400 font-bold">
                {lidomRow ? 'Récord 2026-27' : 'Estado 2026'}
              </div>
              <div className="font-mono text-base sm:text-lg font-black text-emerald-400">
                {displayRecord}
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-center">
              <div className="text-[10px] uppercase text-slate-400 font-bold">Racha / Fase</div>
              <div className="font-mono text-base sm:text-lg font-black text-amber-400">
                {team.streak}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Nota Temporada 2026 + Historia + Sede + Galería Real */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-[#151e2b] border border-slate-800 p-6 space-y-5">
          {team.season2026Note && (
            <div
              className="p-4 rounded-xl border text-xs leading-relaxed"
              style={{
                backgroundColor: `${team.primaryColor}14`,
                borderColor: `${team.primaryColor}44`,
              }}
            >
              <strong className="text-white block mb-0.5">Actualización Verificada 2026:</strong>
              <span className="text-slate-200">{team.season2026Note}</span>
            </div>
          )}

          <div>
            <h2 className="text-lg font-bold text-white mb-2">Historia e Identidad del Club</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{team.history}</p>
            {team.aliases && team.aliases.length > 0 && (
              <p className="text-xs text-slate-400 mt-2">
                <strong className="text-slate-300">Denominaciones históricas / alias:</strong>{' '}
                {team.aliases.join(' • ')}
              </p>
            )}
          </div>

          {venue && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-bold uppercase text-emerald-400">
                    Sede Deportiva 2026
                  </div>
                  <div className="text-sm font-bold text-white">{venue.name}</div>
                  <div className="text-xs text-slate-400">
                    {venue.address} ({venue.city})
                    {venue.capacity ? ` • Cap. documentada: ${venue.capacity.toLocaleString()}` : ''}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-semibold text-slate-300 self-start">
                  {venue.sections.length} sectores de boletería
                </span>
              </div>

              {/* Galería real del recinto cuando existen varias fotos verificadas */}
              {venue.gallery && venue.gallery.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-blue-400" /> Fotografías Reales del Recinto (Licencia Abierta)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {venue.gallery.map((g, idx) => (
                      <div key={idx} className="rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
                        <div className="h-32">
                          <SportsImage src={g.src} alt={`${venue.name} - ${g.caption}`} />
                        </div>
                        <div className="px-2.5 py-1.5 text-[10px] text-slate-400 truncate">
                          {g.caption}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Destacados */}
        <div className="rounded-2xl bg-[#151e2b] border border-slate-800 p-6 space-y-4 self-start">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-400" /> Referencias 2026
          </h2>
          <div className="space-y-2.5">
            {(team.featuredPlayers || []).map((pl, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-bold text-white">{pl.name}</div>
                  <div className="text-[11px] text-slate-400">{pl.pos}</div>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 text-right">
                  {pl.stat}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Partidos y Boletas */}
      <div className="rounded-2xl bg-[#151e2b] border border-slate-800 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-400" /> Partidos y Boletería ({teamGames.length})
          </h2>
          <SportsDataSourceBadge status="demo" customLabel="Boletería Demostrativa" />
        </div>
        {teamGames.length === 0 ? (
          <p className="text-xs text-slate-400">
            No hay partidos abiertos en la muestra actual para {team.name}. Consulta la pestaña Boletas para explorar todos los recintos.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teamGames.map((g) => (
              <div
                key={g.id}
                className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-blue-400">{g.statusLabel}</span>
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

      {/* Mercancía del Equipo */}
      <div className="rounded-2xl bg-[#151e2b] border border-slate-800 p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-emerald-400" /> Productos Relacionados — {team.shortName}
        </h2>
        {teamProducts.length === 0 ? (
          <p className="text-xs text-slate-400">
            Catálogo específico de {team.name} en preparación. Explora la Tienda Unificada.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {teamProducts.map((prod) => (
              <div
                key={prod.id}
                className="rounded-xl overflow-hidden bg-slate-900 border border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <div className="h-40 w-full overflow-hidden">
                    <SportsImage
                      src={prod.image}
                      alt={prod.name}
                      fallbackTitle={prod.name}
                      fallbackSubtitle={prod.categoryLabel}
                      accentColor={team.primaryColor}
                    />
                  </div>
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
