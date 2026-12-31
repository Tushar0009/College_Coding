import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Terminal, LogIn, AlertCircle } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function StudentLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { saveSession } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      saveSession(res.data);
      navigate('/student/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-navy-950 px-4 py-12">
      <div className="w-full max-w-md card-surface p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <Link to="/" className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white shadow mb-3">
            <Terminal className="w-6 h-6" />
          </Link>
          <h1 className="text-2xl font-bold">Student Sign In</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Sign in to your CodeTrack student account
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">College Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@codetrack.edu"
              className="input-field"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium">Password</label>
              <Link to="/forgot-password" className="text-xs text-blue-500 hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            <LogIn className="w-4 h-4" />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 text-center space-y-2 text-sm">
          <p className="text-slate-500 dark:text-slate-400">
            New student?{' '}
            <Link to="/register" className="text-blue-500 font-semibold hover:underline">
              Create an account
            </Link>
          </p>
          <p className="text-xs text-slate-400">
            Faculty or Admin?{' '}
            <Link to="/admin/login" className="text-purple-400 hover:underline">
              Go to Admin Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
