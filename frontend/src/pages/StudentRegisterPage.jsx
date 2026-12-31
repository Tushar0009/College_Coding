import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Terminal, UserPlus, AlertCircle } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function StudentRegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    universityRollNumber: '',
    studentId: '',
    department: 'Computer Science',
    semester: 1,
    section: 'A',
    academicYear: '2026-2027',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { saveSession } = useAuth();
  const navigate = useNavigate();

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { ...form, semester: Number(form.semester) };
      const res = await api.post('/auth/register', payload);
      saveSession(res.data);
      navigate('/student/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-navy-950 px-4 py-10">
      <div className="w-full max-w-2xl card-surface p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <Link to="/" className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white shadow mb-3">
            <Terminal className="w-6 h-6" />
          </Link>
          <h1 className="text-2xl font-bold">Student Registration</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Register with your university roll number and college details
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={handleChange('fullName')}
              placeholder="e.g., Aarav Sharma"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">College Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={handleChange('email')}
              placeholder="name@college.edu"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={handleChange('password')}
              placeholder="Min 6 characters"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">University Roll Number</label>
            <input
              type="text"
              required
              value={form.universityRollNumber}
              onChange={handleChange('universityRollNumber')}
              placeholder="e.g., CS2026045"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Student ID</label>
            <input
              type="text"
              required
              value={form.studentId}
              onChange={handleChange('studentId')}
              placeholder="e.g., STU-1045"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Department / Branch</label>
            <select
              value={form.department}
              onChange={handleChange('department')}
              className="input-field"
            >
              <option value="Computer Science">Computer Science</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Electronics">Electronics</option>
              <option value="Electrical">Electrical</option>
              <option value="Mechanical">Mechanical</option>
              <option value="Civil">Civil</option>
              <option value="AIML">AIML</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Semester</label>
            <select
              value={form.semester}
              onChange={handleChange('semester')}
              className="input-field"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Section</label>
            <input
              type="text"
              required
              value={form.section}
              onChange={handleChange('section')}
              placeholder="e.g., A"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Academic Year</label>
            <input
              type="text"
              required
              value={form.academicYear}
              onChange={handleChange('academicYear')}
              placeholder="e.g., 2026-2027"
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2 pt-2">
            <button type="submit" disabled={loading} className="btn-primary w-full">
              <UserPlus className="w-4 h-4" />
              {loading ? 'Creating Account...' : 'Register as Student'}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="text-blue-500 font-semibold hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
