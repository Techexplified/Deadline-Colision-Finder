import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Layers,
  Search,
  Users,
  X,
  Zap,
} from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import KpiCard from '../components/KpiCard.jsx';
import Avatar from '../components/Avatar.jsx';
import FilterDropdown from '../components/FilterDropdown.jsx';
import { CountPill, ListBadge, OpenInTrelloButton } from '../components/Badges.jsx';
import { TrelloCardIcon } from '../components/Icons.jsx';

const DATE_OPTIONS = [
  { value: 'All Dates', label: 'All Dates' },
  { value: 'Overdue', label: 'Overdue' },
  { value: 'Today', label: 'Today' },
  { value: 'Next 7 Days', label: 'Next 7 Days' },
  { value: 'Next 30 Days', label: 'Next 30 Days' },
  { value: 'Custom Range', label: 'Custom Range', isDateTrigger: true },
];

const SORT_OPTIONS = [
  { value: 'count-desc', label: 'Card Count (High to Low)' },
  { value: 'count-asc', label: 'Card Count (Low to High)' },
  { value: 'date-asc', label: 'Due Date (Earliest First)' },
  { value: 'date-desc', label: 'Due Date (Latest First)' },
  { value: 'member-asc', label: 'Member (A to Z)' },
  { value: 'member-desc', label: 'Member (Z to A)' },
];

