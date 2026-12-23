import React from 'react';

/** Warung tenda dengan lampu menyala. Bentuk yang sama dipakai di public/favicon.svg. */
export const Logo: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <path d="M9 22h30v19a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z" fill="#f5b13d" />
    <path d="M9 32h30v9a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z" fill="#7a4a1c" />
    <path d="M6 30.5h36v4H6z" fill="#a9682a" />
    <circle cx="24" cy="26" r="3" fill="#fff6dc" />
    <path d="M10 6h28l6 13H4z" fill="#f3ead9" />
    <path d="M10 6h5.6l-3.6 13H4zM21.2 6h5.6L28 19h-8zM32.4 6H38l6 13h-8z" fill="#c9452f" />
    <path d="M4 19h8v2a4 4 0 0 1-8 0zM20 19h8v2a4 4 0 0 1-8 0zM36 19h8v2a4 4 0 0 1-8 0z" fill="#c9452f" />
    <path d="M12 19h8v2a4 4 0 0 1-8 0zM28 19h8v2a4 4 0 0 1-8 0z" fill="#f3ead9" />
  </svg>
);
