import React from 'react';

/**
 * Deadline Collision Finder brand logo matching the uploaded app icon:
 * rounded mint-white squircle, teal calendar with red alert "!" block,
 * coral burst rays, and magnifying glass containing a checklist.
 */
export function BrandLogo({ size = 66 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dcfBgGrad" x1="12" y1="8" x2="116" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#F2FCF8" />
          <stop offset="100%" stopColor="#E2F7F0" />
        </linearGradient>
        <linearGradient id="dcfCalHeader" x1="22" y1="30" x2="90" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00836E" />
          <stop offset="100%" stopColor="#025E4F" />
        </linearGradient>
        <linearGradient id="dcfCalOutline" x1="22" y1="34" x2="88" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00B092" />
          <stop offset="100%" stopColor="#00A68B" />
        </linearGradient>
        <linearGradient id="dcfMagRing" x1="68" y1="54" x2="112" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#086E5C" />
          <stop offset="100%" stopColor="#02493D" />
        </linearGradient>
      </defs>

      {/* Rounded squircle app icon base */}
      <rect
        x="4"
        y="4"
        width="120"
        height="120"
        rx="34"
        fill="url(#dcfBgGrad)"
        stroke="#D8F1E8"
        strokeWidth="2"
      />

      {/* Subtle bottom-left mint wave accent */}
      <path
        d="M12 88C28 84 44 102 68 106C88 109 104 101 118 92V94C118 110.569 104.569 124 88 124H38C21.431 124 8 110.569 8 94V90Z"
        fill="#E2F7F0"
        fillOpacity="0.7"
      />

      {/* Calendar body */}
      <rect
        x="22"
        y="34"
        width="68"
        height="60"
        rx="12"
        fill="#FFFFFF"
        stroke="url(#dcfCalOutline)"
        strokeWidth="4.5"
      />

      {/* Calendar header bar */}
      <path
        d="M22 45C22 38.925 26.925 34 33 34H79C85.075 34 90 38.925 90 45V50H22V45Z"
        fill="url(#dcfCalHeader)"
      />

      {/* Calendar top rings */}
      <rect x="36" y="21" width="9" height="18" rx="4.5" fill="#007E68" />
      <rect x="67" y="21" width="9" height="18" rx="4.5" fill="#007E68" />

      {/* Calendar date grid (3x3) */}
      <rect x="31" y="56" width="14" height="9" rx="2.8" fill="#A0DFCE" />
      <rect x="49" y="56" width="14" height="9" rx="2.8" fill="#A0DFCE" />
      <rect x="67" y="56" width="14" height="9" rx="2.8" fill="#A0DFCE" />

      <rect x="31" y="69" width="14" height="9" rx="2.8" fill="#A0DFCE" />
      <rect x="49" y="68" width="14" height="12" rx="3" fill="#EE3E32" />
      <rect x="54.7" y="70.2" width="2.6" height="5.2" rx="1.3" fill="#FFFFFF" />
      <circle cx="56" cy="77.5" r="1.35" fill="#FFFFFF" />
      <rect x="67" y="69" width="14" height="9" rx="2.8" fill="#A0DFCE" />

      <rect x="31" y="81" width="14" height="8" rx="2.5" fill="#A0DFCE" />
      <rect x="49" y="81" width="14" height="8" rx="2.5" fill="#A0DFCE" />

      {/* Coral alert rays (top right) */}
      <path
        d="M92 31L96.5 21M99 38L108.5 32.5M101 47H111"
        stroke="#F65344"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* Magnifying glass handle */}
      <path
        d="M98 92L110 105"
        stroke="#024D40"
        strokeWidth="11"
        strokeLinecap="round"
      />

      {/* Magnifying glass rim & lens */}
      <circle cx="84" cy="78" r="22" fill="#FFFFFF" stroke="url(#dcfMagRing)" strokeWidth="7.5" />
      <circle cx="84" cy="78" r="17.5" fill="#F6FEFA" />

      {/* Checklist inside lens */}
      <circle cx="75.5" cy="72" r="2.3" fill="#00A88C" />
      <rect x="80.5" y="70" width="14" height="4" rx="2" fill="#18B99D" />

      <circle cx="75.5" cy="79" r="2.3" fill="#00A88C" />
      <rect x="80.5" y="77" width="12.5" height="4" rx="2" fill="#18B99D" />

      <rect x="73.5" y="84" width="14" height="4" rx="2" fill="#047D69" />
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
