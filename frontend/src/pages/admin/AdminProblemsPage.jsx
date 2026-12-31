import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, Power } from 'lucide-react';
import api, { getErrorMessage } from '../../api/client';
import { DifficultyBadge } from '../../components/Badges';

export default function AdminProblemsPage() {
  const [problems, setProblems] = useState([]);
  const [topics, setTopics] = useState([]);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProblems = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (difficulty) params.difficulty = difficulty;
      if (topic) params.topic = topic;
      const res = await api.get('/admin/problems', { params });
      setProblems(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/admin/problems/topics').then((res) => setTopics(res.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchProblems, 200);
    return () => clearTimeout(timer);
  }, [search, difficulty, topic]);

  const handleToggleActive = async (id) => {
    try {
      await api.patch(`/admin/problems/${id}/toggle-active`);
      fetchProblems();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete problem "${title}" and all its test cases and submissions?`)) {
      return;
    }
    try {
      await api.delete(`/admin/problems/${id}`);
      fetchProblems();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Manage Coding Problems</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create, edit, activate/deactivate problems and manage sample & hidden test cases
          </p>
        </div>
        <Link to="/admin/problems/new" className="btn-primary text-sm">
          <Plus className="w-4 h-4" />
          Add New Problem
        </Link>
      </div>

      {/* Filters */}
      <div className="card-surface p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search problem title..."
            className="input-field pl-10"
          />
        </div>
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="input-field">
          <option value="">All Difficulties</option>
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>
        <select value={topic} onChange={(e) => setTopic(e.target.value)} className="input-field">
          <option value="">All Topics</option>
          {topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="p-4 rounded-lg bg-rose-500/10 text-rose-500 text-sm">{error}</div>}

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 dark:bg-navy-950/70 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">Title</th>
                <th className="px-5 py-3.5">Topic</th>
                <th className="px-5 py-3.5">Difficulty</th>
                <th className="px-5 py-3.5">Test Cases</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    Loading problems...
                  </td>
                </tr>
              ) : problems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    No problems found.
                  </td>
                </tr>
              ) : (
                problems.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-navy-800/40">
                    <td className="px-5 py-4 font-mono text-xs text-slate-500">{p.id}</td>
                    <td className="px-5 py-4 font-semibold">{p.title}</td>
                    <td className="px-5 py-4 text-xs">{p.topic}</td>
                    <td className="px-5 py-4">
                      <DifficultyBadge difficulty={p.difficulty} />
                    </td>
                    <td className="px-5 py-4 font-mono text-xs">{p.testCaseCount}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          p.active
                            ? 'bg-emerald-500/15 text-emerald-500'
                            : 'bg-slate-500/15 text-slate-400'
                        }`}
                      >
                        {p.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => handleToggleActive(p.id)}
                          title={p.active ? 'Deactivate' : 'Activate'}
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-navy-800"
                        >
                          <Power className={`w-4 h-4 ${p.active ? 'text-emerald-500' : 'text-slate-400'}`} />
                        </button>
                        <Link
                          to={`/admin/problems/${p.id}/edit`}
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-blue-500/10 text-blue-400"
                          title="Edit problem & test cases"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(p.id, p.title)}
                          className="p-2 rounded-lg border border-rose-500/20 hover:bg-rose-500/10 text-rose-500"
                          title="Delete problem"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
