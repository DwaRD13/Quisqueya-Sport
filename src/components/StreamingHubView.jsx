import React, { useMemo, useState } from 'react';
import { Play, Radio, Tv, Subtitles, ShieldCheck, Clock } from 'lucide-react';
import { GAMES, LEAGUES, MEDIA_HUB_ITEMS } from '../data/sportsCatalog';

export default function StreamingHubView({ activeLeague, onPlayGame }) {
  const [mediaTab, setMediaTab] = useState('all'); // 'all' | 'live' | 'upcoming' | 'replay' | 'summary' | 'highlight'
  const [quality, setQuality] = useState('Auto (HLS ABR)');

  const items = useMemo(() => {
    return MEDIA_HUB_ITEMS.filter((m) => {
      if (activeLeague !== 'all' && m.league !== activeLeague) return false;
      if (mediaTab !== 'all' && m.type !== mediaTab) return false;
      return true;
    });
  }, [activeLeague, mediaTab]);

  const currentLeagueObj = LEAGUES.find((l) => l.id === activeLeague) || LEAGUES[0];

  const handleOpenItem = (item) => {
    const game = GAMES.find((g) => g.id === item.gameId) || GAMES[0];
    onPlayGame(game);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5" /> Hub Multimedia & Streaming HLS • {currentLeagueObj.name}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            En Vivo, Repeticiones, Resúmenes y Mejores Jugadas
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Arquitectura preparada para HLS adaptativo (ABR) sobre CDN especializada, con subtítulos asistidos por IA bajo revisión editorial y control de derechos territoriales.
          </p>
        </div>

        {/* Selector de calidad HLS */}
        <div className="flex items-center gap-2 text-xs">
          <Tv className="w-4 h-4 text-blue-400" />
          <span className="text-slate-400">Calidad HLS:</span>
          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value)}
            className="bg-[#151e2b] border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
          >
            <option>Auto (HLS ABR)</option>
            <option>1080p 60fps</option>
            <option>720p HD</option>
            <option>480p Ahorro de Datos</option>
          </select>
        </div>
      </div>

      {/* Pestañas Multimedia */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'all', label: 'Todo el Hub' },
          { id: 'live', label: 'En Vivo' },
          { id: 'upcoming', label: 'Próximos Eventos' },
          { id: 'replay', label: 'Repeticiones Completas' },
          { id: 'summary', label: 'Resúmenes' },
          { id: 'highlight', label: 'Mejores Jugadas' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setMediaTab(t.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              mediaTab === t.id
                ? 'bg-blue-600 text-white shadow'
                : 'bg-[#151e2b] border border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Grid de Contenido */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => handleOpenItem(item)}
            className="sport-card-hover group rounded-2xl overflow-hidden bg-[#151e2b] border border-slate-800 hover:border-blue-500/60 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#151e2b] via-black/25 to-black/40" />

                <div className="absolute top-3 inset-x-3 flex items-center justify-between">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      item.type === 'live'
                        ? 'bg-red-600 text-white'
                        : 'bg-slate-950/85 text-slate-200 border border-slate-700'
                    }`}
                  >
                    {item.duration}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-950/85 text-[10px] text-blue-300 font-semibold">
                    {item.quality}
                  </span>
                </div>

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-blue-600/90 group-hover:bg-blue-500 text-white flex items-center justify-center shadow-xl transition">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-2">
                <h2 className="font-bold text-sm text-white line-clamp-2">{item.title}</h2>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {item.views}
                  </span>
                  {item.hasAiSubtitles && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-semibold">
                      <Subtitles className="w-3 h-3" /> Subtítulos IA (CC)
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="px-4 py-2.5 border-t border-slate-800 text-[10px] text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="truncate">{item.licenseNote}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
