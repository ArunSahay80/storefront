import React from 'react';
import {
  GraduationCap,
  LayoutDashboard,
  Gamepad2,
  Trophy,
  Settings as SettingsIcon,
  Flame,
  Sparkles,
  BarChart3
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', Icon: LayoutDashboard },
  { id: 'arcade', label: 'Mini-Games Arcade', shortLabel: 'Arcade', Icon: Gamepad2 },
  { id: 'leaderboard', label: 'Leaderboard', shortLabel: 'Ranks', Icon: Trophy }
];

export default function Navbar({
  view,
  onNavigate,
  totalXp = 0,
  streak = 0
}) {
  const activeTab = view === 'quiz' || view === 'results' ? 'dashboard' : view;

  return (
    <>
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs transition-colors">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 h-16">
          {/* Left: Brand Logo */}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-xs">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="text-base font-extrabold text-slate-900 dark:text-white leading-tight tracking-tight">
                AKTU PrepHub
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hidden sm:block">
                B.Tech 1st Year CSE Portal
              </div>
            </div>
          </button>

          {/* Center: Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/80 p-1">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Live XP & Streak Pill + Analytics + Settings */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/70 dark:to-purple-950/60 px-2.5 sm:px-3 py-1.5 text-xs font-bold"
              title="Total XP & Daily Streak"
            >
              <span className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-300 tabular-nums">
                <Sparkles className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
                {totalXp.toLocaleString()} XP
              </span>
              <span className="h-3.5 w-px bg-indigo-200 dark:bg-indigo-700" />
              <span className="inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-300 tabular-nums">
                <Flame className="h-3.5 w-3.5 text-orange-500 fill-orange-400" />
                {streak}d
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              title="Analytics & History"
              aria-label="Analytics"
              className={`hidden sm:inline-flex items-center justify-center rounded-xl border p-2 transition-colors cursor-pointer ${
                activeTab === 'analytics'
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              title="Settings & Profile"
              aria-label="Settings"
              className={`inline-flex items-center justify-center rounded-xl border p-2 transition-colors cursor-pointer ${
                activeTab === 'settings'
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <SettingsIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-2 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          {[
            ...NAV_ITEMS,
            { id: 'analytics', shortLabel: 'Stats', Icon: BarChart3 },
            { id: 'settings', shortLabel: 'Settings', Icon: SettingsIcon }
          ].map(({ id, shortLabel, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition-colors cursor-pointer ${
                  isActive
                    ? 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
