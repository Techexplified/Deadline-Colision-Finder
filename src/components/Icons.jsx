import React from 'react';

/**
 * Custom brand logo matching the Deadline Collision Finder calendar + lightning bolt artwork.
 */
export function BrandLogo() {
  return (
    <svg
      width="64"
      height="58"
      viewBox="0 0 64 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Calendar body */}
      <rect
        x="8"
        y="12"
        width="38"
        height="36"
        rx="8"
        fill="#FFFFFF"
        stroke="#0A5C49"
        strokeWidth="3"
      />
      {/* Calendar top bar */}
      <path
        d="M8 20C8 15.5817 11.5817 12 16 12H38C42.4183 12 46 15.5817 46 20V22H8V20Z"
        fill="#0D7A5F"
      />
      {/* Rings */}
      <rect x="16" y="7" width="4.5" height="9" rx="2.25" fill="#0A5C49" />
      <rect x="33.5" y="7" width="4.5" height="9" rx="2.25" fill="#0A5C49" />
      {/* Mini task dots */}
      <rect x="14.5" y="27.5" width="7" height="4.5" rx="2" fill="#9CE0CE" />
      <rect x="24" y="27.5" width="5" height="4.5" rx="2" fill="#0D7A5F" />
      <rect x="14.5" y="35.5" width="5" height="4.5" rx="2" fill="#F59E0B" opacity="0.85" />
      <rect x="22.5" y="35.5" width="7" height="4.5" rx="2" fill="#9CE0CE" />
      <rect x="32" y="27.5" width="7" height="4.5" rx="2" fill="#CDEEE5" />
      {/* Sparkle rays */}
      <path
        d="M52 14L54 11M56 21H59M47 9L46 6"
        stroke="#F59E0B"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Lightning bolt */}
      <path
        d="M44.8 18L33 34.5H41.2L37.5 49.5L53 31H44.2L48.5 18H44.8Z"
        fill="#FBBF24"
        stroke="#F59E0B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M45 21L36.5 33H43L40.5 43.5L49.5 32.5H42.5L45 21Z"
        fill="#FDE047"
      />
    </svg>
  );
}

/**
 * Decorative bottom waves in the left sidebar.
 */
export function SidebarWaves() {
  return (
    <svg
      viewBox="0 0 224 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 54C28 32 54 20 84 28C118 37 132 76 168 72C194 69 208 54 224 44V112H0V54Z"
        fill="#B6ECDC"
        fillOpacity="0.65"
      />
      <path
        d="M0 78C32 58 68 58 100 76C132 94 166 96 224 62V112H0V78Z"
        fill="#69C9AE"
        fillOpacity="0.65"
      />
      <path
        d="M0 94C42 78 88 86 128 98C164 108 196 102 224 88V112H0V94Z"
        fill="#4CB89B"
        fillOpacity="0.45"
      />
    </svg>
  );
}

/**
 * Small Trello card outline icon used in card title cells.
 */
export function TrelloCardIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="3.2"
        width="16"
        height="13.6"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M2 7.2H18" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
