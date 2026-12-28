// Trello Power-Up connector + live board data transformer (no dummy data, no hardcoded tokens).

const TRELLO_APP_KEY = import.meta.env.VITE_TRELLO_API_KEY || '';
const TRELLO_APP_NAME = 'Deadline Collision Finder';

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

function getPowerUpOptions() {
  if (!TRELLO_APP_KEY) return undefined;
  return {
    appKey: TRELLO_APP_KEY,
    appName: TRELLO_APP_NAME,
  };
}

export function hasTrelloAppKey() {
  return Boolean(TRELLO_APP_KEY);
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
    return window.TrelloPowerUp.iframe(getPowerUpOptions());
  } catch {
    return null;
  }
}

/**
 * Initialize the hidden Trello Power-Up connector iframe.
 * Adds the "Deadline Collision Finder" board button, Settings action, and overdue card badge.
 */
export function initializeTrelloConnector() {
  if (typeof window === 'undefined' || !window.TrelloPowerUp) return false;
  if (!isEmbeddedInIframe() || isTrelloModalView()) return false;

  const iconUrl = `${window.location.origin}/favicon.svg`;

  window.TrelloPowerUp.initialize(
    {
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
                fullscreen: false,
                height: 640,
                accentColor: '#006e56',
              });
            },
          },
        ];
      },
      'show-settings': function (t) {
        return t.modal({
          title: 'Deadline Collision Finder — Settings',
          url: `${window.location.origin}/?modal=true&tab=settings`,
          fullscreen: false,
          height: 640,
          accentColor: '#006e56',
        });
      },
      'card-badges': function (t) {
        return t
          .card('due', 'dueComplete')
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
    },
    getPowerUpOptions()
  );

  return true;
}

