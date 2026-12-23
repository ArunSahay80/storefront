import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Bug,
  Flame,
  Sparkles,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight
} from 'lucide-react';
import { BUG_HUNTER_SNIPPETS } from '../../data/arcadeData.js';
import { playSuccess, playError, playCombo, playFanfare } from '../../utils/sound.js';

const FUSE_TIME = 20;
const ROUND_LIMIT = 6;

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function BugHunterGame({
  soundEnabled = true,
  isDoubleXp = false,
  onAwardXp,
  onBestCombo,
  onExit
}) {
  const [seed, setSeed] = useState(0);
  const deck = useMemo(() => shuffle(BUG_HUNTER_SNIPPETS).slice(0, ROUND_LIMIT), [seed]);
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(FUSE_TIME);
  const [pickedLine, setPickedLine] = useState(null);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [phase, setPhase] = useState('playing'); // 'playing' | 'revealed' | 'done'
  const awardedRef = useRef(false);

  const snippet = deck[idx];
  const dayMult = isDoubleXp ? 2 : 1;
  const comboMult = combo >= 4 ? 3 : combo >= 2 ? 2 : 1;

  useEffect(() => {
    if (phase !== 'playing') return undefined;
    if (timeLeft <= 0) {
      playError(soundEnabled);
      setCombo(0);
      setPickedLine(-1);
      setPhase('revealed');
      return undefined;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timeLeft, phase, soundEnabled]);

  useEffect(() => {
    if (phase === 'done' && !awardedRef.current && score > 0) {
      awardedRef.current = true;
      onAwardXp?.(score, 'bug-hunter');
    }
  }, [phase, score, onAwardXp]);

  const handlePickLine = (lineNum) => {
    if (phase !== 'playing') return;
    setPickedLine(lineNum);
    setPhase('revealed');

    if (lineNum === snippet.bugLine) {
      const nextCombo = combo + 1;
      const mult = nextCombo >= 4 ? 3 : nextCombo >= 2 ? 2 : 1;
      const gained = 20 * mult * dayMult + timeLeft;
      setCombo(nextCombo);
      onBestCombo?.(nextCombo);
      setHits((h) => h + 1);
      setScore((s) => s + gained);
      if (mult >= 2) playCombo(soundEnabled, mult);
      else playSuccess(soundEnabled);
    } else {
      setCombo(0);
      playError(soundEnabled);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= deck.length) {
      playFanfare(soundEnabled);
      setPhase('done');
      return;
    }
    setIdx((i) => i + 1);
    setPickedLine(null);
    setTimeLeft(FUSE_TIME);
    setPhase('playing');
  };

  const handleRestart = () => {
    awardedRef.current = false;
    setSeed((s) => s + 1);
    setIdx(0);
    setPickedLine(null);
    setTimeLeft(FUSE_TIME);
    setCombo(0);
    setScore(0);
    setHits(0);
    setPhase('playing');
  };

  const fusePct = Math.max(0, Math.min(100, (timeLeft / FUSE_TIME) * 100));

  return (
    <div className="mx-auto max-w-3xl space-y-5 animate-arcade-pop">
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
              <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                ACS105 • Snippet {idx + 1}/{deck.length}
              </span>
              {isDoubleXp && (
                <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                  2X XP
                </span>
              )}
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              C / Python Bug Hunter
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {combo >= 2 && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-amber-100 border border-amber-300 px-2.5 py-1 text-xs font-black text-amber-900">
              <Flame className="h-3.5 w-3.5 text-orange-500" />
              {comboMult}x Combo
            </span>
          )}
          <span className="rounded-xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 px-3.5 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" />
            {score} XP
          </span>
        </div>
      </div>

      {phase === 'done' ? (
        <div className="rounded-3xl border border-violet-200 dark:border-violet-800 bg-white dark:bg-slate-900 p-8 text-center shadow-sm space-y-4">
          <Bug className="h-12 w-12 text-violet-600 mx-auto" />
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Bug Hunt Complete!
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            You squashed <strong>{hits}/{deck.length}</strong> bugs and earned{' '}
            <strong className="text-indigo-700 dark:text-indigo-300">+{score} XP</strong>!
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Hunt Again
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
          {/* Fuse Timer */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <Bug className="h-3.5 w-3.5 text-violet-600" />
                Tap the exact line containing the bug ({snippet.lang})
              </span>
              <span className={`tabular-nums ${timeLeft <= 6 ? 'text-rose-600 animate-pulse' : 'text-slate-700 dark:text-slate-200'}`}>
                {timeLeft}s fuse
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className={`h-full transition-all duration-700 ${
                  timeLeft <= 6 ? 'bg-rose-500' : timeLeft <= 12 ? 'bg-amber-500' : 'bg-violet-600'
                }`}
                style={{ width: `${fusePct}%` }}
              />
            </div>
          </div>

          {/* Dark IDE Code Card */}
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-inner">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 text-xs font-mono text-slate-400">
                  {snippet.title}.{snippet.lang === 'C' ? 'c' : 'py'}
                </span>
              </div>
              <span className="rounded-md bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-300">
                {snippet.lang}
              </span>
            </div>

            <div className="divide-y divide-slate-900/70 py-2">
              {snippet.lines.map((codeLine, i) => {
                const lineNum = i + 1;
                const isBug = lineNum === snippet.bugLine;
                const isPicked = pickedLine === lineNum;
                const revealed = phase === 'revealed';

                let rowCls = 'hover:bg-indigo-500/15 text-slate-100';
                if (revealed) {
                  if (isBug) rowCls = 'bg-emerald-500/20 text-emerald-200 ring-1 ring-inset ring-emerald-500/50';
                  else if (isPicked && !isBug) rowCls = 'bg-rose-500/25 text-rose-200 ring-1 ring-inset ring-rose-500/50';
                  else rowCls = 'opacity-60 text-slate-300';
                }

                return (
                  <button
                    key={lineNum}
                    type="button"
                    disabled={revealed}
                    onClick={() => handlePickLine(lineNum)}
                    className={`flex w-full items-center gap-4 px-4 py-3 text-left font-mono text-sm sm:text-base transition-colors cursor-pointer disabled:cursor-default ${rowCls}`}
                  >
                    <span className="w-6 shrink-0 text-right text-xs font-bold text-slate-500 select-none">
                      {lineNum}
                    </span>
                    <span className="flex-1 whitespace-pre overflow-x-auto">{codeLine}</span>
                    {revealed && isBug && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                    {revealed && isPicked && !isBug && (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback */}
          {phase === 'revealed' && (
            <div
              className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                pickedLine === snippet.bugLine
                  ? 'border-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 dark:border-emerald-800'
                  : 'border-rose-200 bg-rose-50 dark:bg-rose-950/50 dark:border-rose-800'
              }`}
            >
              <div className="space-y-1">
                <div
                  className={`text-sm font-extrabold ${
                    pickedLine === snippet.bugLine
                      ? 'text-emerald-900 dark:text-emerald-200'
                      : 'text-rose-900 dark:text-rose-200'
                  }`}
                >
                  {pickedLine === snippet.bugLine
                    ? `Bullseye! Bug on line ${snippet.bugLine}`
                    : pickedLine === -1
                      ? `Fuse Expired! Bug was on line ${snippet.bugLine}`
                      : `Missed! Bug was on line ${snippet.bugLine}`}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">{snippet.fix}</p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:opacity-90 cursor-pointer"
              >
                {idx + 1 >= deck.length ? 'Finish Hunt' : 'Next Snippet'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
