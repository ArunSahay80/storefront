import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Clock,
  Sparkles,
  Flame,
  Check,
  X,
  RotateCcw,
  Zap,
  Keyboard
} from 'lucide-react';
import { RAPID_FIRE_STATEMENTS } from '../../data/arcadeData.js';
import { playSuccess, playError, playCombo, playFanfare } from '../../utils/sound.js';

const BLITZ_SECONDS = 60;

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function RapidFireGame({
  soundEnabled = true,
  isDoubleXp = false,
  onAwardXp,
  onBestCombo,
  onExit
}) {
  const [seed, setSeed] = useState(0);
  const deck = useMemo(() => shuffle(RAPID_FIRE_STATEMENTS), [seed]);
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(BLITZ_SECONDS);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState(null); // 'right' | 'wrong' | null
  const [done, setDone] = useState(false);
  const awardedRef = useRef(false);

  const current = deck[index % deck.length];
  const dayMult = isDoubleXp ? 2 : 1;

  useEffect(() => {
    if (done) return undefined;
    if (timeLeft <= 0) {
      playFanfare(soundEnabled);
      setDone(true);
      return undefined;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timeLeft, done, soundEnabled]);

  useEffect(() => {
    if (done && !awardedRef.current && score > 0) {
      awardedRef.current = true;
      onAwardXp?.(score, 'rapid-fire');
    }
  }, [done, score, onAwardXp]);

  const answer = useCallback(
    (choice) => {
      if (done) return;
      const isRight = choice === current.a;
      setAnswered((a) => a + 1);

      if (isRight) {
        const nextStreak = streak + 1;
        const mult = nextStreak >= 5 ? 3 : nextStreak >= 3 ? 2 : 1;
        setStreak(nextStreak);
        onBestCombo?.(nextStreak);
        setCorrect((c) => c + 1);
        setScore((s) => s + 8 * mult * dayMult);
        setFlash('right');
        if (mult >= 2) playCombo(soundEnabled, mult);
        else playSuccess(soundEnabled);
      } else {
        setStreak(0);
        setFlash('wrong');
        playError(soundEnabled);
      }

      setIndex((i) => i + 1);
      setTimeout(() => setFlash(null), 260);
    },
    [done, current, streak, dayMult, soundEnabled, onBestCombo]
  );

  // Left/Right arrow keyboard shortcuts (Left = FALSE, Right = TRUE)
  useEffect(() => {
    if (done) return undefined;
    const handleKey = (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        answer(true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        answer(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [answer, done]);

  const restart = () => {
    awardedRef.current = false;
    setSeed((s) => s + 1);
    setIndex(0);
    setTimeLeft(BLITZ_SECONDS);
    setScore(0);
    setCorrect(0);
    setAnswered(0);
    setStreak(0);
    setFlash(null);
    setDone(false);
  };

  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;

  return (
    <div className="mx-auto max-w-2xl space-y-5 animate-arcade-pop">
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
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                True / False Blitz
              </span>
              {isDoubleXp && (
                <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                  2X XP
                </span>
              )}
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              60-Second Rapid Fire
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="rounded-xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" />
            {score} XP
          </span>
          <span
            className={`rounded-xl border px-3.5 py-1.5 text-sm font-extrabold tabular-nums inline-flex items-center gap-1.5 ${
              timeLeft <= 10
                ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
            }`}
          >
            <Clock className="h-4 w-4" />
            {timeLeft}s
          </span>
        </div>
      </div>

      {done ? (
        <div className="rounded-3xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 p-8 text-center shadow-sm space-y-5">
          <Zap className="h-12 w-12 text-amber-500 mx-auto" />
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Blitz Complete!
          </h3>
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-3.5">
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {correct}/{answered}
              </div>
              <div className="text-xs text-slate-500">Correct</div>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-3.5">
              <div className="text-2xl font-extrabold text-emerald-600">{accuracy}%</div>
              <div className="text-xs text-slate-500">Accuracy</div>
            </div>
            <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-950 p-3.5">
              <div className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">
                +{score}
              </div>
              <div className="text-xs text-slate-500">XP Earned</div>
            </div>
          </div>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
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
        <div
          className={`rounded-3xl border-2 bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-sm transition-colors duration-200 space-y-8 ${
            flash === 'right'
              ? 'border-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/30'
              : flash === 'wrong'
                ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/30'
                : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="rounded-lg bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">
              {current.tag}
            </span>
            <div className="flex items-center gap-2">
              {streak >= 3 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-xs font-black text-amber-900">
                  <Flame className="h-3.5 w-3.5 text-orange-500" />
                  {streak} streak ({streak >= 5 ? '3x' : '2x'})
                </span>
              )}
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {correct} right / {answered}
              </span>
            </div>
          </div>

          <div className="min-h-28 flex items-center justify-center text-center px-2">
            <p className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
              {current.s}
            </p>
          </div>

          {/* Big TRUE / FALSE Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => answer(false)}
              className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 py-6 text-rose-700 dark:text-rose-300 hover:bg-rose-600 hover:text-white hover:border-rose-600 transition-all active:scale-95 cursor-pointer"
            >
              <X className="h-8 w-8 stroke-[3]" />
              <span className="text-lg font-black tracking-wide">FALSE</span>
              <span className="text-[11px] font-semibold opacity-75">← Left Arrow</span>
            </button>

            <button
              type="button"
              onClick={() => answer(true)}
              className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 py-6 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all active:scale-95 cursor-pointer"
            >
              <Check className="h-8 w-8 stroke-[3]" />
              <span className="text-lg font-black tracking-wide">TRUE</span>
              <span className="text-[11px] font-semibold opacity-75">Right Arrow →</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <Keyboard className="h-3.5 w-3.5" />
            Keyboard shortcuts: ← for FALSE, → for TRUE
          </div>
        </div>
      )}
    </div>
  );
}