/**
 * Transform live Trello board, lists, and cards (plus optional checklists) into the dashboard data shape.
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

  const memberById = new Map(boardMembers.map((m) => [m.id, m]));

  const ensureMemberRecord = (memberObjOrId) => {
    if (!memberObjOrId) return null;
    if (typeof memberObjOrId === 'string') {
      if (memberById.has(memberObjOrId)) return memberById.get(memberObjOrId);
      return null;
    }
    const id = memberObjOrId.id || memberObjOrId.username || memberObjOrId.fullName;
    if (!id) return null;
    if (memberById.has(id)) return memberById.get(id);

    const palette = getMemberPalette(memberById.size);
    const fullName = memberObjOrId.fullName || memberObjOrId.username || 'Member';
    const created = {
      id,
      name: fullName.split(' ')[0],
      fullName,
      initial: memberObjOrId.initials
        ? memberObjOrId.initials.charAt(0).toUpperCase()
        : getInitials(fullName),
      avatarBg: palette.bg,
      avatarColor: palette.color,
    };
    boardMembers.push(created);
    memberById.set(id, created);
    return created;
  };

  const overdueCards = [];
  const upcomingCards = [];
  const memberCards = {};
  const clashBuckets = new Map();
  const dailyCounts = new Map();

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

  const pushTrackedItem = ({
    id,
    title,
    listName,
    dueRaw,
    assignedMembersList,
    assignedMemberIds,
    url,
    checklistLabel,
    description,
  }) => {
    const parsedDue = new Date(dueRaw);
    if (Number.isNaN(parsedDue.getTime())) return;

    const dueObj = getStartOfDay(parsedDue);
    const dueISO = toISODate(dueObj);
    const diffDays = Math.round((dueObj.getTime() - today.getTime()) / msPerDay);

    // Support both Trello Power-Up `card.members` (objects) and REST API `card.idMembers` (IDs)
    const resolvedNames = [];
    if (Array.isArray(assignedMembersList) && assignedMembersList.length > 0) {
      assignedMembersList.forEach((m) => {
        const rec = ensureMemberRecord(m);
        if (rec?.name && !resolvedNames.includes(rec.name)) {
          resolvedNames.push(rec.name);
        }
      });
    }
    if (resolvedNames.length === 0 && Array.isArray(assignedMemberIds) && assignedMemberIds.length > 0) {
      assignedMemberIds.forEach((memberId) => {
        const rec = ensureMemberRecord(memberId);
        if (rec?.name && !resolvedNames.includes(rec.name)) {
          resolvedNames.push(rec.name);
        }
      });
    }

    const assignedMembers = resolvedNames.length > 0 ? resolvedNames : ['Unassigned'];
    const primaryMember = assignedMembers[0];

    let status = 'Upcoming';
    if (diffDays < 0) status = 'Overdue';
    else if (diffDays <= 3) status = 'Due Soon';

    const dueInLabel =
      diffDays < 0
        ? `${Math.abs(diffDays)} ${Math.abs(diffDays) === 1 ? 'day' : 'days'} late`
        : diffDays === 0
          ? 'Today'
          : `${diffDays} ${diffDays === 1 ? 'day' : 'days'}`;

    const normalizedItem = {
      id,
      title,
      list: listName,
      member: primaryMember,
      dueDate: formatDateLabel(dueObj),
      dueDateISO: dueISO,
      daysDelta: Math.abs(diffDays),
      dueInLabel,
      status,
      url,
      checklist: checklistLabel,
      description: description || '',
    };

    if (diffDays < 0) {
      overdueCards.push(normalizedItem);
    } else {
      upcomingCards.push(normalizedItem);
    }

    if (dailyCounts.has(dueISO)) {
      dailyCounts.get(dueISO).count += 1;
    }

    assignedMembers.forEach((memberName) => {
      if (!memberCards[memberName]) memberCards[memberName] = [];
      memberCards[memberName].push({
        ...normalizedItem,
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
        ...normalizedItem,
        member: memberName,
      });
    });
  };

  let totalTrackedDueItems = 0;

  cards.forEach((card) => {
    if (!card || card.closed) return;

    const listName = listMap[card.idList] || card.listName || 'To Do';

    const checklistTotal = card.badges?.checkItems || 0;
    const checklistDone = card.badges?.checkItemsChecked || 0;
    const checklistLabel =
      checklistTotal > 0 ? `${checklistDone} / ${checklistTotal} complete` : '';

    // Track card-level due date if present and incomplete
    if (card.due && !card.dueComplete) {
      totalTrackedDueItems += 1;
      pushTrackedItem({
        id: card.id,
        title: card.name,
        listName,
        dueRaw: card.due,
        assignedMembersList: card.members,
        assignedMemberIds: card.idMembers,
        url: card.url,
        checklistLabel,
        description: card.desc,
      });
    }

    // Track individual checklist item due dates (from t.cards('all') or Trello REST API)
    if (Array.isArray(card.checklists)) {
      card.checklists.forEach((checklist) => {
        (checklist.checkItems || []).forEach((item) => {
          if (item.due && item.state !== 'complete') {
            totalTrackedDueItems += 1;
            const assignedIds = item.idMember ? [item.idMember] : card.idMembers;
            const assignedObjs = !item.idMember ? card.members : undefined;
            pushTrackedItem({
              id: `chk-${item.id}`,
              title: `${card.name}: ${item.name}`,
              listName,
              dueRaw: item.due,
              assignedMembersList: assignedObjs,
              assignedMemberIds: assignedIds,
              url: card.url,
              checklistLabel: checklist.name,
              description: `Checklist item inside "${card.name}" (${checklist.name}).`,
            });
          }
        });
      });
    }
  });

  const pressureData = Array.from(dailyCounts.values()).map((day) => ({
    ...day,
    highPressure: day.count >= highPressureThreshold,
  }));

  const clashes = Array.from(clashBuckets.values())
    .filter((entry) => entry.cards.length >= 2)
    .map((entry) => ({
      ...entry,
      cardCount: entry.cards.length,
      tone: entry.cards.length >= 3 ? 'red' : entry.dateBucket.includes('Overdue') ? 'amber' : 'mint',
    }))
    .sort((a, b) => b.cardCount - a.cardCount || a.dueDateISO.localeCompare(b.dueDateISO));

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

  const takeaways = [];
  if (members.length > 0) {
    const topMember = members[0];
    const memberClash = clashes.find((c) => c.member === topMember.name);
    takeaways.push({
      id: 'workload',
      icon: 'warning',
      title: 'Highest workload',
      description: memberClash
        ? `${topMember.name} has ${topMember.totalCards} items, with a deadline clash on ${memberClash.dueDateLabel}.`
        : `${topMember.name} currently has the highest load with ${topMember.totalCards} items.`,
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
      description: `${peakDay.label} has ${peakDay.count} items due, the highest in the next 7 days.`,
    });
  }

  overdueCards.sort((a, b) => a.dueDateISO.localeCompare(b.dueDateISO));
  upcomingCards.sort((a, b) => a.dueDateISO.localeCompare(b.dueDateISO));

  return {
    boardName: board?.name || 'Trello Board',
    connected: true,
    totalBoardCards: cards.filter((c) => c && !c.closed).length,
    totalTrackedDueItems,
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

const SETTINGS_KEY = 'dcfSettings';

/**
 * Load per-member settings persisted in Trello storage (works across devices & modal reloads).
 */
