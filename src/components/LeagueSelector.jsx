import React from 'react';
import { LEAGUES, GAMES } from '../data/sportsCatalog';
import { getLeagueTheme } from '../config/leagueThemes';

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
        const theme = getLeagueTheme(lg.id);
        const liveCount = countLive(lg.id);
        return (
          <button
            key={lg.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(lg.id)}
            style={
              isActive
                ? {
                    backgroundColor: theme.accentHex,
                    borderColor: theme.accentHex,
                    color: lg.id === 'lidom' ? '#0f172a' : '#ffffff',
                  }
                : undefined
            }
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all duration-200 shrink-0 flex items-center gap-2 border ${
              isActive
                ? 'shadow-lg scale-[1.02]'
                : 'bg-[#151e2b] border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
            }`}
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: isActive
                  ? lg.id === 'lidom'
                    ? '#0f172a'
                    : '#ffffff'
                  : theme.accentHex,
              }}
            />
            <span>{lg.code}</span>
            <span
              className={`hidden sm:inline text-[10px] font-semibold ${
                isActive
                  ? lg.id === 'lidom'
                    ? 'text-slate-900/80'
                    : 'text-white/85'
                  : 'text-slate-400'
              }`}
            >
              {lg.sport}
            </span>
            {liveCount > 0 && (
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold ${
                  isActive
                    ? 'bg-black/20 text-current'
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
