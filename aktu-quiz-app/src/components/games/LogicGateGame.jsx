import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Clock,
  Lightbulb,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  XCircle,
  Zap
} from 'lucide-react';
import { LOGIC_GATE_LEVELS, evalGate } from '../../data/arcadeData.js';
import { playPop, playSuccess, playError, playFanfare } from '../../utils/sound.js';

const LEVEL_TIME = 15;

export default function LogicGateGame({
  soundEnabled = true,
  isDoubleXp = false,
  onAwardXp,
  onExit
}) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [values, setValues] = useState([...LOGIC_GATE_LEVELS[0].initial]);
  const [timeLeft, setTimeLeft] = useState(LEVEL_TIME);
  const [status, setStatus] = useState('playing'); // 'playing' | 'won-level' | 'timeout' | 'complete'
  const [score, setScore] = useState(0);
  const [cleared, setCleared] = useState(0);
  const awardedRef = useRef(false);

  const level = LOGIC_GATE_LEVELS[levelIdx];
  const g1Out = evalGate(level.gate1.type, values[level.gate1.inIndices[0]], values[level.gate1.inIndices[1]]);
  const g2Out = evalGate(level.gate2.type, values[level.gate2.inIndices[0]], values[level.gate2.inIndices[1]]);
  const finalOut = evalGate(level.finalGate.type, g1Out, g2Out);

  const multiplier = isDoubleXp ? 2 : 1;

  // Countdown timer
  useEffect(() => {
    if (status !== 'playing') return undefined;
    if (timeLeft <= 0) {
      playError(soundEnabled);
      setStatus('timeout');
      return undefined;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timeLeft, status, soundEnabled]);

  // Check win condition when inputs change
  useEffect(() => {
    if (status !== 'playing') return;
    if (finalOut === level.target) {
      const gained = (20 + timeLeft * 2) * multiplier;
      setScore((s) => s + gained);
      setCleared((c) => c + 1);
      playSuccess(soundEnabled);
      setStatus('won-level');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalOut, status]);

  // Award XP once at end of session
  useEffect(() => {
    if ((status === 'complete' || status === 'timeout') && !awardedRef.current && score > 0) {
      awardedRef.current = true;
      onAwardXp?.(score, 'logic-gate');
    }
  }, [status, score, onAwardXp]);

  const toggleInput = (idx) => {
    if (status !== 'playing') return;
    playPop(soundEnabled);
    setValues((prev) => prev.map((v, i) => (i === idx ? (v ? 0 : 1) : v)));
  };

  const nextLevel = () => {
    if (levelIdx + 1 >= LOGIC_GATE_LEVELS.length) {
      playFanfare(soundEnabled);
      setStatus('complete');
      return;
    }
    const next = LOGIC_GATE_LEVELS[levelIdx + 1];
    setLevelIdx(levelIdx + 1);
    setValues([...next.initial]);
    setTimeLeft(LEVEL_TIME);
    setStatus('playing');
  };

  const restartGame = () => {
    awardedRef.current = false;
    setLevelIdx(0);
    setValues([...LOGIC_GATE_LEVELS[0].initial]);
    setTimeLeft(LEVEL_TIME);
    setScore(0);
    setCleared(0);
    setStatus('playing');
  };

  // Wire Y positions for 3 or 4 inputs
  const inputCount = level.inputs.length;
  const inputYs = inputCount === 3 ? [60, 140, 220] : [45, 108, 172, 235];
  const wireColor = (bit) => (bit ? '#10b981' : '#94a3b8');

  const g1In0Y = inputYs[level.gate1.inIndices[0]];
  const g1In1Y = inputYs[level.gate1.inIndices[1]];
  const g2In0Y = inputYs[level.gate2.inIndices[0]];
  const g2In1Y = inputYs[level.gate2.inIndices[1]];

  const isTargetMet = finalOut === level.target;

  return (
    <div className="mx-auto max-w-4xl space-y-5 animate-arcade-pop">
      {/* Top Bar */}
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
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                AEC101A • Level {level.level}/{LOGIC_GATE_LEVELS.length}
              </span>
              {isDoubleXp && (
                <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
                  2X XP
                </span>
              )}
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Logic Gate &amp; Binary Flip
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 px-3.5 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            {score} XP
          </div>
          <div
            className={`rounded-xl border px-3.5 py-1.5 text-sm font-extrabold tabular-nums inline-flex items-center gap-1.5 ${
              timeLeft <= 5
                ? 'border-rose-300 bg-rose-50 text-rose-700 animate-pulse'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
            }`}
          >
            <Clock className="h-4 w-4" />
            {timeLeft}s
          </div>
        </div>
      </div>

      {/* Main Circuit Board */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8 shadow-sm space-y-6">
        {/* Goal Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/40 px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-indigo-950 dark:text-indigo-100">
            <Lightbulb className="h-4 w-4 text-amber-500 shrink-0" />
            <span className="font-medium">{level.hint}</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-700 px-3 py-1.5 text-xs font-extrabold">
            <span className="text-slate-500 dark:text-slate-400">TARGET LED:</span>
            <span
              className={`rounded-md px-2 py-0.5 text-white ${
                level.target ? 'bg-emerald-600' : 'bg-slate-700'
              }`}
            >
              {level.target}
            </span>
          </div>
        </div>

        {/* Interactive Circuit Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[120px_1fr] gap-4 items-center">
          {/* Clickable Binary Switches */}
          <div className="flex lg:flex-col justify-center gap-3 flex-wrap">
            {level.inputs.map((label, idx) => {
              const bit = values[idx];
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => toggleInput(idx)}
                  disabled={status !== 'playing'}
                  className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-2.5 text-sm font-black transition-all cursor-pointer disabled:cursor-default ${
                    bit
                      ? 'border-emerald-500 bg-emerald-500 text-white shadow-md shadow-emerald-500/25'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  <span className="text-xs font-bold opacity-85">{label}</span>
                  <span className="text-lg font-mono">{bit}</span>
                </button>
              );
            })}
          </div>

          {/* SVG Gate Diagram */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-3 sm:p-4 overflow-x-auto">
            <svg viewBox="0 0 600 280" className="w-full min-w-[440px] h-auto">
              {/* Wires from Inputs -> Gate 1 */}
              <path
                d={`M 45 ${g1In0Y} C 110 ${g1In0Y}, 110 75, 175 75`}
                fill="none"
                stroke={wireColor(values[level.gate1.inIndices[0]])}
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d={`M 45 ${g1In1Y} C 110 ${g1In1Y}, 110 105, 175 105`}
                fill="none"
                stroke={wireColor(values[level.gate1.inIndices[1]])}
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Wires from Inputs -> Gate 2 */}
              <path
                d={`M 45 ${g2In0Y} C 110 ${g2In0Y}, 110 175, 175 175`}
                fill="none"
                stroke={wireColor(values[level.gate2.inIndices[0]])}
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d={`M 45 ${g2In1Y} C 110 ${g2In1Y}, 110 205, 175 205`}
                fill="none"
                stroke={wireColor(values[level.gate2.inIndices[1]])}
                strokeWidth="4"
                strokeLinecap="round"
              />

              {/* Wires from G1 & G2 -> Final Gate */}
              <path
                d="M 275 90 C 330 90, 330 125, 375 125"
                fill="none"
                stroke={wireColor(g1Out)}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M 275 190 C 330 190, 330 155, 375 155"
                fill="none"
                stroke={wireColor(g2Out)}
                strokeWidth="4.5"
                strokeLinecap="round"
              />

              {/* Final Wire -> LED */}
              <line
                x1="475"
                y1="140"
                x2="525"
                y2="140"
                stroke={wireColor(finalOut)}
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Input Nodes */}
              {level.inputs.map((label, idx) => (
                <g key={label} transform={`translate(28, ${inputYs[idx]})`}>
                  <circle
                    r="16"
                    fill={values[idx] ? '#10b981' : '#1e293b'}
                    stroke={values[idx] ? '#34d399' : '#475569'}
                    strokeWidth="2.5"
                    className="cursor-pointer"
                    onClick={() => toggleInput(idx)}
                  />
                  <text
                    textAnchor="middle"
                    dy="5"
                    fill="#ffffff"
                    fontSize="12"
                    fontWeight="800"
                    className="pointer-events-none select-none font-mono"
                  >
                    {label}:{values[idx]}
                  </text>
                </g>
              ))}

              {/* Gate 1 Box */}
              <g transform="translate(175, 58)">
                <rect
                  width="100"
                  height="64"
                  rx="14"
                  fill="#1e1b4b"
                  stroke={g1Out ? '#34d399' : '#6366f1'}
                  strokeWidth="2.5"
                />
                <text x="50" y="30" textAnchor="middle" fill="#e0e7ff" fontSize="15" fontWeight="900">
                  {level.gate1.type}
                </text>
                <text x="50" y="50" textAnchor="middle" fill={g1Out ? '#6ee7b7' : '#94a3b8'} fontSize="11" fontWeight="700">
                  out = {g1Out}
                </text>
              </g>

              {/* Gate 2 Box */}
              <g transform="translate(175, 158)">
                <rect
                  width="100"
                  height="64"
                  rx="14"
                  fill="#1e1b4b"
                  stroke={g2Out ? '#34d399' : '#6366f1'}
                  strokeWidth="2.5"
                />
                <text x="50" y="30" textAnchor="middle" fill="#e0e7ff" fontSize="15" fontWeight="900">
                  {level.gate2.type}
                </text>
                <text x="50" y="50" textAnchor="middle" fill={g2Out ? '#6ee7b7' : '#94a3b8'} fontSize="11" fontWeight="700">
                  out = {g2Out}
                </text>
              </g>

              {/* Final Gate Box */}
              <g transform="translate(375, 108)">
                <rect
                  width="100"
                  height="64"
                  rx="16"
                  fill="#312e81"
                  stroke={isTargetMet ? '#34d399' : '#a855f7'}
                  strokeWidth="3"
                />
                <text x="50" y="30" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="900">
                  {level.finalGate.type}
                </text>
                <text x="50" y="50" textAnchor="middle" fill={finalOut ? '#6ee7b7' : '#cbd5e1'} fontSize="11" fontWeight="700">
                  out = {finalOut}
                </text>
              </g>

              {/* Output LED */}
              <g transform="translate(555, 140)">
                {isTargetMet && (
                  <circle r="34" fill="#10b981" opacity="0.28" />
                )}
                <circle
                  r="24"
                  fill={isTargetMet ? '#10b981' : '#334155'}
                  stroke={isTargetMet ? '#a7f3d0' : '#64748b'}
                  strokeWidth="3"
                />
                <text
                  textAnchor="middle"
                  dy="6"
                  fill="#ffffff"
                  fontSize="16"
                  fontWeight="900"
                  className="font-mono"
                >
                  {finalOut}
                </text>
                <text
                  textAnchor="middle"
                  dy="42"
                  fill={isTargetMet ? '#6ee7b7' : '#94a3b8'}
                  fontSize="10"
                  fontWeight="800"
                >
                  LED
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Status / Next Controls */}
        {status === 'won-level' && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 dark:border-emerald-800 px-5 py-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              <div>
                <div className="font-extrabold text-emerald-900 dark:text-emerald-200">
                  Circuit Solved! Output LED matched {level.target}!
                </div>
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  +{(20 + timeLeft * 2) * multiplier} XP earned (Speed Bonus included)
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={nextLevel}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Zap className="h-4 w-4" />
              {levelIdx + 1 >= LOGIC_GATE_LEVELS.length ? 'Finish & Claim XP' : 'Next Circuit'}
            </button>
          </div>
        )}

        {(status === 'timeout' || status === 'complete') && (
          <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/50 p-6 text-center space-y-3">
            <div className="flex justify-center">
              {status === 'complete' ? (
                <Sparkles className="h-10 w-10 text-amber-500" />
              ) : (
                <XCircle className="h-10 w-10 text-rose-500" />
              )}
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {status === 'complete' ? 'All Circuits Mastered!' : 'Time’s Up!'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              You solved <strong>{cleared}/{LOGIC_GATE_LEVELS.length}</strong> circuits and banked{' '}
              <strong className="text-indigo-700 dark:text-indigo-300">+{score} XP</strong> to the leaderboard.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={restartGame}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Play Again
              </button>
              <button
                type="button"
                onClick={onExit}
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Back to Arcade
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