export async function loadTrelloSettings(t) {
  if (!t || typeof t.get !== 'function') return null;
  try {
    const saved = await t.get('member', 'private', SETTINGS_KEY);
    return saved && typeof saved === 'object' ? saved : null;
  } catch (err) {
    console.warn('[DCF] Could not load Trello settings:', err);
    return null;
  }
}

/**
 * Save per-member settings to Trello storage.
 */
export async function saveTrelloSettings(t, partial) {
  if (!t || typeof t.set !== 'function') return false;
  try {
    const current = (await loadTrelloSettings(t)) || {};
    const next = { ...current, ...partial };
    await t.set('member', 'private', SETTINGS_KEY, next);
    return true;
  } catch (err) {
    console.warn('[DCF] Could not save Trello settings:', err);
    return false;
  }
}

/**
 * Authorize Trello REST API using per-user OAuth (never a hardcoded personal token).
 */
export async function authorizeTrelloRestApi(t) {
  if (!t || !TRELLO_APP_KEY) {
    return { ok: false, error: 'Missing VITE_TRELLO_API_KEY configuration.' };
  }
  try {
    await t.getRestApi().authorize({ scope: 'read', expiration: 'never' });
    const authorized = await t.getRestApi().isAuthorized();
    return { ok: authorized, error: authorized ? null : 'Authorization was cancelled.' };
  } catch (err) {
    console.error('[DCF] REST API authorize error:', err);
    return { ok: false, error: err?.message || 'Authorization failed. Check Allowed Origins in Trello Admin.' };
  }
}

/**
 * Check whether the current Trello user has authorized REST API access.
 */
export async function isTrelloRestAuthorized(t) {
  if (!t || !TRELLO_APP_KEY) return false;
  try {
    return await t.getRestApi().isAuthorized();
  } catch {
    return false;
  }
}

/**
 * Fetch real board, lists, and cards (plus checklist item due dates when REST-authorized).
 * Uses `all` with safe field fallbacks so unsupported fields never abort card loading.
 */
async function safeFetchCards(t) {
  try {
    return await t.cards('all');
  } catch (err) {
    console.warn('[DCF] t.cards("all") failed, trying safe fields:', err);
  }
  try {
    return await t.cards('id', 'name', 'desc', 'due', 'dueComplete', 'idList', 'members', 'url', 'badges', 'closed');
  } catch (err) {
    console.warn('[DCF] t.cards(safe fields) failed, trying minimal fields:', err);
  }
  return t.cards('id', 'name', 'due', 'idList', 'members', 'url');
}

export async function fetchLiveTrelloBoardData(t) {
  const [boardRes, listsRes, cardsRes] = await Promise.allSettled([
    t.board('all').catch(() => t.board('id', 'name', 'members')),
    t.lists('all').catch(() => t.lists('id', 'name')),
    safeFetchCards(t),
  ]);

  const board = boardRes.status === 'fulfilled' ? boardRes.value : {};
  const lists = listsRes.status === 'fulfilled' && Array.isArray(listsRes.value) ? listsRes.value : [];
  let cards = cardsRes.status === 'fulfilled' && Array.isArray(cardsRes.value) ? cardsRes.value : [];

  if (cardsRes.status === 'rejected') {
    console.error('[DCF] Failed to load cards from Trello:', cardsRes.reason);
  }

  // Fallback: if Trello returned cards nested inside lists, flatten them
  if (cards.length === 0 && lists.length > 0) {
    const nestedCards = lists.flatMap((list) =>
      (list.cards || []).map((c) => ({
        ...c,
        idList: c.idList || list.id,
        listName: list.name,
      }))
    );
    if (nestedCards.length > 0) {
      cards = nestedCards;
    }
  }

  // If user authorized REST API via their own OAuth token, enrich with checklist items & due dates
  if (TRELLO_APP_KEY && board?.id) {
    try {
      const authorized = await isTrelloRestAuthorized(t);
      if (authorized) {
        const token = await t.getRestApi().getToken();
        if (token) {
          const url = `https://api.trello.com/1/boards/${encodeURIComponent(
            board.id
          )}/cards?checklists=all&fields=id,name,desc,due,dueComplete,closed,idList,idMembers,url,badges&key=${encodeURIComponent(
            TRELLO_APP_KEY
          )}&token=${encodeURIComponent(token)}`;
          const res = await fetch(url);
          if (res.ok) {
            cards = await res.json();
          }
        }
      }
    } catch (err) {
      console.warn('[DCF] REST API checklist enrichment skipped:', err);
    }
  }

  const result = transformTrelloData({ board, lists, cards });
  console.info(
    `[DCF] Synced "${result.boardName}": ${result.totalBoardCards} open cards, ${result.totalTrackedDueItems} tracked due items.`
  );
  return result;
}
