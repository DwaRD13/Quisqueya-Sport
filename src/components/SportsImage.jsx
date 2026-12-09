import React, { useState } from 'react';
import { Building2, Camera } from 'lucide-react';

// Componente reutilizable de imagen deportiva con lazy loading, fallback honesto y atribución opcional
export default function SportsImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  fallbackSubtitle,
  accentColor = '#2563eb',
  credit,
  showCredit = false,
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center p-4 text-center select-none overflow-hidden ${className}`}
        style={{
          background: `radial-gradient(circle at top right, ${accentColor}30, #111826 70%)`,
        }}
        role="img"
        aria-label={alt || fallbackTitle || 'Recurso visual pendiente'}
      >
        <div className="w-10 h-10 rounded-xl bg-slate-900/80 border border-slate-700/80 flex items-center justify-center text-slate-300 mb-2">
          <Building2 className="w-5 h-5" />
        </div>
        {fallbackTitle && (
          <div className="text-xs font-extrabold text-white line-clamp-1 max-w-[90%]">
            {fallbackTitle}
          </div>
        )}
        <div className="text-[10px] text-amber-300/90 mt-1 flex items-center gap-1">
          <Camera className="w-3 h-3 shrink-0" />
          <span>{fallbackSubtitle || 'Fotografía oficial pendiente de autorización'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-900">
      {!loaded && (
        <div className="absolute inset-0 bg-slate-800/70 animate-pulse" />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`${className} transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {showCredit && credit && (
        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-slate-950/75 backdrop-blur-sm text-[9px] text-slate-300 border border-white/10">
          {credit}
        </span>
      )}
    </div>
  );
}
