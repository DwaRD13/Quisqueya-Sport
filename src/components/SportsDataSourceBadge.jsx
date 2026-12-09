import React from 'react';
import { CheckCircle2, Info, Clock, AlertCircle } from 'lucide-react';

const VARIANTS = {
  official: {
    label: 'Fuente Oficial 2026',
    cls: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300',
    icon: CheckCircle2,
  },
  verified_media: {
    label: 'Verificado 2026 (Medios RD)',
    cls: 'bg-blue-500/15 border-blue-500/35 text-blue-300',
    icon: CheckCircle2,
  },
  historical: {
    label: 'Registro Histórico',
    cls: 'bg-slate-700/40 border-slate-600 text-slate-300',
    icon: Clock,
  },
  demo: {
    label: 'Datos Demostrativos',
    cls: 'bg-amber-500/15 border-amber-500/35 text-amber-300',
    icon: Info,
  },
  pending: {
    label: 'Pendiente de Verificación',
    cls: 'bg-rose-500/15 border-rose-500/35 text-rose-300',
    icon: AlertCircle,
  },
};

export default function SportsDataSourceBadge({ status = 'demo', customLabel }) {
  const cfg = VARIANTS[status] || VARIANTS.demo;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${cfg.cls}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{customLabel || cfg.label}</span>
    </span>
  );
}
