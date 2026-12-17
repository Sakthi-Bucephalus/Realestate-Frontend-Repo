import React, { useId } from 'react';

export const InstagramBrandIcon = ({ size = 20, className = '' }) => {
  const gradId = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`flex-shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`ig-grad-${gradId}`} cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5.5"
        fill={`url(#ig-grad-${gradId})`}
      />
      <rect
        x="6.5"
        y="6.5"
        width="11"
        height="11"
        rx="3.2"
        stroke="#FFFFFF"
        strokeWidth="1.7"
      />
      <circle
        cx="12"
        cy="12"
        r="2.7"
        stroke="#FFFFFF"
        strokeWidth="1.7"
      />
      <circle cx="15.8" cy="8.2" r="0.95" fill="#FFFFFF" />
    </svg>
  );
};

export const FacebookBrandIcon = ({ size = 20, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`flex-shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5.5" fill="#1877F2" />
      <path
        d="M15.4 12.6L15.9 9.7H13.1V7.8C13.1 7 13.5 6.2 14.8 6.2H16.1V3.7C16.1 3.7 14.9 3.5 13.8 3.5C11.4 3.5 9.9 4.9 9.9 7.5V9.7H7.3V12.6H9.9V19.7C10.4 19.8 11 19.8 11.5 19.8C12 19.8 12.6 19.8 13.1 19.7V12.6H15.4Z"
        fill="#FFFFFF"
      />
    </svg>
  );
};
