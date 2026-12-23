import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Swords, Share2, Loader2 } from 'lucide-react';

export default function ChallengeModal({
  isOpen,
  result,
  onClose
}) {
  const [challengerName, setChallengerName] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const buildFallbackUrl = (name) => {
    const qIds = (result?.answers || [])
      .map((a) => a.questionId)
      .filter((id) => id != null);
    const params = new URLSearchParams({
      challenge: 'true',
      subject: result?.subjectId || 'mock',
      qIds: qIds.join(','),
      challengerScore: String(result?.scorePercent ?? 0),
      challengerName: (name || 'A Friend').trim() || 'A Friend',
      total: String(result?.totalQuestions || qIds.length),
      mode: result?.quizMode === 'practice' ? 'practice' : 'exam'
    });
    return `${window.location.origin}/?${params.toString()}`;
  };

  useEffect(() => {
    if (!isOpen || !result) return;
    setCopied(false);
    setErrorMsg('');
    setShareUrl(buildFallbackUrl(challengerName));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, result]);

  if (!isOpen || !result) return null;

  const qIds = (result.answers || [])
    .map((a) => a.questionId)
    .filter((id) => id != null);

  const handleGenerate = async () => {
    const cleanName = challengerName.trim() || 'A Friend';
    setCreating(true);
    setErrorMsg('');
    setCopied(false);

    try {
      const res = await fetch('/api/challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: result.subjectId,
          subjectName: result.subjectName,
          difficulty: result.difficulty,
          quizMode: result.quizMode || 'exam',
          questionIds: qIds,
          challengerName: cleanName,
          challengerScore: result.scorePercent,
          challengerCorrect: result.correctCount,
          totalQuestions: result.totalQuestions,
          timeTakenSeconds: result.timeTakenSeconds
        })
      });

      if (res.ok) {
        const data = await res.json();
        setShareUrl(`${window.location.origin}${data.sharePath}`);
      } else {
        setShareUrl(buildFallbackUrl(cleanName));
      }
    } catch {
      setShareUrl(buildFallbackUrl(cleanName));
      setErrorMsg('Server unavailable — generated a portable challenge link instead.');
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setErrorMsg('Could not copy automatically. Please select and copy the link below.');
    }
  };

  const whatsappText = encodeURIComponent(
    `I scored ${result.scorePercent}% (${result.correctCount}/${result.totalQuestions}) on ${result.subjectName} at AKTU PrepHub! Beat my score on the exact same questions: ${shareUrl}`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
      >
        <div className="flex items-start justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-950 to-purple-950 px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 border border-white/20">
              <Swords className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200">
                1v1 Peer Challenge
              </p>
              <h2 className="text-lg font-bold">Challenge a Friend</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                Target to Beat
              </p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">
                {result.subjectName} ({qIds.length} Qs)
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-2xl font-extrabold text-indigo-700">
                {result.scorePercent}%
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                {result.correctCount}/{result.totalQuestions} correct
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="challenger-name-input"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Your Display Name (optional)
            </label>
            <div className="flex gap-2">
              <input
                id="challenger-name-input"
                type="text"
                maxLength={40}
                value={challengerName}
                onChange={(e) => setChallengerName(e.target.value)}
                placeholder="e.g. Aarav (CSE 1st Yr)"
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="button"
                disabled={creating || qIds.length === 0}
                onClick={handleGenerate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer shrink-0"
              >
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update Link'}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Shareable Challenge URL
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.target.select()}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-mono text-slate-700"
              />
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer shrink-0 ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            {errorMsg && (
              <p className="mt-2 text-xs text-amber-700 font-medium">{errorMsg}</p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <a
              href={`https://wa.me/?text=${whatsappText}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 flex-1 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <Share2 className="h-4 w-4" />
              Share on WhatsApp
            </a>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
