import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  History,
  Trash2,
  Eye,
  Award,
  CheckCircle,
  Target,
  BookOpenCheck
} from 'lucide-react';

function formatTime(secs) {
  const m = Math.floor((secs || 0) / 60);
  const s = (secs || 0) % 60;
  return `${m}m ${s}s`;
}

export default function AnalyticsDashboard({
  analytics,
  attempts,
  onDeleteAttempt,
  onInspectAttempt
}) {
  const [chartMode, setChartMode] = useState('both');
  const summary = analytics?.summary || {
    totalAttempts: 0,
    averageScore: 0,
    bestScore: 0,
    totalQuestionsAnswered: 0
  };
  const bySubject = analytics?.bySubject || [];
  const progression = analytics?.progression || [];

  return (
    <div className="space-y-8">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Attempts</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <CheckCircle className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold text-slate-900">
            {summary.totalAttempts}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Average Score</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Target className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold text-slate-900">
            {summary.averageScore}%
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Best Score</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Award className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold text-slate-900">
            {summary.bestScore}%
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Questions Solved</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <BookOpenCheck className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold text-slate-900">
            {summary.totalQuestionsAnswered}
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Performance Analytics
            </h2>
            <p className="text-sm text-slate-500">
              Subject-wise score comparison and attempt progression over time
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setChartMode('both')}
              className={`rounded-lg px-3 py-1.5 transition-colors cursor-pointer ${
                chartMode === 'both' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Both Charts
            </button>
            <button
              type="button"
              onClick={() => setChartMode('bar')}
              className={`rounded-lg px-3 py-1.5 transition-colors cursor-pointer ${
                chartMode === 'bar' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              By Subject
            </button>
            <button
              type="button"
              onClick={() => setChartMode('line')}
              className={`rounded-lg px-3 py-1.5 transition-colors cursor-pointer ${
                chartMode === 'line' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Progression
            </button>
          </div>
        </div>

        {attempts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 py-14 text-center px-4">
            <BarChart3 className="h-10 w-10 text-slate-400" />
            <p className="mt-3 text-base font-semibold text-slate-700">
              No quiz attempts recorded yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Complete any subject quiz or Full Mock Test to visualize your score progression here.
            </p>
          </div>
        ) : (
          <div
            className={`grid gap-6 ${
              chartMode === 'both' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {(chartMode === 'both' || chartMode === 'bar') && (
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <BarChart3 className="h-4 w-4 text-indigo-600" />
                  Average & Best Score by Subject (%)
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bySubject} margin={{ top: 10, right: 16, left: -10, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="shortName"
                        tick={{ fontSize: 11, fill: '#475569' }}
                        interval={0}
                        angle={-15}
                        textAnchor="end"
                        height={50}
                      />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          borderColor: '#e2e8f0',
                          fontSize: '12px'
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="averageScore" name="Avg Score (%)" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="bestScore" name="Best Score (%)" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {(chartMode === 'both' || chartMode === 'line') && (
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                  Score Progression Across Attempts (%)
                </div>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={progression} margin={{ top: 10, right: 16, left: -10, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="attemptLabel"
                        tick={{ fontSize: 11, fill: '#475569' }}
                        interval={0}
                        angle={-15}
                        textAnchor="end"
                        height={50}
                      />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          borderColor: '#e2e8f0',
                          fontSize: '12px'
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Line
                        type="monotone"
                        dataKey="scorePercent"
                        name="Score (%)"
                        stroke="#4f46e5"
                        strokeWidth={3}
                        dot={{ r: 5, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }}
                        activeDot={{ r: 7 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Attempt History Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Attempt History</h2>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Stored in SQLite ({attempts.length} records)
          </span>
        </div>

        {attempts.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            Your completed quizzes will appear here automatically.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Date & Time</th>
                  <th className="px-6 py-3.5">Subject / Mode</th>
                  <th className="px-6 py-3.5">Difficulty</th>
                  <th className="px-6 py-3.5">Score</th>
                  <th className="px-6 py-3.5">Time</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {attempts.map((attempt) => {
                  const badgeColor =
                    attempt.scorePercent >= 75
                      ? 'bg-emerald-100 text-emerald-800'
                      : attempt.scorePercent >= 50
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800';

                  return (
                    <tr key={attempt.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        {attempt.createdAt}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">
                          {attempt.subjectName}
                        </div>
                        <span
                          className={`mt-1 inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                            attempt.quizMode === 'exam'
                              ? 'bg-purple-50 text-purple-700'
                              : 'bg-indigo-50 text-indigo-700'
                          }`}
                        >
                          {attempt.quizMode === 'exam' ? 'Exam' : 'Practice'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {attempt.difficulty === 'All' ? 'Mixed' : attempt.difficulty}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="font-semibold text-slate-900 mr-2">
                          {attempt.correctCount}/{attempt.totalQuestions}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeColor}`}>
                          {attempt.scorePercent}%
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-600 tabular-nums">
                        {formatTime(attempt.timeTakenSeconds)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onInspectAttempt(attempt)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-colors cursor-pointer"
                            title="Review attempt answers"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Review
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAttempt(attempt.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Delete attempt"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
