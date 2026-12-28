// Static UI configuration and empty board data schema (no dummy/mock records).

export const ALL_LISTS = ['In Progress', 'Review', 'Ready', 'To Do', 'Done'];
export const ALL_STATUSES = ['Overdue', 'Due Soon', 'Upcoming'];

export const DEFAULT_AVATAR = {
  initial: '?',
  avatarBg: '#e5e7eb',
  avatarColor: '#374151',
};

export const UNASSIGNED_MEMBER = {
  id: 'unassigned',
  name: 'Unassigned',
  initial: 'U',
  avatarBg: '#e5e7eb',
  avatarColor: '#374151',
};

const AVATAR_PALETTES = [
  { bg: '#cff5dc', color: '#166534' },
  { bg: '#d2ecfc', color: '#075985' },
  { bg: '#fde0df', color: '#991b1b' },
  { bg: '#fae8be', color: '#92400e' },
  { bg: '#ede9fe', color: '#6d28d9' },
];

/**
 * Deterministic pastel avatar palette per member name so colors match across all views.
 */
export function getPaletteForName(name) {
  if (!name || name === 'Unassigned') {
    return { bg: UNASSIGNED_MEMBER.avatarBg, color: UNASSIGNED_MEMBER.avatarColor };
  }
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
}

export const EMPTY_BOARD_DATA = {
  boardName: 'No Board Connected',
  connected: false,
  lastSynced: '',
  highPressureThreshold: 6,
  members: [],
  pressureData: [],
  clashes: [],
  memberCards: {},
  overdueCards: [],
  upcomingCards: [],
  takeaways: [],
};

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', description: 'Dashboard with summary, workload and deadline pressure.' },
  { id: 'clashes', label: 'Deadline Clashes', description: 'Members with multiple cards due on the same date.' },
  { id: 'members', label: 'By Member', description: 'Workload and deadlines for each team member.' },
  { id: 'overdue', label: 'Overdue & Upcoming', description: 'Cards that are overdue or due soon.' },
  { id: 'settings', label: 'Settings', description: 'Manage basic preferences for the Power-Up.' },
];

/**
 * Derive all KPI values dynamically from live board data.
 */
export function computeKpis(boardData) {
  const members = boardData?.members || [];
  const clashes = boardData?.clashes || [];
  const overdueCards = boardData?.overdueCards || [];
  const upcomingCards = boardData?.upcomingCards || [];
  const pressureData = boardData?.pressureData || [];

  const affectedClashMembers = new Set(clashes.map((c) => c.member).filter(Boolean));
  const affectedDueMembers = new Set(
    [...overdueCards, ...upcomingCards].map((c) => c.member).filter(Boolean)
  );
  const overloadedMembers = members.filter((m) => m.overloaded || m.workloadPct >= 75).length;

  const peakDay = pressureData.reduce(
    (best, day) => (!best || day.count > best.count ? day : best),
    null
  );

  const highestClash = clashes.reduce(
    (best, clash) => (!best || clash.cardCount > best.cardCount ? clash : best),
    null
  );

  return {
    overdueCards: overdueCards.length,
    upcomingCards: upcomingCards.length,
    deadlineClashes: clashes.length,
    overloadedMembers,
    teamMembers: members.length,
    membersAffectedClashes: affectedClashMembers.size,
    membersAffectedOverdue: affectedDueMembers.size,
    totalCardsWithDueDate: overdueCards.length + upcomingCards.length,
    highestCollisionDay: highestClash ? highestClash.dueDateLabel : '—',
    cardsOnHighestDay: peakDay ? peakDay.count : 0,
  };
}
