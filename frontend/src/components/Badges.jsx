import React from 'react';
import { X, CheckCircle2, XCircle, AlertTriangle, Clock } from 'lucide-react';

export function DifficultyBadge({ difficulty }) {
  const styles = {
    EASY: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
    MEDIUM: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
    HARD: 'bg-rose-500/15 text-rose-500 border-rose-500/30',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[difficulty] || 'bg-slate-500/15 text-slate-400 border-slate-500/30'
      }`}
    >
      {difficulty}
    </span>
  );
}

export function StatusBadge({ status, label }) {
  const config = {
    ACCEPTED: {
      cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      icon: CheckCircle2,
    },
    WRONG_ANSWER: {
      cls: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
      icon: XCircle,
    },
    COMPILATION_ERROR: {
      cls: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
      icon: AlertTriangle,
    },
    RUNTIME_ERROR: {
      cls: 'bg-red-500/15 text-red-400 border-red-500/30',
      icon: AlertTriangle,
    },
    TIME_LIMIT_EXCEEDED: {
      cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      icon: Clock,
    },
    PENDING: {
      cls: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
      icon: Clock,
    },
  };
  const item = config[status] || config.PENDING;
  const Icon = item.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${item.cls}`}>
      <Icon className="w-3.5 h-3.5" />
      {label || status}
    </span>
  );
}

export function CodeModal({ submission, onClose }) {
  if (!submission) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="card-surface w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="font-bold text-lg">{submission.problemTitle}</h3>
            <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
              <StatusBadge status={submission.status} label={submission.statusLabel} />
              <span>Language: {submission.language}</span>
              <span>
                Test Cases: {submission.passedTestCases}/{submission.totalTestCases}
              </span>
              {submission.executionTime != null && <span>Time: {submission.executionTime}s</span>}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {submission.errorMessage && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-mono whitespace-pre-wrap">
              {submission.errorMessage}
            </div>
          )}
          <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 text-sm font-mono overflow-x-auto border border-slate-800">
            <code>{submission.sourceCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
