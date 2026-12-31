import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, History } from 'lucide-react';
import api, { getErrorMessage } from '../../api/client';
import { StatusBadge, CodeModal } from '../../components/Badges';

export default function SubmissionHistoryPage() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api
      .get('/submissions')
      .then((res) => setSubmissions(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center">
          <History className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Submission History</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Review your past submissions, execution metrics, and source code
          </p>
        </div>
      </div>

      {error && <div className="p-4 rounded-lg bg-rose-500/10 text-rose-500 text-sm">{error}</div>}

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 dark:bg-navy-950/70 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Problem Title</th>
                <th className="px-5 py-3.5">Language</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Test Cases</th>
                <th className="px-5 py-3.5">Exec Time</th>
                <th className="px-5 py-3.5">Submission Date</th>
                <th className="px-5 py-3.5 text-right">Code</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    Loading submissions...
                  </td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    No submissions yet. Solve a problem to see your history here.
                  </td>
                </tr>
              ) : (
                submissions.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-navy-800/40 transition">
                    <td className="px-5 py-4 font-semibold">
                      <Link to={`/student/problems/${s.problemId}`} className="hover:text-blue-400">
                        {s.problemTitle}
                      </Link>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs">{s.language}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={s.status} label={s.statusLabel} />
                    </td>
                    <td className="px-5 py-4 font-mono text-xs">
                      {s.passedTestCases} / {s.totalTestCases}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs">
                      {s.executionTime != null ? `${s.executionTime}s` : '—'}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {new Date(s.submittedAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelected(s)}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View Code
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CodeModal submission={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
