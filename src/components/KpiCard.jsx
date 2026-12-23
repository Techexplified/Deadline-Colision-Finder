import React from 'react';

export default function KpiCard({
  icon,
  label,
  value,
  variant = 'teal',
  layout = 'overview',
  isDate = false,
  onClick,
}) {
  const clickable = typeof onClick === 'function';

  if (layout === 'compact') {
    return (
      <div
        className={`kpi-card layout-compact variant-${variant} ${clickable ? 'clickable' : ''}`}
        onClick={onClick}
        role={clickable ? 'button' : undefined}
        tabIndex={clickable ? 0 : undefined}
        onKeyDown={
          clickable
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onClick();
                }
              }
            : undefined
        }
      >
        <span className="kpi-icon">{icon}</span>
        <div className="kpi-compact-body">
          <span className={`kpi-compact-value ${isDate ? 'is-date' : ''}`}>{value}</span>
          <span className="kpi-compact-label">{label}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`kpi-card layout-overview variant-${variant} ${clickable ? 'clickable' : ''}`}
      onClick={onClick}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <span className="kpi-icon">{icon}</span>
      <div className="kpi-overview-body">
        <span className="kpi-overview-label">{label}</span>
        <span className="kpi-overview-value">{value}</span>
      </div>
    </div>
  );
}
