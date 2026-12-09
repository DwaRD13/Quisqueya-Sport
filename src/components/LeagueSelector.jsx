import React from 'react';
import { LEAGUES, GAMES } from '../data/sportsCatalog';

export default function LeagueSelector({ activeLeague, onChange }) {
  const countLive = (leagueId) => {
    if (leagueId === 'all') return GAMES.filter((g) => g.status === 'live').length;
    return GAMES.filter((g) => g.league === leagueId && g.status === 'live').length;
  };

  return (
    <div
      role="tablist"
      aria-label="Selector dinámico de ligas deportivas"
      className="flex items-center gap-2 overflow-x-auto no-scrollbar"
    >
      {LEAGUES.map((lg) => {
        const isActive = activeLeague === lg.id;
        const liveCount = countLive(lg.id);
        return (
          <button
            key={lg.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(lg.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 shrink-0 flex items-center gap-2 border ${
              isActive
                ? 'bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-600/25'
                : 'bg-[#151e2b] border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
            }`}
          >
            <span>{lg.code}</span>
            <span
              className={`hidden sm:inline text-[10px] font-medium ${
                isActive ? 'text-blue-100' : 'text-slate-400'
              }`}
            >
              {lg.sport}
            </span>
            {liveCount > 0 && (
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-red-500/15 text-red-400 border border-red-500/30'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                {liveCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
