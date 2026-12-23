import React, { useEffect } from 'react';
import { Calendar, CheckSquare, ExternalLink, X } from 'lucide-react';
import Avatar from './Avatar.jsx';
import { ListBadge, StatusBadge } from './Badges.jsx';

export default function CardDetailModal({
  card,
  boardName = 'Trello Board',
  onClose,
  onNotify,
}) {
  useEffect(() => {
    if (!card) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [card, onClose]);

  if (!card) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#0d6e58', marginBottom: 4 }}>
              {boardName} &middot; Trello Card Preview
            </div>
            <h2 className="modal-title">{card.title}</h2>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-desc">
            {card.description || 'Linked Trello card tracked by Deadline Collision Finder.'}
          </p>

          <div className="modal-meta-grid">
            <div className="modal-meta-item">
              <div className="modal-meta-label">Assigned Member</div>
              <div className="member-cell" style={{ fontSize: 13.5 }}>
                <Avatar name={card.member} size="sm" />
                <span>{card.member || 'Unassigned'}</span>
              </div>
            </div>

            <div className="modal-meta-item">
              <div className="modal-meta-label">Due Date</div>
              <div className="date-cell" style={{ fontSize: 13.5 }}>
                <Calendar size={15} />
                <span>{card.dueDate || '—'}</span>
              </div>
            </div>

            <div className="modal-meta-item">
              <div className="modal-meta-label">List</div>
              <ListBadge list={card.list || 'To Do'} />
            </div>

            <div className="modal-meta-item">
              <div className="modal-meta-label">Status</div>
              <StatusBadge status={card.status || 'Upcoming'} />
            </div>
          </div>

          {card.checklist && (
            <div className="info-banner">
              <CheckSquare size={17} />
              <span>Checklist progress: {card.checklist}</span>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              if (card.url) {
                window.open(card.url, '_blank', 'noopener,noreferrer');
              } else {
                onNotify(`No external Trello link attached to "${card.title}"`);
              }
              onClose();
            }}
          >
            <ExternalLink size={15} />
            Open in Trello
          </button>
        </div>
      </div>
    </div>
  );
}
