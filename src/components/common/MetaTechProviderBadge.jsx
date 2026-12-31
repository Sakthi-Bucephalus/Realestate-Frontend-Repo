import React from 'react';
import metaWordmark from '../../assets/meta-wordmark.png';

export const MetaTechProviderBadge = ({
  compact = false,
  heightClass = 'h-9',
  className = '',
}) => {
  if (compact) {
    return (
      <img
        src={metaWordmark}
        alt="Meta Tech Provider"
        className={`h-4 w-full object-contain select-none ${className}`}
        draggable={false}
      />
    );
  }

  // Scale Meta wordmark and crisp "Tech Provider" text proportionally so the text is larger & clearly readable
  const isHeader = heightClass === 'h-7' || heightClass === 'h-6';

  return (
    <div
      className={`inline-flex flex-col items-center justify-center leading-none select-none ${className}`}
      aria-label="Meta Tech Provider"
    >
      <img
        src={metaWordmark}
        alt="Meta"
        className={`${isHeader ? 'h-4' : 'h-6'} w-auto max-w-full object-contain`}
        draggable={false}
      />
      <span
        className={`${
          isHeader ? 'text-[10.5px] mt-0.5' : 'text-[12.5px] mt-1'
        } font-bold tracking-[0.02em] text-[#111827] whitespace-nowrap`}
      >
        Tech Provider
      </span>
    </div>
  );
};
