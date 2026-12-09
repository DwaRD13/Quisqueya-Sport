import React, { useState } from 'react';
import {
  X,
  Ticket,
  ShoppingBag,
  Clock,
  QrCode,
  ShieldCheck,
  Truck,
  Store,
  MapPin,
  CheckCircle2,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

export default function CombinedCartModal({
  isOpen,
  onClose,
  reservation,
  lockSecondsLeft,
  onReleaseReservation,
  merchCart,
  onRemoveMerch,
  onCompleteOrder,
}) {
  const [merchDelivery, setMerchDelivery] = useState('stadium_bopis'); // 'home_delivery' | 'stadium_bopis' | 'authorized_pickup'
  const [orderDone, setOrderDone] = useState(null);

  if (!isOpen) return null;

  const hasValidLock = reservation && lockSecondsLeft > 0;
  const ticketSubtotal = hasValidLock ? reservation.subtotal : 0;
  const merchSubtotal = merchCart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const shippingFee = merchCart.length > 0 && merchDelivery === 'home_delivery' ? 250 : 0;
  const grandTotal = ticketSubtotal + merchSubtotal + shippingFee;

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleCheckout = () => {
    const orderCode = `QS-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderDone({
      orderCode,
      hadTickets: hasValidLock,
      hadMerch: merchCart.length > 0,
      merchDelivery,
      total: grandTotal,
    });
    onCompleteOrder();
  };

  const handleClose = () => {
    setOrderDone(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#131b26] border border-slate-700/80 shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-slate-900 border-b border-slate-800">
          <div>
            <h2 className="font-extrabold text-white text-base sm:text-lg">
              Carrito Combinado y Checkout Seguro
            </h2>
            <p className="text-xs text-slate-400">
              Boletas digitales QR y Mercancía oficial en una sola orden con reglas de entrega separadas
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderDone ? (
          <div className="p-6 text-center space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" /> Orden Demostrativa #{orderDone.orderCode} Confirmada
            </div>
            <h3 className="text-xl font-black text-white">¡Compra Procesada Exitosamente!</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              En producción, este paso se confirma únicamente tras recibir el webhook firmado de la pasarela PCI-DSS (3D Secure) y validar el bloqueo en PostgreSQL.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {orderDone.hadTickets && (
                <div className="p-4 rounded-xl bg-slate-900 border border-blue-500/40 space-y-1.5">
                  <div className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                    <QrCode className="w-4 h-4" /> Boletos Digitales QR Emitidos
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Código QR único anti-duplicación disponible en tu cuenta. Preparado para Apple Wallet y Google Wallet.
                  </p>
                </div>
              )}
              {orderDone.hadMerch && (
                <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/40 space-y-1.5">
                  <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4" /> Logística de Mercancía
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Modalidad seleccionada:{' '}
                    <strong>
                      {orderDone.merchDelivery === 'home_delivery'
                        ? 'Envío a Domicilio'
                        : orderDone.merchDelivery === 'stadium_bopis'
                        ? 'Retiro en Estadio (BOPIS QR)'
                        : 'Retiro en Punto Autorizado'}
                    </strong>
                    .
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={handleClose}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
            >
              Seguir Explorando Quisqueya Sport
            </button>
          </div>
        ) : (
          <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
            {/* BLOQUE 1: BOLETAS CON BLOQUEO TEMPORAL DE 10 MINUTOS */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                  <Ticket className="w-4 h-4" /> 1. Boletas Reservadas (Emisión Digital QR)
                </span>
                {hasValidLock && (
                  <span
                    className={`font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                      lockSecondsLeft < 120
                        ? 'bg-red-600 text-white animate-pulse'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" /> Expira en {formatTimer(lockSecondsLeft)}
                  </span>
                )}
              </div>

              {reservation && !hasValidLock && (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Tu reserva temporal de 10 minutos expiró y los asientos fueron liberados automáticamente.
                </div>
              )}

              {hasValidLock ? (
                <div className="p-4 rounded-xl bg-slate-900/90 border border-blue-500/30 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-white">{reservation.gameTitle}</div>
                      <div className="text-[11px] text-slate-400">
                        {reservation.venue} • {reservation.dateLabel} • ID: {reservation.reservationId}
                      </div>
                    </div>
                    <button
                      onClick={onReleaseReservation}
                      className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Liberar
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {reservation.seats.map((s) => (
                      <span
                        key={s.id}
                        className="px-2 py-1 rounded bg-blue-600/20 border border-blue-500/40 text-[11px] font-mono text-blue-200"
                      >
                        {s.sectionName} • {s.row}
                        {s.number} (RD$ {s.price.toLocaleString()})
                      </span>
                    ))}
                  </div>
                  <div className="text-[11px] text-emerald-400 pt-1">
                    Regla de entrega: Emisión digital QR inmediata tras confirmar el pago.
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-900/50 border border-dashed border-slate-800 text-xs text-slate-400">
                  No tienes asientos bloqueados actualmente. Selecciona un partido en Boletas o usa el Asistente IA.
                </div>
              )}
            </div>

            {/* BLOQUE 2: MERCANCÍA OFICIAL CON REGLAS DE ENTREGA PROPIAS */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4" /> 2. Mercancía Oficial ({merchCart.length})
              </span>

              {merchCart.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-900/50 border border-dashed border-slate-800 text-xs text-slate-400">
                  No hay artículos de tienda en tu carrito. Puedes combinar mercancía de varios equipos en la misma orden.
                </div>
              ) : (
                <>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {merchCart.map((item) => (
                      <div
                        key={item.cartKey}
                        className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate">{item.name}</div>
                          <div className="text-slate-400">
                            Talla: {item.size} • Cant: {item.qty}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono font-bold text-white">
                            RD$ {(item.price * item.qty).toLocaleString()}
                          </span>
                          <button
                            onClick={() => onRemoveMerch(item.cartKey)}
                            className="text-rose-400 hover:text-rose-300"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Selector de entrega exclusivo para mercancía */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    {[
                      { id: 'stadium_bopis', label: 'Retiro en Estadio', sub: 'Gratis • BOPIS QR', icon: MapPin },
                      { id: 'home_delivery', label: 'Envío a Domicilio', sub: '+RD$ 250 • Nacional', icon: Truck },
                      { id: 'authorized_pickup', label: 'Punto Autorizado', sub: 'Gratis • 24h', icon: Store },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = merchDelivery === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => setMerchDelivery(opt.id)}
                          className={`p-2.5 rounded-xl border text-left transition ${
                            active
                              ? 'bg-emerald-500/15 border-emerald-500 text-white'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <Icon className="w-4 h-4 text-emerald-400 mb-1" />
                          <div className="text-xs font-bold">{opt.label}</div>
                          <div className="text-[10px] text-slate-400">{opt.sub}</div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* RESUMEN Y PAGO */}
            {(hasValidLock || merchCart.length > 0) && (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                {hasValidLock && (
                  <div className="flex justify-between text-slate-300">
                    <span>Subtotal Boletas ({reservation.seats.length})</span>
                    <span className="font-mono">RD$ {ticketSubtotal.toLocaleString()}</span>
                  </div>
                )}
                {merchCart.length > 0 && (
                  <div className="flex justify-between text-slate-300">
                    <span>Subtotal Mercancía Oficial</span>
                    <span className="font-mono">RD$ {merchSubtotal.toLocaleString()}</span>
                  </div>
                )}
                {shippingFee > 0 && (
                  <div className="flex justify-between text-slate-400">
                    <span>Envío a domicilio (solo mercancía)</span>
                    <span className="font-mono">RD$ {shippingFee.toLocaleString()}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-sm">
                  <span className="font-bold text-white">Total a Pagar</span>
                  <span className="font-mono text-xl font-black text-emerald-400">
                    RD$ {grandTotal.toLocaleString()}
                  </span>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full mt-3 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Confirmar Pago Seguro (Simulación Checkout PCI-DSS)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
