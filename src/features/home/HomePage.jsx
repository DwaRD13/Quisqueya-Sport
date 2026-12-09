import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Ticket } from 'lucide-react';
import { Img, SectionHeader, Chips, money } from '../../shared/ui.jsx';
import GameCard, { TeamLogo } from '../games/GameCard.jsx';
import { STANDINGS, statusLabel, recentResults, todayGames, nextGames } from '../games/games.js';
import { useAuth } from '../account/auth.jsx';
import { useSeatLock } from '../multileague/SeatLockContext.jsx';
import { LEAGUES, TEAMS, getStadium, getTeam } from '../../data/catalog.js';
import { NEWS_2026 } from '../../data/dataSources2026.js';
import { VIDEOS, thumb } from '../../data/videos.js';
import { CATALOG } from '../store/cart.jsx';
import ProductCard from '../store/ProductCard.jsx';
import { TeamCard } from '../teams/TeamsPages.jsx';
import SportsImage from '../../components/SportsImage.jsx';
import SportsDataSourceBadge from '../../components/SportsDataSourceBadge.jsx';

const TABS = [
  { id: 'next', label: 'Próximos' },
  { id: 'today', label: 'Hoy' },
  { id: 'results', label: 'Resultados' },
];

function Hero({ team, onOpenAI }) {
  const game = (team && nextGames({ team: team.slug, n: 1 })[0]) ?? nextGames({ n: 1 })[0];
  if (!game) return null;
  const isFav = team && (game.away.slug === team.slug || game.home.slug === team.slug);
  const home = getTeam(game.home.slug);
  const stadium = getStadium(home?.stadium);
  const rec = (slug) => STANDINGS.find((s) => s.slug === slug);
  const a = rec(game.away.slug);
  const h = rec(game.home.slug);
  return (
    <section aria-label="Partido destacado" className="relative flex min-h-[440px] items-end overflow-hidden rounded-3xl">
      <Img src={stadium?.image} alt={stadium?.name ?? 'Estadio'} className="absolute inset-0 h-full w-full" />
      <div className="relative flex w-full flex-wrap items-end justify-between gap-8 bg-gradient-to-t from-night via-night/85 to-transparent p-6 pt-32 sm:p-10">
        <div className="flex max-w-xl flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <span className="tag bg-flag-deep text-flag-soft">{statusLabel(game)}</span>
            <span className="tag bg-line">{isFav ? `TU EQUIPO · ${team.name.toUpperCase()}` : 'PRÓXIMO PARTIDO · LIDOM'}</span>
          </div>
          <h1 className="h-display text-5xl sm:text-7xl lg:text-8xl">{game.away.name}<br /><span className="text-[0.5em] text-muted">en</span> {game.home.name}</h1>
          {a && h && <p className="text-muted">{home?.name} ({h.wins}-{h.losses}) recibe a {getTeam(game.away.slug)?.name} ({a.wins}-{a.losses}){stadium ? ` en el ${stadium.name}` : ''}.</p>}
          <div className="flex flex-wrap gap-3">
            <Link to={`/partidos/${game.id}`} className="btn-primary">Ver partido</Link>
            <Link to="/boletas" className="btn-ghost"><Ticket size={18} aria-hidden="true" /> Mapa de boletas</Link>
            <button type="button" onClick={onOpenAI} className="btn-ghost"><Bot size={18} aria-hidden="true" /> Asistente IA</button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <TeamLogo team={game.away} size={96} />
          <span className="font-mono text-2xl font-bold text-faint">VS</span>
          <TeamLogo team={game.home} size={96} />
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  const { openAI } = useSeatLock();
  // Only LIDOM favorites have game data; other sports fall back to the general view.
  const fav = getTeam(user?.favoriteTeam);
  const favTeam = fav?.league === 'lidom' ? fav : null;
  const [tab, setTab] = useState('next');
  const [mine, setMine] = useState(true);
  const [league, setLeague] = useState('all');
  const scope = favTeam && mine ? favTeam.slug : null;
  const forTeam = (list) => (scope ? list.filter((g) => g.away.slug === scope || g.home.slug === scope) : list);
  const games = { next: nextGames({ team: scope, n: 6 }), today: forTeam(todayGames()), results: forTeam(recentResults(scope ? 40 : 6)).slice(0, 6) }[tab];
  const latestVideos = [...VIDEOS].sort((x, y) => y.date.localeCompare(x.date)).slice(0, 3);
  const featured = ['official-licey-jersey-2026-white', 'aguilas-cibaenas-new-era-59fifty', '2026-2027-leones-del-escogido-authentic-jersey-white-red', 'ticket-palcos-a']
    .map((id) => CATALOG.find((p) => p.id === id) ?? CATALOG.find((p) => p.id.startsWith(id))).filter(Boolean);
  const teams = TEAMS.filter((t) => league === 'all' || t.league === league);

  return (
    <div className="flex flex-col gap-14">
      <Hero team={favTeam} onOpenAI={openAI} />

      <div className="flex flex-wrap gap-8">
        <section className="min-w-0 flex-[999_1_560px]">
          <SectionHeader title={scope ? `Partidos · ${favTeam.name}` : 'Partidos'} to={scope ? `/partidos?equipo=${scope}` : '/partidos'}>
            <div className="flex flex-wrap gap-2">
              <Chips label="Partidos" options={TABS} value={tab} onChange={setTab} />
              {favTeam && <Chips label="Equipo" options={[{ id: 'mine', label: 'Mi equipo' }, { id: 'all', label: 'Todos' }]} value={mine ? 'mine' : 'all'} onChange={(id) => setMine(id === 'mine')} />}
            </div>
          </SectionHeader>
          {games.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{games.map((g) => <GameCard key={g.id} game={g} />)}</div>
          ) : <p className="card p-8 text-center text-muted">{tab === 'today' && scope ? `${favTeam.name} no juega hoy.` : 'No hay partidos en esta vista.'}</p>}
          {!user && <p className="mt-3 text-sm text-muted"><Link to="/registro" className="font-semibold text-flag-soft">Crea una cuenta</Link> y elige tu equipo favorito para ver primero sus partidos.</p>}
        </section>
        <aside className="card flex-[1_1_300px] self-start p-5">
          <h2 className="mb-3 font-display text-2xl font-bold uppercase">Posiciones LIDOM</h2>
          <table className="w-full text-sm">
            <thead className="font-mono text-[11px] text-muted"><tr className="text-right"><th className="py-2 text-left">EQUIPO</th><th>G</th><th>P</th><th>PCT</th><th>JD</th></tr></thead>
            <tbody className="font-mono">
              {STANDINGS.map((s) => (
                <tr key={s.slug} className="border-t border-line text-right">
                  <td className="py-3 text-left font-sans font-semibold"><Link to={`/equipos/${s.slug}`} className="flex items-center gap-2 hover:text-flag-soft"><span className="h-2.5 w-2.5 rounded-full" style={{ background: getTeam(s.slug)?.color }} />{s.team}</Link></td>
                  <td>{s.wins}</td><td>{s.losses}</td><td>{s.pct}</td><td className="text-muted">{s.gb}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Link to="/posiciones" className="mt-3 inline-block text-sm font-semibold text-flag-soft">Tabla completa →</Link>
        </aside>
      </div>

      <section>
        <SectionHeader title="Videos" to="/videos" />
        <div className="grid gap-4 md:grid-cols-3">
          {latestVideos.map((v) => (
            <Link key={v.id} to={v.gameId ? `/partidos/${v.gameId}` : '/videos'} className="group flex flex-col gap-2">
              <div className="relative overflow-hidden rounded-2xl">
                <Img src={thumb(v.id)} alt={v.title} className="aspect-video w-full transition group-hover:scale-[1.03]" />
                <span className="absolute bottom-3 left-3 tag bg-red text-white">▶ VER</span>
              </div>
              <b className="leading-snug">{v.title}</b>
              <span className="text-xs text-muted">{v.channel}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader title="Equipos" to="/equipos">
          <Chips label="Liga" options={LEAGUES} value={league} onChange={setLeague} />
        </SectionHeader>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{teams.map((t) => <TeamCard key={t.slug} team={t} />)}</div>
      </section>

      <section>
        <SectionHeader title="Panorama Deportivo RD 2026" to="/ligas" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {NEWS_2026.map((item) => (
            <Link
              key={item.id}
              to={`/ligas?league=${item.league}`}
              className="sport-card-hover card flex flex-col justify-between overflow-hidden border border-line transition hover:border-edge"
            >
              <div>
                <div className="relative h-36">
                  <SportsImage src={item.image} alt={item.title} credit={item.imageCredit} showCredit />
                  <span className="absolute left-2.5 top-2.5 rounded bg-night/85 px-2 py-0.5 text-[10px] font-bold text-chalk border border-line">{item.tag}</span>
                </div>
                <div className="space-y-1.5 p-4">
                  <h3 className="line-clamp-2 text-sm font-bold leading-snug">{item.title}</h3>
                  <p className="line-clamp-3 text-xs leading-relaxed text-muted">{item.summary}</p>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-[10px] text-muted">
                <span className="truncate">{item.sourceName}</span>
                <SportsDataSourceBadge status={item.verificationLevel} customLabel="2026" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader title="Tienda oficial" to="/tienda" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{featured.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        <p className="mt-3 text-xs text-muted">Boletas desde {money(350)} · jerseys desde {money(Math.min(...CATALOG.filter((p) => p.category === 'jersey').map((p) => p.price)))}</p>
      </section>
    </div>
  );
}
