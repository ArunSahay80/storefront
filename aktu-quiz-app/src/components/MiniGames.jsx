import React, { useState } from 'react';
import {
  Gamepad2,
  Cpu,
  Bug,
  Shuffle,
  Zap,
  Sparkles,
  Volume2,
  VolumeX,
  ArrowRight,
  Clock,
  Flame
} from 'lucide-react';
import { ARCADE_GAMES, getGameOfTheDayId } from '../data/arcadeData.js';
import LogicGateGame from './games/LogicGateGame.jsx';
import BugHunterGame from './games/BugHunterGame.jsx';
import FormulaMatchGame from './games/FormulaMatchGame.jsx';
import RapidFireGame from './games/RapidFireGame.jsx';
import { loadBestCombo, saveBestCombo } from '../utils/profileStorage.js';

const GAME_ICONS = {
  'logic-gate': Cpu,
  'bug-hunter': Bug,
  'formula-match': Shuffle,
  'rapid-fire': Zap
};

const GAME_THEMES = {
  indigo: {
    iconBg: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800',
    border: 'hover:border-indigo-400',
    btn: 'bg-indigo-600 hover:bg-indigo-700'
  },
  violet: {
    iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300',
    badge: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950 dark:text-violet-300 dark:border-violet-800',
    border: 'hover:border-violet-400',
    btn: 'bg-violet-600 hover:bg-violet-700'
  },
  cyan: {
    iconBg: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300',
    badge: 'bg-cyan-50 text-cyan-800 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-800',
    border: 'hover:border-cyan-400',
    btn: 'bg-cyan-600 hover:bg-cyan-700'
  },
  emerald: {
    iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
    border: 'hover:border-emerald-400',
    btn: 'bg-emerald-600 hover:bg-emerald-700'
  }
};

export default function MiniGames({
  xp,
  soundEnabled = true,
  onToggleSound,
  onAwardXp
}) {
  const [activeGameId, setActiveGameId] = useState(null);
  const [bestCombo, setBestCombo] = useState(() => loadBestCombo());
  const gameOfDayId = getGameOfTheDayId();
  const gameOfDay = ARCADE_GAMES.find((g) => g.id === gameOfDayId) || ARCADE_GAMES[0];

  const handleBestCombo = (val) => {
    const saved = saveBestCombo(val);
    setBestCombo(saved);
  };

  if (activeGameId === 'logic-gate') {
    return (
      <LogicGateGame
        soundEnabled={soundEnabled}
        isDoubleXp={activeGameId === gameOfDayId}
        onAwardXp={onAwardXp}
        onExit={() => setActiveGameId(null)}
      />
    );
  }
  if (activeGameId === 'bug-hunter') {
    return (
      <BugHunterGame
        soundEnabled={soundEnabled}
        isDoubleXp={activeGameId === gameOfDayId}
        onAwardXp={onAwardXp}
        onBestCombo={handleBestCombo}
        onExit={() => setActiveGameId(null)}
      />
    );
  }
  if (activeGameId === 'formula-match') {
    return (
      <FormulaMatchGame
        soundEnabled={soundEnabled}
        isDoubleXp={activeGameId === gameOfDayId}
        onAwardXp={onAwardXp}
        onExit={() => setActiveGameId(null)}
      />
    );
  }
  if (activeGameId === 'rapid-fire') {
    return (
      <RapidFireGame
        soundEnabled={soundEnabled}
        isDoubleXp={activeGameId === gameOfDayId}
        onAwardXp={onAwardXp}
        onBestCombo={handleBestCombo}
        onExit={() => setActiveGameId(null)}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Arcade Hero Header */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/25 border border-purple-400/35 px-3 py-1 text-xs font-semibold text-purple-100">
                <Gamepad2 className="h-3.5 w-3.5" />
                Brain Break Arcade
              </span>
              <button
                type="button"
                onClick={onToggleSound}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-indigo-100 transition-colors cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                SFX: {soundEnabled ? 'On' : 'Muted'}
              </button>
            </div>
            <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Play Fast. Learn Faster. Climb the Ranks.
            </h1>
            <p className="mt-2 text-sm sm:text-base text-indigo-200">
              Take a 60-second break with B.Tech 1st-year engineering mini-games. Every point feeds straight into your XP and the live AKTU leaderboard.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs px-4 py-3.5 text-center">
              <div className="text-[11px] font-medium text-indigo-200">Total XP</div>
              <div className="mt-1 text-2xl font-extrabold">{(xp?.totalXp || 0).toLocaleString()}</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs px-4 py-3.5 text-center">
              <div className="text-[11px] font-medium text-purple-200">Arcade XP</div>
              <div className="mt-1 text-2xl font-extrabold text-amber-300">
                {(xp?.arcadeXp || 0).toLocaleString()}
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs px-4 py-3.5 text-center">
              <div className="text-[11px] font-medium text-indigo-200">Best Combo</div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-300">{bestCombo}x</div>
            </div>
          </div>
        </div>
      </div>

      {/* Game of the Day (2x XP) Banner */}
      <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-600/60 bg-gradient-to-r from-amber-50 via-white to-purple-50 dark:from-amber-950/30 dark:via-slate-900 dark:to-purple-950/30 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-slate-950 shadow-md shadow-amber-200 dark:shadow-none">
              <Flame className="h-7 w-7 fill-slate-950" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[11px] font-black uppercase tracking-wide text-slate-950">
                  Game of the Day • 2x XP
                </span>
                <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                  {gameOfDay.code}
                </span>
              </div>
              <h2 className="mt-1.5 text-xl font-extrabold text-slate-900 dark:text-white">
                {gameOfDay.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {gameOfDay.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveGameId(gameOfDay.id)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-black text-slate-950 hover:bg-amber-300 shadow-xs transition-colors cursor-pointer"
          >
            Play for 2x XP
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 4 Mini-Game Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ARCADE_GAMES.map((game) => {
          const Icon = GAME_ICONS[game.id] || Gamepad2;
          const theme = GAME_THEMES[game.accent] || GAME_THEMES.indigo;
          const isFeatured = game.id === gameOfDayId;

          return (
            <div
              key={game.id}
              className={`flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${theme.border}`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${theme.iconBg}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {isFeatured && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                        <Sparkles className="h-3 w-3" />
                        2X XP TODAY
                      </span>
                    )}
                    <span className={`rounded-lg border px-2.5 py-0.5 text-xs font-bold ${theme.badge}`}>
                      {game.code}
                    </span>
                  </div>
                </div>

                <h3 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">
                  {game.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {game.subject}
                </p>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {game.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
                <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {game.timeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                    <Sparkles className="h-3.5 w-3.5" />
                    +{isFeatured ? game.baseXp * 2 : game.baseXp} XP
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveGameId(game.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-colors cursor-pointer ${theme.btn}`}
                >
                  Play Now
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
