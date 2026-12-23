import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Clock,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Shuffle
} from 'lucide-react';
import { FORMULA_MATCH_ROUNDS } from '../../data/arcadeData.js';
import { playPop, playSuccess, playError, playFanfare } from '../../utils/sound.js';

const ROUND_SECONDS = 30;

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function FormulaMatchGame({
  soundEnabled = true,
  isDoubleXp = false,
  onAwardXp,
  onExit
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongFlash, setWrongFlash] = useState(null);
  const [score, setScore] = useState(0);
  const [roundsCleared, setRoundsCleared] = useState(0);
  const [phase, setPhase] = useState('playing'); // 'playing' | 'won-round' | 'timeout' | 'done'
  const awardedRef = useRef(false);

  const round = FORMULA_MATCH_ROUNDS[roundIdx];
  const dayMult = isDoubleXp ? 2 : 1;

  const leftTiles = useMemo(() => shuffle(round.pairs), [round]);
  const rightTiles = useMemo(() => shuffle(round.pairs), [round]);

  useEffect(() => {
    if (phase !== 'playing') return undefined;
    if (timeLeft <= 0) {
      playError(soundEnabled);
      setPhase('timeout');
      return undefined;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timeLeft, phase, soundEnabled]);

  useEffect(() => {
    if ((phase === 'done' || phase === 'timeout') && !awardedRef.current && score > 0) {
      awardedRef.current = true;
      onAwardXp?.(score, 'formula-match');
    }
  }, [phase, score, onAwardXp]);

  const handleLeftClick = (id) => {
    if (phase !== 'playing' || matchedIds.includes(id)) return;
    playPop(soundEnabled);
    setSelectedLeft(id);
  };

  const handleRightClick = (id) => {
    if (phase !== 'playing' || matchedIds.includes(id) || !selectedLeft) return;

    if (selectedLeft === id) {
      const nextMatched = [...matchedIds, id];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setScore((s) => s + 10 * dayMult);
      playSuccess(soundEnabled);

      if (nextMatched.length === round.pairs.length) {
        const bonus = (15 + timeLeft) * dayMult;
        setScore((s) => s + bonus);
        setRoundsCleared((r) => r + 1);
        setPhase(roundIdx + 1 >= FORMULA_MATCH_ROUNDS.length ? 'done' : 'won-round');
        if (roundIdx + 1 >= FORMULA_MATCH_ROUNDS.length) {
          playFanfare(soundEnabled);
        }
      }
    } else {
      playError(soundEnabled);
      setWrongFlash({ left: selectedLeft, right: id });
      setTimeLeft((t) => Math.max(0, t - 2));
      setSelectedLeft(null);
      setTimeout(() => setWrongFlash(null), 450);
    }
  };

  const nextRound = () => {
    setRoundIdx((r) => r + 1);
    setMatchedIds([]);
    setSelectedLeft(null);
    setTimeLeft(ROUND_SECONDS);
    setPhase('playing');
  };

  const restart = () => {
    awardedRef.current = false;
    setRoundIdx(0);
    setMatchedIds([]);
    setSelectedLeft(null);
    setTimeLeft(ROUND_SECONDS);
    setScore(0);
    setRoundsCleared(0);
    setPhase('playing');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 animate-arcade-pop">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Arcade
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                Round {roundIdx + 1}/{FORMULA_MATCH_ROUNDS.length} • {round.title}
              </span>
              {isDoubleXp && (
                <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                  2X XP
                </span>
              )}
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Formula &amp; Unit Speed-Match
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="rounded-xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 px-3.5 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" />
            {score} XP
          </span>
          <span
            className={`rounded-xl border px-3.5 py-1.5 text-sm font-extrabold tabular-nums inline-flex items-center gap-1.5 ${
              wrongFlash
                ? 'border-rose-500 bg-rose-500 text-white'
                : timeLeft <= 8
                  ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
            }`}
          >
            <Clock className="h-4 w-4" />
            {wrongFlash ? `${timeLeft}s (−2)` : `${timeLeft}s`}
          </span>
        </div>
      </div>

      {phase === 'done' || phase === 'timeout' ? (
        <div className="rounded-3xl border border-cyan-200 dark:border-cyan-800 bg-white dark:bg-slate-900 p-8 text-center shadow-sm space-y-4">
          <Shuffle className="h-12 w-12 text-cyan-600 mx-auto" />
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {phase === 'done' ? 'All Boards Cleared!' : 'Clock Ran Out!'}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Cleared <strong>{roundsCleared}/{FORMULA_MATCH_ROUNDS.length}</strong> boards and earned{' '}
            <strong className="text-indigo-700 dark:text-indigo-300">+{score} XP</strong>!
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-cyan-700 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-xl border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Back to Arcade
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 shadow-sm space-y-5">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 text-center">
            Tap a Law / Term on the left, then tap its matching Formula / Unit on the right. Wrong matches cost <span className="text-rose-600 font-bold">−2s</span>!
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {/* Left Column */}
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-1">
                Law / Concept
              </div>
              {leftTiles.map((item) => {
                const matched = matchedIds.includes(item.id);
                const selected = selectedLeft === item.id;
                const wrong = wrongFlash?.left === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={matched}
                    onClick={() => handleLeftClick(item.id)}
                    className={`flex w-full items-center justify-between rounded-xl border-2 px-4 py-3.5 text-left text-sm font-bold transition-all cursor-pointer disabled:cursor-default ${
                      matched
                        ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 opacity-70'
                        : wrong
                          ? 'border-rose-500 bg-rose-50 text-rose-700'
                          : selected
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/70 text-indigo-800 dark:text-indigo-200 ring-2 ring-indigo-300'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-cyan-400'
                    }`}
                  >
                    <span>{item.left}</span>
                    {matched && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Right Column */}
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-1">
                Formula / Unit
              </div>
              {rightTiles.map((item) => {
                const matched = matchedIds.includes(item.id);
                const wrong = wrongFlash?.right === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={matched || !selectedLeft}
                    onClick={() => handleRightClick(item.id)}
                    className={`flex w-full items-center justify-between rounded-xl border-2 px-4 py-3.5 text-left font-mono text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:cursor-default ${
                      matched
                        ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 opacity-70'
                        : wrong
                          ? 'border-rose-500 bg-rose-50 text-rose-700'
                          : selectedLeft
                            ? 'border-cyan-300 dark:border-cyan-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white hover:border-cyan-500 hover:bg-cyan-50/60 dark:hover:bg-cyan-950/40'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>{item.right}</span>
                    {matched && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {phase === 'won-round' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 dark:border-emerald-800 px-5 py-4">
              <div className="text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
                Board Cleared with {timeLeft}s to spare!
              </div>
              <button
                type="button"
                onClick={nextRound}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                Next Board →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
