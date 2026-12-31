import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, Users } from 'lucide-react';
import api, { getErrorMessage } from '../../api/client';

export default function AdminStudentsPage({ title = 'Manage Students' }) {
  const [students, setStudents] = useState([]);
  const [filters, setFilters] = useState({ departments: [], semesters: [], sections: [] });
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [section, setSection] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/leaderboard/filters')
      .then((res) => setFilters(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (query.trim()) params.query = query.trim();
        if (department) params.department = department;
        if (semester) params.semester = semester;
        if (section) params.section = section;
        const res = await api.get('/admin/students', { params });
        setStudents(res.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(fetchStudents, 200);
    return () => clearTimeout(timer);
  }, [query, department, semester, section]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Search students by name, Student ID, or university roll number to monitor coding progress
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="card-surface p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative lg:col-span-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, Roll No., or Student ID..."
            className="input-field pl-10"
          />
        </div>

        <select value={department} onChange={(e) => setDepartment(e.target.value)} className="input-field">
          <option value="">All Departments</option>
          {(filters.departments || []).map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select value={semester} onChange={(e) => setSemester(e.target.value)} className="input-field">
          <option value="">All Semesters</option>
          {(filters.semesters || []).map((s) => (
            <option key={s} value={s}>
              Semester {s}
            </option>
          ))}
        </select>

        <select value={section} onChange={(e) => setSection(e.target.value)} className="input-field">
          <option value="">All Sections</option>
          {(filters.sections || []).map((sec) => (
            <option key={sec} value={sec}>
              Section {sec}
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
                <th className="px-5 py-3.5">Student Name</th>
                <th className="px-5 py-3.5">Student ID</th>
                <th className="px-5 py-3.5">Roll Number</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Department</th>
                <th className="px-5 py-3.5">Sem / Sec</th>
                <th className="px-5 py-3.5 text-right">Solved</th>
                <th className="px-5 py-3.5 text-right">Submissions</th>
                <th className="px-5 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-slate-500">
                    Searching students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-slate-500">
                    No matching students found.
                  </td>
                </tr>
              ) : (
                students.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50 dark:hover:bg-navy-800/40">
                    <td className="px-5 py-4 font-semibold">{st.fullName}</td>
                    <td className="px-5 py-4 font-mono text-xs">{st.studentId}</td>
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-blue-400">
                      {st.universityRollNumber}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">{st.email}</td>
                    <td className="px-5 py-4">{st.department}</td>
                    <td className="px-5 py-4 text-xs">
                      Sem {st.semester} ({st.section})
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-emerald-500">
                      {st.problemsSolved}
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-xs">
                      {st.totalSubmissions}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/admin/students/${st.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-600/15 text-purple-400 hover:bg-purple-600 hover:text-white transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View Details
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
