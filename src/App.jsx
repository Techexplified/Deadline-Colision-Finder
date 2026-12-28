import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import CardDetailModal from './components/CardDetailModal.jsx';
import { BrandLogo } from './components/Icons.jsx';
import OverviewView from './views/OverviewView.jsx';
import DeadlineClashesView from './views/DeadlineClashesView.jsx';
import ByMemberView from './views/ByMemberView.jsx';
import OverdueUpcomingView from './views/OverdueUpcomingView.jsx';
import SettingsView from './views/SettingsView.jsx';
import { EMPTY_BOARD_DATA, computeKpis } from './data/constants.js';
import {
  authorizeTrelloRestApi,
  hasTrelloAppKey,
  isTrelloRestAuthorized,
  loadTrelloSettings,
  saveTrelloSettings,
} from './trello/trelloService.js';

const STORAGE_KEYS = {
  defaultView: 'dcf_default_view',
  autoRefresh: 'dcf_auto_refresh',
};

const VALID_VIEWS = ['overview', 'clashes', 'members', 'overdue', 'settings'];

function readSavedDefaultView() {
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.defaultView);
    return VALID_VIEWS.includes(val) ? val : 'overview';
  } catch {
    return 'overview';
  }
}

function readSavedAutoRefresh() {
  try {
    const val = window.localStorage.getItem(STORAGE_KEYS.autoRefresh);
    return val === null ? true : val === 'true';
  } catch {
    return true;
  }
}

