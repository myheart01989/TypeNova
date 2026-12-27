import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Timer,
  Dumbbell,
  Gamepad2,
  Flag,
  TrendingUp,
  Trophy,
  MessageSquareText,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Flame,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  Keyboard,
  User,
  Check,
  Trash2,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import { LESSONS } from '../data/curriculum';
import { PRACTICE_CATEGORIES } from '../data/practiceTexts';
import { useTypingStore } from '../hooks/useTypingStore';
import type { NavRoute } from '../types';

interface NavItem {
  id: NavRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'test', label: 'Typing Test', icon: Timer },
  { id: 'practice', label: 'Practice', icon: Dumbbell },
  { id: 'games', label: 'Games', icon: Gamepad2 },
  { id: 'challenges', label: 'Challenges', icon: Flag },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
];

const SECONDARY_NAV: NavItem[] = [
  { id: 'coach', label: 'AI Coach', icon: MessageSquareText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const MOBILE_BOTTOM_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'test', label: 'Test', icon: Timer },
  { id: 'games', label: 'Games', icon: Gamepad2 },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
];

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  kind: 'Lesson' | 'Practice' | 'Game' | 'Badge' | 'Page';
  onSelect: () => void;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    progress,
    activeRoute,
    setActiveRoute,
    openLesson,
    launchPractice,
    updateSettings,
    toggleTheme,
    markNotificationsRead,
    clearNotifications,
    setProfileName,
    toasts,
    dismissToast,
  } = useTypingStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [draftName, setDraftName] = useState(progress.profileName);

  const collapsed = progress.settings.sidebarCollapsed;
  const unreadCount = progress.notifications.filter((n) => !n.read).length;

  const searchResults = useMemo<SearchResult[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    const list: SearchResult[] = [];

    const navMatches = [...PRIMARY_NAV, ...SECONDARY_NAV].filter(
      (n) => !q || n.label.toLowerCase().includes(q)
    );
    navMatches.slice(0, q ? 4 : 3).forEach((n) => {
      list.push({
        id: `nav-${n.id}`,
        title: n.label,
        subtitle: 'Go to section',
        kind: 'Page',
        onSelect: () => {
          setActiveRoute(n.id);
          setSearchOpen(false);
          setSearchQuery('');
        },
      });
    });

    if (q) {
      LESSONS.filter(
        (l) =>
          l.title.toLowerCase().includes(q) ||
          l.objective.toLowerCase().includes(q)
      )
        .slice(0, 6)
        .forEach((l) => {
          list.push({
            id: `lesson-${l.id}`,
            title: l.title,
            subtitle: `Level ${l.levelId} · ${l.objective}`,
            kind: 'Lesson',
            onSelect: () => {
              openLesson(l.id);
              setSearchOpen(false);
              setSearchQuery('');
            },
          });
        });

      PRACTICE_CATEGORIES.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      )
        .slice(0, 4)
        .forEach((c) => {
          list.push({
            id: `prac-${c.id}`,
            title: c.title,
            subtitle: c.description,
            kind: 'Practice',
            onSelect: () => {
              launchPractice(c.id);
              setSearchOpen(false);
              setSearchQuery('');
            },
          });
        });

      ACHIEVEMENTS.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q)
      )
        .slice(0, 3)
        .forEach((a) => {
          list.push({
            id: `ach-${a.id}`,
            title: a.title,
            subtitle: a.description,
            kind: 'Badge',
            onSelect: () => {
              setActiveRoute('achievements');
              setSearchOpen(false);
              setSearchQuery('');
            },
          });
        });
    } else {
      LESSONS.slice(0, 3).forEach((l) => {
        list.push({
          id: `lesson-${l.id}`,
          title: l.title,
          subtitle: `Level ${l.levelId} · Beginner Lesson`,
          kind: 'Lesson',
          onSelect: () => {
            openLesson(l.id);
            setSearchOpen(false);
          },
        });
      });
    }

    return list;
  }, [searchQuery, setActiveRoute, openLesson, launchPractice]);

  const handleNav = (route: NavRoute) => {
    setActiveRoute(route);
    setMobileMenuOpen(false);
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileName(draftName);
    setProfileOpen(false);
  };

  const renderSidebarContent = (isMobileDrawer = false) => (
    <div className="flex flex-col h-full">
      <div className={`h-16 flex items-center ${!isMobileDrawer && collapsed ? 'justify-center px-2' : 'justify-between px-4'} border-b border-slate-200/80 dark:border-slate-800`}>
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 rounded-lg"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#7657F6] to-[#4385F5] text-white flex items-center justify-center shadow-sm shrink-0">
            <Keyboard className="w-4 h-4" />
          </span>
          {(isMobileDrawer || !collapsed) && (
            <span className="font-display font-bold text-lg tracking-tight text-[#101828] dark:text-white">
              TypeNova
            </span>
          )}
        </button>

        {isMobileDrawer && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Main navigation">
        <div className="space-y-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                title={!isMobileDrawer && collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  !isMobileDrawer && collapsed ? 'justify-center px-0' : ''
                } ${
                  active
                    ? 'bg-[#7657F6] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-[#101828] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {(isMobileDrawer || !collapsed) && <span>{item.label}</span>}
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-1">
          {(isMobileDrawer || !collapsed) && (
            <div className="px-3 pb-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Tools
            </div>
          )}
          {SECONDARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                title={!isMobileDrawer && collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  !isMobileDrawer && collapsed ? 'justify-center px-0' : ''
                } ${
                  active
                    ? 'bg-[#7657F6] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-[#101828] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {(isMobileDrawer || !collapsed) && <span>{item.label}</span>}
              </button>
            );
          })}
        </div>
      </nav>

      {!isMobileDrawer && (
        <div className="p-3 border-t border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            onClick={() => updateSettings({ sidebarCollapsed: !collapsed })}
            className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#101828] dark:hover:text-white transition-colors whitespace-nowrap ${
              collapsed ? 'justify-center px-0' : ''
            }`}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4 shrink-0" /> : <PanelLeftClose className="w-4 h-4 shrink-0" />}
            {!collapsed && <span>Collapse sidebar</span>}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F8FC] dark:bg-[#0B1120] text-[#101828] dark:text-slate-100 transition-colors">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 sticky top-0 h-screen bg-white dark:bg-[#111827] border-r border-slate-200/80 dark:border-slate-800 transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[244px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#101828]/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[264px] max-w-[82vw] h-full bg-white dark:bg-[#111827] shadow-2xl border-r border-slate-200 dark:border-slate-800">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="lg:hidden flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#7657F6] to-[#4385F5] text-white flex items-center justify-center">
                <Keyboard className="w-4 h-4" />
              </span>
              <span className="font-display font-bold text-base text-[#101828] dark:text-white">
                TypeNova
              </span>
            </button>

            {/* Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:flex items-center gap-2.5 w-60 md:w-72 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 text-sm hover:border-[#7657F6]/60 transition-colors"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="truncate">Search lessons, drills, badges...</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="sm:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Daily Streak */}
            <button
              type="button"
              onClick={() => setActiveRoute('progress')}
              title="Daily practice streak"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-950/60 transition-colors tabular-nums whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{progress.currentStreak}d</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  setProfileOpen(false);
                  if (next && unreadCount > 0) markNotificationsRead();
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#7657F6]" />
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 max-w-[90vw] z-40 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                      <span className="font-display font-semibold text-sm">Notifications</span>
                      {progress.notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={clearNotifications}
                          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#EF4444]"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Clear</span>
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {progress.notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                          No notifications right now. Keep practicing to earn new badges!
                        </div>
                      ) : (
                        progress.notifications.map((n) => (
                          <div key={n.id} className="px-4 py-3 space-y-0.5">
                            <p className="text-xs font-semibold text-[#101828] dark:text-slate-100">
                              {n.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                              {n.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${progress.settings.theme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {progress.settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Profile Button */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setDraftName(progress.profileName);
                  setProfileOpen(!profileOpen);
                  setNotifOpen(false);
                }}
                aria-label="User profile"
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <span className="w-7 h-7 rounded-lg bg-[#7657F6]/15 text-[#7657F6] flex items-center justify-center">
                  <User className="w-3.5 h-3.5" />
                </span>
                <span className="hidden md:inline text-xs font-medium max-w-[110px] truncate">
                  {progress.profileName}
                </span>
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-64 z-40 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-4 space-y-3">
                    <form onSubmit={handleSaveName} className="space-y-2.5">
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                        Display name
                      </label>
                      <input
                        type="text"
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        maxLength={40}
                        className="w-full px-3 py-2 rounded-lg text-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[#101828] dark:text-white"
                      />
                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#7657F6] hover:bg-[#6443EE] text-white text-xs font-medium transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Save name</span>
                      </button>
                    </form>
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          setActiveRoute('settings');
                        }}
                        className="w-full text-left px-2 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        Open preferences & backup
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 dark:bg-[#111827]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5"
      >
        {MOBILE_BOTTOM_NAV.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                active ? 'text-[#7657F6]' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
          <div
            className="fixed inset-0 bg-[#101828]/45 backdrop-blur-xs"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-pop-in">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lessons, practice topics, pages, or badges..."
                className="flex-1 bg-transparent text-sm text-[#101828] dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {searchResults.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No matches found for "{searchQuery}".
                </div>
              ) : (
                searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={res.onSelect}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#101828] dark:text-white truncate">
                        {res.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {res.subtitle}
                      </div>
                    </div>
                    <span className="text-[11px] font-medium text-slate-400 shrink-0">
                      {res.kind}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toasts */}
      {toasts.length > 0 && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto animate-slide-in-right rounded-2xl bg-[#101828] dark:bg-slate-800 text-white border border-slate-700/80 shadow-xl px-4 py-3 flex items-start justify-between gap-3"
            >
              <div className="space-y-0.5">
                <p className="text-sm font-semibold">{toast.title}</p>
                <p className="text-xs text-slate-300">{toast.description}</p>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss message"
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
