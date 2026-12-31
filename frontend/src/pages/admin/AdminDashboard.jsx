import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileCode2,
  CheckCircle2,
  Activity,
  Send,
  Plus,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api, { getErrorMessage } from '../../api/client';

const PIE_COLORS = ['#10b981', '#f43f5e', '#f97316', '#ef4444', '#f59e0b', '#3b82f6'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setStats(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return <div className="card-surface p-6 text-rose-500">{error}</div>;
  }

  const statusData = Object.entries(stats.submissionsByStatus || {}).map(([name, value]) => ({
    name,
    value,
  }));

  const diffData = Object.entries(stats.problemsByDifficulty || {}).map(([name, count]) => ({
    name,
    count,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Faculty & Admin Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Monitor campus coding activity, submissions, and student performance
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/admin/problems/new" className="btn-primary text-sm">
            <Plus className="w-4 h-4" />
            Add Problem
          </Link>
          <Link to="/admin/students" className="btn-secondary text-sm">
            <Users className="w-4 h-4" />
            Search Students
          </Link>
        </div>
      </div>

      {/* 5 Required Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Registered Students</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2">{stats.totalStudents}</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Coding Problems</span>
            <FileCode2 className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2">{stats.totalProblems}</p>
          <p className="text-xs text-slate-500 mt-1">{stats.activeProblems} active</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Unique Solves</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2 text-emerald-500">{stats.totalUniqueSolves}</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Submissions</span>
            <Send className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2">{stats.totalSubmissions}</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Students</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-3xl font-extrabold mt-2">{stats.totalActiveStudents}</p>
          <p className="text-xs text-slate-500 mt-1">Submitted at least once</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <h2 className="font-bold text-lg mb-4">Submissions by Status</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData.filter((d) => d.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '8px',
                    color: '#f8fafc',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-6">
          <h2 className="font-bold text-lg mb-4">Active Problems by Difficulty</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={diffData} barSize={48}>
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
                <Bar dataKey="count" name="Problems" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Students */}
      <div className="card-surface p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Top Performing Students</h2>
          <Link to="/admin/leaderboard" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
            Full Leaderboard <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Roll Number</th>
                <th className="py-2.5 pr-4">Department</th>
                <th className="py-2.5 pr-4 text-right">Solved</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {stats.topStudents.map((st) => (
                <tr key={st.studentId}>
                  <td className="py-3 pr-4 font-semibold">{st.fullName}</td>
                  <td className="py-3 pr-4 font-mono text-xs">{st.universityRollNumber}</td>
                  <td className="py-3 pr-4">{st.department}</td>
                  <td className="py-3 pr-4 text-right font-bold text-emerald-500">
                    {st.problemsSolved}
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      to={`/admin/students/${st.studentId}`}
                      className="text-xs text-blue-500 hover:underline"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
