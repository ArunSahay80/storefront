import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  GraduationCap,
  LayoutDashboard,
  BarChart3,
  Sparkles,
  ArrowRight,
  LogOut,
  CheckCircle2,
  Target,
  Award,
  BookOpen,
  Loader2,
  AlertCircle
} from 'lucide-react';
import QuizCard from './components/QuizCard.jsx';
import QuizConfigModal from './components/QuizConfigModal.jsx';
import Timer from './components/Timer.jsx';
import QuestionRenderer from './components/QuestionRenderer.jsx';
import ResultsScreen from './components/ResultsScreen.jsx';
import AnalyticsDashboard from './components/AnalyticsDashboard.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';

const QUESTION_TIME_LIMIT = 60;

export default function App() {
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'quiz' | 'results' | 'analytics'
  const [subjects, setSubjects] = useState([]);
  const [totalQuestionBank, setTotalQuestionBank] = useState(120);
  const [summary, setSummary] = useState({ totalAttempts: 0, averageScore: 0, bestScore: 0 });
  const [analytics, setAnalytics] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Config modal state
  const [configTarget, setConfigTarget] = useState(null);

  // Active quiz state
  const [quizSession, setQuizSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(QUESTION_TIME_LIMIT);
  const [collectedAnswers, setCollectedAnswers] = useState([]);
  const quizStartTimeRef = useRef(Date.now());
  const submittingRef = useRef(false);

  // Results & Navigation guard state
  const [activeResult, setActiveResult] = useState(null);
  const [pendingNavView, setPendingNavView] = useState(null);

  const loadDashboardData = useCallback(async () => {
    try {
      setErrorMsg('');
      const [subjRes, analyticsRes, attemptsRes] = await Promise.all([
        fetch('/api/subjects'),
        fetch('/api/analytics'),
        fetch('/api/attempts')
      ]);

      if (!subjRes.ok) throw new Error('Unable to connect to quiz server.');

      const subjData = await subjRes.json();
      const analyticsData = await analyticsRes.json();
      const attemptsData = await attemptsRes.json();

      setSubjects(subjData.subjects || []);
      setTotalQuestionBank(subjData.totalQuestionBank || 120);
      setSummary(subjData.summary || { totalAttempts: 0, averageScore: 0, bestScore: 0 });
      setAnalytics(analyticsData);
      setAttempts(attemptsData.attempts || []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load data from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Prevent accidental page refresh or tab close during active quiz
  useEffect(() => {
    if (view !== 'quiz') return undefined;

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [view]);

  const startQuiz = async ({ target, difficulty, count }) => {
    try {
      setErrorMsg('');
      setConfigTarget(null);
      setLoading(true);

      const params = new URLSearchParams({
        subjectId: target.id,
        difficulty,
        count: String(count)
      });
      const res = await fetch(`/api/questions?${params.toString()}`);
      const data = await res.json();

      if (!res.ok || !data.questions?.length) {
        throw new Error(data.error || 'No questions matched the selected configuration.');
      }

      setQuizSession({
        target,
        subjectId: data.subjectId,
        subjectName: data.subjectName,
        mode: data.mode,
        difficulty: data.difficulty,
        questions: data.questions
      });
      setCurrentIndex(0);
      setUserAnswer('');
      setFeedback(null);
      setCollectedAnswers([]);
      setSecondsRemaining(QUESTION_TIME_LIMIT);
      quizStartTimeRef.current = Date.now();
      submittingRef.current = false;
      setView('quiz');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to start quiz.');
    } finally {
      setLoading(false);
    }
  };

  const currentQuestion = quizSession?.questions?.[currentIndex] || null;

  const submitCurrentAnswer = useCallback(
    async (timedOut = false) => {
      if (!currentQuestion || feedback || submittingRef.current) return;

      submittingRef.current = true;
      setIsSubmitting(true);
      const answerToSend = userAnswer;

      try {
        const res = await fetch('/api/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionId: currentQuestion.id,
            userAnswer: answerToSend
          })
        });
        const evalData = await res.json();
        if (!res.ok) throw new Error(evalData.error || 'Evaluation failed');

        const resultFeedback = {
          ...evalData,
          timedOut
        };
        setFeedback(resultFeedback);
        setCollectedAnswers((prev) => [
          ...prev,
          {
            questionId: currentQuestion.id,
            subjectId: currentQuestion.subjectId,
            subjectShortName: currentQuestion.subjectShortName,
            topic: currentQuestion.topic,
            type: currentQuestion.type,
            difficulty: currentQuestion.difficulty,
            question: currentQuestion.question,
            userAnswer: Array.isArray(answerToSend)
              ? answerToSend
              : (answerToSend ?? '').toString().trim(),
            correctAnswer: evalData.correctAnswer,
            explanation: evalData.explanation,
            isCorrect: evalData.isCorrect,
            timedOut
          }
        ]);
      } catch (err) {
        setErrorMsg(err.message || 'Could not evaluate answer.');
      } finally {
        setIsSubmitting(false);
        submittingRef.current = false;
      }
    },
    [currentQuestion, feedback, userAnswer]
  );

  const handleTimerTick = useCallback(() => {
    setSecondsRemaining((prev) => Math.max(0, prev - 1));
  }, []);

  const handleTimerExpire = useCallback(() => {
    submitCurrentAnswer(true);
  }, [submitCurrentAnswer]);

  const finishQuiz = async (finalAnswers) => {
    const totalQuestions = finalAnswers.length;
    const correctCount = finalAnswers.filter((a) => a.isCorrect).length;
    const scorePercent =
      totalQuestions > 0
        ? Math.round((correctCount / totalQuestions) * 1000) / 10
        : 0;
    const timeTakenSeconds = Math.max(
      1,
      Math.round((Date.now() - quizStartTimeRef.current) / 1000)
    );

    const typeBreakdown = {
      mcq: { total: 0, correct: 0 },
      msq: { total: 0, correct: 0 },
      true_false: { total: 0, correct: 0 },
      numerical: { total: 0, correct: 0 }
    };

    for (const ans of finalAnswers) {
      if (!typeBreakdown[ans.type]) {
        typeBreakdown[ans.type] = { total: 0, correct: 0 };
      }
      typeBreakdown[ans.type].total += 1;
      if (ans.isCorrect) {
        typeBreakdown[ans.type].correct += 1;
      }
    }

    const payload = {
      subjectId: quizSession.subjectId,
      subjectName: quizSession.subjectName,
      mode: quizSession.mode,
      difficulty: quizSession.difficulty,
      totalQuestions,
      correctCount,
      scorePercent,
      timeTakenSeconds,
      typeBreakdown,
      answers: finalAnswers
    };

    try {
      const res = await fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const saved = await res.json();
      setActiveResult(saved.attempt || payload);
      await loadDashboardData();
    } catch {
      setActiveResult(payload);
    }

    setQuizSession(null);
    setView('results');
  };

  const handleNextQuestion = () => {
    if (!quizSession) return;

    if (currentIndex + 1 < quizSession.questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setUserAnswer('');
      setFeedback(null);
      setSecondsRemaining(QUESTION_TIME_LIMIT);
    } else {
      finishQuiz(collectedAnswers);
    }
  };

  const handleDeleteAttempt = async (attemptId) => {
    try {
      await fetch(`/api/attempts/${attemptId}`, { method: 'DELETE' });
      await loadDashboardData();
    } catch {
      setErrorMsg('Failed to delete attempt.');
    }
  };

  const handleInspectAttempt = (attempt) => {
    setActiveResult(attempt);
    setView('results');
  };

  const requestNavigate = (targetView) => {
    if (view === 'quiz' && targetView !== 'quiz') {
      setPendingNavView(targetView);
      return;
    }
    setView(targetView);
  };

  const confirmLeaveQuiz = () => {
    const dest = pendingNavView || 'dashboard';
    setPendingNavView(null);
    setQuizSession(null);
    setFeedback(null);
    setCollectedAnswers([]);
    setView(dest);
  };

  const handleRetakeFromResults = () => {
    if (!activeResult) return;
    if (activeResult.subjectId === 'mock') {
      setConfigTarget({
        id: 'mock',
        name: 'Full Syllabus Mock Test',
        code: 'FULL MOCK',
        questionCounts: { total: totalQuestionBank }
      });
    } else {
      const found = subjects.find((s) => s.id === activeResult.subjectId);
      if (found) setConfigTarget(found);
      else setView('dashboard');
    }
  };

  const progressPercent = quizSession
    ? Math.round(((currentIndex + (feedback ? 1 : 0)) / quizSession.questions.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
          <button
            type="button"
            onClick={() => requestNavigate('dashboard')}
            className="flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900 leading-tight">
                AKTU PrepHub
              </div>
              <div className="text-xs font-medium text-slate-500">
                B.Tech 1st Year CSE Quiz Portal
              </div>
            </div>
          </button>

          <nav className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => requestNavigate('dashboard')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                view === 'dashboard'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => requestNavigate('analytics')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                view === 'analytics'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Analytics</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-8">
        {errorMsg && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg('')}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-500">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            <p className="mt-3 text-sm font-medium">Loading AKTU quiz bank...</p>
          </div>
        ) : (
          <>
            {/* DASHBOARD VIEW */}
            {view === 'dashboard' && (
              <div className="space-y-8">
                {/* Top Summary Strip */}
                <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 p-6 sm:p-8 text-white shadow-lg">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <div className="max-w-2xl">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 text-xs font-semibold text-indigo-200">
                        AKTU NEP-2020 Aligned Syllabus
                      </span>
                      <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
                        Master Your 1st-Year CSE Foundations
                      </h1>
                      <p className="mt-2 text-sm sm:text-base text-slate-300">
                        Practice topic-wise single-correct, multiple-correct, True/False and numerical questions across all 6 core subjects or take the 30-question Full Syllabus Mock Test.
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
                      <div className="rounded-2xl bg-white/10 backdrop-blur-xs px-4 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-200">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Attempts
                        </div>
                        <div className="mt-1 text-2xl font-extrabold">{summary.totalAttempts}</div>
                      </div>
                      <div className="rounded-2xl bg-white/10 backdrop-blur-xs px-4 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-200">
                          <Target className="h-3.5 w-3.5" />
                          Avg Score
                        </div>
                        <div className="mt-1 text-2xl font-extrabold text-emerald-300">
                          {summary.averageScore}%
                        </div>
                      </div>
                      <div className="rounded-2xl bg-white/10 backdrop-blur-xs px-4 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-200">
                          <Award className="h-3.5 w-3.5" />
                          Bank Size
                        </div>
                        <div className="mt-1 text-2xl font-extrabold">{totalQuestionBank}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Full Syllabus Mock Card */}
                <div className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-slate-50 p-6 shadow-xs">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                    <div className="flex items-start gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
                        <Sparkles className="h-7 w-7" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
                            Full Mock Test
                          </span>
                          <span className="text-xs font-semibold text-indigo-700">
                            30 Randomized Questions • All 6 Subjects
                          </span>
                        </div>
                        <h2 className="mt-1.5 text-xl font-bold text-slate-900">
                          Full Syllabus Comprehensive Mock Exam
                        </h2>
                        <p className="mt-1 text-sm text-slate-600">
                          Simulates an end-semester cross-disciplinary check with balanced questions drawn from Electronics, Mechanical, Communication, Chemistry, Environment, and C/Python.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setConfigTarget({
                          id: 'mock',
                          name: 'Full Syllabus Mock Test',
                          code: 'FULL MOCK',
                          questionCounts: { total: totalQuestionBank }
                        })
                      }
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
                    >
                      Launch Full Mock
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* 6 Subject Cards Grid */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-indigo-600" />
                      <h2 className="text-xl font-bold text-slate-900">
                        Subject-Wise Practice Modules
                      </h2>
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      6 AKTU 1st-Year CSE Subjects
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {subjects.map((subj) => (
                      <QuizCard
                        key={subj.id}
                        subject={subj}
                        onSelect={(selected) => setConfigTarget(selected)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ACTIVE QUIZ VIEW */}
            {view === 'quiz' && quizSession && currentQuestion && (
              <div className="mx-auto max-w-3xl space-y-6">
                {/* Quiz Top Bar */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                        {quizSession.subjectName}
                      </p>
                      <div className="mt-0.5 flex items-center gap-3">
                        <span className="text-base sm:text-lg font-bold text-slate-900">
                          Question {currentIndex + 1} of {quizSession.questions.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => requestNavigate('dashboard')}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors cursor-pointer"
                        >
                          <LogOut className="h-3 w-3" />
                          Exit
                        </button>
                      </div>
                    </div>

                    <Timer
                      secondsRemaining={secondsRemaining}
                      totalSeconds={QUESTION_TIME_LIMIT}
                      isPaused={Boolean(feedback) || isSubmitting}
                      onTick={handleTimerTick}
                      onExpire={handleTimerExpire}
                    />
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <QuestionRenderer
                  question={currentQuestion}
                  questionIndex={currentIndex}
                  totalQuestions={quizSession.questions.length}
                  userAnswer={userAnswer}
                  onChangeAnswer={setUserAnswer}
                  feedback={feedback}
                  isSubmitting={isSubmitting}
                  onSubmit={() => submitCurrentAnswer(false)}
                  onNext={handleNextQuestion}
                />
              </div>
            )}

            {/* RESULTS VIEW */}
            {view === 'results' && (
              <ResultsScreen
                result={activeResult}
                onRetake={handleRetakeFromResults}
                onBackHome={() => setView('dashboard')}
                onViewAnalytics={() => setView('analytics')}
              />
            )}

            {/* ANALYTICS VIEW */}
            {view === 'analytics' && (
              <AnalyticsDashboard
                analytics={analytics}
                attempts={attempts}
                onDeleteAttempt={handleDeleteAttempt}
                onInspectAttempt={handleInspectAttempt}
              />
            )}
          </>
        )}
      </main>

      {/* Quiz Configuration Modal */}
      <QuizConfigModal
        isOpen={Boolean(configTarget)}
        target={configTarget}
        totalQuestionBank={totalQuestionBank}
        onClose={() => setConfigTarget(null)}
        onStart={startQuiz}
      />

      {/* Leave Active Quiz Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(pendingNavView)}
        onConfirm={confirmLeaveQuiz}
        onCancel={() => setPendingNavView(null)}
      />
    </div>
  );
}
