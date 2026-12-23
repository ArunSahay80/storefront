import React, { useState } from 'react';
import {
  Trophy,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Home,
  BarChart3,
  Swords,
  Sigma,
  Bookmark,
  Award,
  Flame
} from 'lucide-react';
import ChallengeModal from './ChallengeModal.jsx';

const TYPE_META = {
  mcq: { label: 'Single Correct', color: 'bg-indigo-600' },
  msq: { label: 'Multiple Correct', color: 'bg-violet-600' },
  true_false: { label: 'True / False', color: 'bg-cyan-600' },
  numerical: { label: 'Numerical', color: 'bg-emerald-600' }
};

function fmtAnswer(v) {
  return Array.isArray(v) ? v.join(', ') : v;
}

function formatDuration(seconds) {
  const mins = Math.floor((seconds || 0) / 60);
  const secs = (seconds || 0) % 60;
  return `${mins}m ${secs}s`;
}

export default function ResultsScreen({
  result,
  challengeMeta = null,
  bookmarkedIds = [],
  onToggleBookmark,
  onRetake,
  onBackHome,
  onViewAnalytics
}) {
  const [challengeOpen, setChallengeOpen] = useState(false);

  if (!result) return null;

  const {
    subjectName,
    difficulty,
    quizMode = 'practice',
    totalQuestions,
    correctCount,
    scorePercent,
    timeTakenSeconds,
    typeBreakdown,
    answers
  } = result;

  const remark =
    scorePercent >= 85
      ? 'Outstanding Mastery!'
      : scorePercent >= 70
        ? 'Strong Performance'
        : scorePercent >= 50
          ? 'Good Effort — Keep Practicing'
          : 'Needs Revision — Review Explanations Below';

  const hasChallengeComparison =
    challengeMeta && typeof challengeMeta.challengerScore === 'number';
  const scoreDiff = hasChallengeComparison
    ? Math.round((scorePercent - challengeMeta.challengerScore) * 10) / 10
    : 0;

  return (
    <div className="space-y-8">
      {/* 1v1 Challenge Comparison Banner */}
      {hasChallengeComparison && (
        <div
          className={`rounded-2xl border-2 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
            scoreDiff > 0
              ? 'border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50'
              : scoreDiff === 0
                ? 'border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50'
                : 'border-indigo-300 bg-gradient-to-r from-indigo-50 to-purple-50'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white ${
                scoreDiff > 0
                  ? 'bg-emerald-600'
                  : scoreDiff === 0
                    ? 'bg-amber-500'
                    : 'bg-indigo-600'
              }`}
            >
              <Swords className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                1v1 Challenge Result vs {challengeMeta.challengerName || 'A Friend'}
              </p>
              <h2 className="text-lg font-extrabold text-slate-900">
                {scoreDiff > 0
                  ? `You Won by +${scoreDiff}%!`
                  : scoreDiff === 0
                    ? `It’s a Tie at ${scorePercent}%!`
                    : `${challengeMeta.challengerName || 'Challenger'} Leads by ${Math.abs(scoreDiff)}%`}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-center rounded-xl bg-white/80 border border-slate-200 px-4 py-2">
              <div className="text-[11px] font-semibold text-slate-500">You</div>
              <div className="text-xl font-extrabold text-slate-900">{scorePercent}%</div>
            </div>
            <span className="text-xs font-black text-slate-400">VS</span>
            <div className="text-center rounded-xl bg-white/80 border border-slate-200 px-4 py-2">
              <div className="text-[11px] font-semibold text-slate-500">
                {challengeMeta.challengerName || 'Friend'}
              </div>
              <div className="text-xl font-extrabold text-indigo-700">
                {challengeMeta.challengerScore}%
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Hero Summary */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-100">
                <Trophy className="h-3.5 w-3.5 text-amber-300" />
                {difficulty === 'All' ? 'Mixed Difficulty' : difficulty}
              </span>
              <span className="inline-flex items-center rounded-full bg-purple-500/30 border border-purple-300/30 px-3 py-1 text-xs font-semibold text-purple-100">
                {quizMode === 'exam' ? 'Exam Mode' : 'Practice Mode'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {subjectName}
            </h1>
            <p className="text-indigo-200 text-sm sm:text-base font-medium">
              {remark}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-4 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold">
                {correctCount}/{totalQuestions}
              </div>
              <div className="mt-1 text-xs font-medium text-indigo-200">
                Final Score
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-4 text-center">
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-300">
                {scorePercent}%
              </div>
              <div className="mt-1 text-xs font-medium text-indigo-200">
                Percentage
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs p-4 text-center">
              <div className="text-xl sm:text-2xl font-extrabold flex items-center justify-center gap-1.5">
                <Clock className="h-5 w-5 text-indigo-300 hidden sm:inline" />
                {formatDuration(timeTakenSeconds)}
              </div>
              <div className="mt-1 text-xs font-medium text-indigo-200">
                Time Taken
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-white/15 pt-5">
          {answers?.some((a) => a.questionId != null) && (
            <button
              type="button"
              onClick={() => setChallengeOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 shadow-sm transition-colors cursor-pointer"
            >
              <Swords className="h-4 w-4" />
              Challenge a Friend
            </button>
          )}
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-900 hover:bg-indigo-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Retake Quiz
          </button>
          <button
            type="button"
            onClick={onViewAnalytics}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600/80 border border-indigo-400/40 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 transition-colors cursor-pointer"
          >
            <BarChart3 className="h-4 w-4" />
            Analytics &amp; History
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <Home className="h-4 w-4" />
            Dashboard
          </button>
        </div>
      </div>

      {/* Accuracy Breakdown by Question Type */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">
          Accuracy Breakdown by Question Type
        </h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(TYPE_META).map(([typeKey, meta]) => {
            const stats = typeBreakdown?.[typeKey] || { total: 0, correct: 0 };
            const pct =
              stats.total > 0
                ? Math.round((stats.correct / stats.total) * 100)
                : 0;

            return (
              <div
                key={typeKey}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">
                    {meta.label}
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {stats.total > 0 ? `${stats.correct}/${stats.total} (${pct}%)` : 'N/A'}
                  </span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full transition-all duration-500 ${meta.color}`}
                    style={{ width: `${stats.total > 0 ? pct : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review Answers */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Review Answers ({answers?.length || 0})
        </h2>

        <div className="space-y-4">
          {answers?.map((item, idx) => {
            const isBookmarked = bookmarkedIds.includes(item.questionId);
            const badges = Array.isArray(item.badges) ? item.badges : [];
            return (
              <div
                key={`${item.questionId}-${idx}`}
                className={`rounded-2xl border bg-white p-5 sm:p-6 shadow-xs ${
                  item.isCorrect ? 'border-emerald-200' : 'border-rose-200'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                      Q{idx + 1}
                    </span>
                    <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                      {item.subjectShortName || item.topic}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                      {TYPE_META[item.type]?.label || item.type}
                    </span>
                    {badges.map((b) => (
                      <span
                        key={b}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold ${
                          String(b).toLowerCase().includes('pyq')
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {String(b).toLowerCase().includes('pyq') ? (
                          <Award className="h-3 w-3" />
                        ) : (
                          <Flame className="h-3 w-3" />
                        )}
                        {b}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    {onToggleBookmark && item.questionId != null && (
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(item.questionId)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                          isBookmarked
                            ? 'border-amber-300 bg-amber-50 text-amber-800'
                            : 'border-slate-200 bg-white text-slate-500 hover:text-amber-700'
                        }`}
                        title={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                      >
                        <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-600' : ''}`} />
                      </button>
                    )}

                    {item.isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                        <XCircle className="h-3.5 w-3.5" />
                        {item.timedOut ? 'Timed Out' : 'Incorrect'}
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-3 text-base font-semibold text-slate-900">
                  {item.question}
                </p>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div
                    className={`rounded-xl border p-3.5 ${
                      item.isCorrect
                        ? 'border-emerald-200 bg-emerald-50/50'
                        : 'border-rose-200 bg-rose-50/50'
                    }`}
                  >
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Your Answer
                    </div>
                    <div className="mt-1 font-medium text-slate-900">
                      {(Array.isArray(item.userAnswer) ? item.userAnswer.length : item.userAnswer)
                        ? fmtAnswer(item.userAnswer)
                        : <em className="text-slate-400">No answer submitted</em>}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Correct Answer
                    </div>
                    <div className="mt-1 font-medium text-slate-900">
                      {fmtAnswer(item.correctAnswer)}
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-800">Explanation: </span>
                  {item.explanation}
                </p>

                {item.keyFormula && (
                  <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs">
                    <Sigma className="h-3.5 w-3.5 shrink-0 text-indigo-700" />
                    <span className="font-mono font-semibold text-indigo-950">
                      {item.keyFormula}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <ChallengeModal
        isOpen={challengeOpen}
        result={result}
        onClose={() => setChallengeOpen(false)}
      />
    </div>
  );
}
