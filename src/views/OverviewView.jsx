import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  ChevronRight,
  Users,
  Zap,
} from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import KpiCard from '../components/KpiCard.jsx';
import Avatar from '../components/Avatar.jsx';
import { CountPill } from '../components/Badges.jsx';

export default function OverviewView({
  boardData,
  kpis,
  onNavigate,
  onSelectClash,
  onSelectMember,
  isRefreshing,
  autoRefresh,
  onRefresh,
  onClose,
}) {
  const [hoveredDate, setHoveredDate] = useState(null);

  const members = boardData?.members || [];
  const pressureData = boardData?.pressureData || [];
  const topClashes = (boardData?.clashes || []).slice(0, 3);
  const takeaways = boardData?.takeaways || [];
  const threshold = boardData?.highPressureThreshold ?? 6;

  const maxCount = pressureData.reduce((max, item) => Math.max(max, item.count || 0), 0);
  const maxY = Math.max(10, Math.ceil(maxCount / 2) * 2);

  const peakBar = pressureData.reduce(
    (best, day) => (!best || day.count > best.count ? day : best),
    null
  );
  const activeTooltipDate = hoveredDate || (peakBar && peakBar.count > 0 ? peakBar.date : null);

  return (
    <>
      <PageHeader
        icon={<BarChart3 size={27} strokeWidth={2.1} />}
        title="Overview"
        subtitle="A quick view of deadlines, clashes, and team workload."
        boardName={boardData?.boardName}
        isRefreshing={isRefreshing}
        autoRefresh={autoRefresh}
        onRefresh={onRefresh}
        onClose={onClose}
      />

      {/* KPI Row */}
      <section className="kpi-grid" aria-label="Overview metrics">
        <KpiCard
          variant="red"
          layout="overview"
          icon={<AlertTriangle size={28} strokeWidth={1.9} />}
          label="Overdue Cards"
          value={kpis.overdueCards}
          onClick={() => onNavigate('overdue', { tab: 'overdue' })}
        />
        <KpiCard
          variant="amber"
          layout="overview"
          icon={<Calendar size={28} strokeWidth={1.9} />}
          label="Upcoming Cards"
          value={kpis.upcomingCards}
          onClick={() => onNavigate('overdue', { tab: 'upcoming' })}
        />
        <KpiCard
          variant="blue"
          layout="overview"
          icon={<Zap size={27} strokeWidth={1.9} />}
          label="Deadline Clashes"
          value={kpis.deadlineClashes}
          onClick={() => onNavigate('clashes')}
        />
        <KpiCard
          variant="green"
          layout="overview"
          icon={<Users size={28} strokeWidth={1.9} />}
          label="Overloaded Members"
          value={kpis.overloadedMembers}
          onClick={() => onNavigate('members')}
        />
      </section>

      {/* Middle Row: Deadline Pressure + Member Workload */}
      <section className="overview-mid-grid">
        <article className="surface-card">
          <h2 className="card-heading">
            <span className="card-heading-icon">
              <Calendar size={21} strokeWidth={2} />
            </span>
            <span>
              Deadline Pressure{' '}
              <span className="card-heading-muted">(Next 7 Days)</span>
            </span>
          </h2>

          {pressureData.length === 0 ? (
            <div className="empty-state">
              <strong>No deadline pressure data</strong>
              <span>Cards with due dates in the next 7 days will appear here.</span>
            </div>
          ) : (
            <div className="chart-wrap">
              <div className="bar-chart" role="img" aria-label="Deadline pressure over the next 7 days">
                <div className="y-axis" aria-hidden="true">
                  {[5, 4, 3, 2, 1, 0].map((step) => (
                    <span key={step}>{Math.round((maxY / 5) * step)}</span>
                  ))}
                </div>

                <div className="bars-area">
                  <div className="bars-plot">
                    <div className="grid-lines" aria-hidden="true">
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="grid-line" />
                      ))}
                    </div>

                    {pressureData.map((bar, idx) => {
                      const heightPct = `${(bar.count / maxY) * 100}%`;
                      const isHigh = bar.highPressure ?? bar.count >= threshold;
                      const showTooltip = activeTooltipDate === bar.date;
                      const edgeClass =
                        idx === 0
                          ? 'edge-left'
                          : idx === pressureData.length - 1
                            ? 'edge-right'
                            : '';
                      return (
                        <div
                          key={bar.date}
                          className="bar-col"
                          onMouseEnter={() => setHoveredDate(bar.date)}
                          onMouseLeave={() => setHoveredDate(null)}
                          onClick={() => onNavigate('clashes')}
                          title={`${bar.label} (${bar.day}): ${bar.count} cards`}
                        >
                          <div
                            className={`bar-rect ${isHigh ? 'high-pressure' : ''}`}
                            style={{ height: heightPct }}
                          >
                            {showTooltip && (
                              <span
                                className={`bar-tooltip ${isHigh ? '' : 'normal'} ${edgeClass}`}
                              >
                                {bar.count} {bar.count === 1 ? 'card' : 'cards'}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="x-axis">
                    {pressureData.map((bar) => (
                      <div key={bar.date} className="x-label">
                        <span>{bar.label}</span>
                        <span>{bar.day}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="chart-legend">
                <div className="legend-item">
                  <span className="legend-swatch high" />
                  <span>
                    High pressure
                    <br />
                    ({threshold}+ cards)
                  </span>
                </div>
                <div className="legend-item">
                  <span className="legend-swatch normal" />
                  <span>Normal</span>
                </div>
              </div>
            </div>
          )}
        </article>

        <article className="surface-card">
          <h2 className="card-heading">
            <span className="card-heading-icon">
              <Users size={21} strokeWidth={2} />
            </span>
            <span>Member Workload</span>
          </h2>

          {members.length === 0 ? (
            <div className="empty-state">
              <strong>No member workload yet</strong>
              <span>Assigned team members will be summarized here.</span>
            </div>
          ) : (
            <div className="workload-list">
              {members.map((member) => {
                const isHigh = member.workloadPct >= 75;
                return (
                  <div
                    key={member.id}
                    className="workload-row"
                    onClick={() => onSelectMember(member.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectMember(member.id);
                      }
                    }}
                  >
                    <Avatar name={member.name} member={member} />
                    <span className="workload-name">{member.name}</span>
                    <div className="workload-bar-wrap">
                      <div className="workload-bar-meta">{member.totalCards} cards</div>
                      <div className="progress-track">
                        <div
                          className={`progress-fill ${isHigh ? 'high' : ''}`}
                          style={{ width: `${member.workloadPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </section>

      {/* Bottom Row: Top Deadline Clashes + Key Takeaways */}
      <section className="overview-bot-grid">
        <article className="surface-card">
          <h2 className="card-heading">
            <span className="card-heading-icon amber">
              <Zap size={20} strokeWidth={2.1} fill="#fde047" />
            </span>
            <span>Top Deadline Clashes</span>
          </h2>

          <div className="data-table-wrap overview-clash-table">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Due Date</th>
                  <th style={{ textAlign: 'right' }}>Cards</th>
                  <th className="clash-chevron-col" style={{ width: 28 }} aria-label="View clash" />
                </tr>
              </thead>
              <tbody>
                {topClashes.length === 0 ? (
                  <tr>
                    <td colSpan={4}>
                      <div className="empty-state" style={{ padding: '18px 12px' }}>
                        <strong>No deadline clashes found</strong>
                        <span>Overlapping member due dates will appear here.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  topClashes.map((clash) => (
                    <tr
                      key={clash.id}
                      className="clickable-row"
                      onClick={() => onSelectClash(clash.id)}
                    >
                      <td>
                        <div className="member-cell">
                          <Avatar name={clash.member} size="sm" />
                          <span>{clash.member}</span>
                        </div>
                      </td>
                      <td className="nowrap-cell" style={{ fontWeight: 500, color: '#1d3644' }}>
                        {clash.dueDateLabel}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <CountPill value={clash.cardCount} tone="red" suffix="cards" />
                      </td>
                      <td className="clash-chevron-col" style={{ textAlign: 'right', color: '#2b414e' }}>
                        <ChevronRight size={16} strokeWidth={2.2} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </article>

        <article className="surface-card">
          <h2 className="card-heading">
            <span className="card-heading-icon">
              <BarChart3 size={21} strokeWidth={2} />
            </span>
            <span>Key Takeaways</span>
          </h2>

          {takeaways.length === 0 ? (
            <div className="empty-state" style={{ padding: '18px 14px' }}>
              <strong>No insights available yet</strong>
              <span>Connect a Trello board to generate deadline takeaways.</span>
            </div>
          ) : (
            <div className="takeaways-list">
              {takeaways.map((item) => (
                <div key={item.id} className="takeaway-item">
                  <span className="takeaway-icon">
                    {item.icon === 'warning' ? (
                      <AlertTriangle size={27} strokeWidth={1.9} />
                    ) : (
                      <Calendar size={26} strokeWidth={1.9} />
                    )}
                  </span>
                  <div>
                    <h3 className="takeaway-title">{item.title}</h3>
                    <p className="takeaway-desc">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>
    </>
  );
}
