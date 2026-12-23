import React from 'react';
import { DEFAULT_AVATAR, UNASSIGNED_MEMBER } from '../data/constants.js';

const AVATAR_PALETTES = [
  { bg: '#cff5dc', color: '#166534' },
  { bg: '#d2ecfc', color: '#075985' },
  { bg: '#fde0df', color: '#991b1b' },
  { bg: '#fae8be', color: '#92400e' },
  { bg: '#ede9fe', color: '#6d28d9' },
];

function getPaletteForName(name) {
  if (!name || name === 'Unassigned') return { bg: UNASSIGNED_MEMBER.avatarBg, color: UNASSIGNED_MEMBER.avatarColor };
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash + name.charCodeAt(i)) % AVATAR_PALETTES.length;
  }
  return AVATAR_PALETTES[hash];
}

export default function Avatar({ name, size = 'md', member }) {
  const displayName = member?.name || name || 'Unassigned';
  const fallbackPalette = getPaletteForName(displayName);
  const initial =
    member?.initial ||
    (displayName ? displayName.charAt(0).toUpperCase() : DEFAULT_AVATAR.initial);
  const bg = member?.avatarBg || fallbackPalette.bg;
  const color = member?.avatarColor || fallbackPalette.color;
  const sizeClass = size === 'sm' ? 'avatar sm' : size === 'lg' ? 'avatar lg' : 'avatar';

  return (
    <span
      className={sizeClass}
      style={{
        backgroundColor: bg,
        color,
      }}
      title={displayName}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
