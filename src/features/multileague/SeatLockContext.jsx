import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Play, Radio, Tv, X } from 'lucide-react';
import AIAssistantDrawer from '../../components/AIAssistantDrawer.jsx';
import CombinedCartModal from '../../components/CombinedCartModal.jsx';
import { useCart } from '../store/cart.jsx';

const SeatLockContext = createContext(null);

function StreamPreviewModal({ game, onClose }) {
  if (!game) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4">
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-[#121926] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-5 py-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Radio className="h-4 w-4 text-red-500 animate-pulse" />
            <span>{game.leagueLabel}</span>
            <span className="text-slate-500">•</span>
            <span className="truncate">{game.title}</span>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar reproductor"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="relative aspect-video bg-slate-950">
          {game.thumbImage && (
            <img
              src={game.thumbImage}
              alt={game.title}
              className="h-full w-full object-cover opacity-50"
            />
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-white shadow-xl">
              <Play className="ml-1 h-7 w-7 fill-white" />
            </div>
            <h3 className="text-lg font-extrabold text-white">{game.title}</h3>
            <p className="max-w-md text-xs text-slate-300">
              {game.venue} · {game.dateLabel} · Transmisión HLS adaptativa (ABR) demostrativa
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/40 bg-blue-500/15 px-3 py-1 text-[11px] font-bold text-blue-200">
              <Tv className="h-3.5 w-3.5" /> Señal lista para CDN HLS + Subtítulos IA
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SeatLockProvider({ children }) {
  const { items: storeCartItems, remove: removeStoreItem, clear: clearStoreCart } = useCart();
  const [reservation, setReservation] = useState(null);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);
  const [extraMerch, setExtraMerch] = useState([]);
  const [isCombinedCartOpen, setIsCombinedCartOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [streamGame, setStreamGame] = useState(null);

  useEffect(() => {
    if (!reservation || reservation.status !== 'active') {
      setLockSecondsLeft(0);
      return;
    }
    const updateRemaining = () => {
      const diff = Math.max(0, Math.floor((reservation.expiresAt - Date.now()) / 1000));
      setLockSecondsLeft(diff);
      if (diff === 0) {
        setReservation((prev) => (prev ? { ...prev, status: 'expired' } : null));
      }
    };
    updateRemaining();
    const interval = setInterval(updateRemaining, 1000);
    return () => clearInterval(interval);
  }, [reservation]);

  const combinedMerch = useMemo(() => {
    const fromStore = storeCartItems.map((i) => ({
      cartKey: `store::${i.id}::${i.size ?? ''}`,
      storeId: i.id,
      storeSize: i.size,
      id: i.id,
      name: i.product.name,
      price: i.product.price,
      size: i.size || 'Única',
      qty: i.qty,
    }));
    return [...fromStore, ...extraMerch];
  }, [storeCartItems, extraMerch]);

  const lockedSeatsCount = reservation && lockSecondsLeft > 0 ? reservation.seats.length : 0;

  const handleAddExtraMerch = (product, size = 'M') => {
    const cartKey = `extra::${product.id}::${size}`;
    setExtraMerch((prev) => {
      const hit = prev.find((i) => i.cartKey === cartKey);
      if (hit) return prev.map((i) => (i.cartKey === cartKey ? { ...i, qty: i.qty + 1 } : i));
      return [
        ...prev,
        {
          cartKey,
          id: product.id,
          name: product.name,
          price: product.price,
          size,
          qty: 1,
        },
      ];
    });
    setIsCombinedCartOpen(true);
  };

  const handleRemoveMerch = (cartKey) => {
    if (cartKey.startsWith('store::')) {
      const item = combinedMerch.find((i) => i.cartKey === cartKey);
      if (item) removeStoreItem(item.storeId, item.storeSize);
      return;
    }
    setExtraMerch((prev) => prev.filter((i) => i.cartKey !== cartKey));
  };

  const handleLockConfirmed = (newReservation) => {
    setReservation(newReservation);
    setIsCombinedCartOpen(true);
  };

  const handleCompleteOrder = () => {
    setReservation(null);
    setExtraMerch([]);
    clearStoreCart();
  };

  const api = useMemo(
    () => ({
      reservation,
      lockSecondsLeft,
      lockedSeatsCount,
      extraMerchCount: extraMerch.reduce((acc, i) => acc + i.qty, 0),
      lockSeats: handleLockConfirmed,
      releaseReservation: () => setReservation(null),
      addExtraMerch: handleAddExtraMerch,
      openCombinedCart: () => setIsCombinedCartOpen(true),
      closeCombinedCart: () => setIsCombinedCartOpen(false),
      openAI: () => setIsAIOpen(true),
      closeAI: () => setIsAIOpen(false),
      openStream: (game) => setStreamGame(game),
    }),
    [reservation, lockSecondsLeft, lockedSeatsCount, extraMerch],
  );

  return (
    <SeatLockContext.Provider value={api}>
      {children}
      <AIAssistantDrawer
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
        onLockFromAssistant={handleLockConfirmed}
      />
      <CombinedCartModal
        isOpen={isCombinedCartOpen}
        onClose={() => setIsCombinedCartOpen(false)}
        reservation={reservation}
        lockSecondsLeft={lockSecondsLeft}
        onReleaseReservation={() => setReservation(null)}
        merchCart={combinedMerch}
        onRemoveMerch={handleRemoveMerch}
        onCompleteOrder={handleCompleteOrder}
      />
      <StreamPreviewModal game={streamGame} onClose={() => setStreamGame(null)} />
    </SeatLockContext.Provider>
  );
}

export const useSeatLock = () => useContext(SeatLockContext);
