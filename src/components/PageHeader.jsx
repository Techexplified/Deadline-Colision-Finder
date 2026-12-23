import React from 'react';
import { LayoutPanelTop, RefreshCw, X } from 'lucide-react';

export default function PageHeader({
  icon,
  title,
  subtitle,
  boardName = 'No Board Connected',
  isRefreshing,
  autoRefresh,
  onRefresh,
  onClose,
}) {
  return (
    <header className="page-header">
      <div className="page-header-left">
        <span className="page-header-icon">{icon}</span>
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="page-header-actions">
        <div
          className="board-pill"
          title={autoRefresh ? 'Auto Refresh is enabled' : 'Connected Trello board'}
        >
          <LayoutPanelTop size={18} strokeWidth={1.8} />
          <span>{boardName}</span>
          {autoRefresh && <span className="refresh-status-dot" title="Auto Refresh active" />}
        </div>

        <button
          type="button"
          className="icon-btn icon-btn-refresh"
          onClick={onRefresh}
          title="Refresh board data"
          aria-label="Refresh board data"
        >
          <RefreshCw
            size={18}
            strokeWidth={2.2}
            className={isRefreshing ? 'spinning' : ''}
          />
        </button>

        <button
          type="button"
          className="icon-btn icon-btn-close"
          onClick={onClose}
          title="Close Power-Up"
          aria-label="Close Power-Up"
        >
          <X size={21} strokeWidth={2} />
        </button>
      </div>
    </header>
  );
}
