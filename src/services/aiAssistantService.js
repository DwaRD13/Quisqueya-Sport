// Orquestador del Asistente de IA de Quisqueya Sport con Skills Modulares y Arnés de Seguridad
// Regla fundamental: el asistente interpreta intención y consulta datos verificados;
// nunca inventa partidos/precios, nunca ejecuta pagos y limita a 4 ciclos de interacción.

import { GAMES, STANDINGS_BY_LEAGUE, STORE_PRODUCTS, TEAMS, VENUES } from '../data/sportsCatalog';

export const MAX_AI_CYCLES = 4;

// Patrones de seguridad (PCI / PII)
const CARD_NUMBER_REGEX = /\b(?:\d[ -]*?){13,19}\b/;
const PII_REQUEST_REGEX = /(correo|email|direcci[oó]n|tel[eé]fono|c[eé]dula).*(compr[oó]|asiento|usuario|otro)/i;
const PAST_YEAR_REGEX = /\b(2020|2021|2022|2023|2024|2025|ayer)\b/i;

function normalizeText(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Skill de Reglas y Calendario
function runRulesAndScheduleSkill(qNorm) {
  if (qNorm.includes('lluvia') || qNorm.includes('reembolso') || qNorm.includes('cancelad')) {
    return {
      skill: 'rules_schedule_skill',
      message:
        'Según la política estándar de Quisqueya Sport, si un partido se pospone por lluvia, tu boleta QR conserva validez para la fecha reprogramada o puedes solicitar cambio/crédito desde "Mis Boletas" una vez la liga confirme la reprogramación.',
      alternatives: [],
    };
  }
  if (qNorm.includes('posicion') || qNorm.includes('tabla')) {
    const leagueKey = qNorm.includes('lnb')
      ? 'lnb'
      : qNorm.includes('verano') || qNorm.includes('lidove')
      ? 'lidove'
      : qNorm.includes('voleibol') || qNorm.includes('lvs') || qNorm.includes('reinas')
      ? 'lvs'
      : 'lidom';
    const table = STANDINGS_BY_LEAGUE[leagueKey];
    const top3 = table.rows
      .slice(0, 3)
      .map((r) =>
        r.g != null && r.p != null
          ? `${r.pos}. ${r.team} (${r.g}-${r.p})`
          : `${r.pos}: ${r.team} (${r.extra2})`
      )
      .join(' • ');
    return {
      skill: 'rules_schedule_skill',
      message: `Aquí tienes el pulso de la tabla (${table.label}): ${top3}. Puedes ver la clasificación completa en la pestaña Deportes y Stats.`,
      alternatives: [],
    };
  }
  if (qNorm.includes('formato') || qNorm.includes('round robin') || qNorm.includes('playoff')) {
    return {
      skill: 'rules_schedule_skill',
      message:
        'En LIDOM los 4 clasificados disputan un Round Robin (todos contra todos) antes de la Serie Final al mejor de 7; en la LNB el formato avanza a fases de eliminación/series de playoffs por enfrentamiento directo en baloncesto.',
      alternatives: [],
    };
  }
  return null;
}

// Skill de Mercancía
function runMerchSkill(qNorm) {
  if (
    qNorm.includes('talla') ||
    qNorm.includes('mido') ||
    qNorm.includes('peso') ||
    qNorm.includes('jersey') ||
    qNorm.includes('gorra') ||
    qNorm.includes('hoodie') ||
    qNorm.includes('camiseta')
  ) {
    if (qNorm.includes('talla') || qNorm.includes('mido') || qNorm.includes('peso')) {
      return {
        skill: 'merch_skill',
        message:
          'Guía rápida de tallas oficiales (ajuste atlético regular): si mides entre 5\'9" y 5\'11" (170–190 lb), la talla recomendada es L (o XL si prefieres llevar el jersey holgado). Puedes verificar disponibilidad exacta en nuestra Tienda Oficial.',
        alternatives: [],
      };
    }

    const matchedProducts = STORE_PRODUCTS.filter((p) => {
      const team = TEAMS.find((t) => t.id === p.teamId);
      const hay = normalizeText(`${p.name} ${p.categoryLabel} ${team?.name || ''}`);
      return qNorm
        .split(/\s+/)
        .some((w) => w.length > 3 && hay.includes(w));
    }).slice(0, 3);

    if (matchedProducts.length > 0) {
      const list = matchedProducts
        .map((p) => `• ${p.name} — RD$ ${p.price.toLocaleString()} (Tallas: ${p.sizes.join(', ')})`)
        .join('\n');
      return {
        skill: 'merch_skill',
        message: `Encontré estos productos oficiales disponibles en inventario (demo):\n${list}`,
        alternatives: [],
      };
    }
  }
  return null;
}

// Skill de Boletas (consulta estructurada sobre GAMES y VENUES)
function runTicketsSkill(qNorm) {
  // Detectar cantidad solicitada
  let qty = 2;
  const numMatch = qNorm.match(/\b([1-9]|1[0-5])\b/);
  if (numMatch) qty = parseInt(numMatch[1], 10);
  else if (qNorm.includes('una ') || qNorm.includes('un ')) qty = 1;
  else if (qNorm.includes('dos')) qty = 2;
  else if (qNorm.includes('tres')) qty = 3;
  else if (qNorm.includes('cuatro')) qty = 4;

  if (qty > 6) {
    return {
      skill: 'tickets_skill',
      message:
        'Para proteger la disponibilidad, el máximo por reserva en línea es de 6 boletas por orden. Puedes realizar dos reservas consecutivas o contactar soporte para grupos corporativos.',
      alternatives: [],
    };
  }

  // Filtrar partidos abiertos (rechaza pospuestos/cancelados/cerrados)
  const openGames = GAMES.filter((g) => g.ticketSalesStatus === 'open' && g.status !== 'cancelled' && g.status !== 'postponed_rain');

  // Buscar coincidencia por equipo o liga
  const matchedGames = openGames.filter((g) => {
    const home = TEAMS.find((t) => t.id === g.homeTeamId);
    const away = TEAMS.find((t) => t.id === g.awayTeamId);
    const haystack = normalizeText(
      `${g.title} ${g.league} ${g.leagueLabel} ${g.venue} ${home?.name || ''} ${away?.name || ''} ${(home?.aliases || []).join(' ')}`
    );
    const keywords = qNorm.split(/\s+/).filter((w) => w.length > 3 && !['quiero', 'boletas', 'boleta', 'entradas', 'entrada', 'para', 'juego', 'partido', 'contra', 'cerca', 'este', 'cuanto', 'cuestan', 'tienen', 'disponibles'].includes(w));
    if (keywords.length === 0) return true;
    return keywords.some((kw) => haystack.includes(kw));
  });

  if (matchedGames.length === 0) {
    return {
      skill: 'tickets_skill',
      message:
        'No encontré partidos con venta abierta que coincidan exactamente con ese equipo o búsqueda en el catálogo autorizado. Verifica el nombre del equipo o explora la cartelera de Boletas.',
      alternatives: [],
    };
  }

  // Preferencia de zona
  const preferredZone = qNorm.includes('tabloncillo')
    ? 'tabloncillo'
    : qNorm.includes('dugout')
    ? 'dugout'
    : qNorm.includes('palco')
    ? 'palco'
    : qNorm.includes('vip')
    ? 'vip'
    : qNorm.includes('grada')
    ? 'gradas'
    : qNorm.includes('cancha')
    ? 'cancha'
    : null;

  const alternatives = [];
  for (const game of matchedGames) {
    const venue = VENUES.find((v) => v.id === game.venueId);
    if (!venue) continue;

    const sortedSections = [...venue.sections].sort((a, b) => {
      if (preferredZone) {
        const aMatch = a.zoneType === preferredZone ? -1 : 0;
        const bMatch = b.zoneType === preferredZone ? -1 : 0;
        if (aMatch !== bMatch) return aMatch - bMatch;
      }
      return a.basePrice - b.basePrice;
    });

    for (const sec of sortedSections) {
      if (alternatives.length >= 3) break;
      alternatives.push({
        optionId: `${game.id}-${sec.code}`,
        gameId: game.id,
        gameTitle: game.title,
        leagueLabel: game.leagueLabel,
        dateLabel: game.dateLabel,
        venueName: venue.name,
        sectionCode: sec.code,
        sectionName: sec.name,
        quantity: qty,
        unitPrice: sec.basePrice,
        totalPrice: sec.basePrice * qty,
      });
    }
    if (alternatives.length >= 3) break;
  }

  return {
    skill: 'tickets_skill',
    message: `¡Perfecto! Consulté la disponibilidad demostrativa y encontré ${alternatives.length} alternativa(s) válida(s) para ${qty} boleta(s). Selecciona una para bloquear tus asientos por 10 minutos y pasar al Checkout:`,
    alternatives,
  };
}

export function processAssistantMessage({ text, currentCycle }) {
  const nextCycle = currentCycle + 1;

  // Guardrail 1: Límite duro de 4 ciclos
  if (currentCycle >= MAX_AI_CYCLES) {
    return {
      cycle: MAX_AI_CYCLES,
      blockedByGuardrail: 'MAX_CYCLES',
      skill: 'guardrail',
      message:
        'Has alcanzado el máximo de 4 ciclos de asistencia en esta sesión. Para completar tu compra sin demoras, continúa directamente en el mapa interactivo de Boletas o inicia una nueva consulta.',
      alternatives: [],
    };
  }

  // Guardrail 2: Protección PCI-DSS (no recibir tarjetas)
  if (CARD_NUMBER_REGEX.test(text) || /tarjeta|cvv|c[oó]brame|pagar aqu[ií]/i.test(text)) {
    return {
      cycle: nextCycle,
      blockedByGuardrail: 'PCI_PROTECTION',
      skill: 'guardrail',
      message:
        'Por tu seguridad (cumplimiento PCI-DSS), nunca compartas datos de tarjetas ni ejecutes pagos en el chat. Selecciona tu alternativa y completa el pago exclusivamente en el Checkout seguro.',
      alternatives: [],
    };
  }

  // Guardrail 3: Protección PII
  if (PII_REQUEST_REGEX.test(text)) {
    return {
      cycle: nextCycle,
      blockedByGuardrail: 'PII_PROTECTION',
      skill: 'guardrail',
      message:
        'No tengo permiso para acceder ni compartir datos personales o de compra de otros usuarios.',
      alternatives: [],
    };
  }

  // Guardrail 4: Rechazo de fechas pasadas
  if (PAST_YEAR_REGEX.test(text)) {
    return {
      cycle: nextCycle,
      blockedByGuardrail: 'PAST_DATE',
      skill: 'guardrail',
      message:
        'No es posible reservar boletas para fechas pasadas o partidos ya finalizados/cancelados. Indícame un partido próximo o de este fin de semana.',
      alternatives: [],
    };
  }

  const qNorm = normalizeText(text);

  // Enrutamiento a Skills modulares
  const rulesRes = runRulesAndScheduleSkill(qNorm);
  if (rulesRes) return { cycle: nextCycle, blockedByGuardrail: null, ...rulesRes };

  const merchRes = runMerchSkill(qNorm);
  if (merchRes) return { cycle: nextCycle, blockedByGuardrail: null, ...merchRes };

  const ticketsRes = runTicketsSkill(qNorm);
  return { cycle: nextCycle, blockedByGuardrail: null, ...ticketsRes };
}
