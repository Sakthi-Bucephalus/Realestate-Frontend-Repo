import React, { useState } from 'react';
import { resolveAssetUrl } from '../../utils/assetUrl';

const SIZE_MAP = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-9 h-9 text-xs',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-xl',
};

export const ProfileAvatar = ({
  src = '',
  name = 'User',
  size = 'md',
  className = '',
  rounded = 'rounded-full',
}) => {
  const [imgError, setImgError] = useState(false);
  const resolved = !imgError ? resolveAssetUrl(src) : '';
  const initial = (String(name || 'U').trim().charAt(0) || 'U').toUpperCase();
  const sizeClass = SIZE_MAP[size] || SIZE_MAP.md;

  if (resolved) {
    return (
      <img
        src={resolved}
        alt={name}
        onError={() => setImgError(true)}
        className={`${sizeClass} ${rounded} object-cover border border-[#DEC07A]/60 bg-[#0F172A] shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} ${rounded} bg-[#0F172A] text-[#DEC07A] border border-[#DEC07A]/50 font-extrabold flex items-center justify-center shrink-0 select-none ${className}`}
      aria-label={name}
    >
      {initial}
    </div>
  );
};
