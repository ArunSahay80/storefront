import React, { useState, useEffect } from 'react';
import {
  User,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  BookOpenCheck,
  Timer as TimerIcon,
  Download,
  RotateCcw,
  Check,
  Save,
  ShieldAlert
} from 'lucide-react';
import AvatarBadge, { AVATAR_ICON_MAP, AVATAR_ICON_NAMES } from './AvatarBadge.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import { AVATAR_COLORS, BRANCH_OPTIONS } from '../utils/profileStorage.js';
import { playSuccess } from '../utils/sound.js';

const TIMER_OPTIONS = [30, 45, 60, 90];

export default function Settings({
  settings,
  onSaveSettings,
  onResetProgress,
  onExportStats
}) {
  const [form, setForm] = useState(settings);
  const [savedToast, setSavedToast] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const updateField = (key, value, immediate = false) => {
    const next = { ...form, [key]: value };
    setForm(next);
    if (immediate) {
      onSaveSettings(next);
      if (key === 'soundEnabled' && value) {
        playSuccess(true);
      }
    }
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    onSaveSettings({
      ...form,
      displayName: form.displayName.trim() || 'AKTU_Coder_101'
    });
    playSuccess(form.soundEnabled);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2200);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <AvatarBadge icon={form.avatarIcon} color={form.avatarColor} size="lg" className="ring-4 ring-white/15" />
            <div>
              <span className="inline-flex items-center rounded-full bg-indigo-500/25 border border-indigo-300/30 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-100">
                B.Tech • {form.branch}
              </span>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
                {form.displayName || 'AKTU_Coder_101'}
              </h1>
              <p className="text-sm text-indigo-200">
                Customize your profile, quiz defaults, theme &amp; arcade sound effects.
              </p>
            </div>
          </div>

          {savedToast && (
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/25 border border-emerald-300/40 px-4 py-2 text-sm font-bold text-emerald-100">
              <Check className="h-4 w-4" />
              Settings Saved
            </div>
          )}
        </div>
      </div>

      {/* Profile Setup */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-6"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-4">
          <User className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Profile Setup</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="settings-display-name"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2"
            >
              Display Name
            </label>
            <input
              id="settings-display-name"
              type="text"
              maxLength={32}
              value={form.displayName}
              onChange={(e) => updateField('displayName', e.target.value)}
              placeholder="AKTU_Coder_101"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Shown on the Live Leaderboard &amp; 1v1 Challenge links.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
              B.Tech Branch
            </label>
            <div className="grid grid-cols-4 gap-2">
              {BRANCH_OPTIONS.map((br) => {
                const active = form.branch === br;
                return (
                  <button
                    key={br}
                    type="button"
                    onClick={() => updateField('branch', br)}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                    }`}
                  >
                    {br}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Avatar Icon & Color */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2.5">
              Avatar Icon
            </label>
            <div className="flex flex-wrap gap-2">
              {AVATAR_ICON_NAMES.map((iconName) => {
                const Icon = AVATAR_ICON_MAP[iconName];
                const active = form.avatarIcon === iconName;
                return (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => updateField('avatarIcon', iconName)}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-300 dark:ring-indigo-800'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                    }`}
                    title={iconName}
                  >
                    <Icon className="h-5 w-5" />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2.5">
              Avatar Color
            </label>
            <div className="flex flex-wrap gap-3">
              {Object.entries(AVATAR_COLORS).map(([colorKey, meta]) => {
                const active = form.avatarColor === colorKey;
                return (
                  <button
                    key={colorKey}
                    type="button"
                    onClick={() => updateField('avatarColor', colorKey)}
                    className={`h-10 w-10 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                      active ? 'scale-110 ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: meta.swatch }}
                    aria-label={colorKey}
                  >
                    {active && <Check className="h-4 w-4 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shadow-xs transition-colors cursor-pointer"
          >
            <Save className="h-4 w-4" />
            Save Profile
          </button>
        </div>
      </form>

      {/* Preferences */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-4">
          Preferences
        </h2>

        {/* Dark Mode Toggle */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-amber-300">
              {form.darkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {form.darkMode ? 'Dark Mode Enabled' : 'Light Mode Enabled'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Switch between light and eye-friendly night study theme.
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.darkMode}
            onClick={() => updateField('darkMode', !form.darkMode, true)}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              form.darkMode ? 'bg-indigo-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                form.darkMode ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Arcade Sound Effects Toggle */}
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300">
              {form.soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Arcade Sound Effects
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Synthesized Web Audio pops, success chimes, and combo tones.
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.soundEnabled}
            onClick={() => updateField('soundEnabled', !form.soundEnabled, true)}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
              form.soundEnabled ? 'bg-indigo-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                form.soundEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Default Quiz Mode */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-300">
              {form.defaultQuizMode === 'exam' ? <TimerIcon className="h-5 w-5" /> : <BookOpenCheck className="h-5 w-5" />}
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Default Quiz Mode
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Pre-selected mode when opening the Configure Quiz dialog.
              </div>
            </div>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-1">
            {['practice', 'exam'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => updateField('defaultQuizMode', m, true)}
                className={`rounded-lg px-4 py-1.5 text-xs font-bold capitalize transition-all cursor-pointer ${
                  form.defaultQuizMode === m
                    ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Default Timer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-300">
              <TimerIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Default Timer per Question
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Used to compute total countdown duration in Exam Mode.
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {TIMER_OPTIONS.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => updateField('defaultTimerSeconds', sec, true)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold tabular-nums transition-all cursor-pointer ${
                  Number(form.defaultTimerSeconds) === sec
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Data Controls */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <ShieldAlert className="h-5 w-5 text-rose-600 dark:text-rose-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Data Controls</h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Export Stats as JSON
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Download your attempts, mastery progress, bookmarks, streak, and XP backup.
            </div>
          </div>
          <button
            type="button"
            onClick={onExportStats}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export JSON
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-sm font-bold text-rose-700 dark:text-rose-400">
              Reset Quiz &amp; Arcade Progress
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Clears your attempts, Mistake Bank, mastery bars, bookmarks, streak, and XP.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Reset All Progress
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={resetModalOpen}
        title="Reset All Progress?"
        message="This will permanently clear your quiz attempts, Mistake Bank, subject mastery, bookmarks, daily streak, and earned XP. Your display name and theme preferences will be kept."
        confirmText="Yes, Reset Everything"
        cancelText="Cancel"
        onConfirm={() => {
          setResetModalOpen(false);
          onResetProgress();
        }}
        onCancel={() => setResetModalOpen(false)}
      />
    </div>
  );
}
