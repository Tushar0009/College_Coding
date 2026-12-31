import React, { useEffect, useState } from 'react';
import { User, Mail, KeyRound, Save, CheckCircle2, AlertCircle, Lock } from 'lucide-react';
import api, { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export default function StudentProfilePage() {
  const { user, saveSession } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editForm, setEditForm] = useState({
    fullName: '',
    department: '',
    semester: 1,
    section: '',
    profilePictureUrl: '',
  });
  const [emailForm, setEmailForm] = useState({ newEmail: '', currentPassword: '' });
  const [emailCode, setEmailCode] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [emailStep, setEmailStep] = useState(1);

  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    try {
      const res = await api.get('/student/profile');
      setProfile(res.data);
      setEditForm({
        fullName: res.data.fullName || '',
        department: res.data.department || '',
        semester: res.data.semester || 1,
        section: res.data.section || '',
        profilePictureUrl: res.data.profilePictureUrl || '',
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512 * 1024) {
      setError('Profile image must be smaller than 512 KB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setEditForm((prev) => ({ ...prev, profilePictureUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await api.put('/student/profile', {
        ...editForm,
        semester: Number(editForm.semester),
      });
      setProfile(res.data);
      saveSession({ ...user, fullName: res.data.fullName, department: res.data.department, semester: res.data.semester });
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleRequestEmailChange = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await api.post('/student/profile/request-email-change', emailForm);
      setMessage(res.data.message);
      if (res.data.demoVerificationCode) {
        setDemoCode(res.data.demoVerificationCode);
      }
      setEmailStep(2);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleConfirmEmailChange = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await api.post('/student/profile/confirm-email-change', { code: emailCode });
      setProfile(res.data.profile);
      saveSession({ ...user, token: res.data.token, email: res.data.email });
      setMessage('Email verified and updated successfully.');
      setEmailStep(1);
      setEmailForm({ newEmail: '', currentPassword: '' });
      setEmailCode('');
      setDemoCode('');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.put('/auth/change-password', pwdForm);
      setMessage('Password changed successfully.');
      setPwdForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const initials = (profile?.fullName || 'S')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold">Student Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your personal information, email verification, password, and coding stats
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}
      {message && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {message}
        </div>
      )}

      {/* Profile Header & Personal Coding Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-surface p-6 flex flex-col items-center text-center">
          {editForm.profilePictureUrl ? (
            <img
              src={editForm.profilePictureUrl}
              alt={profile.fullName}
              className="w-24 h-24 rounded-full object-cover border-2 border-blue-500 shadow"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow">
              {initials}
            </div>
          )}
          <h2 className="mt-4 font-bold text-xl">{profile.fullName}</h2>
          <p className="text-sm text-slate-500">{profile.email}</p>
          <div className="mt-4 w-full pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs text-left">
            <div className="flex justify-between">
              <span className="text-slate-400 flex items-center gap-1">
                <Lock className="w-3 h-3" /> Roll Number
              </span>
              <span className="font-mono font-semibold">{profile.universityRollNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 flex items-center gap-1">
                <Lock className="w-3 h-3" /> Student ID
              </span>
              <span className="font-mono font-semibold">{profile.studentId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Academic Year</span>
              <span>{profile.academicYear}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Registered On</span>
              <span>{new Date(profile.registeredAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Personal Coding Stats */}
        <div className="card-surface p-6 lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg mb-4">Personal Coding Statistics</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-400">Problems Solved</p>
                <p className="text-2xl font-extrabold text-emerald-500 mt-1">{profile.totalSolved}</p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-400">Total Submissions</p>
                <p className="text-2xl font-extrabold mt-1">{profile.totalSubmissions}</p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-400">Accepted Runs</p>
                <p className="text-2xl font-extrabold text-blue-400 mt-1">{profile.acceptedSubmissions}</p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-emerald-500">Easy Solved</p>
                <p className="text-xl font-bold mt-1">{profile.easySolved}</p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-amber-500">Medium Solved</p>
                <p className="text-xl font-bold mt-1">{profile.mediumSolved}</p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-rose-500">Hard Solved</p>
                <p className="text-xl font-bold mt-1">{profile.hardSolved}</p>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4">
            Note: Role, Student ID, and verified University Roll Number are locked by university administration.
          </p>
        </div>
      </div>

      {/* Edit Profile Details */}
      <div className="card-surface p-6">
        <div className="flex items-center gap-2 mb-4">
          <User className="w-5 h-5 text-blue-500" />
          <h3 className="font-bold text-lg">Update Profile Information</h3>
        </div>
        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              type="text"
              required
              value={editForm.fullName}
              onChange={(e) => setEditForm((p) => ({ ...p, fullName: e.target.value }))}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Department</label>
            <input
              type="text"
              required
              value={editForm.department}
              onChange={(e) => setEditForm((p) => ({ ...p, department: e.target.value }))}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Semester</label>
            <select
              value={editForm.semester}
              onChange={(e) => setEditForm((p) => ({ ...p, semester: e.target.value }))}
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
              value={editForm.section}
              onChange={(e) => setEditForm((p) => ({ ...p, section: e.target.value }))}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Profile Picture URL</label>
            <input
              type="text"
              value={editForm.profilePictureUrl}
              onChange={(e) => setEditForm((p) => ({ ...p, profilePictureUrl: e.target.value }))}
              placeholder="https://... or upload below"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Or Upload Avatar Image (&lt; 512 KB)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="input-field text-xs file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:bg-blue-600 file:text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary">
              <Save className="w-4 h-4" />
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>

      {/* Email Verification & Password */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <div className="flex items-center gap-2 mb-4">
            <Mail className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold text-lg">Update Email (Verified)</h3>
          </div>
          {emailStep === 1 ? (
            <form onSubmit={handleRequestEmailChange} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">New Email Address</label>
                <input
                  type="email"
                  required
                  value={emailForm.newEmail}
                  onChange={(e) => setEmailForm((p) => ({ ...p, newEmail: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={emailForm.currentPassword}
                  onChange={(e) => setEmailForm((p) => ({ ...p, currentPassword: e.target.value }))}
                  className="input-field"
                />
              </div>
              <button type="submit" className="btn-secondary w-full">
                Send Verification Code
              </button>
            </form>
          ) : (
            <form onSubmit={handleConfirmEmailChange} className="space-y-4">
              {demoCode && (
                <div className="p-2.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono">
                  Demo Verification Code: <strong>{demoCode}</strong>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium mb-1">Enter 6-Digit Verification Code</label>
                <input
                  type="text"
                  required
                  value={emailCode}
                  onChange={(e) => setEmailCode(e.target.value)}
                  className="input-field font-mono"
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1">
                  Verify & Update Email
                </button>
                <button type="button" onClick={() => setEmailStep(1)} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center gap-2 mb-4">
            <KeyRound className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-lg">Change Password</h3>
          </div>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Current Password</label>
              <input
                type="password"
                required
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Update Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
