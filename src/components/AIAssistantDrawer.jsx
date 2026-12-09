import React, { useState } from 'react';
import {
  Bot,
  X,
  Send,
  ShieldCheck,
  Ticket,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import { MAX_AI_CYCLES, processAssistantMessage } from '../services/aiAssistantService';
import { GAMES } from '../data/sportsCatalog';
import { createSeatReservation, generateSeatMapForGame } from '../services/seatLockService';

const QUICK_PROMPTS = [
  'Quiero dos boletas para el juego de Metros contra Leones el sábado, cerca del tabloncillo',
  'Necesito dos entradas para el Licey contra las Águilas cerca del dugout',
  '¿Cuánto cuestan cuatro entradas para los Granjeros de Moca?',
  '¿Qué pasa con mi boleta si el juego se suspende por lluvia?',
];

export default function AIAssistantDrawer({
  isOpen,
  onClose,
  onLockFromAssistant,
}) {
  const [input, setInput] = useState('');
  const [cycle, setCycle] = useState(0);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      skill: 'brand_voice_skill',
      text: '¡Qué lo qué, fanático! Soy el asistente de Quisqueya Sport. Pídeme boletas por equipo, liga o zona, consulta tablas o tallas de mercancía. (Máximo 4 ciclos • Sin pagos directos en chat).',
      alternatives: [],
    },
  ]);

  if (!isOpen) return null;

  const handleSend = (rawText) => {
    const query = (rawText ?? input).trim();
    if (!query) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: query };
    const res = processAssistantMessage({ text: query, currentCycle: cycle });
    setCycle(res.cycle);

    const botMsg = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      skill: res.skill,
      guardrail: res.blockedByGuardrail,
      text: res.message,
      alternatives: res.alternatives || [],
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSelectAlternative = (alt) => {
    const game = GAMES.find((g) => g.id === alt.gameId);
    if (!game) return;
    const seatMap = generateSeatMapForGame(game);
    const sec = seatMap.sections.find((s) => s.code === alt.sectionCode);
    const availableSeats = (sec?.seats || [])
      .filter((s) => s.status === 'available')
      .slice(0, alt.quantity);

    const lockRes = createSeatReservation({ game, selectedSeats: availableSeats });
    if (lockRes.ok) {
      onLockFromAssistant(lockRes.reservation);
      onClose();
    }
  };

  const handleReset = () => {
    setCycle(0);
    setMessages([
      {
        id: 'welcome-reset',
        role: 'assistant',
        skill: 'brand_voice_skill',
        text: 'Nueva sesión iniciada (Ciclo 0 de 4). ¿Qué partido o producto oficial te gustaría consultar?',
        alternatives: [],
      },
    ]);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#111824] border-l border-slate-800 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm text-white">Asistente Quisqueya Sport</h2>
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>Guardrails Activos • Ciclo {cycle}/{MAX_AI_CYCLES}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={handleReset}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              title="Reiniciar conversación"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Cerrar asistente"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mensajes */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : m.guardrail
                    ? 'bg-amber-500/15 border border-amber-500/40 text-amber-100'
                    : 'bg-[#172131] border border-slate-800 text-slate-200'
                }`}
              >
                {m.guardrail && (
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-amber-400 mb-1">
                    <AlertTriangle className="w-3 h-3" /> Arnés de Seguridad: {m.guardrail}
                  </div>
                )}
                {m.text}
              </div>

              {/* Hasta 3 alternativas estructuradas */}
              {m.alternatives && m.alternatives.length > 0 && (
                <div className="w-full space-y-2 mt-2">
                  {m.alternatives.map((alt) => (
                    <div
                      key={alt.optionId}
                      className="p-3 rounded-xl bg-slate-900 border border-slate-700/80 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-bold uppercase text-blue-400">
                            {alt.leagueLabel} • {alt.dateLabel}
                          </div>
                          <div className="text-xs font-bold text-white">{alt.gameTitle}</div>
                          <div className="text-[11px] text-slate-400">
                            {alt.sectionName} • {alt.venueName}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono text-sm font-black text-emerald-400">
                            RD$ {alt.totalPrice.toLocaleString()}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {alt.quantity} × RD$ {alt.unitPrice.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleSelectAlternative(alt)}
                        className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        Bloquear {alt.quantity} Asiento(s) (10 min) e Ir a Checkout
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Sugerencias rápidas */}
          {cycle === 0 && (
            <div className="space-y-1.5 pt-2">
              <div className="text-[10px] font-bold uppercase text-slate-500">
                Consultas de prueba rápidas
              </div>
              {QUICK_PROMPTS.map((qp, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(qp)}
                  className="w-full text-left p-2.5 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition"
                >
                  “{qp}”
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3.5 bg-slate-900 border-t border-slate-800 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={cycle >= MAX_AI_CYCLES}
            placeholder={
              cycle >= MAX_AI_CYCLES
                ? 'Límite de 4 ciclos alcanzado (reinicia para otra consulta)'
                : 'Ej: 2 boletas Metros vs Leones cerca del tabloncillo...'
            }
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={cycle >= MAX_AI_CYCLES || !input.trim()}
            className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white transition"
            aria-label="Enviar consulta"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
