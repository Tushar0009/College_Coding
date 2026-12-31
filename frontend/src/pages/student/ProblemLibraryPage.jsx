import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, CheckCircle2, Circle, Code2 } from 'lucide-react';
import api, { getErrorMessage } from '../../api/client';
import { DifficultyBadge } from '../../components/Badges';

const DEFAULT_TOPICS = [
  'Arrays',
  'Strings',
  'Searching',
  'Sorting',
  'Mathematics',
  'Recursion',
  'Linked Lists',
  'Stack',
  'Queue',
  'Basic Programming',
  'Number Theory',
];

export default function ProblemLibraryPage() {
  const [searchParams] = useSearchParams();
  const [problems, setProblems] = useState([]);
  const [topics, setTopics] = useState(DEFAULT_TOPICS);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [topic, setTopic] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/problems/topics').then((res) => {
      const merged = Array.from(new Set([...DEFAULT_TOPICS, ...(res.data || [])]));
      setTopics(merged);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProblems = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (difficulty) params.difficulty = difficulty;
        if (topic) params.topic = topic;
        if (statusFilter !== 'ALL') params.status = statusFilter;
        const res = await api.get('/problems', { params });
        setProblems(res.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(fetchProblems, 200);
    return () => clearTimeout(timer);
  }, [search, difficulty, topic, statusFilter]);

  const solvedCount = problems.filter((p) => p.solved).length;
  const unsolvedCount = problems.length - solvedCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Coding Problem Library</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Practice curated problems and submit solutions via Judge0
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white dark:bg-navy-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
          {['ALL', 'SOLVED', 'UNSOLVED'].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                statusFilter === tab
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-500 hover:text-slate-200'
              }`}
            >
              {tab === 'ALL' ? `All (${problems.length})` : tab === 'SOLVED' ? `Solved (${solvedCount})` : `Unsolved (${unsolvedCount})`}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="card-surface p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search problem by title..."
            className="input-field pl-10"
          />
        </div>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="input-field"
        >
          <option value="">All Difficulties</option>
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>

        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="input-field"
        >
          <option value="">All Topics</option>
          {topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="p-4 rounded-lg bg-rose-500/10 text-rose-500 text-sm">{error}</div>}

      {/* Problem Table */}
      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 dark:bg-navy-950/70 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 w-16">Status</th>
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">Problem Title</th>
                <th className="px-5 py-3.5">Topic</th>
                <th className="px-5 py-3.5">Difficulty</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    Loading problems...
                  </td>
                </tr>
              ) : problems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    No matching problems found.
                  </td>
                </tr>
              ) : (
                problems.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-50 dark:hover:bg-navy-800/40 transition"
                  >
                    <td className="px-5 py-4">
                      {p.solved ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" title="Solved" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400 dark:text-slate-600" title="Unsolved" />
                      )}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-500">{p.id}</td>
                    <td className="px-5 py-4 font-semibold">
                      <Link
                        to={`/student/problems/${p.id}`}
                        className="hover:text-blue-500 transition"
                      >
                        {p.title}
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-navy-950 text-xs text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                        {p.topic}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <DifficultyBadge difficulty={p.difficulty} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/student/problems/${p.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600/15 text-blue-500 hover:bg-blue-600 hover:text-white transition"
                      >
                        <Code2 className="w-3.5 h-3.5" />
                        {p.solved ? 'Solve Again' : 'Solve'}
                      </Link>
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
