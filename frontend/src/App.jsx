import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import LandingPage from './pages/LandingPage';
import StudentLoginPage from './pages/StudentLoginPage';
import StudentRegisterPage from './pages/StudentRegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import AdminLoginPage from './pages/AdminLoginPage';

import StudentDashboard from './pages/student/StudentDashboard';
import ProblemLibraryPage from './pages/student/ProblemLibraryPage';
import ProblemSolvePage from './pages/student/ProblemSolvePage';
import SubmissionHistoryPage from './pages/student/SubmissionHistoryPage';
import LeaderboardPage from './pages/student/LeaderboardPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProblemsPage from './pages/admin/AdminProblemsPage';
import AdminProblemFormPage from './pages/admin/AdminProblemFormPage';
import AdminStudentsPage from './pages/admin/AdminStudentsPage';
import AdminStudentDetailPage from './pages/admin/AdminStudentDetailPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<StudentLoginPage />} />
            <Route path="/register" element={<StudentRegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Student Portal */}
            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute role="STUDENT">
                  <Layout>
                    <StudentDashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/problems"
              element={
                <ProtectedRoute role="STUDENT">
                  <Layout>
                    <ProblemLibraryPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/problems/:id"
              element={
                <ProtectedRoute role="STUDENT">
                  <Layout>
                    <ProblemSolvePage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/submissions"
              element={
                <ProtectedRoute role="STUDENT">
                  <Layout>
                    <SubmissionHistoryPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/leaderboard"
              element={
                <ProtectedRoute role="STUDENT">
                  <Layout>
                    <LeaderboardPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/profile"
              element={
                <ProtectedRoute role="STUDENT">
                  <Layout>
                    <StudentProfilePage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            {/* Admin Portal */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute role="ADMIN">
                  <Layout>
                    <AdminDashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/students"
              element={
                <ProtectedRoute role="ADMIN">
                  <Layout>
                    <AdminStudentsPage title="Manage Students" />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/performance"
              element={
                <ProtectedRoute role="ADMIN">
                  <Layout>
                    <AdminStudentsPage title="Student Performance Tracker" />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/students/:id"
              element={
                <ProtectedRoute role="ADMIN">
                  <Layout>
                    <AdminStudentDetailPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/problems"
              element={
                <ProtectedRoute role="ADMIN">
                  <Layout>
                    <AdminProblemsPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/problems/new"
              element={
                <ProtectedRoute role="ADMIN">
                  <Layout>
                    <AdminProblemFormPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/problems/:id/edit"
              element={
                <ProtectedRoute role="ADMIN">
                  <Layout>
                    <AdminProblemFormPage />
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/leaderboard"
              element={
                <ProtectedRoute role="ADMIN">
                  <Layout>
                    <LeaderboardPage />
                  </Layout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
