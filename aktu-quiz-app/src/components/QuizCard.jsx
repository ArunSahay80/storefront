import React from 'react';
import {
  Cpu,
  Cog,
  MessageSquareText,
  FlaskConical,
  Sigma,
  Code2,
  ArrowRight,
  Layers
} from 'lucide-react';

const ICON_MAP = {
  Cpu,
  Cog,
  MessageSquareText,
  FlaskConical,
  Sigma,
  Code2
};

const COLOR_STYLES = {
  indigo: {
    iconBg: 'bg-indigo-100 text-indigo-700',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    hoverBorder: 'hover:border-indigo-400',
    button: 'text-indigo-700 group-hover:text-indigo-800'
  },
  amber: {
    iconBg: 'bg-amber-100 text-amber-700',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    hoverBorder: 'hover:border-amber-400',
    button: 'text-amber-700 group-hover:text-amber-800'
  },
  emerald: {
    iconBg: 'bg-emerald-100 text-emerald-700',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    hoverBorder: 'hover:border-emerald-400',
    button: 'text-emerald-700 group-hover:text-emerald-800'
  },
  cyan: {
    iconBg: 'bg-cyan-100 text-cyan-700',
    badge: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    hoverBorder: 'hover:border-cyan-400',
    button: 'text-cyan-700 group-hover:text-cyan-800'
  },
  teal: {
    iconBg: 'bg-teal-100 text-teal-700',
    badge: 'bg-teal-50 text-teal-800 border-teal-200',
    hoverBorder: 'hover:border-teal-400',
    button: 'text-teal-700 group-hover:text-teal-800'
  },
  violet: {
    iconBg: 'bg-violet-100 text-violet-700',
    badge: 'bg-violet-50 text-violet-800 border-violet-200',
    hoverBorder: 'hover:border-violet-400',
    button: 'text-violet-700 group-hover:text-violet-800'
  }
};

export default function QuizCard({ subject, onSelect }) {
  const Icon = ICON_MAP[subject.icon] || Layers;
  const theme = COLOR_STYLES[subject.color] || COLOR_STYLES.indigo;
  const totalQ = subject.questionCounts?.total || 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(subject)}
      className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${theme.hoverBorder}`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${theme.iconBg}`}>
            <Icon className="h-6 w-6" />
          </div>
          <span className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${theme.badge}`}>
            {subject.code}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-bold text-slate-900 leading-snug">
          {subject.name}
        </h3>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          {subject.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {subject.units?.map((unit) => (
            <span
              key={unit}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
            >
              {unit}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs font-semibold text-slate-500">
          {totalQ} Questions Ready
        </span>
        <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${theme.button}`}>
          Configure Quiz
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </button>
  );
}
