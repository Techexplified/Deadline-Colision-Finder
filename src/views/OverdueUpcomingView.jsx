import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Layers,
  ListFilter,
  Search,
  Users,
  X,
} from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import KpiCard from '../components/KpiCard.jsx';
import Avatar from '../components/Avatar.jsx';
import FilterDropdown from '../components/FilterDropdown.jsx';
import { DueInPill, ListBadge, OpenInTrelloButton } from '../components/Badges.jsx';
import { TrelloCardIcon } from '../components/Icons.jsx';
import { ALL_LISTS } from '../data/constants.js';

const LIST_OPTIONS = [
  { value: 'All Lists', label: 'All Lists' },
  ...ALL_LISTS.map((list) => ({ value: list, label: list })),
];

const SORT_OPTIONS = [
  { value: 'date-asc', label: 'Due Date (Earliest First)' },
  { value: 'date-desc', label: 'Due Date (Latest First)' },
  { value: 'title-asc', label: 'Card Title (A to Z)' },
  { value: 'member-asc', label: 'Member (A to Z)' },
];

const WINDOW_OPTIONS = [
  { value: 'Next 7 Days', label: 'Next 7 Days' },
  { value: 'Next 14 Days', label: 'Next 14 Days' },
  { value: 'Next 30 Days', label: 'Next 30 Days' },
  { value: 'All Upcoming', label: 'All Upcoming' },
];

