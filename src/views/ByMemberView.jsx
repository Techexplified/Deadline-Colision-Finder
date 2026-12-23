import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  Layers,
  Search,
  Users,
  X,
} from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import KpiCard from '../components/KpiCard.jsx';
import Avatar from '../components/Avatar.jsx';
import FilterDropdown from '../components/FilterDropdown.jsx';
import { CountPill, ListBadge, StatusBadge } from '../components/Badges.jsx';
import { TrelloCardIcon } from '../components/Icons.jsx';
import { ALL_STATUSES } from '../data/constants.js';

const STATUS_OPTIONS = [
  { value: 'All Statuses', label: 'All Statuses' },
  ...ALL_STATUSES.map((s) => ({ value: s, label: s })),
];

const SORT_OPTIONS = [
  { value: 'count-desc', label: 'Card Count (High to Low)' },
  { value: 'count-asc', label: 'Card Count (Low to High)' },
  { value: 'overdue-desc', label: 'Overdue (High to Low)' },
  { value: 'workload-desc', label: 'Workload (High to Low)' },
  { value: 'name-asc', label: 'Member (A to Z)' },
  { value: 'name-desc', label: 'Member (Z to A)' },
];

export default function ByMemberView({
  boardData,
  kpis,
  initialExpandedId,
  onOpenCard,
  isRefreshing,
  autoRefresh,
  onRefresh,
  onClose,
}) {
  const members = boardData?.members || [];
  const memberCards = boardData?.memberCards || {};

  const [search, setSearch] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState(['All Statuses']);
  const [sortBy, setSortBy] = useState('count-desc');
  const [expandedIds, setExpandedIds] = useState(() =>
    initialExpandedId ? [initialExpandedId] : []
  );
  const [showAllFor, setShowAllFor] = useState({});

  const toggleExpand = (id) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleShowAll = (id) => {
    setShowAllFor((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const statusFilterLabel = selectedStatuses.includes('All Statuses')
    ? 'All Statuses'
    : selectedStatuses.length === 1
      ? selectedStatuses[0]
      : `${selectedStatuses.length} Statuses`;

  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label || 'Card Count (High to Low)';

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = members
      .map((member) => {
        const allCards = memberCards[member.name] || [];
        const matchingCards = allCards.filter((card) => {
          const matchesQuery =
            !query ||
            card.title.toLowerCase().includes(query) ||
            card.list.toLowerCase().includes(query) ||
            member.name.toLowerCase().includes(query);

          const matchesStatus =
            selectedStatuses.includes('All Statuses') ||
            selectedStatuses.includes(card.status);

          return matchesQuery && matchesStatus;
        });

        if (query || !selectedStatuses.includes('All Statuses')) {
          if (matchingCards.length === 0) return null;
        }

        return {
          ...member,
          allCards,
          visibleCards: matchingCards,
        };
      })
      .filter(Boolean);

    list.sort((a, b) => {
      switch (sortBy) {
        case 'count-asc':
          return a.totalCards - b.totalCards;
        case 'overdue-desc':
          return b.overdue - a.overdue || b.totalCards - a.totalCards;
        case 'workload-desc':
          return b.workloadPct - a.workloadPct;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'count-desc':
        default:
          return b.totalCards - a.totalCards;
      }
    });

    return list;
  }, [members, memberCards, search, selectedStatuses, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setSelectedStatuses(['All Statuses']);
    setSortBy('count-desc');
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    !selectedStatuses.includes('All Statuses') ||
    sortBy !== 'count-desc';

  return (
    <>
      <PageHeader
        icon={<Users size={26} strokeWidth={2} />}
        title="By Member"
        subtitle="Workload and deadlines for each team member."
        boardName={boardData?.boardName}
        isRefreshing={isRefreshing}
        autoRefresh={autoRefresh}
        onRefresh={onRefresh}
        onClose={onClose}
      />

      {/* Compact KPI Row */}
      <section className="kpi-grid" aria-label="Team member metrics">
        <KpiCard
          variant="teal"
          layout="compact"
          icon={<Users size={25} strokeWidth={1.9} />}
          value={kpis.teamMembers}
          label="Team Members"
        />
        <KpiCard
          variant="red"
          layout="compact"
          icon={<AlertTriangle size={25} strokeWidth={1.9} />}
          value={kpis.overdueCards}
          label="Overdue Cards"
        />
        <KpiCard
          variant="amber"
          layout="compact"
          icon={<Calendar size={25} strokeWidth={1.9} />}
          value={kpis.upcomingCards}
          label="Upcoming Cards"
        />
        <KpiCard
          variant="green"
          layout="compact"
          icon={<Layers size={25} strokeWidth={1.9} />}
          value={kpis.overloadedMembers}
          label="Overloaded Members"
        />
      </section>

      {/* Filter Bar */}
      <section className="filter-bar" aria-label="Filter members">
        <div className="search-input-wrap">
          <Search size={16} strokeWidth={2} />
          <input
            type="text"
            className="search-input"
            placeholder="Search by card title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search by card title"
          />
          {search && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <FilterDropdown
          mode="checkbox"
          icon={<Users size={16} strokeWidth={1.9} />}
          label={statusFilterLabel}
          options={STATUS_OPTIONS}
          value={selectedStatuses}
          onChange={setSelectedStatuses}
          allValue="All Statuses"
        />

        <FilterDropdown
          mode="radio"
          label={`Sort by: ${activeSortLabel}`}
          options={SORT_OPTIONS}
          value={sortBy}
          onChange={setSortBy}
          align="right"
          wide
        />
      </section>

      {/* Member Table Header + Accordions */}
      <section aria-label="Member workload breakdown">
        {filteredMembers.length > 0 && (
          <div className="member-table-head" aria-hidden="true">
            <span>Member</span>
            <span className="center">Total Cards</span>
            <span className="center">Overdue</span>
            <span className="center">Due Next 7 Days</span>
            <span>Workload</span>
            <span />
          </div>
        )}

        <div className="accordion-stack">
          {filteredMembers.length === 0 ? (
            <div className="surface-card empty-state">
              <strong>
                {members.length === 0
                  ? 'No team members loaded yet'
                  : 'No matching team members'}
              </strong>
              <span>
                {members.length === 0
                  ? 'Connect a Trello board to view workload and deadlines per member.'
                  : 'Try adjusting your search or status filter.'}
              </span>
              {hasActiveFilters && (
                <div>
                  <button type="button" className="clear-filters-btn" onClick={resetFilters}>
                    Clear Filters
                  </button>
                </div>
              )}
            </div>
          ) : (
            filteredMembers.map((member) => {
              const isExpanded =
                expandedIds.includes(member.id) ||
                search.trim() !== '' ||
                !selectedStatuses.includes('All Statuses');
              const isHigh = member.workloadPct >= 75;
              const showingAll = Boolean(showAllFor[member.id]) || search.trim() !== '';
              const cardsToRender = showingAll
                ? member.visibleCards
                : member.visibleCards.slice(0, 4);
              const hasMore = member.visibleCards.length > 4;

              return (
                <div key={member.id} className="member-accordion">
                  <button
                    type="button"
                    className={`member-accordion-header ${member.headerTone || 'plain'}`}
                    onClick={() => toggleExpand(member.id)}
                    aria-expanded={isExpanded}
                  >
                    <div className="member-cell" style={{ fontSize: 15 }}>
                      <Avatar name={member.name} member={member} size="lg" />
                      <span>{member.name}</span>
                    </div>

                    <span className="member-total-val">{member.totalCards}</span>

                    <div className="member-pill-cell">
                      <CountPill value={member.overdue} tone="red" />
                    </div>

                    <div className="member-pill-cell">
                      <CountPill value={member.dueNext7Days} tone="amber" />
                    </div>

                    <div className="member-workload-cell">
                      <div className="progress-track slim">
                        <div
                          className={`progress-fill ${isHigh ? 'high' : ''}`}
                          style={{ width: `${member.workloadPct}%` }}
                        />
                      </div>
                      <span className="member-pct">{member.workloadPct}%</span>
                    </div>

                    <span className="member-chevron">
                      {isExpanded ? (
                        <ChevronUp size={19} strokeWidth={2.2} />
                      ) : (
                        <ChevronDown size={19} strokeWidth={2.2} />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="member-expanded-body">
                      <div className="nested-table-card">
                        <div className="member-subbar">
                          <span>
                            Cards Assigned to {member.name} ({member.totalCards})
                          </span>
                          {hasMore && (
                            <button
                              type="button"
                              className="view-all-link"
                              onClick={() => toggleShowAll(member.id)}
                            >
                              {showingAll
                                ? 'Show Fewer Cards'
                                : `View All ${member.totalCards} Cards`}
                              <ArrowRight size={14} strokeWidth={2.2} />
                            </button>
                          )}
                        </div>

                        <div className="data-table-wrap">
                          <table className="data-table">
                            <thead>
                              <tr>
                                <th>Card</th>
                                <th>List</th>
                                <th>Due Date</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {cardsToRender.map((card) => (
                                <tr
                                  key={card.id}
                                  className="clickable-row"
                                  onClick={() => onOpenCard(card)}
                                >
                                  <td>
                                    <div className="card-title-cell">
                                      <TrelloCardIcon size={17} />
                                      <span>{card.title}</span>
                                    </div>
                                  </td>
                                  <td>
                                    <ListBadge list={card.list} />
                                  </td>
                                  <td>
                                    <div className="date-cell">
                                      <Calendar size={15} strokeWidth={1.8} />
                                      <span>{card.dueDate}</span>
                                    </div>
                                  </td>
                                  <td>
                                    <StatusBadge status={card.status} />
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </>
  );
}
