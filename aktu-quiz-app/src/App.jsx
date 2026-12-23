import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Sparkles,
  ArrowRight,
  LogOut,
  CheckCircle2,
  Target,
  Award,
  BookOpen,
  Loader2,
  AlertCircle,
  Flame,
  RotateCcw,
  Bookmark,
  Sigma,
  PenTool,
  Swords,
  CheckSquare
} from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import QuizCard from './components/QuizCard.jsx';
import QuizConfigModal from './components/QuizConfigModal.jsx';
import Timer from './components/Timer.jsx';
import QuestionRenderer from './components/QuestionRenderer.jsx';
import ResultsScreen from './components/ResultsScreen.jsx';
import AnalyticsDashboard from './components/AnalyticsDashboard.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import QuizToolsDrawer from './components/QuizToolsDrawer.jsx';
import MiniGames from './components/MiniGames.jsx';
import Leaderboard from './components/Leaderboard.jsx';
import Settings from './components/Settings.jsx';
import {
  EMPTY_PROGRESS,
  loadLocalProgress,
  saveLocalProgress,
  applyOutcomeLocally,
  toggleBookmarkLocally,
  bumpStreakLocally
} from './utils/progressStorage.js';
import {
  EMPTY_XP,
  loadLocalSettings,
  saveLocalSettings,
  loadLocalXp,
  saveLocalXp
} from './utils/profileStorage.js';

const SECONDS_PER_QUESTION = 60;

function hasAnswerValue(val) {
  if (Array.isArray(val)) return val.length > 0;
  return (val ?? '').toString().trim().length > 0;
}

