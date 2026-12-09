import React, { useMemo, useState } from 'react';
import { ShoppingBag, Plus, Check, Filter, MapPin } from 'lucide-react';
import { LEAGUES, STORE_CATEGORIES, STORE_PRODUCTS, TEAMS } from '../data/sportsCatalog';
import ProductVisual from './ProductVisual';

export default function StoreView({ activeLeague, onAddMerch }) {
  const [category, setCategory] = useState('all');
  const [teamFilter, setTeamFilter] = useState('all');
  const [selectedSizes, setSelectedSizes] = useState({});
  const [justAddedId, setJustAddedId] = useState(null);

  const availableTeams = useMemo(() => {
    return activeLeague === 'all'
      ? TEAMS
      : TEAMS.filter((t) => t.league === activeLeague);
  }, [activeLeague]);

  const filteredProducts = useMemo(() => {
    return STORE_PRODUCTS.filter((p) => {
      if (activeLeague !== 'all' && p.league !== activeLeague) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (teamFilter !== 'all' && p.teamId !== teamFilter) return false;
      return true;
    });
  }, [activeLeague, category, teamFilter]);

  const handleAdd = (product) => {
    const chosenSize = selectedSizes[product.id] || product.sizes[0];
    onAddMerch(product, chosenSize);
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId(null), 1200);
  };

  const currentLeagueObj = LEAGUES.find((l) => l.id === activeLeague) || LEAGUES[0];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Tienda Oficial Unificada • {currentLeagueObj.name}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            Mercancía Oficial de Equipos y Selecciones
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Combina productos de distintos equipos con tus boletas en una misma transacción. Envío a domicilio, retiro en estadio o punto autorizado.
          </p>
        </div>

        {/* Filtro por equipo */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            aria-label="Filtrar tienda por equipo"
            className="bg-[#151e2b] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
          >
            <option value="all">Todos los equipos ({availableTeams.length})</option>
            {availableTeams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Categorías */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {STORE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              category === cat.id
                ? 'bg-blue-600 text-white shadow'
                : 'bg-[#151e2b] border border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Catálogo */}
      {filteredProducts.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#151e2b] border border-slate-800 text-center space-y-2">
          <ShoppingBag className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-bold text-white">
            No encontramos productos para esta combinación de filtros.
          </p>
          <button
            onClick={() => {
              setCategory('all');
              setTeamFilter('all');
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold mt-2"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => {
            const activeSize = selectedSizes[product.id] || product.sizes[0];
            const isAdded = justAddedId === product.id;
            return (
              <div
                key={product.id}
                className="sport-card-hover rounded-2xl overflow-hidden bg-[#151e2b] border border-slate-800 hover:border-slate-600 flex flex-col justify-between"
              >
                <div>
                  <div className="relative">
                    <ProductVisual item={product} className="h-48" />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-slate-950/85 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                      {product.badge}
                    </span>
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-slate-950/85 text-[10px] font-mono text-slate-300">
                      Stock: {product.stock}
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                      {product.categoryLabel}
                    </div>
                    <h2 className="font-bold text-base text-white">{product.name}</h2>
                    <p className="text-xs text-slate-400 line-clamp-2">{product.description}</p>

                    {/* Selector de talla */}
                    <div className="pt-2">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">
                        Talla:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {product.sizes.map((sz) => (
                          <button
                            key={sz}
                            onClick={() =>
                              setSelectedSizes((prev) => ({ ...prev, [product.id]: sz }))
                            }
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold border transition ${
                              activeSize === sz
                                ? 'bg-blue-600 border-blue-400 text-white'
                                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="text-[11px] text-emerald-400 flex items-center gap-1 pt-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{product.pickupGate}</span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="font-mono text-lg font-extrabold text-white">
                    RD$ {product.price.toLocaleString()}
                  </span>
                  <button
                    onClick={() => handleAdd(product)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      isAdded
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" /> Agregado
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" /> Al Carrito
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