export default function OverdueUpcomingView({
  boardData,
  kpis,
  initialTab = 'upcoming',
  onOpenCard,
  isRefreshing,
  autoRefresh,
  onRefresh,
  onClose,
}) {
  const overdueCards = boardData?.overdueCards || [];
  const upcomingCards = boardData?.upcomingCards || [];
  const members = boardData?.members || [];

  const memberOptions = useMemo(
    () => [
      { value: 'All Members', label: 'All Members' },
      ...members.map((m) => ({ value: m.name, label: m.name })),
      { value: 'Unassigned', label: 'Unassigned' },
    ],
    [members]
  );

  const [activeTab, setActiveTab] = useState(initialTab);
  const [search, setSearch] = useState('');
  const [selectedMembers, setSelectedMembers] = useState(['All Members']);
  const [selectedLists, setSelectedLists] = useState(['All Lists']);
  const [sortBy, setSortBy] = useState('date-asc');
  const [dateWindow, setDateWindow] = useState('Next 7 Days');

  const memberFilterLabel = selectedMembers.includes('All Members')
    ? 'All Members'
    : selectedMembers.length === 1
      ? selectedMembers[0]
      : `${selectedMembers.length} Members`;

  const listFilterLabel = selectedLists.includes('All Lists')
    ? 'All Lists'
    : selectedLists.length === 1
      ? selectedLists[0]
      : `${selectedLists.length} Lists`;

  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label || 'Due Date (Earliest First)';

  const filteredCards = useMemo(() => {
    const source = activeTab === 'overdue' ? overdueCards : upcomingCards;
    const query = search.trim().toLowerCase();

    const list = source.filter((card) => {
      const matchesQuery =
        !query ||
        card.title.toLowerCase().includes(query) ||
        (card.list || '').toLowerCase().includes(query) ||
        (card.member || '').toLowerCase().includes(query);

      const matchesMember =
        selectedMembers.includes('All Members') ||
        selectedMembers.includes(card.member);

      const matchesList =
        selectedLists.includes('All Lists') || selectedLists.includes(card.list);

      let matchesWindow = true;
      if (activeTab === 'upcoming' && dateWindow !== 'All Upcoming') {
        if (dateWindow === 'Next 7 Days') {
          matchesWindow = (card.daysDelta ?? 0) <= 7;
        } else if (dateWindow === 'Next 14 Days') {
          matchesWindow = (card.daysDelta ?? 0) <= 14;
        } else if (dateWindow === 'Next 30 Days') {
          matchesWindow = (card.daysDelta ?? 0) <= 30;
        }
      }

      return matchesQuery && matchesMember && matchesList && matchesWindow;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return (b.dueDateISO || '').localeCompare(a.dueDateISO || '');
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'member-asc':
          return (a.member || '').localeCompare(b.member || '');
        case 'date-asc':
        default:
          return (a.dueDateISO || '').localeCompare(b.dueDateISO || '');
      }
    });
    return sorted;
  }, [
    activeTab,
    overdueCards,
    upcomingCards,
    search,
    selectedMembers,
    selectedLists,
    sortBy,
    dateWindow,
  ]);

  const hasCustomFilters =
    search.trim() !== '' ||
    !selectedMembers.includes('All Members') ||
    !selectedLists.includes('All Lists') ||
    sortBy !== 'date-asc' ||
    dateWindow !== 'Next 7 Days';

  const resetFilters = () => {
    setSearch('');
    setSelectedMembers(['All Members']);
    setSelectedLists(['All Lists']);
    setSortBy('date-asc');
    setDateWindow('Next 7 Days');
  };

  return (
    <>
      <PageHeader
        icon={<AlertTriangle size={26} strokeWidth={2} />}
        title="Overdue & Upcoming"
        subtitle="Cards that are overdue or due soon."
        boardName={boardData?.boardName}
        isRefreshing={isRefreshing}
        autoRefresh={autoRefresh}
        onRefresh={onRefresh}
        onClose={onClose}
      />

      {/* Compact KPI Row */}
      <section className="kpi-grid" aria-label="Overdue and upcoming metrics">
        <KpiCard
          variant="red"
          layout="compact"
          icon={<AlertTriangle size={25} strokeWidth={1.9} />}
          value={kpis.overdueCards}
          label="Overdue Cards"
          onClick={() => setActiveTab('overdue')}
        />
        <KpiCard
          variant="amber"
          layout="compact"
          icon={<Calendar size={25} strokeWidth={1.9} />}
          value={kpis.upcomingCards}
          label="Upcoming Cards (Next 7 Days)"
          onClick={() => setActiveTab('upcoming')}
        />
        <KpiCard
          variant="teal"
          layout="compact"
          icon={<Users size={25} strokeWidth={1.9} />}
          value={kpis.membersAffectedOverdue}
          label="Members Affected"
        />
        <KpiCard
          variant="green"
          layout="compact"
          icon={<Layers size={25} strokeWidth={1.9} />}
          value={kpis.totalCardsWithDueDate}
          label="Total Cards with Due Date"
        />
      </section>

      {/* Segmented Tabs */}
      <div className="segmented-tabs" role="tablist" aria-label="Card deadline status">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'overdue'}
          className={`seg-tab ${activeTab === 'overdue' ? 'active' : ''}`}
          onClick={() => setActiveTab('overdue')}
        >
          Overdue ({overdueCards.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'upcoming'}
          className={`seg-tab ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming ({upcomingCards.length})
        </button>
      </div>

      {/* Filter Bar */}
      <section className="filter-bar" aria-label="Filter cards">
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
          icon={<ListFilter size={16} strokeWidth={1.9} />}
          label={listFilterLabel}
          options={LIST_OPTIONS}
          value={selectedLists}
          onChange={setSelectedLists}
          allValue="All Lists"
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

      {/* Cards Table Panel */}
      <section className="table-panel" aria-label="Cards list">
        <div className={`table-panel-header ${activeTab}`}>
          <div className="table-panel-title">
            {activeTab === 'upcoming' ? (
              <Calendar size={22} strokeWidth={2} color="#e09a1d" />
            ) : (
              <AlertTriangle size={22} strokeWidth={2} color="#d93025" />
            )}
            <span>
              {activeTab === 'upcoming'
                ? `Upcoming Cards (${filteredCards.length})`
                : `Overdue Cards (${filteredCards.length})`}
            </span>
          </div>

          {activeTab === 'upcoming' && (
            <FilterDropdown
              mode="radio"
              icon={<Calendar size={14} strokeWidth={2} />}
              label={dateWindow}
              options={WINDOW_OPTIONS}
              value={dateWindow}
              onChange={setDateWindow}
              align="right"
              compact
            />
          )}
        </div>

        {filteredCards.length === 0 ? (
          <div className="empty-state">
            <strong>
              {activeTab === 'overdue'
                ? overdueCards.length === 0
                  ? 'No overdue cards'
                  : 'No matching overdue cards'
                : upcomingCards.length === 0
                  ? 'No upcoming cards'
                  : 'No matching upcoming cards'}
            </strong>
            <span>
              {(activeTab === 'overdue' ? overdueCards.length : upcomingCards.length) === 0
                ? 'Connect a Trello board to track card deadlines here.'
                : 'Try clearing your search or broadening the filter window.'}
            </span>
            {hasCustomFilters && (
              <div>
                <button type="button" className="clear-filters-btn" onClick={resetFilters}>
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Card</th>
                  <th>List</th>
                  <th>Member(s)</th>
                  <th>Due Date</th>
                  <th>{activeTab === 'upcoming' ? 'Due In' : 'Overdue By'}</th>
                  <th style={{ width: 52 }} aria-label="Open card" />
                </tr>
              </thead>
              <tbody>
                {filteredCards.map((card) => (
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
                      <div className="member-cell">
                        <Avatar name={card.member} />
                        <span>{card.member}</span>
                      </div>
                    </td>
                    <td>
                      <div className="date-cell">
                        <Calendar size={15} strokeWidth={1.8} />
                        <span>{card.dueDate}</span>
                      </div>
                    </td>
                    <td>
                      <DueInPill
                        label={card.dueInLabel}
                        variant={activeTab === 'upcoming' ? 'upcoming' : 'overdue'}
                      />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <OpenInTrelloButton
                        compact
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenCard(card);
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
