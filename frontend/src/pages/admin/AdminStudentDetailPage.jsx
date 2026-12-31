import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, Eye } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import api, { getErrorMessage } from '../../api/client';
import { DifficultyBadge, StatusBadge, CodeModal } from '../../components/Badges';

export default function AdminStudentDetailPage() {
  const { id } = useParams();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSub, setSelectedSub] = useState(null);

  useEffect(() => {
    api
      .get(`/admin/students/${id}`)
      .then((res) => setDetail(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !detail) {
    return <div className="card-surface p-6 text-rose-500">{error || 'Student not found'}</div>;
  }

  const diffChart = [
    { name: 'Easy', solved: detail.easySolved, color: '#10b981' },
    { name: 'Medium', solved: detail.mediumSolved, color: '#f59e0b' },
    { name: 'Hard', solved: detail.hardSolved, color: '#f43f5e' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/admin/students"
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-navy-800"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{detail.fullName}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Roll No: <span className="font-mono font-semibold">{detail.universityRollNumber}</span> •
            Student ID: <span className="font-mono">{detail.studentId}</span> • {detail.department} •
            Sem {detail.semester} ({detail.section})
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card-surface p-5">
          <p className="text-xs text-slate-400">Total Solved</p>
          <p className="text-3xl font-extrabold text-emerald-500 mt-1">{detail.totalProblemsSolved}</p>
          <p className="text-xs text-slate-500 mt-1">
            E: {detail.easySolved} | M: {detail.mediumSolved} | H: {detail.hardSolved}
          </p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs text-slate-400">Total Submissions</p>
          <p className="text-3xl font-extrabold mt-1">{detail.totalSubmissions}</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs text-slate-400">Accepted Submissions</p>
          <p className="text-3xl font-extrabold text-blue-400 mt-1">{detail.acceptedSubmissions}</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs text-slate-400">Failed Submissions</p>
          <p className="text-3xl font-extrabold text-rose-400 mt-1">{detail.failedSubmissions}</p>
        </div>
      </div>

      {/* Profile Info + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-6 space-y-2.5 text-sm">
          <h2 className="font-bold text-lg mb-3">Student Profile</h2>
          <div className="flex justify-between">
            <span className="text-slate-400">Email</span>
            <span>{detail.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Academic Year</span>
            <span>{detail.academicYear}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Registered</span>
            <span>{new Date(detail.registeredAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="card-surface p-6 lg:col-span-2">
          <h2 className="font-bold text-lg mb-3">Solved Problems by Difficulty</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={diffChart} barSize={44}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="solved" name="Solved" radius={[6, 6, 0, 0]}>
                  {diffChart.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Submissions */}
      <div className="card-surface p-6">
        <h2 className="font-bold text-lg mb-4">Recent Submissions</h2>
        {detail.recentSubmissions.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No submissions recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2.5 pr-4">Problem</th>
                  <th className="py-2.5 pr-4">Language</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 text-right">Code</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {detail.recentSubmissions.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 pr-4 font-semibold">{s.problemTitle}</td>
                    <td className="py-3 pr-4 font-mono text-xs">{s.language}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={s.status} label={s.statusLabel} />
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-500">
                      {new Date(s.submittedAt).toLocaleString()}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => setSelectedSub(s)}
                        className="btn-secondary py-1 px-2.5 text-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Solved vs Unsolved Problems Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <h2 className="font-bold text-lg mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            Solved Problems ({detail.solvedProblems.length})
          </h2>
          {detail.solvedProblems.length === 0 ? (
            <p className="text-sm text-slate-500">None yet.</p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {detail.solvedProblems.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <span className="font-medium">{p.title}</span>
                  <DifficultyBadge difficulty={p.difficulty} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-6">
          <h2 className="font-bold text-lg mb-3 flex items-center gap-2">
            <Circle className="w-5 h-5 text-slate-400" />
            Unsolved Problems ({detail.unsolvedProblems.length})
          </h2>
          {detail.unsolvedProblems.length === 0 ? (
            <p className="text-sm text-emerald-400">All active problems solved!</p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {detail.unsolvedProblems.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800 text-sm"
                >
                  <span className="font-medium">{p.title}</span>
                  <DifficultyBadge difficulty={p.difficulty} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CodeModal submission={selectedSub} onClose={() => setSelectedSub(null)} />
    </div>
  );
}
