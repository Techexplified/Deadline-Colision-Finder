import React from 'react';
import { DEFAULT_AVATAR, getPaletteForName } from '../data/constants.js';

export default function Avatar({ name, size = 'md', member }) {
  const displayName = member?.name || name || 'Unassigned';
  const palette = getPaletteForName(displayName);
  const initial =
    member?.initial ||
    (displayName ? displayName.charAt(0).toUpperCase() : DEFAULT_AVATAR.initial);
  const sizeClass = size === 'sm' ? 'avatar sm' : size === 'lg' ? 'avatar lg' : 'avatar';

  return (
    <span
      className={sizeClass}
      style={{
        backgroundColor: member?.avatarBg || palette.bg,
        color: member?.avatarColor || palette.color,
      }}
      title={displayName}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
