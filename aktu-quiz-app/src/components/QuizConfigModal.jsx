import React, { useState, useEffect } from 'react';
import { X, Play, SlidersHorizontal, Sparkles, Info } from 'lucide-react';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];
const SUBJECT_COUNTS = [5, 10, 20];
const MOCK_COUNTS = [15, 30];

export default function QuizConfigModal({
  isOpen,
  target,
  totalQuestionBank,
  onClose,
  onStart
}) {
  const isMock = target?.id === 'mock';
  const [difficulty, setDifficulty] = useState('All');
  const [questionCount, setQuestionCount] = useState(isMock ? 30 : 10);

  useEffect(() => {
    if (isOpen) {
      setDifficulty('All');
      setQuestionCount(target?.id === 'mock' ? 30 : 10);
    }
  }, [isOpen, target]);

  if (!isOpen || !target) return null;

  const countOptions = isMock ? MOCK_COUNTS : SUBJECT_COUNTS;

  let availableCount = 0;
  if (isMock) {
    availableCount = totalQuestionBank || 120;
  } else if (difficulty === 'All') {
    availableCount = target.questionCounts?.total || 0;
  } else {
    availableCount = target.questionCounts?.[difficulty] || 0;
  }

  const effectiveCount =
    !isMock && difficulty !== 'All'
      ? Math.min(questionCount, availableCount)
      : Math.min(questionCount, availableCount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
      >
        <div className="flex items-start justify-between border-b border-slate-100 bg-slate-50/80 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              {isMock ? <Sparkles className="h-5 w-5" /> : <SlidersHorizontal className="h-5 w-5" />}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                {isMock ? 'Full Syllabus Assessment' : target.code}
              </p>
              <h2 className="text-lg font-bold text-slate-900">
                {target.name}
              </h2>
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

        <div className="p-6 space-y-6">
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
            <div className={`grid gap-3 ${countOptions.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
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
                      {cnt === 30 ? 'Full Mock (~30m)' : `${cnt} mins max`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Info box */}
          <div className="flex items-start gap-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600">
            <Info className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p>
                <strong>Format:</strong> Mix of Single Correct, Multiple Correct, True/False, and Numerical questions (60 seconds per question).
              </p>
              {!isMock && difficulty !== 'All' && availableCount < questionCount ? (
                <p className="text-amber-700 font-medium">
                  Note: {availableCount} {difficulty} questions exist in this subject bank, so your quiz will include {effectiveCount} questions. Choose &ldquo;Mixed&rdquo; for up to 20 questions.
                </p>
              ) : (
                <p>
                  <strong>Available pool:</strong> {availableCount} matching questions in SQLite bank.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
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
            onClick={() => onStart({ target, difficulty, count: questionCount })}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            Start Quiz ({effectiveCount} Qs)
          </button>
        </div>
      </div>
    </div>
  );
}
