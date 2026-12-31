import React, { useEffect, useState } from 'react';
import { Trophy, Medal } from 'lucide-react';
import api, { getErrorMessage } from '../../api/client';

export default function LeaderboardPage() {
  const [entries, setEntries] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/leaderboard/filters')
      .then((res) => {
        setDepartments(res.data.departments || []);
        setSemesters(res.data.semesters || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (department) params.department = department;
    if (semester) params.semester = semester;

    api
      .get('/leaderboard', { params })
      .then((res) => setEntries(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [department, semester]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">College Leaderboard</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Ranked by unique coding problems solved across the campus
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="input-field w-auto min-w-[180px]"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
            className="input-field w-auto min-w-[150px]"
          >
            <option value="">All Semesters</option>
            {semesters.map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="p-4 rounded-lg bg-rose-500/10 text-rose-500 text-sm">{error}</div>}

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 dark:bg-navy-950/70 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 w-20">Rank</th>
                <th className="px-5 py-3.5">Student Name</th>
                <th className="px-5 py-3.5">University Roll No.</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">Semester</th>
                <th className="px-5 py-3.5 text-right">Problems Solved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    Loading leaderboard...
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    No students found for the selected filters.
                  </td>
                </tr>
              ) : (
                entries.map((row) => (
                  <tr key={row.studentId} className="hover:bg-slate-50 dark:hover:bg-navy-800/40 transition">
                    <td className="px-5 py-4 font-bold">
                      {row.rank <= 3 ? (
                        <span
                          className={`inline-flex items-center gap-1 ${
                            row.rank === 1
                              ? 'text-amber-400'
                              : row.rank === 2
                              ? 'text-slate-300'
                              : 'text-orange-400'
                          }`}
                        >
                          <Medal className="w-4 h-4" />#{row.rank}
                        </span>
                      ) : (
                        <span className="text-slate-500">#{row.rank}</span>
                      )}
                    </td>
                    <td className="px-5 py-4 font-semibold">{row.fullName}</td>
                    <td className="px-5 py-4 font-mono text-xs">{row.universityRollNumber}</td>
                    <td className="px-5 py-4">{row.department}</td>
                    <td className="px-5 py-4">Sem {row.semester} ({row.section})</td>
                    <td className="px-5 py-4 text-right font-extrabold text-emerald-500">
                      {row.problemsSolved}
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
