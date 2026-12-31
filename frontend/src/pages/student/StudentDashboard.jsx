import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Code2,
  Clock,
  FileCheck2,
  Trophy,
  ArrowRight,
  Flame,
} from 'lucide-react';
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
import { DifficultyBadge, StatusBadge } from '../../components/Badges';

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/student/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return <div className="card-surface p-6 text-rose-500">{error}</div>;
  }

  const chartData = [
    { name: 'Easy', solved: data.easySolved, total: data.easyTotal, color: '#10b981' },
    { name: 'Medium', solved: data.mediumSolved, total: data.mediumTotal, color: '#f59e0b' },
    { name: 'Hard', solved: data.hardSolved, total: data.hardTotal, color: '#f43f5e' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="card-surface p-6 bg-gradient-to-r from-blue-600/15 via-purple-600/10 to-transparent border-blue-500/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Flame className="w-4 h-4" />
            Student Workspace
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">Welcome back, {data.fullName}!</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {data.department} • Semester {data.semester} — Keep building your problem-solving streak.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/student/problems" className="btn-primary text-sm">
            <Code2 className="w-4 h-4" />
            Practice Problems
          </Link>
          <Link to="/student/leaderboard" className="btn-secondary text-sm">
            <Trophy className="w-4 h-4 text-amber-400" />
            Leaderboard
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Available</span>
            <Code2 className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2">{data.totalProblems}</p>
          <p className="text-xs text-slate-500 mt-1">Active coding challenges</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Problems Solved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2 text-emerald-500">{data.totalSolved}</p>
          <p className="text-xs text-slate-500 mt-1">Unique problems accepted</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Remaining Problems</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2">{data.remainingProblems}</p>
          <p className="text-xs text-slate-500 mt-1">Unsolved challenges left</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Submissions</span>
            <FileCheck2 className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2">{data.totalSubmissions}</p>
          <p className="text-xs text-slate-500 mt-1">Across all languages</p>
        </div>
      </div>

      {/* Overall Progress & Difficulty Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-bold text-lg">Overall Progress</h2>
              <span className="text-lg font-extrabold text-blue-500">{data.progressPercentage}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-navy-950 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                style={{ width: `${Math.min(100, data.progressPercentage)}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              {data.totalSolved} of {data.totalProblems} problems solved
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-emerald-500 font-semibold">Easy</span>
              <span className="font-mono">
                {data.easySolved} / {data.easyTotal}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-amber-500 font-semibold">Medium</span>
              <span className="font-mono">
                {data.mediumSolved} / {data.mediumTotal}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-rose-500 font-semibold">Hard</span>
              <span className="font-mono">
                {data.hardSolved} / {data.hardTotal}
              </span>
            </div>
          </div>
        </div>

        <div className="card-surface p-6 lg:col-span-2">
          <h2 className="font-bold text-lg mb-4">Difficulty-Wise Solved Statistics</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={44}>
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
                  {chartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recently Solved & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg">Recently Solved Problems</h2>
            <Link to="/student/problems?status=SOLVED" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data.recentlySolved.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No problems solved yet. Start with an Easy challenge!
            </p>
          ) : (
            <div className="space-y-3">
              {data.recentlySolved.map((item) => (
                <Link
                  key={item.problemId}
                  to={`/student/problems/${item.problemId}`}
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 transition"
                >
                  <div>
                    <p className="font-semibold text-sm">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.topic}</p>
                  </div>
                  <DifficultyBadge difficulty={item.difficulty} />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg">Recent Coding Activity</h2>
            <Link to="/student/submissions" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
              Full history <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data.recentActivity.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No submissions yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {data.recentActivity.slice(0, 5).map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-navy-950/60 border border-slate-200 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/student/problems/${sub.problemId}`}
                      className="font-medium text-sm hover:text-blue-400 truncate block"
                    >
                      {sub.problemTitle}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {sub.language} • {new Date(sub.submittedAt).toLocaleString()}
                    </p>
                  </div>
                  <StatusBadge status={sub.status} label={sub.statusLabel} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
