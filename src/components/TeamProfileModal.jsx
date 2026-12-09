import React, { useState } from 'react';
import { X, Sparkles, Check, MapPin, Trophy } from 'lucide-react';
import { TEAMS, LEAGUES } from '../data/sportsCatalog';
import TeamLogo from './TeamLogo';

export default function TeamProfileModal({
  isOpen,
  onClose,
  selectedTeamId,
  onSelectTeam,
}) {
  const [filterLeague, setFilterLeague] = useState('all');

  if (!isOpen) return null;

  const visibleTeams =
    filterLeague === 'all'
      ? TEAMS
      : TEAMS.filter((t) => t.league === filterLeague);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-2xl bg-[#141c27] border border-slate-700/80 p-6 sm:p-8 shadow-2xl my-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
          aria-label="Cerrar selector de equipo"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center max-w-2xl mx-auto mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-bold uppercase tracking-wider mb-2.5">
            <Sparkles className="w-3.5 h-3.5" /> Personalización Multideporte
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Selecciona tu Equipo o Selección Oficial
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
            Elige entre las franquicias de LIDOM, LNB, clubes de LIDOVE o las Selecciones Nacionales de Voleibol.
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 flex-wrap mb-6">
          {LEAGUES.map((lg) => (
            <button
              key={lg.id}
              onClick={() => setFilterLeague(lg.id)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                filterLeague === lg.id
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700'
              }`}
            >
              {lg.code}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto pr-1">
          {visibleTeams.map((team) => {
            const isSelected = team.id === selectedTeamId;
            return (
              <div
                key={team.id}
                onClick={() => {
                  onSelectTeam(team.id);
                  onClose();
                }}
                className={`group relative rounded-xl overflow-hidden cursor-pointer border transition-all duration-200 ${
                  isSelected
                    ? 'border-blue-500 ring-2 ring-blue-500/50 bg-slate-900'
                    : 'border-slate-800 hover:border-slate-600 bg-slate-900/80'
                }`}
              >
                <div className="p-4 flex items-center gap-3">
                  <TeamLogo team={team} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase text-blue-400">
                        {team.leagueName}
                      </span>
                      {team.entityType === 'national_team' && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold">
                          Selección
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-white truncate">{team.name}</h4>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 text-blue-400 shrink-0" />
                      <span className="truncate">{team.stadium}</span>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                <div className="px-4 py-2.5 bg-slate-950/60 flex items-center justify-between text-[11px] text-slate-300 border-t border-slate-800">
                  <span className="flex items-center gap-1 text-amber-400 font-semibold truncate">
                    <Trophy className="w-3 h-3 shrink-0" /> {team.titles}
                  </span>
                  <span className="font-mono text-white font-bold shrink-0 ml-2">
                    {team.record} ({team.streak})
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