export default function App() {
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'arcade' | 'leaderboard' | 'settings' | 'quiz' | 'results' | 'analytics'
  const [subjects, setSubjects] = useState([]);
  const [totalQuestionBank, setTotalQuestionBank] = useState(120);
  const [summary, setSummary] = useState({ totalAttempts: 0, averageScore: 0, bestScore: 0 });
  const [analytics, setAnalytics] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [progress, setProgress] = useState(() => loadLocalProgress());
  const [settings, setSettings] = useState(() => loadLocalSettings());
  const [xp, setXp] = useState(() => loadLocalXp());
  const [xpToast, setXpToast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Config modal state
  const [configTarget, setConfigTarget] = useState(null);

  // Active quiz state
  const [quizSession, setQuizSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState(''); // Practice mode current question answer
  const [examAnswers, setExamAnswers] = useState({}); // Exam mode map: { [questionId]: answer }
  const [feedback, setFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(SECONDS_PER_QUESTION);
  const [examTotalSeconds, setExamTotalSeconds] = useState(SECONDS_PER_QUESTION);
  const [collectedAnswers, setCollectedAnswers] = useState([]);
  const quizStartTimeRef = useRef(Date.now());
  const submittingRef = useRef(false);

  // Collapsible Formula & Scratchpad Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState('formulas');
  const [scratchNotes, setScratchNotes] = useState('');
  const canvasDataRef = useRef(null);

  // Challenge link state
  const [incomingChallenge, setIncomingChallenge] = useState(null);
  const [activeChallengeMeta, setActiveChallengeMeta] = useState(null);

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

      if (subjData.progress) {
        setProgress(subjData.progress);
        saveLocalProgress(subjData.progress);
      }
      if (subjData.xp) {
        setXp(subjData.xp);
        saveLocalXp(subjData.xp);
      }
      if (subjData.settings) {
        setSettings(subjData.settings);
        saveLocalSettings(subjData.settings);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load data from server.');
      // Keep localStorage progress intact as guest fallback
      setProgress(loadLocalProgress());
      setXp(loadLocalXp());
      setSettings(loadLocalSettings());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Apply Dark Mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', Boolean(settings?.darkMode));
  }, [settings?.darkMode]);

  const showXpToast = useCallback((amount, label = 'XP Earned') => {
    if (!amount || amount <= 0) return;
    setXpToast({ amount, label, id: Date.now() });
    setTimeout(() => {
      setXpToast((curr) => (curr && Date.now() - curr.id >= 2600 ? null : curr));
    }, 2800);
  }, []);

  const handleSaveSettings = useCallback(async (nextSettings) => {
    setSettings(nextSettings);
    saveLocalSettings(nextSettings);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextSettings)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.settings) {
          setSettings(data.settings);
          saveLocalSettings(data.settings);
        }
        if (data.xp) {
          setXp(data.xp);
          saveLocalXp(data.xp);
        }
      }
    } catch {
      // Guest/offline fallback persists in localStorage
    }
  }, []);

  const handleAwardXp = useCallback(
    async (xpDelta, gameId = 'arcade') => {
      const delta = Math.round(Number(xpDelta) || 0);
      if (delta <= 0) return;

      // Optimistic local update
      setXp((prev) => {
        const next = {
          ...prev,
          totalXp: (prev.totalXp || 0) + delta,
          weeklyXp: (prev.weeklyXp || 0) + delta,
          arcadeXp: (prev.arcadeXp || 0) + delta
        };
        saveLocalXp(next);
        return next;
      });
      showXpToast(delta, `Arcade (${gameId})`);

      try {
        const res = await fetch('/api/leaderboard/score', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            xpDelta: delta,
            source: 'arcade',
            gameId,
            displayName: settings.displayName,
            branch: settings.branch,
            avatarIcon: settings.avatarIcon,
            avatarColor: settings.avatarColor,
            streak: progress?.streak?.current || 0
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.xp) {
            setXp(data.xp);
            saveLocalXp(data.xp);
          }
        }
      } catch {
        // Offline fallback kept in localStorage
      }
    },
    [settings, progress?.streak?.current, showXpToast]
  );

  const handleResetProgress = useCallback(async () => {
    setProgress({ ...EMPTY_PROGRESS });
    saveLocalProgress({ ...EMPTY_PROGRESS });
    setXp({ ...EMPTY_XP });
    saveLocalXp({ ...EMPTY_XP });
    setAttempts([]);
    try {
      await fetch('/api/progress/reset', { method: 'POST' });
      await loadDashboardData();
    } catch {
      // Offline fallback already cleared
    }
  }, [loadDashboardData]);

  const handleExportStats = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'AKTU PrepHub',
      profile: settings,
      xp,
      progress,
      summary,
      attempts
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aktu-prephub-stats-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [settings, xp, progress, summary, attempts]);

  // Detect 1v1 Challenge URL query parameters on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isChallenge = params.get('challenge') === 'true' || Boolean(params.get('cid'));
    if (!isChallenge) return;

    const cid = params.get('cid');
    const qIdsParam = params.get('qIds') || '';
    const subject = params.get('subject') || 'mock';
    const challengerScore = Number.parseFloat(params.get('challengerScore') || '0');
    const challengerName = params.get('challengerName') || 'A Friend';
    const total = Number.parseInt(params.get('total') || '0', 10);
    const mode = params.get('mode') === 'practice' ? 'practice' : 'exam';

    let cancelled = false;
    (async () => {
      try {
        if (cid) {
          const res = await fetch(`/api/challenges/${encodeURIComponent(cid)}`);
          if (res.ok) {
            const data = await res.json();
            if (!cancelled && data.questions?.length) {
              setIncomingChallenge({
                meta: data.challenge,
                questions: data.questions
              });
              return;
            }
          }
        }

        if (qIdsParam) {
          const query = new URLSearchParams({
            subjectId: subject,
            ids: qIdsParam,
            deterministic: 'true'
          });
          const res = await fetch(`/api/questions?${query.toString()}`);
          const data = await res.json();
          if (!cancelled && res.ok && data.questions?.length) {
            setIncomingChallenge({
              meta: {
                id: cid || null,
                subjectId: data.subjectId,
                subjectName: data.subjectName,
                difficulty: data.difficulty || 'All',
                quizMode: mode,
                challengerName,
                challengerScore: Number.isFinite(challengerScore) ? challengerScore : 0,
                totalQuestions: total || data.questions.length
              },
              questions: data.questions
            });
          }
        }
      } catch {
        // Ignore if challenge link cannot be fetched
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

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

  const resetScratchpad = () => {
    canvasDataRef.current = null;
    setScratchNotes('');
  };

  const launchChallenge = () => {
    if (!incomingChallenge?.questions?.length) return;
    const { meta, questions } = incomingChallenge;
    const perQ = Number(settings?.defaultTimerSeconds) || SECONDS_PER_QUESTION;
    const totalSec = questions.length * perQ;

    resetScratchpad();
    setDrawerOpen(false);
    setActiveChallengeMeta(meta);
    setQuizSession({
      target: { id: meta.subjectId, name: meta.subjectName },
      subjectId: meta.subjectId,
      subjectName: meta.subjectName,
      mode: 'challenge',
      quizMode: meta.quizMode === 'practice' ? 'practice' : 'exam',
      difficulty: meta.difficulty || 'All',
      questions
    });
    setCurrentIndex(0);
    setUserAnswer('');
    setExamAnswers({});
    setFeedback(null);
    setCollectedAnswers([]);
    setSecondsRemaining(totalSec);
    setExamTotalSeconds(totalSec);
    quizStartTimeRef.current = Date.now();
    submittingRef.current = false;
    setIncomingChallenge(null);
    window.history.replaceState({}, '', window.location.pathname);
    setView('quiz');
  };

  const dismissChallenge = () => {
    setIncomingChallenge(null);
    window.history.replaceState({}, '', window.location.pathname);
  };

  const startQuiz = async ({ target, difficulty, count, quizMode = 'practice' }) => {
    try {
      setErrorMsg('');
      setConfigTarget(null);
      setLoading(true);

      let data;
      try {
        const params = new URLSearchParams({
          subjectId: target.id,
          difficulty,
          count: String(count)
        });
        const res = await fetch(`/api/questions?${params.toString()}`);
        data = await res.json();
        if (!res.ok || !data.questions?.length) {
          throw new Error(data.error || 'No questions matched the selected configuration.');
        }
      } catch (err) {
        // Fallback for guest mistake/bookmark ID lists stored only in localStorage
        if (target.id === 'mistakes' && progress.mistakeBankIds?.length) {
          const fallbackRes = await fetch(
            `/api/questions?subjectId=mistakes&ids=${encodeURIComponent(progress.mistakeBankIds.join(','))}`
          );
          const fallbackData = await fallbackRes.json();
          if (fallbackRes.ok && fallbackData.questions?.length) {
            data = fallbackData;
          } else {
            throw err;
          }
        } else if (target.id === 'bookmarks' && progress.bookmarkedIds?.length) {
          const fallbackRes = await fetch(
            `/api/questions?subjectId=bookmarks&ids=${encodeURIComponent(progress.bookmarkedIds.join(','))}`
          );
          const fallbackData = await fallbackRes.json();
          if (fallbackRes.ok && fallbackData.questions?.length) {
            data = fallbackData;
          } else {
            throw err;
          }
        } else {
          throw err;
        }
      }

      const perQ = Number(settings?.defaultTimerSeconds) || SECONDS_PER_QUESTION;
      const totalSec = data.questions.length * perQ;

      resetScratchpad();
      setDrawerOpen(false);
      setActiveChallengeMeta(null);
      setQuizSession({
        target,
        subjectId: data.subjectId,
        subjectName: data.subjectName,
        mode: data.mode,
        quizMode,
        difficulty: data.difficulty,
        questions: data.questions
      });
      setCurrentIndex(0);
      setUserAnswer('');
      setExamAnswers({});
      setFeedback(null);
      setCollectedAnswers([]);
      setSecondsRemaining(totalSec);
      setExamTotalSeconds(totalSec);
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
  const activeQuizMode = quizSession?.quizMode || 'practice';

  const handleToggleBookmark = useCallback(
    async (questionId) => {
      // Optimistic localStorage + UI update
      setProgress((prev) => toggleBookmarkLocally(prev, questionId));
      try {
        const res = await fetch('/api/progress/bookmarks/toggle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questionId })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.progress) {
            setProgress(data.progress);
            saveLocalProgress(data.progress);
          }
        }
      } catch {
        // Offline/guest mode keeps localStorage state
      }
    },
    []
  );

  // Practice mode single-question evaluation
  const submitCurrentAnswer = useCallback(async () => {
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

      setFeedback(evalData);
      if (evalData.progress) {
        setProgress(evalData.progress);
        saveLocalProgress(evalData.progress);
      } else {
        setProgress((prev) =>
          applyOutcomeLocally(prev, currentQuestion.id, currentQuestion.subjectId, evalData.isCorrect)
        );
      }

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
          badges: currentQuestion.badges || [],
          userAnswer: Array.isArray(answerToSend)
            ? answerToSend
            : (answerToSend ?? '').toString().trim(),
          correctAnswer: evalData.correctAnswer,
          explanation: evalData.explanation,
          keyFormula: evalData.keyFormula || null,
          isCorrect: evalData.isCorrect,
          timedOut: false
        }
      ]);
    } catch (err) {
      setErrorMsg(err.message || 'Could not evaluate answer.');
    } finally {
      setIsSubmitting(false);
      submittingRef.current = false;
    }
  }, [currentQuestion, feedback, userAnswer]);

  const finishQuiz = useCallback(
    async (finalAnswers, quizModeUsed = activeQuizMode) => {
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
        quizMode: quizModeUsed,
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
        if (saved.progress) {
          setProgress(saved.progress);
          saveLocalProgress(saved.progress);
        } else {
          setProgress((prev) => bumpStreakLocally(prev));
        }
        if (saved.xp) {
          setXp(saved.xp);
          saveLocalXp(saved.xp);
        }
        if (saved.xpEarned > 0) {
          showXpToast(saved.xpEarned, 'Quiz Completed');
        }
        await loadDashboardData();
      } catch {
        setProgress((prev) => bumpStreakLocally(prev));
        setActiveResult(payload);
      }

      setDrawerOpen(false);
      setQuizSession(null);
      setView('results');
    },
    [activeQuizMode, loadDashboardData, quizSession]
  );

  // Exam mode batch evaluation on submission / timer expiry
  const submitExam = useCallback(
    async (timedOut = false) => {
      if (!quizSession || submittingRef.current) return;
      submittingRef.current = true;
      setIsSubmitting(true);

      try {
        const items = quizSession.questions.map((q) => {
          const ans = examAnswers[q.id];
          return {
            questionId: q.id,
            userAnswer: ans ?? '',
            timedOut: timedOut && !hasAnswerValue(ans)
          };
        });

        const res = await fetch('/api/evaluate/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items })
        });
        const evalBatch = await res.json();
        if (!res.ok) throw new Error(evalBatch.error || 'Failed to grade exam.');

        if (evalBatch.progress) {
          setProgress(evalBatch.progress);
          saveLocalProgress(evalBatch.progress);
        }

        await finishQuiz(evalBatch.answers || [], 'exam');
      } catch (err) {
        setErrorMsg(err.message || 'Could not submit exam.');
      } finally {
        setIsSubmitting(false);
        submittingRef.current = false;
      }
    },
    [examAnswers, finishQuiz, quizSession]
  );

  const handleTimerTick = useCallback(() => {
    setSecondsRemaining((prev) => Math.max(0, prev - 1));
  }, []);

  const handleTimerExpire = useCallback(() => {
    if (activeQuizMode === 'exam') {
      submitExam(true);
    }
  }, [activeQuizMode, submitExam]);

  const handleNextQuestion = () => {
    if (!quizSession) return;

    if (currentIndex + 1 < quizSession.questions.length) {
      setCurrentIndex((prev) => prev + 1);
      if (activeQuizMode === 'practice') {
        setUserAnswer('');
        setFeedback(null);
      }
    } else if (activeQuizMode === 'practice') {
      finishQuiz(collectedAnswers, 'practice');
    }
  };

  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleChangeAnswer = (val) => {
    if (!currentQuestion) return;
    if (activeQuizMode === 'exam') {
      setExamAnswers((prev) => ({ ...prev, [currentQuestion.id]: val }));
    } else {
      setUserAnswer(val);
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
    setActiveChallengeMeta(null);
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
    setDrawerOpen(false);
    setActiveChallengeMeta(null);
    setQuizSession(null);
    setFeedback(null);
    setCollectedAnswers([]);
    setView(dest);
  };

  const handleRetakeFromResults = () => {
    if (!activeResult) return;
    setActiveChallengeMeta(null);
    if (activeResult.subjectId === 'mock') {
      setConfigTarget({
        id: 'mock',
        name: 'Full Syllabus Mock Test',
        code: 'FULL MOCK',
        questionCounts: { total: totalQuestionBank }
      });
    } else if (activeResult.subjectId === 'mistakes') {
      if (mistakeCount === 0) {
        setView('dashboard');
      } else {
        setConfigTarget({
          id: 'mistakes',
          name: 'Mistake Bank Retry',
          code: 'SMART REVIEW',
          questionCounts: { total: mistakeCount }
        });
      }
    } else {
      const found = subjects.find((s) => s.id === activeResult.subjectId);
      if (found) setConfigTarget(found);
      else setView('dashboard');
    }
  };

  const mistakeCount = progress?.mistakeBankIds?.length || 0;
  const bookmarkCount = progress?.bookmarkedIds?.length || 0;
  const streakCurrent = progress?.streak?.current ?? EMPTY_PROGRESS.streak.current;
  const streakLongest = progress?.streak?.longest ?? 0;

  const examAnsweredCount = quizSession
    ? quizSession.questions.filter((q) => hasAnswerValue(examAnswers[q.id])).length
    : 0;

  const progressPercent = quizSession
    ? activeQuizMode === 'exam'
      ? Math.round((examAnsweredCount / quizSession.questions.length) * 100)
      : Math.round(((currentIndex + (feedback ? 1 : 0)) / quizSession.questions.length) * 100)
    : 0;

  const displayedAnswer = currentQuestion
    ? activeQuizMode === 'exam'
      ? examAnswers[currentQuestion.id] ?? ''
      : userAnswer
    : '';

  const openDrawerTab = (tab) => {
    setDrawerTab(tab);
    setDrawerOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col pb-20 md:pb-0 transition-colors">
      {/* Responsive Top & Mobile Bottom Navigation Bar */}
      <Navbar
        view={view}
        onNavigate={requestNavigate}
        totalXp={xp?.totalXp || 0}
        streak={streakCurrent}
      />

      {/* Live XP Earned Toast */}
      {xpToast && (
        <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 animate-arcade-pop rounded-2xl border border-amber-300 bg-gradient-to-r from-indigo-900 to-purple-900 px-4 py-3 text-white shadow-xl flex items-center gap-2.5">
          <Sparkles className="h-5 w-5 text-amber-300 shrink-0" />
          <div>
            <div className="text-sm font-black text-amber-300">+{xpToast.amount} XP</div>
            <div className="text-[11px] font-medium text-indigo-100">{xpToast.label}</div>
          </div>
        </div>
      )}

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
                {/* Incoming 1v1 Challenge Card */}
                {incomingChallenge && (
                  <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-white to-indigo-50 p-5 sm:p-6 shadow-md">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-slate-950 shadow-xs">
                          <Swords className="h-6 w-6" />
                        </div>
                        <div>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                            Incoming 1v1 Challenge
                          </span>
                          <h2 className="mt-1.5 text-lg sm:text-xl font-extrabold text-slate-900">
                            {incomingChallenge.meta.challengerName} scored{' '}
                            <span className="text-indigo-700">
                              {incomingChallenge.meta.challengerScore}%
                            </span>{' '}
                            — Can you beat it?
                          </h2>
                          <p className="mt-1 text-sm text-slate-600">
                            {incomingChallenge.meta.subjectName} • Exact same{' '}
                            {incomingChallenge.questions.length} questions •{' '}
                            {incomingChallenge.meta.quizMode === 'exam' ? 'Exam Mode' : 'Practice Mode'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={dismissChallenge}
                          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          Dismiss
                        </button>
                        <button
                          type="button"
                          onClick={launchChallenge}
                          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 cursor-pointer"
                        >
                          Accept Challenge
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Top Summary Strip */}
                <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 p-6 sm:p-8 text-white shadow-lg">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                    <div className="max-w-xl">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 text-xs font-semibold text-indigo-200">
                        AKTU NEP-2020 Aligned Syllabus
                      </span>
                      <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
                        Master Your 1st-Year CSE Foundations
                      </h1>
                      <p className="mt-2 text-sm sm:text-base text-slate-300">
                        Practice topic-wise single-correct, multiple-correct, True/False and numerical questions across all 6 core subjects or simulate a real exam with the Full Syllabus Mock Test.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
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
                      <div
                        className="rounded-2xl bg-gradient-to-br from-amber-500/25 to-orange-500/20 border border-amber-400/30 backdrop-blur-xs px-4 py-3.5 text-center"
                        title={`Longest streak: ${streakLongest} day${streakLongest === 1 ? '' : 's'}`}
                      >
                        <div className="flex items-center justify-center gap-1 text-xs font-semibold text-amber-200">
                          <Flame className="h-3.5 w-3.5 text-amber-300" />
                          Streak
                        </div>
                        <div className="mt-1 text-2xl font-extrabold text-amber-300">
                          {streakCurrent}d
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dynamic Mistake Bank Quick-Launch Card */}
                {mistakeCount > 0 && (
                  <div className="rounded-2xl border-2 border-rose-200 bg-gradient-to-r from-rose-50 via-white to-amber-50/40 p-5 sm:p-6 shadow-xs">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-sm shadow-rose-200">
                          <RotateCcw className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                              Smart Mistake Bank
                            </span>
                            <span className="text-xs font-semibold text-rose-700">
                              Auto-clears when answered correctly
                            </span>
                          </div>
                          <h2 className="mt-1.5 text-lg sm:text-xl font-bold text-slate-900">
                            Retry Mistakes ({mistakeCount}{' '}
                            {mistakeCount === 1 ? 'Question' : 'Questions'})
                          </h2>
                          <p className="mt-1 text-sm text-slate-600">
                            Focus directly on questions you missed earlier to turn weak spots into mastered topics before semester exams.
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setConfigTarget({
                              id: 'mistakes',
                              name: 'Mistake Bank Retry',
                              code: 'SMART REVIEW',
                              questionCounts: { total: mistakeCount }
                            })
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 transition-colors cursor-pointer"
                        >
                          Retry Mistakes ({mistakeCount})
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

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
                          Simulates an end-semester cross-disciplinary check with balanced questions drawn from Electronics, Mechanical, Communication, Chemistry, C/Python, and Calculus &amp; Linear Algebra.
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
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-indigo-600" />
                      <h2 className="text-xl font-bold text-slate-900">
                        Subject-Wise Practice Modules
                      </h2>
                    </div>

                    <div className="flex items-center gap-3">
                      {bookmarkCount > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfigTarget({
                              id: 'bookmarks',
                              name: 'Bookmarked Questions',
                              code: 'FLAGGED REVIEW',
                              questionCounts: { total: bookmarkCount }
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer"
                        >
                          <Bookmark className="h-3.5 w-3.5 fill-amber-500 text-amber-600" />
                          Flagged ({bookmarkCount})
                        </button>
                      )}
                      <span className="text-xs font-medium text-slate-500">
                        6 AKTU 1st-Year CSE Subjects
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {subjects.map((subj) => (
                      <QuizCard
                        key={subj.id}
                        subject={subj}
                        masteredCount={progress?.masteredBySubject?.[subj.id] ?? subj.masteredCount ?? 0}
                        mistakeCount={progress?.mistakesBySubject?.[subj.id] ?? subj.mistakeCount ?? 0}
                        onSelect={(selected) => setConfigTarget(selected)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ACTIVE QUIZ VIEW */}
            {view === 'quiz' && quizSession && currentQuestion && (
              <div className="mx-auto max-w-4xl space-y-5">
                {/* Active Challenge Target Banner */}
                {activeChallengeMeta && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-indigo-50 px-5 py-3.5 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <Swords className="h-5 w-5 text-amber-600 shrink-0" />
                      <span className="text-sm font-bold text-slate-900">
                        Challenge Mode vs {activeChallengeMeta.challengerName || 'A Friend'}
                      </span>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-indigo-600 px-3 py-1 text-xs font-extrabold text-white">
                      Target to Beat: {activeChallengeMeta.challengerScore}%
                    </span>
                  </div>
                )}

                {/* Quiz Top Bar */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                          {quizSession.subjectName}
                        </p>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                            activeQuizMode === 'exam'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-indigo-100 text-indigo-800'
                          }`}
                        >
                          {activeQuizMode === 'exam' ? 'Exam Mode' : 'Practice Mode'}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2.5">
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

                    <div className="flex items-center gap-2.5 flex-wrap">
                      {/* Study Drawer Toggles */}
                      <button
                        type="button"
                        onClick={() => openDrawerTab('formulas')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer"
                      >
                        <Sigma className="h-4 w-4" />
                        Formulas
                      </button>
                      <button
                        type="button"
                        onClick={() => openDrawerTab('scratchpad')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        <PenTool className="h-4 w-4" />
                        Scratchpad
                      </button>

                      {activeQuizMode === 'exam' ? (
                        <Timer
                          secondsRemaining={secondsRemaining}
                          totalSeconds={examTotalSeconds}
                          isPaused={isSubmitting}
                          onTick={handleTimerTick}
                          onExpire={handleTimerExpire}
                        />
                      ) : (
                        <span className="inline-flex items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">
                          Untimed
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1.5">
                      <span>
                        {activeQuizMode === 'exam'
                          ? `${examAnsweredCount} of ${quizSession.questions.length} answered`
                          : `${progressPercent}% completed`}
                      </span>
                      {activeQuizMode === 'exam' && (
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => submitExam(false)}
                          className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-bold cursor-pointer"
                        >
                          <CheckSquare className="h-3.5 w-3.5" />
                          Submit Exam Early
                        </button>
                      )}
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          activeQuizMode === 'exam' ? 'bg-purple-600' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Exam Mode Question Palette Navigator */}
                  {activeQuizMode === 'exam' && (
                    <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-slate-100">
                      {quizSession.questions.map((q, idx) => {
                        const isCurrent = idx === currentIndex;
                        const isAnswered = hasAnswerValue(examAnswers[q.id]);
                        const isFlagged = progress?.bookmarkedIds?.includes(q.id);
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => setCurrentIndex(idx)}
                            className={`relative flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                              isCurrent
                                ? 'border-purple-600 bg-purple-600 text-white ring-2 ring-purple-200'
                                : isAnswered
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                            }`}
                            title={`Question ${idx + 1}${isAnswered ? ' (answered)' : ''}${isFlagged ? ' (flagged)' : ''}`}
                          >
                            {idx + 1}
                            {isFlagged && (
                              <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-400 border border-white" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <QuestionRenderer
                  question={currentQuestion}
                  questionIndex={currentIndex}
                  totalQuestions={quizSession.questions.length}
                  quizMode={activeQuizMode}
                  userAnswer={displayedAnswer}
                  onChangeAnswer={handleChangeAnswer}
                  feedback={activeQuizMode === 'practice' ? feedback : null}
                  isSubmitting={isSubmitting}
                  isBookmarked={progress?.bookmarkedIds?.includes(currentQuestion.id)}
                  onToggleBookmark={handleToggleBookmark}
                  onSubmit={submitCurrentAnswer}
                  onNext={handleNextQuestion}
                  onPrev={handlePrevQuestion}
                  onFinishExam={() => submitExam(false)}
                />
              </div>
            )}

            {/* RESULTS VIEW */}
            {view === 'results' && (
              <ResultsScreen
                result={activeResult}
                challengeMeta={activeChallengeMeta}
                bookmarkedIds={progress?.bookmarkedIds || []}
                onToggleBookmark={handleToggleBookmark}
                onRetake={handleRetakeFromResults}
                onBackHome={() => {
                  setActiveChallengeMeta(null);
                  setView('dashboard');
                }}
                onViewAnalytics={() => {
                  setActiveChallengeMeta(null);
                  setView('analytics');
                }}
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

            {/* MINI-GAMES ARCADE VIEW */}
            {view === 'arcade' && (
              <MiniGames
                xp={xp}
                soundEnabled={Boolean(settings?.soundEnabled)}
                onToggleSound={() =>
                  handleSaveSettings({ ...settings, soundEnabled: !settings.soundEnabled })
                }
                onAwardXp={handleAwardXp}
              />
            )}

            {/* LIVE LEADERBOARD VIEW */}
            {view === 'leaderboard' && (
              <Leaderboard
                settings={settings}
                xp={xp}
                streak={streakCurrent}
                onPlayArcade={() => requestNavigate('arcade')}
              />
            )}

            {/* SETTINGS VIEW */}
            {view === 'settings' && (
              <Settings
                settings={settings}
                onSaveSettings={handleSaveSettings}
                onResetProgress={handleResetProgress}
                onExportStats={handleExportStats}
              />
            )}
          </>
        )}
      </main>

      {/* Collapsible Formula & Scratchpad Slide-Over Drawer */}
      <QuizToolsDrawer
        isOpen={view === 'quiz' && drawerOpen}
        onClose={() => setDrawerOpen(false)}
        activeSubjectId={currentQuestion?.subjectId || quizSession?.subjectId}
        initialTab={drawerTab}
        notes={scratchNotes}
        onNotesChange={setScratchNotes}
        canvasDataRef={canvasDataRef}
      />

      {/* Quiz Configuration Modal */}
      <QuizConfigModal
        isOpen={Boolean(configTarget)}
        target={configTarget}
        totalQuestionBank={totalQuestionBank}
        defaultQuizMode={settings?.defaultQuizMode || 'practice'}
        defaultTimerSeconds={Number(settings?.defaultTimerSeconds) || SECONDS_PER_QUESTION}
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
