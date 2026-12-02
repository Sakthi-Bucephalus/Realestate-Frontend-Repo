import React, { useState } from 'react';
import { Building2 } from 'lucide-react';

export const SmartImage = ({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[16/10]',
  eager = false,
  overlayClass = '',
  caption = '',
}) => {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-[#0F172A] ${aspectClass} ${className}`}
    >
      {!loaded && !failed && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#1E293B]" />
      )}

      {!failed && src ? (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-[#DEC07A] p-6 text-center">
          <Building2 className="w-10 h-10 mb-2 opacity-80" />
          <span className="text-xs font-semibold text-[#A7B0C0] max-w-xs">{alt}</span>
        </div>
      )}

      {overlayClass && <div className={`absolute inset-0 pointer-events-none ${overlayClass}`} />}

      {caption && (
        <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
          <span className="inline-block px-3 py-1 rounded-full bg-[#0F172A]/85 backdrop-blur-sm border border-[#DEC07A]/30 text-[11px] font-semibold text-[#F5EBD3]">
            {caption}
          </span>
        </div>
      )}
    </div>
  );
};
