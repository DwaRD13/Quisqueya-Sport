import React, { useMemo, useState, useEffect } from 'react';
import {
  Ticket,
  MapPin,
  Clock,
  ShieldCheck,
  Check,
  AlertTriangle,
  ArrowLeft,
  Calendar,
} from 'lucide-react';
import { GAMES, LEAGUES } from '../data/sportsCatalog';
import { createSeatReservation, generateSeatMapForGame } from '../services/seatLockService';

export default function TicketingView({
  activeLeague,
  selectedGame,
  onSelectGame,
  onLockConfirmed,
}) {
  const openGames = useMemo(() => {
    const list = GAMES.filter((g) => g.ticketSalesStatus === 'open');
    return activeLeague === 'all' ? list : list.filter((g) => g.league === activeLeague);
  }, [activeLeague]);

  const [activeSectionCode, setActiveSectionCode] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const seatMap = useMemo(() => {
    if (!selectedGame) return null;
    return generateSeatMapForGame(selectedGame);
  }, [selectedGame]);

  useEffect(() => {
    if (seatMap && seatMap.sections.length > 0) {
      setActiveSectionCode(seatMap.sections[0].code);
      setSelectedSeats([]);
      setErrorMsg('');
    }
  }, [seatMap]);

  const currentSection = useMemo(() => {
    if (!seatMap) return null;
    return seatMap.sections.find((s) => s.code === activeSectionCode) || seatMap.sections[0];
  }, [seatMap, activeSectionCode]);

  const toggleSeat = (seat) => {
    if (seat.status !== 'available') return;
    setErrorMsg('');
    setSelectedSeats((prev) => {
      const exists = prev.find((s) => s.id === seat.id);
      if (exists) return prev.filter((s) => s.id !== seat.id);
      if (prev.length >= 6) {
        setErrorMsg('Máximo 6 boletas por reserva para prevenir acaparamiento.');
        return prev;
      }
      return [...prev, seat];
    });
  };

  const handleLockSeats = () => {
    const res = createSeatReservation({ game: selectedGame, selectedSeats });
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    onLockConfirmed(res.reservation);
    setSelectedSeats([]);
  };

  const subtotal = selectedSeats.reduce((acc, s) => acc + s.price, 0);
  const currentLeagueObj = LEAGUES.find((l) => l.id === activeLeague) || LEAGUES[0];

  // Vista 1: Cartelera de partidos con boletas abiertas
  if (!selectedGame) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
              Boletería Inteligente • {currentLeagueObj.name}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Compra de Boletas con Mapa Interactivo y Bloqueo de 10 Minutos
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Selecciona un partido para explorar los sectores del recinto, bloquear tus asientos y generar boletos digitales QR.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold self-start">
            Disponibilidad y precios demostrativos
          </span>
        </div>

        {openGames.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#151e2b] border border-slate-800 text-center space-y-2">
            <Ticket className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-sm font-bold text-white">
              No hay eventos con venta abierta para esta liga en la muestra actual.
            </p>
            <p className="text-xs text-slate-400">
              Cambia el Selector Dinámico de Ligas a TODAS para explorar todos los recintos disponibles.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {openGames.map((game) => (
              <div
                key={game.id}
                className="sport-card-hover rounded-2xl overflow-hidden bg-[#151e2b] border border-slate-800 hover:border-blue-500/60 flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44">
                    <img
                      src={game.thumbImage}
                      alt={game.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#151e2b] via-black/30 to-transparent" />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-slate-950/85 text-[10px] font-bold text-blue-300 border border-slate-700">
                      {game.leagueLabel}
                    </span>
                    <span className="absolute bottom-3 left-3 text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {game.dateLabel}
                    </span>
                  </div>
                  <div className="p-5 space-y-1.5">
                    <h2 className="font-extrabold text-base text-white">{game.title}</h2>
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" /> {game.venue}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-emerald-400 font-semibold">
                    QR Digital Anti-Duplicación
                  </span>
                  <button
                    onClick={() => onSelectGame(game)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Ticket className="w-4 h-4" /> Elegir Asientos
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Vista 2: Mapa Interactivo de Asientos del Partido Seleccionado
  const isBaseball = seatMap.venue.layoutType === 'baseball_stadium';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => onSelectGame(null)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Cambiar partido
        </button>
        <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full">
          <Clock className="w-3.5 h-3.5" />
          Bloqueo temporal de asientos: 10 minutos validados en servidor
        </div>
      </div>

      {/* Cabecera del evento */}
      <div className="rounded-2xl bg-[#151e2b] border border-slate-800 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase text-blue-400">
            {selectedGame.leagueLabel} • {selectedGame.dateLabel}
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-white mt-0.5">
            {selectedGame.title}
          </h1>
          <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" /> {seatMap.venue.name} (
            {seatMap.venue.city})
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Control anti-sobreventa y boletos QR únicos</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Columna Izquierda (8 cols): Esquema visual del recinto + Selector de asientos */}
        <div className="lg:col-span-8 rounded-2xl bg-[#151e2b] border border-slate-800 p-5 space-y-5">
          {/* Diagrama SVG del Recinto (Diamante Béisbol o Tabloncillo/Cancha) */}
          <div className="rounded-xl bg-[#0f141c] border border-slate-800 p-4 flex flex-col items-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
              Plano Interactivo — {seatMap.venue.name}
            </div>
            {isBaseball ? (
              <svg viewBox="0 0 420 180" className="w-full max-w-md h-40">
                <path
                  d="M210 155 L75 60 A160 160 0 0 1 345 60 Z"
                  fill="#14532d"
                  stroke="#22c55e"
                  strokeWidth="2"
                  opacity="0.7"
                />
                <polygon
                  points="210,148 165,103 210,58 255,103"
                  fill="#92400e"
                  stroke="#fbbf24"
                  strokeWidth="1.5"
                  opacity="0.85"
                />
                <circle cx="210" cy="148" r="5" fill="#ffffff" />
                <text x="210" y="34" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">
                  JARDÍN CENTRAL
                </text>
                <text x="210" y="170" textAnchor="middle" fill="#60a5fa" fontSize="10" fontWeight="700">
                  HOME PLATE / PALCOS A Y DUGOUTS
                </text>
              </svg>
            ) : (
              <svg viewBox="0 0 420 160" className="w-full max-w-md h-36">
                <rect
                  x="50"
                  y="20"
                  width="320"
                  height="120"
                  rx="8"
                  fill="#78350f"
                  stroke="#f59e0b"
                  strokeWidth="2.5"
                  opacity="0.85"
                />
                <line x1="210" y1="20" x2="210" y2="140" stroke="#fef3c7" strokeWidth="1.5" />
                <circle cx="210" cy="80" r="22" fill="none" stroke="#fef3c7" strokeWidth="1.5" />
                <text x="210" y="84" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
                  {seatMap.venue.layoutType === 'volleyball_palace' ? 'CANCHA VOLEIBOL' : 'TABLONCILLO'}
                </text>
              </svg>
            )}

            {/* Sectores clickeables */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-3">
              {seatMap.sections.map((sec) => {
                const active = currentSection?.code === sec.code;
                return (
                  <button
                    key={sec.code}
                    onClick={() => setActiveSectionCode(sec.code)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition flex items-center gap-2 ${
                      active
                        ? 'bg-blue-600 border-blue-400 text-white shadow'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: sec.color }}
                    />
                    <span>{sec.name}</span>
                    <span className="font-mono text-[11px] opacity-90">
                      RD$ {sec.basePrice.toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cuadrícula de Asientos del Sector Activo */}
          {currentSection && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold text-white">
                    Sector: {currentSection.name}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {currentSection.availableCount} asientos disponibles en muestra • RD${' '}
                    {currentSection.basePrice.toLocaleString()} c/u
                  </p>
                </div>

                {/* Leyenda */}
                <div className="flex items-center gap-3 text-[11px] text-slate-300">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500" />
                    Disponible
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded bg-blue-600" />
                    Seleccionado
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded bg-amber-500/30 border border-amber-500/50" />
                    Bloqueado
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded bg-slate-800" />
                    Vendido
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-8 gap-2">
                {currentSection.seats.map((seat) => {
                  const isSelected = selectedSeats.some((s) => s.id === seat.id);
                  const isAvailable = seat.status === 'available';
                  const isLockedOther = seat.status === 'locked_other';

                  return (
                    <button
                      key={seat.id}
                      disabled={!isAvailable}
                      onClick={() => toggleSeat(seat)}
                      aria-label={`Fila ${seat.row} Asiento ${seat.number} - ${seat.status}`}
                      className={`py-2.5 rounded-lg font-mono text-xs font-bold transition border ${
                        isSelected
                          ? 'bg-blue-600 border-blue-400 text-white shadow-md scale-105'
                          : isAvailable
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30'
                          : isLockedOther
                          ? 'bg-amber-500/15 border-amber-500/30 text-amber-400/60 cursor-not-allowed'
                          : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      {seat.row}
                      {seat.number}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Columna Derecha (4 cols): Resumen de Selección y Bloqueo 10 min */}
        <div className="lg:col-span-4 rounded-2xl bg-[#151e2b] border border-slate-800 p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Ticket className="w-4 h-4 text-blue-400" /> Asientos Seleccionados (
              {selectedSeats.length}/6)
            </h2>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {selectedSeats.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-900/70 border border-dashed border-slate-800 text-center text-xs text-slate-400">
                Haz clic en los asientos disponibles (verde) para agregarlos a tu reserva temporal de 10 minutos.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {selectedSeats.map((s) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-white">{s.sectionName}</div>
                      <div className="text-slate-400 font-mono">
                        Fila {s.row} • Asiento {s.number}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold text-emerald-400">
                        RD$ {s.price.toLocaleString()}
                      </span>
                      <button
                        onClick={() => toggleSeat(s)}
                        className="text-rose-400 hover:text-rose-300 font-bold"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400 font-semibold">Subtotal Boletas</span>
              <span className="font-mono text-xl font-black text-white">
                RD$ {subtotal.toLocaleString()}
              </span>
            </div>

            <button
              disabled={selectedSeats.length === 0}
              onClick={handleLockSeats}
              className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition"
            >
              <Check className="w-4 h-4" />
              Bloquear Asientos (10 min) e Ir al Carrito
            </button>
            <p className="text-[11px] text-slate-400 text-center">
              Podrás combinar estas boletas con mercancía oficial en una misma transacción.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
