import React, { useState } from 'react';
import { Calendar, Trophy, MapPin, Ticket, Play, ChevronRight, Database } from 'lucide-react';
import { GAMES, LEAGUES, STANDINGS_BY_LEAGUE, TEAMS, VENUES } from '../data/sportsCatalog';
import { DATA_SOURCES_REGISTRY } from '../data/dataSources2026';
import OfficialTeamLogo from './OfficialTeamLogo';
import SportsImage from './SportsImage';
import SportsDataSourceBadge from './SportsDataSourceBadge';

export default function SportsHubView({
  activeLeague,
  activeTab,
  onTabChange,
  onSelectTeamProfile,
  onOpenSeatMap,
  onPlayGame,
}) {
  const [internalTab, setInternalTab] = useState('standings'); // 'standings' | 'calendar' | 'teams' | 'venues' | 'sources'
  const subTab = activeTab || internalTab;
  const setSubTab = onTabChange || setInternalTab;

  const lidomPctByTeamId = Object.fromEntries(
    (STANDINGS_BY_LEAGUE.lidom?.rows || []).map((r) => [r.teamId, r.pct]),
  );

  const visibleGames =
    activeLeague === 'all' ? GAMES : GAMES.filter((g) => g.league === activeLeague);
  const visibleTeams =
    activeLeague === 'all' ? TEAMS : TEAMS.filter((t) => t.league === activeLeague);
  const visibleVenues =
    activeLeague === 'all' ? VENUES : VENUES.filter((v) => v.league === activeLeague);

  const standingsKeys =
    activeLeague === 'all' ? ['lidom', 'lnb', 'lidove', 'lvs'] : [activeLeague];

  const currentLeagueObj = LEAGUES.find((l) => l.id === activeLeague) || LEAGUES[0];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
            Centro Deportivo 2026 • {currentLeagueObj.name}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            Posiciones 2026, Calendario, Equipos y Sedes Reales
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {currentLeagueObj.seasonSummary}
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'standings', label: 'Posiciones y Estado 2026' },
            { id: 'calendar', label: 'Calendario' },
            { id: 'teams', label: `Equipos (${visibleTeams.length})` },
            { id: 'venues', label: `Sedes (${visibleVenues.length})` },
            { id: 'sources', label: 'Fuentes 2026' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 ${
                subTab === tab.id
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-[#151e2b] border border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SUBTAB 1: POSICIONES Y ESTADO 2026 (Separadas por disciplina) */}
      {subTab === 'standings' && (
        <div className="space-y-6">
          {standingsKeys.map((key) => {
            const table = STANDINGS_BY_LEAGUE[key];
            if (!table) return null;
            const isNumericBaseball = key === 'lidom';

            return (
              <div
                key={key}
                className="rounded-2xl bg-[#151e2b] border border-slate-800 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-400" />
                      {table.label}
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">{table.sourceNote}</p>
                  </div>
                  <SportsDataSourceBadge status={table.verificationStatus} />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 uppercase">
                        {table.columns.map((col, idx) => (
                          <th
                            key={col}
                            className={`py-3 px-2 ${isNumericBaseball && idx > 1 ? 'text-center' : ''}`}
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {table.rows.map((row) => {
                        const teamObj = TEAMS.find((t) => t.id === row.teamId);
                        return (
                          <tr
                            key={row.teamId}
                            onClick={() => teamObj && onSelectTeamProfile(teamObj.id)}
                            className="hover:bg-slate-800/40 cursor-pointer transition"
                          >
                            <td className="py-3 px-2 font-mono font-bold text-slate-300">
                              {row.pos}
                            </td>
                            <td className="py-3 px-2">
                              <div className="flex items-center gap-2.5">
                                {teamObj && <OfficialTeamLogo team={teamObj} size="xs" />}
                                <span className="font-bold text-white hover:text-blue-400">
                                  {row.team}
                                </span>
                              </div>
                            </td>
                            {isNumericBaseball ? (
                              <>
                                <td className="py-3 px-2 text-center font-mono">{row.jj}</td>
                                <td className="py-3 px-2 text-center font-mono text-emerald-400 font-bold">
                                  {row.g}
                                </td>
                                <td className="py-3 px-2 text-center font-mono text-rose-400">
                                  {row.p}
                                </td>
                                <td className="py-3 px-2 text-center font-mono font-bold text-white">
                                  {row.pct}
                                </td>
                                <td className="py-3 px-2 text-center font-mono text-slate-400">
                                  {row.dif}
                                </td>
                                <td className="py-3 px-2 text-center font-mono font-bold text-amber-400">
                                  {row.racha}
                                </td>
                              </>
                            ) : (
                              <>
                                <td className="py-3 px-2 text-slate-300">{row.extra1}</td>
                                <td className="py-3 px-2 text-slate-300">{row.extra2}</td>
                              </>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUBTAB 2: CALENDARIO */}
      {subTab === 'calendar' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleGames.map((g) => (
            <div
              key={g.id}
              className="rounded-2xl bg-[#151e2b] border border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase text-blue-400">
                    {g.leagueLabel}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      g.status === 'live'
                        ? 'bg-red-600 text-white'
                        : g.status === 'finished'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : g.status === 'postponed_rain'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {g.statusLabel}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-white">{g.title}</h3>
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" /> {g.venue}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> {g.dateLabel}
                </span>
                <div className="flex items-center gap-2">
                  {g.status === 'live' && (
                    <button
                      onClick={() => onPlayGame(g)}
                      className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" /> Ver
                    </button>
                  )}
                  {g.ticketSalesStatus === 'open' ? (
                    <button
                      onClick={() => onOpenSeatMap(g)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1"
                    >
                      <Ticket className="w-3.5 h-3.5" /> Boletas
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400 font-semibold">
                      {g.status === 'finished' ? 'Finalizado' : 'Venta cerrada'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 3: DIRECTORIO DE EQUIPOS Y SELECCIONES */}
      {subTab === 'teams' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleTeams.map((team) => (
            <div
              key={team.id}
              onClick={() => onSelectTeamProfile(team.id)}
              className="sport-card-hover rounded-2xl overflow-hidden bg-[#151e2b] border border-slate-800 hover:border-blue-500/60 cursor-pointer flex flex-col justify-between"
              style={{ borderTop: `3px solid ${team.primaryColor}` }}
            >
              <div>
                <div className="relative h-36 w-full overflow-hidden">
                  {team.coverImage ? (
                    <SportsImage
                      src={team.coverImage}
                      alt={`Fotografía de ${team.name}`}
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
                  <div className="absolute inset-0 bg-gradient-to-t from-[#151e2b] via-[#151e2b]/35 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-end gap-3">
                    <OfficialTeamLogo
                      team={team}
                      size="md"
                      showProvisionalTag={!team.logoUrl}
                      className="ring-2 ring-[#151e2b]"
                    />
                    <div className="min-w-0 flex-1 pb-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold uppercase text-blue-300">
                          {team.leagueName}
                        </span>
                        {team.entityType === 'national_team' && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold">
                            Selección Nacional
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-base text-white truncate drop-shadow">
                        {team.name}
                      </h3>
                    </div>
                  </div>
                </div>
                <div className="px-4 pt-2.5 pb-1 text-xs text-slate-400 truncate">
                  {team.stadium} • {team.city}
                </div>
              </div>

              <div className="px-4 py-3 mt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-emerald-400 truncate pr-2">
                  {lidomPctByTeamId[team.id]
                    ? `${team.record} · ${lidomPctByTeamId[team.id]}`
                    : team.record}
                </span>
                <span className="text-blue-400 font-bold flex items-center gap-0.5 shrink-0">
                  Ver Perfil <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 4: SEDES REALES (Sin fotos genéricas extranjeras) */}
      {subTab === 'venues' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleVenues.map((v) => (
            <div
              key={v.id}
              className="rounded-2xl overflow-hidden bg-[#151e2b] border border-slate-800 flex flex-col justify-between"
            >
              <div className="relative h-44">
                <SportsImage
                  src={v.image}
                  alt={v.name}
                  fallbackTitle={v.name}
                  fallbackSubtitle="Fotografía oficial pendiente de autorización"
                  credit={v.imageCredit}
                  showCredit={Boolean(v.image)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#151e2b] via-slate-950/20 to-transparent pointer-events-none" />
                <div className="absolute top-2.5 left-2.5">
                  <SportsDataSourceBadge
                    status={v.photoStatus === 'verified_real' ? 'official' : 'pending'}
                    customLabel={
                      v.photoStatus === 'verified_real' ? 'Foto Real Verificada' : 'Foto Pendiente'
                    }
                  />
                </div>
              </div>
              <div className="p-4 space-y-1.5 text-xs">
                <h3 className="font-extrabold text-sm text-white">{v.name}</h3>
                <p className="text-slate-300 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  {v.city}
                  {v.capacity ? ` • Cap. ${v.capacity.toLocaleString()}` : ''}
                </p>
                <div className="text-slate-400">
                  <strong className="text-slate-200">Localía 2026:</strong> {v.homeTeams}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 5: REGISTRO DE FUENTES 2026 */}
      {subTab === 'sources' && (
        <div className="rounded-2xl bg-[#151e2b] border border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" /> Registro de Trazabilidad y Fuentes (Consulta: 9 dic 2026)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase">
                  <th className="py-2.5 px-2">Dato Verificado</th>
                  <th className="py-2.5 px-2">Fuente</th>
                  <th className="py-2.5 px-2">Temporada</th>
                  <th className="py-2.5 px-2">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {DATA_SOURCES_REGISTRY.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-2 text-slate-200">{s.data}</td>
                    <td className="py-3 px-2 text-blue-400 font-semibold">{s.source}</td>
                    <td className="py-3 px-2 font-mono text-slate-300">{s.season}</td>
                    <td className="py-3 px-2">
                      <SportsDataSourceBadge status={s.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
