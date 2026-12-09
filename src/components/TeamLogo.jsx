import React from 'react';

export default function TeamLogo({ team, size = 'md', className = '' }) {
  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px] rounded-md p-0.5',
    sm: 'w-8 h-8 text-xs rounded-lg p-1',
    md: 'w-12 h-12 text-sm rounded-xl p-1.5',
    lg: 'w-16 h-16 text-lg rounded-2xl p-2',
  };

  if (team?.logoUrl) {
    return (
      <div
        className={`${sizeClasses[size]} bg-white flex items-center justify-center shadow border border-slate-200 shrink-0 overflow-hidden ${className}`}
      >
        <img
          src={team.logoUrl}
          alt={team.name}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      style={{
        background: `linear-gradient(135deg, ${team?.primaryColor || '#2563eb'}, ${
          team?.secondaryColor || '#0f172a'
        })`,
      }}
      className={`${sizeClasses[size]} flex items-center justify-center font-condensed font-extrabold text-white shadow border border-white/20 shrink-0 select-none ${className}`}
      aria-label={team?.name || 'Equipo'}
    >
      {team?.logoText || 'QS'}
    </div>
  );
}
