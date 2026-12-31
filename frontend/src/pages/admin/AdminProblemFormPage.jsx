import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Save, AlertCircle } from 'lucide-react';
import api, { getErrorMessage } from '../../api/client';

const TOPICS = [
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

export default function AdminProblemFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    difficulty: 'EASY',
    topic: 'Arrays',
    inputFormat: '',
    outputFormat: '',
    constraints: '',
    sampleInput: '',
    sampleOutput: '',
    explanation: '',
    timeLimitSeconds: 2.0,
    memoryLimitKb: 128000,
    active: true,
  });

  const [testCases, setTestCases] = useState([
    { input: '', expectedOutput: '', sample: true, orderIndex: 1 },
  ]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/admin/problems/${id}`)
      .then((res) => {
        const d = res.data;
        setForm({
          title: d.title || '',
          description: d.description || '',
          difficulty: d.difficulty || 'EASY',
          topic: d.topic || 'Arrays',
          inputFormat: d.inputFormat || '',
          outputFormat: d.outputFormat || '',
          constraints: d.constraints || '',
          sampleInput: d.sampleInput || '',
          sampleOutput: d.sampleOutput || '',
          explanation: d.explanation || '',
          timeLimitSeconds: d.timeLimitSeconds || 2.0,
          memoryLimitKb: d.memoryLimitKb || 128000,
          active: d.active ?? true,
        });
        setTestCases(
          d.testCases?.length
            ? d.testCases
            : [{ input: '', expectedOutput: '', sample: true, orderIndex: 1 }]
        );
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const addTestCaseRow = () => {
    setTestCases((prev) => [
      ...prev,
      { input: '', expectedOutput: '', sample: false, orderIndex: prev.length + 1 },
    ]);
  };

  const updateTestCaseRow = (idx, field, value) => {
    setTestCases((prev) =>
      prev.map((tc, i) => (i === idx ? { ...tc, [field]: value } : tc))
    );
  };

  const removeTestCaseRow = (idx) => {
    setTestCases((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const validTestCases = testCases
      .filter((tc) => tc.input.trim() !== '' || tc.expectedOutput.trim() !== '')
      .map((tc, i) => ({
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        sample: Boolean(tc.sample),
        orderIndex: i + 1,
      }));

    if (validTestCases.length === 0) {
      setError('Please provide at least one test case with expected output.');
      setSaving(false);
      return;
    }

    const payload = {
      ...form,
      timeLimitSeconds: Number(form.timeLimitSeconds),
      memoryLimitKb: Number(form.memoryLimitKb),
      testCases: validTestCases,
    };

    try {
      if (isEdit) {
        await api.put(`/admin/problems/${id}`, payload);
      } else {
        await api.post('/admin/problems', payload);
      }
      navigate('/admin/problems');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link
          to="/admin/problems"
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-navy-800"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">
            {isEdit ? `Edit Problem #${id}` : 'Add New Coding Problem'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Configure problem metadata, constraints, and sample/hidden test cases
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card-surface p-6 space-y-4">
          <h2 className="font-bold text-lg">Problem Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Problem Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Two Sum Sorted Array"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Difficulty *</label>
              <select
                value={form.difficulty}
                onChange={(e) => setForm((p) => ({ ...p, difficulty: e.target.value }))}
                className="input-field"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Topic / Category *</label>
              <select
                value={form.topic}
                onChange={(e) => setForm((p) => ({ ...p, topic: e.target.value }))}
                className="input-field"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Time Limit (seconds)</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={form.timeLimitSeconds}
                onChange={(e) => setForm((p) => ({ ...p, timeLimitSeconds: e.target.value }))}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Memory Limit (KB)</label>
              <input
                type="number"
                min="16000"
                step="1000"
                value={form.memoryLimitKb}
                onChange={(e) => setForm((p) => ({ ...p, memoryLimitKb: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Problem Description *</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Input Format</label>
              <textarea
                rows={3}
                value={form.inputFormat}
                onChange={(e) => setForm((p) => ({ ...p, inputFormat: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Output Format</label>
              <textarea
                rows={3}
                value={form.outputFormat}
                onChange={(e) => setForm((p) => ({ ...p, outputFormat: e.target.value }))}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Constraints</label>
            <textarea
              rows={2}
              value={form.constraints}
              onChange={(e) => setForm((p) => ({ ...p, constraints: e.target.value }))}
              placeholder="1 <= N <= 10^5"
              className="input-field font-mono text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Sample Input</label>
              <textarea
                rows={3}
                value={form.sampleInput}
                onChange={(e) => setForm((p) => ({ ...p, sampleInput: e.target.value }))}
                className="input-field font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Sample Output</label>
              <textarea
                rows={3}
                value={form.sampleOutput}
                onChange={(e) => setForm((p) => ({ ...p, sampleOutput: e.target.value }))}
                className="input-field font-mono text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Explanation</label>
            <textarea
              rows={2}
              value={form.explanation}
              onChange={(e) => setForm((p) => ({ ...p, explanation: e.target.value }))}
              className="input-field"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
              className="rounded border-slate-700"
            />
            Problem is active and visible to students
          </label>
        </div>

        {/* Test Cases Section */}
        <div className="card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-lg">Test Cases Management</h2>
              <p className="text-xs text-slate-500">
                Sample test cases are visible to students; hidden test cases are kept strictly server-side.
              </p>
            </div>
            <button type="button" onClick={addTestCaseRow} className="btn-secondary text-xs py-2">
              <Plus className="w-4 h-4" />
              Add Test Case
            </button>
          </div>

          <div className="space-y-4">
            {testCases.map((tc, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950/50 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                    Test Case #{idx + 1}
                  </span>
                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={tc.sample}
                        onChange={(e) => updateTestCaseRow(idx, 'sample', e.target.checked)}
                      />
                      <span>{tc.sample ? 'Sample (Visible)' : 'Hidden'}</span>
                    </label>
                    {testCases.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTestCaseRow(idx)}
                        className="text-rose-500 hover:text-rose-400 p-1"
                        title="Remove test case"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Input (stdin)</label>
                    <textarea
                      rows={3}
                      required
                      value={tc.input}
                      onChange={(e) => updateTestCaseRow(idx, 'input', e.target.value)}
                      className="input-field font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Expected Output (stdout)</label>
                    <textarea
                      rows={3}
                      required
                      value={tc.expectedOutput}
                      onChange={(e) => updateTestCaseRow(idx, 'expectedOutput', e.target.value)}
                      className="input-field font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary px-6">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : isEdit ? 'Update Problem' : 'Create Problem'}
          </button>
          <Link to="/admin/problems" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
