import React from 'react';
import {
  CheckCircle2,
  XCircle,
  Send,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Tag,
  Hash,
  Bookmark,
  Sigma,
  Award,
  Flame,
  CheckSquare
} from 'lucide-react';

const TYPE_LABELS = {
  mcq: 'Single Correct',
  msq: 'Multiple Correct',
  true_false: 'True / False',
  numerical: 'Numerical'
};

const DIFFICULTY_STYLES = {
  Easy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Medium: 'bg-amber-50 text-amber-800 border-amber-200',
  Hard: 'bg-rose-50 text-rose-700 border-rose-200'
};

function toArray(value) {
  if (Array.isArray(value)) return value;
  if (value === undefined || value === null || value === '') return [];
  return [value];
}

function formatCorrectAnswer(value) {
  return Array.isArray(value) ? value.join(', ') : String(value ?? '');
}

function getBadgeStyle(label) {
  const lower = String(label).toLowerCase();
  if (lower.includes('pyq')) {
    return {
      cls: 'bg-purple-50 text-purple-700 border-purple-200',
      Icon: Award
    };
  }
  if (lower.includes('high') || lower.includes('weight')) {
    return {
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
      Icon: Flame
    };
  }
  return {
    cls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Icon: Tag
  };
}

export default function QuestionRenderer({
  question,
  questionIndex,
  totalQuestions,
  quizMode = 'practice',
  userAnswer,
  onChangeAnswer,
  feedback,
  isSubmitting,
  isBookmarked = false,
  onToggleBookmark,
  onSubmit,
  onNext,
  onPrev,
  onFinishExam
}) {
  const isExamMode = quizMode === 'exam';
  const isSubmitted = !isExamMode && Boolean(feedback);
  const isMulti = question.type === 'msq';

  const hasAnswer = isMulti
    ? toArray(userAnswer).length > 0
    : (userAnswer ?? '').toString().trim().length > 0;

  const canSubmit = !isSubmitted && !isSubmitting && hasAnswer;

  const correctSet = isSubmitted ? toArray(feedback.correctAnswer) : [];
  const selectedSet = toArray(userAnswer);

  const toggleMulti = (opt) => {
    const current = toArray(userAnswer);
    onChangeAnswer(
      current.includes(opt) ? current.filter((o) => o !== opt) : [...current, opt]
    );
  };

  const getCardStyle = (opt) => {
    const isSelected = selectedSet.includes(opt);
    const isCorrectOpt = isSubmitted && correctSet.includes(opt);
    const isWrongSelected = isSubmitted && isSelected && !correctSet.includes(opt);

    let cardStyle =
      'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/30';
    if (isSubmitted) {
      if (isCorrectOpt) {
        cardStyle = 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500';
      } else if (isWrongSelected) {
        cardStyle = 'border-rose-400 bg-rose-50 ring-1 ring-rose-400';
      } else {
        cardStyle = 'border-slate-200 bg-slate-50/60 opacity-75';
      }
    } else if (isSelected) {
      cardStyle = isExamMode
        ? 'border-purple-600 bg-purple-50 ring-1 ring-purple-600'
        : 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600';
    }
    return { cardStyle, isSelected, isCorrectOpt, isWrongSelected };
  };

  const badges = Array.isArray(question.badges) ? question.badges : [];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      {/* Metadata Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 sm:px-6 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            {question.subjectShortName || question.subjectName}
          </span>
          <span
            className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${
              DIFFICULTY_STYLES[question.difficulty] || DIFFICULTY_STYLES.Medium
            }`}
          >
            {question.difficulty}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            <Tag className="h-3 w-3" />
            {TYPE_LABELS[question.type] || question.type}
          </span>
          {badges.map((badge) => {
            const { cls, Icon } = getBadgeStyle(badge);
            return (
              <span
                key={badge}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold tracking-tight ${cls}`}
              >
                <Icon className="h-3 w-3" />
                {badge}
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-slate-500 hidden sm:inline">
            Topic: <span className="text-slate-700 font-semibold">{question.topic}</span>
          </span>
          {onToggleBookmark && (
            <button
              type="button"
              onClick={() => onToggleBookmark(question.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                isBookmarked
                  ? 'border-amber-300 bg-amber-50 text-amber-800 shadow-2xs'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-amber-700 hover:bg-amber-50/40'
              }`}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark / flag this question'}
              aria-pressed={isBookmarked}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-600' : ''}`} />
              <span>{isBookmarked ? 'Flagged' : 'Flag'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Prompt */}
      <div className="p-5 sm:p-8">
        <div className="text-xs font-semibold text-slate-500 sm:hidden mb-2">
          Topic: <span className="text-slate-700">{question.topic}</span>
        </div>

        <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
          {question.question}
        </h2>

        {/* Answer Input by Question Type */}
        <div className="mt-6">
          {(question.type === 'mcq' || question.type === 'msq') && (
            <div className="space-y-3">
              {isMulti && (
                <p className="text-xs font-medium text-indigo-700">
                  Select all options that are correct.
                </p>
              )}
              {question.options.map((opt, idx) => {
                const letter = String.fromCharCode(65 + idx);
                const { cardStyle, isSelected, isCorrectOpt, isWrongSelected } =
                  getCardStyle(opt);

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => (isMulti ? toggleMulti(opt) : onChangeAnswer(opt))}
                    className={`flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition-all ${
                      isSubmitted ? 'cursor-default' : 'cursor-pointer'
                    } ${cardStyle}`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center text-sm font-bold ${
                          isMulti ? 'rounded-md' : 'rounded-lg'
                        } ${
                          isSubmitted && isCorrectOpt
                            ? 'bg-emerald-600 text-white'
                            : isSubmitted && isWrongSelected
                              ? 'bg-rose-600 text-white'
                              : isSelected
                                ? isExamMode
                                  ? 'bg-purple-600 text-white'
                                  : 'bg-indigo-600 text-white'
                                : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm sm:text-base font-medium text-slate-800">
                        {opt}
                      </span>
                    </div>
                    {isSubmitted && isCorrectOpt && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    {isSubmitted && isWrongSelected && (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {question.type === 'true_false' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {['True', 'False'].map((opt) => {
                const { cardStyle, isCorrectOpt, isWrongSelected } = getCardStyle(opt);

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => onChangeAnswer(opt)}
                    className={`flex items-center justify-center gap-3 rounded-xl border p-5 text-base font-bold transition-all ${
                      isSubmitted ? 'cursor-default' : 'cursor-pointer'
                    } ${cardStyle}`}
                  >
                    <span>{opt}</span>
                    {isSubmitted && isCorrectOpt && (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    )}
                    {isSubmitted && isWrongSelected && (
                      <XCircle className="h-5 w-5 text-rose-600" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {question.type === 'numerical' && (
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-700">
                <Hash className="h-3.5 w-3.5" />
                Enter a numerical value
                {question.unit ? ` (in ${question.unit})` : ''}
              </span>
              <input
                type="text"
                inputMode="decimal"
                disabled={isSubmitted}
                value={userAnswer || ''}
                onChange={(e) => {
                  const v = e.target.value;
                  // allow only digits, one leading minus, one decimal point, and exponent
                  if (/^-?\d*\.?\d*(e-?\d*)?$/i.test(v)) onChangeAnswer(v);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (isExamMode) onNext?.();
                    else if (canSubmit) onSubmit?.();
                  }
                }}
                placeholder="e.g. 42 or 3.14"
                className="w-full rounded-xl border border-slate-300 bg-white p-4 text-base tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50 disabled:text-slate-700"
              />
            </div>
          )}
        </div>

        {/* Instant Feedback Panel (Practice Mode only) */}
        {isSubmitted && (
          <div
            className={`mt-6 rounded-2xl border p-5 ${
              feedback.isCorrect
                ? 'border-emerald-200 bg-emerald-50/70'
                : 'border-rose-200 bg-rose-50/70'
            }`}
          >
            <div className="flex items-start gap-3">
              {feedback.isCorrect ? (
                <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600 mt-0.5" />
              ) : (
                <XCircle className="h-6 w-6 shrink-0 text-rose-600 mt-0.5" />
              )}
              <div className="flex-1 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3
                    className={`text-base font-bold ${
                      feedback.isCorrect ? 'text-emerald-900' : 'text-rose-900'
                    }`}
                  >
                    {feedback.isCorrect
                      ? 'Correct Answer! Mastered'
                      : 'Incorrect — Added to Mistake Bank'}
                  </h3>
                </div>

                {!feedback.isCorrect && (
                  <div className="rounded-xl bg-white/90 border border-slate-200/80 p-3.5 text-sm">
                    <span className="font-semibold text-slate-900">Correct Answer: </span>
                    <span className="text-slate-700">
                      {formatCorrectAnswer(feedback.correctAnswer)}
                    </span>
                  </div>
                )}

                <div className="flex items-start gap-2 text-sm text-slate-700 pt-1">
                  <BookOpen className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
                  <p className="leading-relaxed">{feedback.explanation}</p>
                </div>

                {feedback.keyFormula && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/90 px-3.5 py-2.5 text-xs">
                    <Sigma className="h-4 w-4 shrink-0 text-indigo-700 mt-0.5" />
                    <div>
                      <span className="font-bold uppercase tracking-wider text-indigo-700 block mb-0.5">
                        Key Formula / Rule
                      </span>
                      <span className="font-mono font-semibold text-indigo-950">
                        {feedback.keyFormula}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Action Button Row */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          {isExamMode ? (
            <>
              <button
                type="button"
                disabled={questionIndex === 0}
                onClick={onPrev}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>

              <div className="flex items-center gap-2.5">
                {questionIndex + 1 < totalQuestions ? (
                  <button
                    type="button"
                    onClick={onNext}
                    className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-purple-700 transition-colors cursor-pointer"
                  >
                    Save &amp; Next
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={onFinishExam}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <CheckSquare className="h-4 w-4" />
                    {isSubmitting ? 'Grading Exam...' : 'Submit Exam'}
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="flex w-full items-center justify-end gap-3">
              {!isSubmitted ? (
                <button
                  type="button"
                  disabled={!canSubmit}
                  onClick={onSubmit}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  {isSubmitting ? 'Checking...' : 'Check Answer'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  {questionIndex + 1 === totalQuestions
                    ? 'Finish & View Results'
                    : 'Next Question'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
