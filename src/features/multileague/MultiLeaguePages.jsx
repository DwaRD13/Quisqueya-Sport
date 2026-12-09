import { useMemo } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Bot } from 'lucide-react';
import LeagueSelector from '../../components/LeagueSelector.jsx';
import TicketingView from '../../components/TicketingView.jsx';
import SportsHubView from '../../components/SportsHubView.jsx';
import TeamProfileView from '../../components/TeamProfileView.jsx';
import StreamingHubView from '../../components/StreamingHubView.jsx';
import { GAMES, TEAMS } from '../../data/sportsCatalog.js';
import { useLeagueFilter } from '../../hooks/useLeagueFilter.js';
import { useSeatLock } from './SeatLockContext.jsx';

function LeagueBar({ activeLeague, onChange }) {
  const { openAI } = useSeatLock();
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-dugout/80 px-4 py-3">
      <LeagueSelector activeLeague={activeLeague} onChange={onChange} />
      <button
        onClick={openAI}
        className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-600/20 px-3.5 py-1.5 text-xs font-bold text-blue-200 transition hover:bg-blue-600/30"
      >
        <Bot className="h-3.5 w-3.5 text-blue-400" />
        Asistente IA
      </button>
    </div>
  );
}

export function TicketingPage() {
  const { league, setLeague } = useLeagueFilter();
  const { lockSeats } = useSeatLock();
  const [params, setParams] = useSearchParams();
  const gameId = params.get('game');

  const selectedGame = useMemo(
    () => (gameId ? GAMES.find((g) => g.id === gameId) || null : null),
    [gameId],
  );

  const handleSelectGame = (game) => {
    if (game) {
      setParams({ game: game.id });
    } else {
      setParams({});
    }
  };

  return (
    <div className="space-y-4">
      <LeagueBar activeLeague={league} onChange={setLeague} />
      <div className="-mx-4 sm:-mx-6">
        <TicketingView
          activeLeague={league}
          selectedGame={selectedGame}
          onSelectGame={handleSelectGame}
          onLockConfirmed={lockSeats}
        />
      </div>
    </div>
  );
}

const VALID_HUB_TABS = ['standings', 'calendar', 'teams', 'venues', 'sources'];

export function SportsHubPage() {
  const { league, setLeague } = useLeagueFilter();
  const { openStream } = useSeatLock();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const activeTab = VALID_HUB_TABS.includes(rawTab) ? rawTab : 'standings';

  const handleTabChange = (nextTab) => {
    const next = new URLSearchParams(params);
    if (nextTab === 'standings') {
      next.delete('tab');
    } else {
      next.set('tab', nextTab);
    }
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-4">
      <LeagueBar activeLeague={league} onChange={setLeague} />
      <div className="-mx-4 sm:-mx-6">
        <SportsHubView
          activeLeague={league}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onSelectTeamProfile={(teamId) => navigate(`/ligas/equipo/${teamId}`)}
          onOpenSeatMap={(game) => navigate(`/boletas?game=${game.id}`)}
          onPlayGame={openStream}
        />
      </div>
    </div>
  );
}

export function LeagueTeamProfilePage() {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const { addExtraMerch, openStream } = useSeatLock();

  const team = useMemo(() => TEAMS.find((t) => t.id === teamId) || null, [teamId]);

  if (!team) {
    return (
      <div className="card space-y-4 p-8 text-center">
        <h1 className="h-section">Equipo no encontrado</h1>
        <p className="text-sm text-muted">No encontramos el perfil solicitado en el catálogo multi-liga 2026.</p>
        <Link to="/ligas" className="btn-primary">Volver al Centro Deportivo 2026</Link>
      </div>
    );
  }

  return (
    <div className="-mx-4 sm:-mx-6">
      <TeamProfileView
        team={team}
        onBack={() => (window.history.length > 1 ? navigate(-1) : navigate('/ligas?tab=teams'))}
        onOpenSeatMap={(game) => navigate(`/boletas?game=${game.id}`)}
        onAddMerch={addExtraMerch}
        onPlayGame={openStream}
      />
    </div>
  );
}

export function StreamingPage() {
  const { league, setLeague } = useLeagueFilter();
  const { openStream } = useSeatLock();

  return (
    <div className="space-y-4">
      <LeagueBar activeLeague={league} onChange={setLeague} />
      <div className="-mx-4 sm:-mx-6">
        <StreamingHubView activeLeague={league} onPlayGame={openStream} />
      </div>
    </div>
  );
}
