// Trello Power-Up connector + live board data transformer (no dummy data).

const AVATAR_PALETTES = [
  { bg: '#cff5dc', color: '#166534' },
  { bg: '#d2ecfc', color: '#075985' },
  { bg: '#fde0df', color: '#991b1b' },
  { bg: '#fae8be', color: '#92400e' },
  { bg: '#ede9fe', color: '#6d28d9' },
];

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getStartOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateLabel(date) {
  return `${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function formatDateFull(date) {
  return `${formatDateLabel(date)} (${SHORT_DAYS[date.getDay()]})`;
}

function formatShortDay(date) {
  return `${SHORT_MONTHS[date.getMonth()]} ${date.getDate()}`;
}

function getMemberPalette(index) {
  return AVATAR_PALETTES[index % AVATAR_PALETTES.length];
}

function getInitials(fullName) {
  if (!fullName) return 'U';
  const parts = fullName.trim().split(/\s+/);
  return parts[0].charAt(0).toUpperCase();
}

export function isEmbeddedInIframe() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function isTrelloModalView() {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('modal') === 'true';
  } catch {
    return false;
  }
}

export function getInitialTabFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('tab') || null;
  } catch {
    return null;
  }
}

export function getTrelloIframeClient() {
  if (typeof window === 'undefined' || !window.TrelloPowerUp) return null;
  if (!isTrelloModalView()) return null;
  try {
    return window.TrelloPowerUp.iframe();
  } catch {
    return null;
  }
}

/**
 * Initialize the hidden Trello Power-Up connector iframe.
 * Adds the "Deadline Collision Finder" board button and Settings action.
 */
export function initializeTrelloConnector() {
  if (typeof window === 'undefined' || !window.TrelloPowerUp) return false;
  if (!isEmbeddedInIframe() || isTrelloModalView()) return false;

  const iconUrl = `${window.location.origin}/favicon.svg`;

  window.TrelloPowerUp.initialize({
    'board-buttons': function () {
      return [
        {
          icon: {
            dark: iconUrl,
            light: iconUrl,
          },
          text: 'Deadline Collision Finder',
          callback: function (t) {
            return t.modal({
              title: 'Deadline Collision Finder',
              url: `${window.location.origin}/?modal=true`,
              fullscreen: true,
            });
          },
        },
      ];
    },
    'show-settings': function (t) {
      return t.modal({
        title: 'Deadline Collision Finder — Settings',
        url: `${window.location.origin}/?modal=true&tab=settings`,
        fullscreen: true,
      });
    },
    'card-badges': function (t) {
      return t
        .card('due', 'dueComplete', 'idMembers')
        .then(function (card) {
          if (!card.due || card.dueComplete) return [];
          const dueDate = getStartOfDay(new Date(card.due));
          const today = getStartOfDay(new Date());
          if (dueDate < today) {
            return [
              {
                text: 'Overdue',
                color: 'red',
              },
            ];
          }
          return [];
        })
        .catch(function () {
          return [];
        });
    },
  });

  return true;
}

/**
 * Transform live Trello board, lists, and cards into the dashboard data shape.
 */
export function transformTrelloData({ board, lists = [], cards = [] }) {
  const highPressureThreshold = 6;
  const today = getStartOfDay(new Date());
  const msPerDay = 24 * 60 * 60 * 1000;

  const listMap = Object.fromEntries(lists.map((l) => [l.id, l.name]));

  const boardMembers = (board?.members || []).map((m, idx) => {
    const palette = getMemberPalette(idx);
    const fullName = m.fullName || m.username || 'Member';
    return {
      id: m.id,
      name: fullName.split(' ')[0],
      fullName,
      initial: m.initials ? m.initials.charAt(0).toUpperCase() : getInitials(fullName),
      avatarBg: palette.bg,
      avatarColor: palette.color,
    };
  });

  const memberById = Object.fromEntries(boardMembers.map((m) => [m.id, m]));

  const activeCards = cards.filter((c) => Boolean(c.due) && !c.dueComplete);
  const overdueCards = [];
  const upcomingCards = [];
  const memberCards = {};
  const clashBuckets = new Map();
  const dailyCounts = new Map();

  // Prepare next 7 days skeleton
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(today.getTime() + i * msPerDay);
    dailyCounts.set(toISODate(d), {
      date: toISODate(d),
      label: formatShortDay(d),
      day: SHORT_DAYS[d.getDay()],
      count: 0,
      highPressure: false,
    });
  }

  activeCards.forEach((card) => {
    const dueObj = getStartOfDay(new Date(card.due));
    const dueISO = toISODate(dueObj);
    const diffDays = Math.round((dueObj.getTime() - today.getTime()) / msPerDay);
    const listName = listMap[card.idList] || 'To Do';

    const assignedMembers =
      Array.isArray(card.idMembers) && card.idMembers.length > 0
        ? card.idMembers.map((id) => memberById[id]?.name || 'Unassigned')
        : ['Unassigned'];

    const primaryMember = assignedMembers[0];

    const checklistTotal = card.badges?.checkItems || 0;
    const checklistDone = card.badges?.checkItemsChecked || 0;
    const checklistLabel =
      checklistTotal > 0 ? `${checklistDone} / ${checklistTotal} complete` : '';

    let status = 'Upcoming';
    if (diffDays < 0) status = 'Overdue';
    else if (diffDays <= 3) status = 'Due Soon';

    const dueInLabel =
      diffDays < 0
        ? `${Math.abs(diffDays)} ${Math.abs(diffDays) === 1 ? 'day' : 'days'} late`
        : diffDays === 0
          ? 'Today'
          : `${diffDays} ${diffDays === 1 ? 'day' : 'days'}`;

    const normalizedCard = {
      id: card.id,
      title: card.name,
      list: listName,
      member: primaryMember,
      dueDate: formatDateLabel(dueObj),
      dueDateISO: dueISO,
      daysDelta: Math.abs(diffDays),
      dueInLabel,
      status,
      url: card.url,
      checklist: checklistLabel,
      description: card.desc || '',
    };

    if (diffDays < 0) {
      overdueCards.push(normalizedCard);
    } else {
      upcomingCards.push(normalizedCard);
    }

    if (dailyCounts.has(dueISO)) {
      dailyCounts.get(dueISO).count += 1;
    }

    assignedMembers.forEach((memberName) => {
      if (!memberCards[memberName]) memberCards[memberName] = [];
      memberCards[memberName].push({
        ...normalizedCard,
        member: memberName,
      });

      const key = `${memberName}__${dueISO}`;
      if (!clashBuckets.has(key)) {
        const buckets = [];
        if (diffDays < 0) buckets.push('Overdue');
        if (diffDays === 0) buckets.push('Today');
        if (diffDays >= 0 && diffDays <= 7) buckets.push('Next 7 Days');
        if (diffDays >= 0 && diffDays <= 30) buckets.push('Next 30 Days');

        clashBuckets.set(key, {
          id: `clash-${key}`,
          member: memberName,
          dueDateISO: dueISO,
          dueDateLabel: formatDateLabel(dueObj),
          dueDateFull: formatDateFull(dueObj),
          dateBucket: buckets,
          cards: [],
        });
      }
      clashBuckets.get(key).cards.push({
        ...normalizedCard,
        member: memberName,
      });
    });
  });

  // Finalize pressure chart array
  const pressureData = Array.from(dailyCounts.values()).map((day) => ({
    ...day,
    highPressure: day.count >= highPressureThreshold,
  }));

  // Finalize deadline clashes (2+ cards same member & due date)
  const clashes = Array.from(clashBuckets.values())
    .filter((entry) => entry.cards.length >= 2)
    .map((entry) => ({
      ...entry,
      cardCount: entry.cards.length,
      tone: entry.cards.length >= 3 ? 'red' : entry.dateBucket.includes('Overdue') ? 'amber' : 'mint',
    }))
    .sort((a, b) => b.cardCount - a.cardCount || a.dueDateISO.localeCompare(b.dueDateISO));

  // Finalize member workload stats
  const rawMax = boardMembers.reduce(
    (max, m) => Math.max(max, (memberCards[m.name] || []).length),
    0
  );
  const scaleMax = Math.max(rawMax, 10);

  const members = boardMembers
    .map((m) => {
      const assigned = memberCards[m.name] || [];
      const overdue = assigned.filter((c) => c.status === 'Overdue').length;
      const dueNext7Days = assigned.filter(
        (c) => c.status !== 'Overdue' && c.daysDelta <= 7
      ).length;
      const workloadPct = Math.min(100, Math.round((assigned.length / scaleMax) * 100));
      const overloaded = assigned.length >= highPressureThreshold || workloadPct >= 75;

      return {
        ...m,
        totalCards: assigned.length,
        overdue,
        dueNext7Days,
        workloadPct,
        overloaded,
        headerTone: overloaded ? 'overloaded' : assigned.length > 0 ? 'alt' : 'plain',
      };
    })
    .filter((m) => m.totalCards > 0)
    .sort((a, b) => b.totalCards - a.totalCards);

  // Build Key Takeaways dynamically
  const takeaways = [];
  if (members.length > 0) {
    const topMember = members[0];
    const memberClash = clashes.find((c) => c.member === topMember.name);
    takeaways.push({
      id: 'workload',
      icon: 'warning',
      title: 'Highest workload',
      description: memberClash
        ? `${topMember.name} has ${topMember.totalCards} cards, with a deadline clash on ${memberClash.dueDateLabel}.`
        : `${topMember.name} currently has the highest load with ${topMember.totalCards} cards.`,
    });
  }

  const peakDay = pressureData.reduce(
    (best, day) => (!best || day.count > best.count ? day : best),
    null
  );
  if (peakDay && peakDay.count > 0) {
    takeaways.push({
      id: 'pressure',
      icon: 'calendar',
      title: 'Next high-pressure day',
      description: `${peakDay.label} has ${peakDay.count} cards due, the highest in the next 7 days.`,
    });
  }

  overdueCards.sort((a, b) => a.dueDateISO.localeCompare(b.dueDateISO));
  upcomingCards.sort((a, b) => a.dueDateISO.localeCompare(b.dueDateISO));

  return {
    boardName: board?.name || 'Trello Board',
    connected: true,
    lastSynced: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    highPressureThreshold,
    members,
    pressureData,
    clashes,
    memberCards,
    overdueCards,
    upcomingCards,
    takeaways,
  };
}

/**
 * Fetch real board, lists, and cards from the Trello Power-Up iframe client.
 */
export async function fetchLiveTrelloBoardData(t) {
  const [board, lists, cards] = await Promise.all([
    t.board('id', 'name', 'members'),
    t.lists('id', 'name'),
    t.cards('id', 'name', 'desc', 'due', 'dueComplete', 'idList', 'idMembers', 'url', 'badges'),
  ]);

  return transformTrelloData({ board, lists, cards });
}