function formatCurrentTime() {
  try {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

/**
 * Pass real Trello board data via `boardData` prop or wire `onSyncBoard` to load it asynchronously.
 */
export default function App({
  initialBoardData = EMPTY_BOARD_DATA,
  onSyncBoard,
  trelloClient,
  initialViewOverride,
}) {
  const [boardData, setBoardData] = useState(initialBoardData);
  const [defaultView, setDefaultView] = useState(readSavedDefaultView);
  const [activeView, setActiveView] = useState(() =>
    VALID_VIEWS.includes(initialViewOverride) ? initialViewOverride : readSavedDefaultView()
  );
  const [autoRefresh, setAutoRefresh] = useState(readSavedAutoRefresh);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedLabel, setLastRefreshedLabel] = useState(
    initialBoardData?.lastSynced || ''
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isClosed, setIsClosed] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);
  const [toast, setToast] = useState(null);
  const [checklistsAuthorized, setChecklistsAuthorized] = useState(false);
  const [isAuthorizingChecklists, setIsAuthorizingChecklists] = useState(false);

  const [clashFocusId, setClashFocusId] = useState(null);
  const [memberFocusId, setMemberFocusId] = useState(null);
  const [overdueTab, setOverdueTab] = useState('upcoming');
  const [navVersion, setNavVersion] = useState(0);

  const toastTimerRef = useRef(null);

  const kpis = useMemo(() => computeKpis(boardData), [boardData]);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleChangeDefaultView = async (viewId) => {
    setDefaultView(viewId);
    try {
      window.localStorage.setItem(STORAGE_KEYS.defaultView, viewId);
    } catch {
      // Ignore storage quota errors inside cross-origin iframes
    }
    if (trelloClient) {
      await saveTrelloSettings(trelloClient, { defaultView: viewId });
    }
    const labelMap = {
      overview: 'Overview',
      clashes: 'Deadline Clashes',
      members: 'By Member',
      overdue: 'Overdue & Upcoming',
    };
    showToast(`Default view saved: ${labelMap[viewId] || viewId}`);
  };

  const handleToggleAutoRefresh = async () => {
    const next = !autoRefresh;
    setAutoRefresh(next);
    try {
      window.localStorage.setItem(STORAGE_KEYS.autoRefresh, String(next));
    } catch {
      // Ignore storage errors inside cross-origin iframes
    }
    if (trelloClient) {
      await saveTrelloSettings(trelloClient, { autoRefresh: next });
    }
    showToast(next ? 'Auto Refresh enabled' : 'Auto Refresh paused');
  };

  const handleRefresh = useCallback(
    async (silent = false) => {
      if (isRefreshing) return;
      setIsRefreshing(true);

      try {
        if (typeof onSyncBoard === 'function') {
          const updated = await onSyncBoard();
          if (updated) {
            setBoardData(updated);
            if (!silent) {
              const total = updated.totalBoardCards ?? 0;
              const tracked = updated.totalTrackedDueItems ?? 0;
              showToast(`Synced ${total} card${total === 1 ? '' : 's'} (${tracked} with due date)`);
            }
          }
          setLastRefreshedLabel(formatCurrentTime());
        } else if (!silent) {
          showToast('No Trello board connected yet');
        }
      } catch (err) {
        console.error('[DCF] Sync failed:', err);
        showToast('Failed to load cards from Trello');
      } finally {
        setTimeout(() => setIsRefreshing(false), 350);
      }
    },
    [isRefreshing, onSyncBoard, showToast]
  );

  const initialLoadRef = useRef(false);

  useEffect(() => {
    if (initialLoadRef.current || typeof onSyncBoard !== 'function') return;
    initialLoadRef.current = true;

    if (trelloClient) {
      loadTrelloSettings(trelloClient).then((saved) => {
        if (!saved) return;
        if (VALID_VIEWS.includes(saved.defaultView)) {
          setDefaultView(saved.defaultView);
          if (!VALID_VIEWS.includes(initialViewOverride)) {
            setActiveView(saved.defaultView);
          }
        }
        if (typeof saved.autoRefresh === 'boolean') {
          setAutoRefresh(saved.autoRefresh);
        }
      });

      if (hasTrelloAppKey()) {
        isTrelloRestAuthorized(trelloClient).then((ok) => setChecklistsAuthorized(ok));
      }
    }

    handleRefresh(true);
  }, [onSyncBoard, handleRefresh, trelloClient, initialViewOverride]);

  const handleAuthorizeChecklists = async () => {
    if (!trelloClient || isAuthorizingChecklists) return;
    setIsAuthorizingChecklists(true);
    try {
      const result = await authorizeTrelloRestApi(trelloClient);
      setChecklistsAuthorized(result.ok);
      if (result.ok) {
        showToast('Checklist sync authorized');
        handleRefresh(false);
      } else {
        showToast(result.error || 'Authorization was cancelled');
      }
    } finally {
      setIsAuthorizingChecklists(false);
    }
  };

  useEffect(() => {
    if (!autoRefresh || isClosed || typeof onSyncBoard !== 'function') return undefined;
    const intervalId = setInterval(() => {
      handleRefresh(true);
    }, 60000);
    return () => clearInterval(intervalId);
  }, [autoRefresh, isClosed, onSyncBoard, handleRefresh]);

  const handleNavigate = (viewId, options = {}) => {
    if (options.tab) setOverdueTab(options.tab);
    if (options.clashId) setClashFocusId(options.clashId);
    if (options.memberId) setMemberFocusId(options.memberId);
    setActiveView(viewId);
    setNavVersion((v) => v + 1);
  };

  const handleSelectClash = (clashId) => {
    handleNavigate('clashes', { clashId });
  };

  const handleSelectMember = (memberId) => {
    handleNavigate('members', { memberId });
  };

  const handleClosePowerUp = () => {
    if (trelloClient && typeof trelloClient.closeModal === 'function') {
      trelloClient.closeModal();
      return;
    }
    setIsClosed(true);
    setMobileMenuOpen(false);
  };

  const handleRelaunch = () => {
    setIsClosed(false);
    setActiveView(defaultView);
    setNavVersion((v) => v + 1);
  };

  if (isClosed) {
    return (
      <div className="app-shell">
        <div className="closed-state">
          <div className="closed-card">
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <BrandLogo />
            </div>
            <h2>Power-Up Closed</h2>
            <p>
              Deadline Collision Finder has been minimized. Relaunch anytime to open your
              saved default view.
            </p>
            <button type="button" className="btn-primary" onClick={handleRelaunch}>
              Relaunch Power-Up
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Mobile Top Bar */}
      <div className="mobile-topbar">
        <div className="mobile-brand">
          <BrandLogo size={28} />
          <span>Deadline Collision Finder</span>
        </div>
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu size={19} />
        </button>
      </div>

      <Sidebar
        activeView={activeView}
        onSelectView={(viewId) => handleNavigate(viewId)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <main className="main-content">
        {activeView === 'overview' && (
          <OverviewView
            boardData={boardData}
            kpis={kpis}
            onNavigate={handleNavigate}
            onSelectClash={handleSelectClash}
            onSelectMember={handleSelectMember}
            isRefreshing={isRefreshing}
            autoRefresh={autoRefresh}
            onRefresh={() => handleRefresh(false)}
            onClose={handleClosePowerUp}
          />
        )}

        {activeView === 'clashes' && (
          <DeadlineClashesView
            key={`clashes-${clashFocusId || 'none'}-${navVersion}`}
            boardData={boardData}
            kpis={kpis}
            initialExpandedId={clashFocusId}
            onOpenCard={setSelectedCard}
            isRefreshing={isRefreshing}
            autoRefresh={autoRefresh}
            onRefresh={() => handleRefresh(false)}
            onClose={handleClosePowerUp}
          />
        )}

        {activeView === 'members' && (
          <ByMemberView
            key={`members-${memberFocusId || 'none'}-${navVersion}`}
            boardData={boardData}
            kpis={kpis}
            initialExpandedId={memberFocusId}
            onOpenCard={setSelectedCard}
            isRefreshing={isRefreshing}
            autoRefresh={autoRefresh}
            onRefresh={() => handleRefresh(false)}
            onClose={handleClosePowerUp}
          />
        )}

        {activeView === 'overdue' && (
          <OverdueUpcomingView
            key={`overdue-${overdueTab}-${navVersion}`}
            boardData={boardData}
            kpis={kpis}
            initialTab={overdueTab}
            onOpenCard={setSelectedCard}
            isRefreshing={isRefreshing}
            autoRefresh={autoRefresh}
            onRefresh={() => handleRefresh(false)}
            onClose={handleClosePowerUp}
          />
        )}

        {activeView === 'settings' && (
          <SettingsView
            boardName={boardData?.boardName}
            defaultView={defaultView}
            onChangeDefaultView={handleChangeDefaultView}
            autoRefresh={autoRefresh}
            onToggleAutoRefresh={handleToggleAutoRefresh}
            lastRefreshedLabel={lastRefreshedLabel}
            isRefreshing={isRefreshing}
            onRefresh={() => handleRefresh(false)}
            onClose={handleClosePowerUp}
            canAuthorizeChecklists={Boolean(trelloClient) && hasTrelloAppKey()}
            checklistsAuthorized={checklistsAuthorized}
            isAuthorizingChecklists={isAuthorizingChecklists}
            onAuthorizeChecklists={handleAuthorizeChecklists}
          />
        )}
      </main>

      <CardDetailModal
        card={selectedCard}
        boardName={boardData?.boardName}
        onClose={() => setSelectedCard(null)}
        onNotify={showToast}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span className="toast-dot" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
