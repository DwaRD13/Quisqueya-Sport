import React, { useState } from 'react';
import { Calendar, Trophy, MapPin, Ticket, Play, ChevronRight, AlertCircle } from 'lucide-react';
import { GAMES, LEAGUES, STANDINGS_BY_LEAGUE, TEAMS, VENUES } from '../data/sportsCatalog';
import TeamLogo from './TeamLogo';

export default function SportsHubView({
  activeLeague,
  onSelectTeamProfile,
  onOpenSeatMap,
  onPlayGame,
}) {
  const [subTab, setSubTab] = useState('standings'); // 'standings' | 'calendar' | 'teams' | 'venues'

  const visibleGames =
    activeLeague === 'all' ? GAMES : GAMES.filter((g) => g.league === activeLeague);
  const visibleTeams =
    activeLeague === 'all' ? TEAMS : TEAMS.filter((t) => t.league === activeLeague);
  const visibleVenues =
    activeLeague === 'all' ? VENUES : VENUES.filter((v) => v.league === activeLeague);

  // Cuando la liga es TODAS, mostramos tablas separadas por disciplina sin mezclarlas
  const standingsKeys =
    activeLeague === 'all' ? ['lidom', 'lnb', 'lidove', 'lvs'] : [activeLeague];

  const currentLeagueObj = LEAGUES.find((l) => l.id === activeLeague) || LEAGUES[0];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
            Centro Deportivo • {currentLeagueObj.name}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            Posiciones, Calendario, Equipos y Sedes
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Clasificaciones separadas por disciplina deportiva. Datos etiquetados como demostrativos hasta integración con feeds oficiales.
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'standings', label: 'Posiciones' },
            { id: 'calendar', label: 'Calendario y Resultados' },
            { id: 'teams', label: `Equipos (${visibleTeams.length})` },
            { id: 'venues', label: `Sedes (${visibleVenues.length})` },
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

      {/* SUBTAB 1: TABLAS DE POSICIONES (Separadas por disciplina) */}
      {subTab === 'standings' && (
        <div className="space-y-6">
          {standingsKeys.map((key) => {
            const table = STANDINGS_BY_LEAGUE[key];
            if (!table) return null;
            return (
              <div
                key={key}
                className="rounded-2xl bg-[#151e2b] border border-slate-800 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    {table.label}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold">
                    Datos demostrativos
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 uppercase">
                        {table.columns.map((col, idx) => (
                          <th
                            key={col}
                            className={`py-3 px-2 ${idx > 1 ? 'text-center' : ''}`}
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
                            <td className="py-3 px-2 font-mono font-bold text-slate-400">
                              {row.pos}
                            </td>
                            <td className="py-3 px-2">
                              <div className="flex items-center gap-2.5">
                                {teamObj && <TeamLogo team={teamObj} size="xs" />}
                                <span className="font-bold text-white hover:text-blue-400">
                                  {row.team}
                                </span>
                              </div>
                            </td>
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
                            <td className="py-3 px-2 text-center text-slate-300">{row.extra1}</td>
                            <td className="py-3 px-2 text-center text-slate-400">{row.extra2}</td>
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

      {/* SUBTAB 2: CALENDARIO Y RESULTADOS */}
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
                    <span className="text-[11px] text-amber-400 font-semibold">
                      Venta cerrada / Reprogramado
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleTeams.map((team) => (
            <div
              key={team.id}
              onClick={() => onSelectTeamProfile(team.id)}
              className="sport-card-hover rounded-2xl bg-[#151e2b] border border-slate-800 hover:border-blue-500/60 p-5 cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <TeamLogo team={team} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold uppercase text-blue-400">
                      {team.leagueName}
                    </span>
                    {team.entityType === 'national_team' && (
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold">
                        Selección Nacional
                      </span>
                    )}
                    {team.verificationStatus === 'reference_pending' && (
                      <span className="inline-flex items-center gap-0.5 text-[9px] text-amber-400 font-semibold">
                        <AlertCircle className="w-2.5 h-2.5" /> Ref.
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-base text-white mt-0.5 truncate">{team.name}</h3>
                  <p className="text-xs text-slate-400 truncate mt-0.5">{team.stadium}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-emerald-400">
                  {team.record} ({team.streak})
                </span>
                <span className="text-blue-400 font-bold flex items-center gap-0.5">
                  Ver Perfil <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 4: SEDES DEPORTIVAS */}
      {subTab === 'venues' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleVenues.map((v) => (
            <div
              key={v.id}
              className="rounded-2xl overflow-hidden bg-[#151e2b] border border-slate-800 flex flex-col justify-between"
            >
              <div className="relative h-40">
                <img src={v.image} alt={v.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#151e2b] via-slate-950/40 to-transparent" />
                <div className="absolute bottom-3 inset-x-4">
                  <h3 className="font-bold text-base text-white">{v.name}</h3>
                  <p className="text-xs text-slate-300 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-blue-400" /> {v.city} • Cap.{' '}
                    {v.capacity.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="p-4 space-y-1.5 text-xs">
                <div className="text-slate-300">
                  <strong className="text-white">Localía:</strong> {v.homeTeams}
                </div>
                <div className="text-emerald-400 font-medium">{v.bopisGates}</div>
                <div className="text-slate-400">
                  Sectores: {v.sections.map((s) => s.name).join(', ')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
