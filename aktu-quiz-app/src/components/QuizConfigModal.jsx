import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  SlidersHorizontal,
  Sparkles,
  Info,
  BookOpenCheck,
  Timer as TimerIcon,
  RotateCcw,
  Bookmark
} from 'lucide-react';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];
const SUBJECT_COUNTS = [5, 10, 20];
const MOCK_COUNTS = [15, 30];

export default function QuizConfigModal({
  isOpen,
  target,
  totalQuestionBank,
  defaultQuizMode = 'practice',
  defaultTimerSeconds = 60,
  onClose,
  onStart
}) {
  const isMock = target?.id === 'mock';
  const isSpecialPool = target?.id === 'mistakes' || target?.id === 'bookmarks';
  const [difficulty, setDifficulty] = useState('All');
  const [questionCount, setQuestionCount] = useState(isMock ? 30 : 10);
  const [quizMode, setQuizMode] = useState(defaultQuizMode); // 'practice' | 'exam'

  useEffect(() => {
    if (isOpen) {
      setDifficulty('All');
      setQuizMode(target?.id === 'mock' ? 'exam' : defaultQuizMode || 'practice');
      if (target?.id === 'mistakes' || target?.id === 'bookmarks') {
        setQuestionCount(target.questionCounts?.total || 10);
      } else {
        setQuestionCount(target?.id === 'mock' ? 30 : 10);
      }
    }
  }, [isOpen, target, defaultQuizMode]);

  if (!isOpen || !target) return null;

  const countOptions = isMock ? MOCK_COUNTS : SUBJECT_COUNTS;

  let availableCount = 0;
  if (isMock) {
    availableCount = totalQuestionBank || 120;
  } else if (isSpecialPool || difficulty === 'All') {
    availableCount = target.questionCounts?.total || 0;
  } else {
    availableCount = target.questionCounts?.[difficulty] || 0;
  }

  const effectiveCount = isSpecialPool
    ? availableCount
    : Math.min(questionCount, availableCount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
      >
        <div className="flex items-start justify-between border-b border-slate-100 bg-slate-50/80 px-6 py-5 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${
                target.id === 'mistakes'
                  ? 'bg-rose-600'
                  : target.id === 'bookmarks'
                    ? 'bg-amber-500'
                    : 'bg-indigo-600'
              }`}
            >
              {isMock ? (
                <Sparkles className="h-5 w-5" />
              ) : target.id === 'mistakes' ? (
                <RotateCcw className="h-5 w-5" />
              ) : target.id === 'bookmarks' ? (
                <Bookmark className="h-5 w-5" />
              ) : (
                <SlidersHorizontal className="h-5 w-5" />
              )}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                {isMock ? 'Full Syllabus Assessment' : target.code}
              </p>
              <h2 className="text-lg font-bold text-slate-900">{target.name}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Quiz Mode Toggle: Practice vs Exam */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2.5">
              Select Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setQuizMode('practice')}
                className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  quizMode === 'practice'
                    ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600'
                    : 'border-slate-200 bg-white hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                      quizMode === 'practice'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <BookOpenCheck className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-bold text-slate-900">Practice Mode</span>
                </div>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Untimed. Instant validation, step-by-step explanation &amp; key formula after every question.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setQuizMode('exam')}
                className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  quizMode === 'exam'
                    ? 'border-purple-600 bg-purple-50 ring-1 ring-purple-600'
                    : 'border-slate-200 bg-white hover:border-purple-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                      quizMode === 'exam'
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <TimerIcon className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-bold text-slate-900">Exam Mode</span>
                </div>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Strict countdown timer. Correctness hidden until final submission to simulate real AKTU exams.
                </p>
              </button>
            </div>
          </div>

          {!isSpecialPool && (
            <>
              {/* Difficulty selection */}
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2.5">
                  Select Difficulty Level
                </label>
                <div className="grid grid-cols-4 gap-2.5">
                  {DIFFICULTIES.map((level) => {
                    const active = difficulty === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setDifficulty(level)}
                        className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                          active
                            ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40'
                        }`}
                      >
                        {level === 'All' ? 'Mixed' : level}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question count selection */}
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2.5">
                  Number of Questions
                </label>
                <div
                  className={`grid gap-3 ${
                    countOptions.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
                  }`}
                >
                  {countOptions.map((cnt) => {
                    const active = questionCount === cnt;
                    return (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setQuestionCount(cnt)}
                        className={`rounded-xl border px-4 py-3 text-center transition-all cursor-pointer ${
                          active
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-800 ring-1 ring-indigo-600'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                        }`}
                      >
                        <div className="text-lg font-bold">{cnt}</div>
                        <div className="text-xs text-slate-500">
                          {quizMode === 'exam'
                            ? `${Math.max(1, Math.round((cnt * defaultTimerSeconds) / 60))}m timer`
                            : 'Untimed'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Info box */}
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600">
            <Info className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p>
                <strong>Format:</strong> Mix of Single Correct, Multiple Correct, True/False, and Numerical questions.
                {quizMode === 'exam'
                  ? ` Total exam time: ${Math.round((effectiveCount * defaultTimerSeconds) / 60)} min (${defaultTimerSeconds}s/question).`
                  : ' Take your time with instant feedback & formulas.'}
              </p>
              {!isMock && !isSpecialPool && difficulty !== 'All' && availableCount < questionCount ? (
                <p className="text-amber-700 font-medium">
                  Note: {availableCount} {difficulty} questions exist in this subject bank, so your quiz will include {effectiveCount} questions. Choose &ldquo;Mixed&rdquo; for up to 20 questions.
                </p>
              ) : (
                <p>
                  <strong>Available pool:</strong> {availableCount} matching questions ready.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={effectiveCount === 0}
            onClick={() =>
              onStart({
                target,
                difficulty: isSpecialPool ? 'All' : difficulty,
                count: effectiveCount,
                quizMode
              })
            }
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-xs disabled:opacity-50 transition-colors cursor-pointer ${
              quizMode === 'exam'
                ? 'bg-purple-600 hover:bg-purple-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            <Play className="h-4 w-4 fill-current" />
            {quizMode === 'exam'
              ? `Start Exam (${effectiveCount} Qs)`
              : `Start Practice (${effectiveCount} Qs)`}
          </button>
        </div>
      </div>
    </div>
  );
}