export default function DeadlineClashesView({
  boardData,
  kpis,
  initialExpandedId,
  onOpenCard,
  isRefreshing,
  autoRefresh,
  onRefresh,
  onClose,
}) {
  const clashes = boardData?.clashes || [];
  const members = boardData?.members || [];

  const memberOptions = useMemo(
    () => [
      { value: 'All Members', label: 'All Members' },
      ...members.map((m) => ({ value: m.name, label: m.name })),
      { value: 'Unassigned', label: 'Unassigned' },
    ],
    [members]
  );

  const [search, setSearch] = useState('');
  const [selectedMembers, setSelectedMembers] = useState(['All Members']);
  const [selectedDates, setSelectedDates] = useState(['All Dates']);
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [sortBy, setSortBy] = useState('count-desc');
  const [expandedIds, setExpandedIds] = useState(() =>
    initialExpandedId ? [initialExpandedId] : []
  );

  const toggleExpand = (id) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const memberFilterLabel = selectedMembers.includes('All Members')
    ? 'All Members'
    : selectedMembers.length === 1
      ? selectedMembers[0]
      : `${selectedMembers.length} Members`;

  const dateFilterLabel = selectedDates.includes('All Dates')
    ? 'All Dates'
    : selectedDates.length === 1
      ? selectedDates[0]
      : `${selectedDates.length} Filters`;

  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label || 'Card Count (High to Low)';

  const filteredClashes = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = clashes
      .map((clash) => {
        if (
          !selectedMembers.includes('All Members') &&
          !selectedMembers.includes(clash.member)
        ) {
          return null;
        }

        if (!selectedDates.includes('All Dates')) {
          const matchesPreset = selectedDates.some(
            (bucket) =>
              bucket !== 'Custom Range' && (clash.dateBucket || []).includes(bucket)
          );
          const matchesCustom =
            selectedDates.includes('Custom Range') &&
            (!customRange.start || clash.dueDateISO >= customRange.start) &&
            (!customRange.end || clash.dueDateISO <= customRange.end);

          if (!matchesPreset && !matchesCustom) {
            return null;
          }
        }

        const matchingCards = query
          ? (clash.cards || []).filter(
              (card) =>
                card.title.toLowerCase().includes(query) ||
                card.list.toLowerCase().includes(query) ||
                clash.member.toLowerCase().includes(query)
            )
          : clash.cards || [];

        if (matchingCards.length === 0) {
          return null;
        }

        return {
          ...clash,
          visibleCards: matchingCards,
        };
      })
      .filter(Boolean);

    list.sort((a, b) => {
      switch (sortBy) {
        case 'count-asc':
          return a.cardCount - b.cardCount;
        case 'date-asc':
          return (a.dueDateISO || '').localeCompare(b.dueDateISO || '');
        case 'date-desc':
          return (b.dueDateISO || '').localeCompare(a.dueDateISO || '');
        case 'member-asc':
          return a.member.localeCompare(b.member);
        case 'member-desc':
          return b.member.localeCompare(a.member);
        case 'count-desc':
        default:
          return (
            b.cardCount - a.cardCount ||
            (b.dueDateISO || '').localeCompare(a.dueDateISO || '')
          );
      }
    });

    return list;
  }, [clashes, search, selectedMembers, selectedDates, customRange, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setSelectedMembers(['All Members']);
    setSelectedDates(['All Dates']);
    setCustomRange({ start: '', end: '' });
    setSortBy('count-desc');
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    !selectedMembers.includes('All Members') ||
    !selectedDates.includes('All Dates') ||
    sortBy !== 'count-desc';

  return (
    <>
      <PageHeader
        icon={<Calendar size={26} strokeWidth={2} />}
        title="Deadline Clashes"
        subtitle="Members with multiple cards due on the same date."
        boardName={boardData?.boardName}
        isRefreshing={isRefreshing}
        autoRefresh={autoRefresh}
        onRefresh={onRefresh}
        onClose={onClose}
      />

      {/* Compact KPI Row */}
      <section className="kpi-grid" aria-label="Deadline clash metrics">
        <KpiCard
          variant="red"
          layout="compact"
          icon={<Zap size={25} strokeWidth={1.9} />}
          value={kpis.deadlineClashes}
          label="Total Clashes"
        />
        <KpiCard
          variant="teal"
          layout="compact"
          icon={<Users size={25} strokeWidth={1.9} />}
          value={kpis.membersAffectedClashes}
          label="Members Affected"
        />
        <KpiCard
          variant="amber"
          layout="compact"
          icon={<Calendar size={25} strokeWidth={1.9} />}
          value={kpis.highestCollisionDay}
          isDate
          label="Highest Collision Day"
        />
        <KpiCard
          variant="green"
          layout="compact"
          icon={<Layers size={25} strokeWidth={1.9} />}
          value={kpis.cardsOnHighestDay}
          label="Cards on That Day"
        />
      </section>

      {/* Filter Bar */}
      <section className="filter-bar" aria-label="Filter deadline clashes">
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
          label={memberFilterLabel}
          options={memberOptions}
          value={selectedMembers}
          onChange={setSelectedMembers}
          allValue="All Members"
        />

        <FilterDropdown
          mode="checkbox"
          icon={<Calendar size={16} strokeWidth={1.9} />}
          label={dateFilterLabel}
          options={DATE_OPTIONS}
          value={selectedDates}
          onChange={setSelectedDates}
          allValue="All Dates"
          customRange={customRange}
          onCustomRangeChange={setCustomRange}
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

      {/* Expandable Clash Accordions */}
      <section className="accordion-stack" aria-label="Deadline clash list">
        {filteredClashes.length === 0 ? (
          <div className="surface-card empty-state">
            <strong>
              {clashes.length === 0
                ? 'No deadline clashes found'
                : 'No matching deadline clashes'}
            </strong>
            <span>
              {clashes.length === 0
                ? 'Connect a Trello board to detect overlapping due dates for team members.'
                : 'Try adjusting your member, date, or search filters.'}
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
          filteredClashes.map((clash) => {
            const isExpanded = expandedIds.includes(clash.id) || search.trim() !== '';
            return (
              <div key={clash.id} className="clash-accordion">
                <button
                  type="button"
                  className={`clash-header tone-${clash.tone || 'mint'}`}
                  onClick={() => toggleExpand(clash.id)}
                  aria-expanded={isExpanded}
                >
                  <div className="clash-header-left">
                    <Avatar name={clash.member} size="lg" />
                    <span className="clash-member-name">{clash.member}</span>
                    <CountPill value={clash.cardCount} tone="red" suffix="cards" />
                    <span className="clash-due-text">Due: {clash.dueDateFull}</span>
                  </div>
                  <span style={{ color: '#1b313d', display: 'inline-flex' }}>
                    {isExpanded ? (
                      <ChevronUp size={20} strokeWidth={2.2} />
                    ) : (
                      <ChevronDown size={20} strokeWidth={2.2} />
                    )}
                  </span>
                </button>

                {isExpanded && (
                  <div className="clash-body">
                    <div className="nested-table-card data-table-wrap">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Card</th>
                            <th>List</th>
                            <th>Due Date</th>
                            <th style={{ width: 150 }} aria-label="Actions" />
                          </tr>
                        </thead>
                        <tbody>
                          {clash.visibleCards.map((card) => (
                            <tr key={card.id}>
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
                              <td style={{ textAlign: 'right' }}>
                                <OpenInTrelloButton onClick={() => onOpenCard(card)} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </>
  );
}
