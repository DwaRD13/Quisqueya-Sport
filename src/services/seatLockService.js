// Servicio de boletería y bloqueo temporal de asientos (Seat Locking - 10 minutos)
// En producción, este servicio consume POST /api/v1/reservations/lock con validación ACID en PostgreSQL.
// En el prototipo, emula el contrato transaccional en memoria y valida expiración por timestamp.

import { VENUES } from '../data/sportsCatalog';

export const SEAT_LOCK_TTL_SECONDS = 600; // 10 minutos obligatorios

// Genera una cuadrícula determinista de asientos por sector de un recinto
export function generateSeatMapForGame(game) {
  const venue = VENUES.find((v) => v.id === game.venueId) || VENUES[0];
  const rows = ['A', 'B', 'C', 'D'];
  const seatsPerRow = 8;

  const sections = venue.sections.map((sec, sIdx) => {
    const seats = [];
    rows.forEach((row, rIdx) => {
      for (let num = 1; num <= seatsPerRow; num++) {
        // Estado inicial determinista demostrativo (algunos vendidos/reservados)
        const seed = (sIdx * 13 + rIdx * 7 + num * 5 + game.id.length) % 11;
        const status = seed === 0 || seed === 4 ? 'sold' : seed === 7 ? 'locked_other' : 'available';
        seats.push({
          id: `${game.id}-${sec.code}-${row}${num}`,
          sectionCode: sec.code,
          sectionName: sec.name,
          zoneType: sec.zoneType,
          row,
          number: num,
          price: sec.basePrice,
          status,
        });
      }
    });

    const availableCount = seats.filter((s) => s.status === 'available').length;
    return {
      ...sec,
      seats,
      availableCount,
    };
  });

  return {
    gameId: game.id,
    venue,
    sections,
    isDemoData: true,
  };
}

export function createSeatReservation({ game, selectedSeats }) {
  if (!game || game.ticketSalesStatus !== 'open') {
    return {
      ok: false,
      error: 'La venta de boletas no está abierta para este partido.',
    };
  }
  if (!selectedSeats || selectedSeats.length === 0) {
    return {
      ok: false,
      error: 'Debes seleccionar al menos un asiento disponible.',
    };
  }
  if (selectedSeats.length > 6) {
    return {
      ok: false,
      error: 'Máximo 6 boletas por transacción para proteger la disponibilidad.',
    };
  }

  const now = Date.now();
  const expiresAt = now + SEAT_LOCK_TTL_SECONDS * 1000;
  const reservationId = `LOCK-${Math.floor(100000 + Math.random() * 900000)}`;

  return {
    ok: true,
    reservation: {
      reservationId,
      gameId: game.id,
      gameTitle: game.title,
      venue: game.venue,
      dateLabel: game.dateLabel,
      seats: selectedSeats,
      createdAt: now,
      expiresAt,
      status: 'active',
      subtotal: selectedSeats.reduce((acc, s) => acc + s.price, 0),
    },
  };
}

export function isReservationValid(reservation) {
  if (!reservation) return false;
  return reservation.status === 'active' && Date.now() < reservation.expiresAt;
}
