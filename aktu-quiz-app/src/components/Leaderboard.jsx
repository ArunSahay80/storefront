import React, { useState, useEffect, useCallback } from 'react';
import {
  Trophy,
  Flame,
  Sparkles,
  Crown,
  Medal,
  Loader2,
  RefreshCw,
  Gamepad2
} from 'lucide-react';
import AvatarBadge from './AvatarBadge.jsx';
import { buildFallbackLeaderboard } from '../utils/profileStorage.js';

const FILTER_TABS = [
  { id: 'all', label: 'All-Time' },
  { id: 'week', label: 'This Week' },
  { id: 'arcade', label: 'Arcade XP' }
];

const PODIUM_STYLES = {
  1: {
    card: 'border-amber-300 bg-gradient-to-b from-amber-50 via-white to-amber-50/40 dark:from-amber-950/50 dark:via-slate-900 dark:to-amber-950/20 order-1 sm:order-2 sm:-translate-y-4 shadow-md',
    badge: 'bg-amber-400 text-slate-950',
    iconColor: 'text-amber-500',
    label: '1st • Gold'
  },
  2: {
    card: 'border-slate-300 bg-gradient-to-b from-slate-100 via-white to-slate-50 dark:from-slate-800/70 dark:via-slate-900 dark:to-slate-800/30 order-2 sm:order-1',
    badge: 'bg-slate-300 text-slate-900',
    iconColor: 'text-slate-400',
    label: '2nd • Silver'
  },
  3: {
    card: 'border-orange-300 bg-gradient-to-b from-orange-50 via-white to-orange-50/40 dark:from-orange-950/40 dark:via-slate-900 dark:to-orange-950/20 order-3',
    badge: 'bg-orange-400 text-slate-950',
    iconColor: 'text-orange-500',
    label: '3rd • Bronze'
  }
};

export default function Leaderboard({ settings, xp, streak = 0, onPlayArcade }) {
  const [filter, setFilter] = useState('all');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offlineFallback, setOfflineFallback] = useState(false);

  const loadLeaderboard = useCallback(
    async (activeFilter) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/leaderboard?filter=${encodeURIComponent(activeFilter)}`);
        if (!res.ok) throw new Error('Leaderboard unavailable');
        const data = await res.json();
        setEntries(data.entries || []);
        setOfflineFallback(false);
      } catch {
        setEntries(buildFallbackLeaderboard(activeFilter, settings, xp, streak));
        setOfflineFallback(true);
      } finally {
        setLoading(false);
      }
    },
    [settings, xp, streak]
  );

  useEffect(() => {
    loadLeaderboard(filter);
  }, [filter, loadLeaderboard]);

  const top3 = entries.slice(0, 3);
  const myEntry = entries.find((e) => e.isCurrentUser);
  const xpLabel =
    filter === 'week' ? 'Weekly XP' : filter === 'arcade' ? 'Arcade XP' : 'Total XP';

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/35 px-3 py-1 text-xs font-semibold text-amber-200">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              AKTU Live Rankings
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Student Leaderboard
            </h1>
            <p className="mt-1.5 text-sm text-indigo-200">
              Earn XP from subject quizzes, mock exams, and Brain Break Arcade games to claim the podium.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {myEntry && (
              <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 px-5 py-3.5 text-center">
                <div className="text-[11px] font-medium text-indigo-200">Your Rank</div>
                <div className="text-2xl font-extrabold text-amber-300">#{myEntry.rank}</div>
              </div>
            )}
            <button
              type="button"
              onClick={onPlayArcade}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-black text-slate-950 hover:bg-amber-300 transition-colors cursor-pointer"
            >
              <Gamepad2 className="h-4 w-4" />
              Boost XP
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-1">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          {offlineFallback && (
            <span className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
              Offline preview (localStorage)
            </span>
          )}
          <button
            type="button"
            onClick={() => loadLeaderboard(filter)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
          <p className="mt-2.5 text-sm font-medium">Loading rankings...</p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          {top3.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 pt-2 items-end">
              {top3.map((player) => {
                const style = PODIUM_STYLES[player.rank] || PODIUM_STYLES[3];
                return (
                  <div
                    key={player.userId}
                    className={`rounded-3xl border-2 p-6 text-center transition-all ${style.card} ${
                      player.isCurrentUser ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-950' : ''
                    }`}
                  >
                    <div className="flex justify-center mb-3">
                      <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wide ${style.badge}`}>
                        {player.rank === 1 ? (
                          <Crown className="h-3.5 w-3.5" />
                        ) : (
                          <Medal className="h-3.5 w-3.5" />
                        )}
                        {style.label}
                      </span>
                    </div>

                    <div className="flex justify-center">
                      <AvatarBadge
                        icon={player.avatarIcon}
                        color={player.avatarColor}
                        size="lg"
                        className="shadow-md"
                      />
                    </div>

                    <h3 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white truncate">
                      {player.displayName}
                      {player.isCurrentUser && (
                        <span className="ml-1.5 rounded-md bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white align-middle">
                          YOU
                        </span>
                      )}
                    </h3>
                    <div className="mt-1 flex items-center justify-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5">
                        {player.branch}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                        <Flame className="h-3.5 w-3.5 fill-orange-400 text-orange-500" />
                        {player.streak}d
                      </span>
                    </div>

                    <div className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-4 py-2">
                      <Sparkles className={`h-4 w-4 ${style.iconColor}`} />
                      <span className="text-lg font-black text-slate-900 dark:text-white tabular-nums">
                        {player.score.toLocaleString()} XP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full Ranked Table */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/70 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5 w-20">Rank</th>
                    <th className="px-5 py-3.5">Student</th>
                    <th className="px-5 py-3.5">Branch</th>
                    <th className="px-5 py-3.5">Streak</th>
                    <th className="px-5 py-3.5 text-right">{xpLabel}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {entries.map((player) => (
                    <tr
                      key={player.userId}
                      className={`transition-colors ${
                        player.isCurrentUser
                          ? 'bg-indigo-50/90 dark:bg-indigo-950/50 font-semibold'
                          : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 font-extrabold text-slate-700 dark:text-slate-200 tabular-nums">
                        #{player.rank}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <AvatarBadge icon={player.avatarIcon} color={player.avatarColor} size="sm" />
                          <span className="font-bold text-slate-900 dark:text-white">
                            {player.displayName}
                          </span>
                          {player.isCurrentUser && (
                            <span className="rounded-md bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                              YOU
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <span className="rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                          {player.branch}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                          <Flame className="h-3.5 w-3.5 text-orange-500 fill-orange-400" />
                          {player.streak}d
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums">
                        {player.score.toLocaleString()} XP
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
