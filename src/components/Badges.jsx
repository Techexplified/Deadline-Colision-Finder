import React from 'react';
import { ExternalLink } from 'lucide-react';

export function ListBadge({ list }) {
  const slug = String(list || 'to-do')
    .toLowerCase()
    .replace(/\s+/g, '-');

  return <span className={`badge-pill list-${slug}`}>{list}</span>;
}

export function StatusBadge({ status }) {
  const slug = String(status || 'upcoming')
    .toLowerCase()
    .replace(/\s+/g, '-');

  return <span className={`badge-pill status-${slug}`}>{status}</span>;
}

export function CountPill({ value, tone = 'red', suffix = '' }) {
  const cls = tone === 'amber' ? 'count-pill-amber' : 'count-pill-red';
  return (
    <span className={cls}>
      {value}
      {suffix ? ` ${suffix}` : ''}
    </span>
  );
}

export function DueInPill({ label, variant = 'upcoming' }) {
  return <span className={`due-in-pill ${variant}`}>{label}</span>;
}

export function OpenInTrelloButton({ onClick, compact = false }) {
  if (compact) {
    return (
      <button
        type="button"
        className="open-trello-icon-btn"
        onClick={onClick}
        title="Open in Trello"
        aria-label="Open in Trello"
      >
        <ExternalLink size={16} strokeWidth={2} />
      </button>
    );
  }

  return (
    <button type="button" className="open-trello-btn" onClick={onClick}>
      <ExternalLink size={14} strokeWidth={2.1} />
      Open in Trello
    </button>
  );
}
