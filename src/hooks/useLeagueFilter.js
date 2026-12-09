import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

const VALID_LEAGUES = ['all', 'lidom', 'lnb', 'lidove', 'lvs'];

export function useLeagueFilter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlLeague = searchParams.get('league');

  const [league, setLeagueState] = useState(() => {
    if (urlLeague && VALID_LEAGUES.includes(urlLeague)) return urlLeague;
    if (typeof window === 'undefined') return 'all';
    const saved = localStorage.getItem('qs_active_league');
    return saved && VALID_LEAGUES.includes(saved) ? saved : 'all';
  });

  useEffect(() => {
    if (urlLeague && VALID_LEAGUES.includes(urlLeague) && urlLeague !== league) {
      setLeagueState(urlLeague);
      localStorage.setItem('qs_active_league', urlLeague);
    }
  }, [urlLeague, league]);

  const setLeague = useCallback(
    (nextLeague) => {
      if (!VALID_LEAGUES.includes(nextLeague)) return;
      setLeagueState(nextLeague);
      localStorage.setItem('qs_active_league', nextLeague);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextLeague === 'all') {
            next.delete('league');
          } else {
            next.set('league', nextLeague);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return { league, setLeague };
}
