import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Terminal, Code2, Cpu, BarChart3, ShieldCheck, ArrowRight, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function LandingPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  if (user) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard'} replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-navy-900/70 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white shadow">
              <Terminal className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
              CodeTrack
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-navy-800"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
            </button>
            <Link to="/admin/login" className="btn-secondary text-sm py-2">
              Faculty / Admin
            </Link>
            <Link to="/login" className="btn-primary text-sm py-2">
              Student Login
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-400 text-xs font-semibold mb-6">
          <Code2 className="w-4 h-4" />
          College Coding & Problem-Solving Platform
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl leading-tight">
          Practice Algorithms.{' '}
          <span className="bg-gradient-to-r from-blue-500 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
            Compile Live.
          </span>{' '}
          Track Campus Progress.
        </h1>

        <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl">
          CodeTrack empowers college students to solve curated programming problems in C, C++, Java, and Python
          with sandboxed Judge0 execution while giving faculty real-time visibility into student performance.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link to="/register" className="btn-primary px-6 py-3 text-base">
            Student Registration
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/login" className="btn-secondary px-6 py-3 text-base">
            Sign In to Practice
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left">
          <div className="card-surface p-6">
            <div className="w-10 h-10 rounded-lg bg-blue-500/15 text-blue-500 flex items-center justify-center mb-4">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg">Judge0 Online Compiler</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Integrated Monaco code editor supporting C, C++, Java, and Python with custom input testing and automated hidden test case evaluation.
            </p>
          </div>

          <div className="card-surface p-6">
            <div className="w-10 h-10 rounded-lg bg-purple-500/15 text-purple-500 flex items-center justify-center mb-4">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg">Progress & Leaderboard</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Track unique solved problems across Easy, Medium, and Hard difficulties, inspect submission history, and compete on department leaderboards.
            </p>
          </div>

          <div className="card-surface p-6">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/15 text-emerald-500 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg">Faculty Admin Portal</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Manage coding questions and sample/hidden test cases, and look up any student by name, student ID, or university roll number.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
