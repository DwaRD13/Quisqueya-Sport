import { useCallback, useEffect, useState } from 'react';

const VALID_LEAGUES = ['all', 'lidom', 'lnb', 'lidove', 'lvs'];

export function useLeagueFilter() {
  const [league, setLeagueState] = useState(() => {
    if (typeof window === 'undefined') return 'all';
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('league');
    if (fromUrl && VALID_LEAGUES.includes(fromUrl)) return fromUrl;
    const saved = localStorage.getItem('qs_active_league');
    return saved && VALID_LEAGUES.includes(saved) ? saved : 'all';
  });

  const setLeague = useCallback((nextLeague) => {
    if (!VALID_LEAGUES.includes(nextLeague)) return;
    setLeagueState(nextLeague);
    localStorage.setItem('qs_active_league', nextLeague);
    const url = new URL(window.location.href);
    if (nextLeague === 'all') {
      url.searchParams.delete('league');
    } else {
      url.searchParams.set('league', nextLeague);
    }
    window.history.replaceState({}, '', url.toString());
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const fromUrl = new URLSearchParams(window.location.search).get('league') || 'all';
      if (VALID_LEAGUES.includes(fromUrl)) setLeagueState(fromUrl);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return { league, setLeague };
}
