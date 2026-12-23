import React from 'react';
import {
  AlertTriangle,
  Calendar,
  LayoutGrid,
  Settings,
  Users,
} from 'lucide-react';
import { BrandLogo, SidebarWaves } from './Icons.jsx';

const MENU_ITEMS = [
  { id: 'overview', label: 'Overview', Icon: LayoutGrid },
  { id: 'clashes', label: 'Deadline Clashes', Icon: Calendar },
  { id: 'members', label: 'By Member', Icon: Users },
  { id: 'overdue', label: 'Overdue & Upcoming', Icon: AlertTriangle },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

export default function Sidebar({ activeView, onSelectView, mobileOpen, onCloseMobile }) {
  const handleSelect = (id) => {
    onSelectView(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'visible' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`} aria-label="Main navigation">
        <button
          type="button"
          className="sidebar-brand"
          onClick={() => handleSelect('overview')}
        >
          <div className="sidebar-logo-wrap">
            <BrandLogo />
          </div>
          <span className="sidebar-title">
            Deadline
            <br />
            Collision Finder
          </span>
        </button>

        <nav className="sidebar-nav">
          {MENU_ITEMS.map(({ id, label, Icon }) => {
            const active = activeView === id;
            return (
              <button
                key={id}
                type="button"
                className={`nav-item ${active ? 'active' : ''}`}
                onClick={() => handleSelect(id)}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={active ? 2.2 : 1.9} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-waves">
          <SidebarWaves />
        </div>
      </aside>
    </>
  );
}
