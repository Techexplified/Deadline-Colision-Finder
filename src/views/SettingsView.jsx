import React from 'react';
import {
  AlertTriangle,
  Calendar,
  Info,
  LayoutGrid,
  PanelLeft,
  RefreshCw,
  Settings,
  Users,
} from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';

const DEFAULT_VIEW_OPTIONS = [
  {
    id: 'overview',
    title: 'Overview',
    description: 'Dashboard with summary, workload and deadline pressure.',
    Icon: LayoutGrid,
  },
  {
    id: 'clashes',
    title: 'Deadline Clashes',
    description: 'Members with multiple cards due on the same date.',
    Icon: Calendar,
  },
  {
    id: 'members',
    title: 'By Member',
    description: 'Workload and deadlines for each team member.',
    Icon: Users,
  },
  {
    id: 'overdue',
    title: 'Overdue & Upcoming',
    description: 'Cards that are overdue or due soon.',
    Icon: AlertTriangle,
  },
];

export default function SettingsView({
  boardName,
  defaultView,
  onChangeDefaultView,
  autoRefresh,
  onToggleAutoRefresh,
  lastRefreshedLabel,
  isRefreshing,
  onRefresh,
  onClose,
  canAuthorizeChecklists,
  checklistsAuthorized,
  isAuthorizingChecklists,
  onAuthorizeChecklists,
}) {
  return (
    <>
      <PageHeader
        icon={<Settings size={26} strokeWidth={2} />}
        title="Settings"
        subtitle="Manage basic preferences for the Power-Up."
        boardName={boardName}
        isRefreshing={isRefreshing}
        autoRefresh={autoRefresh}
        onRefresh={onRefresh}
        onClose={onClose}
      />

      {/* Default View Card */}
      <section className="settings-card" aria-labelledby="default-view-heading">
        <div className="settings-header">
          <div className="settings-header-left">
            <span className="settings-icon-box">
              <PanelLeft size={22} strokeWidth={2} />
            </span>
            <div>
              <h2 id="default-view-heading" className="settings-title">
                Default View
              </h2>
              <p className="settings-desc">
                Choose which page opens when you launch the Power-Up.
              </p>
            </div>
          </div>
        </div>

        <div className="radio-cards-list" role="radiogroup" aria-label="Default View">
          {DEFAULT_VIEW_OPTIONS.map(({ id, title, description, Icon }) => {
            const selected = defaultView === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`radio-card ${selected ? 'selected' : ''}`}
                onClick={() => onChangeDefaultView(id)}
              >
                <div className="radio-card-left">
                  <span className="radio-card-icon">
                    <Icon size={20} strokeWidth={1.9} />
                  </span>
                  <div>
                    <h3 className="radio-card-title">{title}</h3>
                    <p className="radio-card-desc">{description}</p>
                  </div>
                </div>
                <span className={`custom-radio ${selected ? 'checked' : ''}`} />
              </button>
            );
          })}
        </div>
      </section>

      {/* Auto Refresh Card */}
      <section className="settings-card" aria-labelledby="auto-refresh-heading">
        <div className="settings-header no-margin">
          <div className="settings-header-left">
            <span className="settings-icon-box">
              <RefreshCw size={22} strokeWidth={2} />
            </span>
            <div>
              <h2 id="auto-refresh-heading" className="settings-title">
                Auto Refresh
              </h2>
              <p className="settings-desc">
                Automatically refresh checklist data from the Trello board.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={autoRefresh}
            aria-label="Toggle Auto Refresh"
            className={`toggle-switch ${autoRefresh ? 'on' : ''}`}
            onClick={onToggleAutoRefresh}
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <div className="info-banner">
          <Info size={18} strokeWidth={2} />
          <span>
            Manual refresh is always available, even when Auto Refresh is enabled.
            {lastRefreshedLabel ? ` Last synced: ${lastRefreshedLabel}.` : ''}
          </span>
        </div>
      </section>

      {canAuthorizeChecklists && (
        <section className="settings-card" aria-labelledby="checklist-sync-heading">
          <div className="settings-header no-margin" style={{ marginBottom: 0 }}>
            <div className="settings-header-left">
              <span className="settings-icon-box">
                <Calendar size={22} strokeWidth={2} />
              </span>
              <div>
                <h2 id="checklist-sync-heading" className="settings-title">
                  Checklist Item Due Dates
                </h2>
                <p className="settings-desc">
                  {checklistsAuthorized
                    ? 'Connected — individual checklist item due dates and assignees are syncing.'
                    : 'Authorize read-only Trello access to include individual checklist item due dates.'}
                </p>
              </div>
            </div>

            {checklistsAuthorized ? (
              <span className="badge-pill status-upcoming">Connected</span>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={onAuthorizeChecklists}
                disabled={isAuthorizingChecklists}
              >
                {isAuthorizingChecklists ? 'Authorizing...' : 'Authorize Checklists'}
              </button>
            )}
          </div>
        </section>
      )}
    </>
  );
}
