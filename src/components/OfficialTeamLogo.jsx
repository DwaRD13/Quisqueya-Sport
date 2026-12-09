import React, { useState } from 'react';

// Logotipo de equipo sin deformación, diferenciando logotipos locales verificados vs emblema provisional
export default function OfficialTeamLogo({ team, size = 'md', showProvisionalTag = false, className = '' }) {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px] rounded-md p-0.5',
    sm: 'w-8 h-8 text-xs rounded-lg p-1',
    md: 'w-12 h-12 text-sm rounded-xl p-1.5',
    lg: 'w-16 h-16 text-lg rounded-2xl p-2',
    xl: 'w-20 h-20 text-xl rounded-2xl p-2.5',
  };

  if (team?.logoUrl && !imgError) {
    return (
      <div
        className={`${sizeClasses[size]} bg-white flex items-center justify-center shadow-md border border-slate-200/90 shrink-0 overflow-hidden ${className}`}
      >
        <img
          src={team.logoUrl}
          alt={`Logotipo de ${team.name}`}
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div className="relative shrink-0">
      <div
        style={{
          background: `linear-gradient(135deg, ${team?.primaryColor || '#2563eb'}, ${
            team?.secondaryColor || '#0f172a'
          })`,
        }}
        className={`${sizeClasses[size]} flex items-center justify-center font-condensed font-black text-white shadow-md border border-white/25 select-none ${className}`}
        title={`${team?.name || 'Equipo'} (Emblema provisional — logotipo oficial pendiente de verificación)`}
      >
        {team?.logoText || 'QS'}
      </div>
      {showProvisionalTag && (
        <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1 py-0.2 rounded bg-slate-950 border border-amber-500/40 text-[8px] font-bold text-amber-300 whitespace-nowrap">
          Prov.
        </span>
      )}
    </div>
  );
}
