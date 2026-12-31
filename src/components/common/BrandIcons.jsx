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

export const GooglePayLogo = ({ className = 'h-6 w-auto' }) => (
  <svg
    viewBox="0 0 112 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    role="img"
    aria-label="Google Pay"
  >
    <path
      d="M52.3 22.8v9.9h-3.1V8.3h8.3c2.1 0 3.9.7 5.3 2 1.5 1.4 2.2 3.1 2.2 5.2s-.7 3.8-2.2 5.2c-1.4 1.3-3.2 2-5.3 2h-5.2zm0-11.5v8.5h5.2c1.3 0 2.3-.4 3.1-1.3.9-.8 1.3-1.8 1.3-3 0-1.1-.4-2.1-1.3-2.9-.8-.9-1.9-1.3-3.1-1.3h-5.2z"
      fill="#5F6368"
    />
    <path
      d="M71.9 15.4c2.3 0 4.1.6 5.5 1.9 1.3 1.2 2 2.9 2 5.1v10.3h-3v-2.3h-.1c-1.3 1.9-3 2.8-5.2 2.8-1.8 0-3.4-.5-4.6-1.6-1.2-1.1-1.9-2.5-1.9-4.1 0-1.7.7-3.1 2-4.1 1.3-1 3-1.5 5.2-1.5 1.9 0 3.4.3 4.6 1v-.7c0-1.1-.4-2-1.3-2.8-.9-.8-1.9-1.2-3-1.2-1.8 0-3.2.8-4.2 2.3l-2.8-1.7c1.5-2.1 3.7-3 6.8-3zm-4.1 12.1c0 .8.3 1.5 1 2 .7.6 1.5.8 2.4.8 1.3 0 2.5-.5 3.6-1.5 1-.9 1.6-2.1 1.6-3.4-1-.8-2.3-1.2-4.1-1.2-1.3 0-2.3.3-3.2.9-.9.7-1.3 1.4-1.3 2.4z"
      fill="#5F6368"
    />
    <path
      d="M97.4 16L86.9 40.1h-3.2l3.9-8.5-6.9-15.6h3.4l5 12h.1l4.8-12h3.4z"
      fill="#5F6368"
    />
    <path
      d="M39.5 20.6c0-1-.1-1.9-.2-2.8H26v5.3h7.6c-.3 1.8-1.3 3.3-2.8 4.3v3.5h4.5c2.6-2.4 4.2-6 4.2-10.3z"
      fill="#4285F4"
    />
    <path
      d="M26 34.4c3.8 0 7-1.3 9.3-3.4l-4.5-3.5c-1.3.8-2.9 1.4-4.8 1.4-3.7 0-6.8-2.5-7.9-5.8h-4.7v3.6c2.3 4.6 7.1 7.7 12.6 7.7z"
      fill="#34A853"
    />
    <path
      d="M18.1 23.1c-.3-.9-.4-1.8-.4-2.7s.2-1.9.4-2.7v-3.6h-4.7c-1 1.9-1.5 4.1-1.5 6.3s.5 4.4 1.5 6.3l4.7-3.6z"
      fill="#FBBC05"
    />
    <path
      d="M26 11.9c2.1 0 3.9.7 5.4 2.1l4-4C33 7.7 29.8 6.4 26 6.4c-5.5 0-10.3 3.1-12.6 7.7l4.7 3.6c1.1-3.3 4.2-5.8 7.9-5.8z"
      fill="#EA4335"
    />
  </svg>
);

export const PhonePeLogo = ({ className = 'h-6 w-auto' }) => (
  <svg
    viewBox="0 0 132 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    role="img"
    aria-label="PhonePe"
  >
    <circle cx="22" cy="22" r="15" fill="#5F259F" />
    <path
      d="M26.8 17.5h-2.9l-2.3-4.6c-.2-.4-.6-.6-1-.6h-3.1c-.4 0-.7.4-.5.8l2 4.4h-3.2c-.4 0-.7.3-.7.7v1.7c0 .4.3.7.7.7h1.4v4.9c0 2.7 1.4 4.3 3.9 4.3 1 0 1.8-.2 2.4-.5v3.1c0 .4.3.7.7.7h2c.4 0 .7-.3.7-.7V20.6h1c.4 0 .7-.3.7-.7v-1.7c0-.4-.3-.7-.8-.7zm-3.1 8.9c-.4.2-.9.4-1.5.4-1 0-1.5-.6-1.5-1.7v-4.5h3v5.8z"
      fill="#FFFFFF"
    />
    <text
      x="43"
      y="27"
      fill="#5F259F"
      fontFamily="Plus Jakarta Sans, Inter, sans-serif"
      fontSize="16"
      fontWeight="800"
      letterSpacing="-0.3"
    >
      PhonePe
    </text>
  </svg>
);

export const PaytmLogo = ({ className = 'h-6 w-auto' }) => (
  <svg
    viewBox="0 0 120 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    role="img"
    aria-label="Paytm"
  >
    <rect x="6" y="10" width="108" height="24" rx="6" fill="#F0F9FF" stroke="#BAE6FD" />
    <text
      x="17"
      y="27.5"
      fill="#002970"
      fontFamily="Plus Jakarta Sans, Inter, sans-serif"
      fontSize="17"
      fontWeight="900"
      letterSpacing="-0.4"
    >
      Pay
    </text>
    <text
      x="50"
      y="27.5"
      fill="#00BAF2"
      fontFamily="Plus Jakarta Sans, Inter, sans-serif"
      fontSize="17"
      fontWeight="900"
      letterSpacing="-0.4"
    >
      tm
    </text>
  </svg>
);
