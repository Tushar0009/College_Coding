import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Play,
  Send,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Cpu,
  Terminal,
  Eye,
  RotateCcw,
} from 'lucide-react';
import api, { getErrorMessage } from '../../api/client';
import { useTheme } from '../../context/ThemeContext';
import { DifficultyBadge, StatusBadge, CodeModal } from '../../components/Badges';

const STARTER_TEMPLATES = {
  PYTHON: `# Write your Python solution here\nimport sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Process input and print output\n    print(data)\n\nif __name__ == "__main__":\n    solve()\n`,
  CPP: `#include <iostream>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n\n    // Write your C++ solution here\n\n    return 0;\n}\n`,
  C: `#include <stdio.h>\n\nint main() {\n    // Write your C solution here\n\n    return 0;\n}\n`,
  JAVA: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your Java solution here\n\n    }\n}\n`,
};

const MONACO_LANG = {
  PYTHON: 'python',
  CPP: 'cpp',
  C: 'c',
  JAVA: 'java',
};

export default function ProblemSolvePage() {
  const { id } = useParams();
  const { theme } = useTheme();

  const [problem, setProblem] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [leftTab, setLeftTab] = useState('description');
  const [language, setLanguage] = useState('PYTHON');
  const [codeByLang, setCodeByLang] = useState({ ...STARTER_TEMPLATES });
  const [customInput, setCustomInput] = useState('');
  const [consoleTab, setConsoleTab] = useState('output');
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const loadProblemAndSubmissions = async () => {
    try {
      const [probRes, subRes] = await Promise.all([
        api.get(`/problems/${id}`),
        api.get('/submissions', { params: { problemId: id } }),
      ]);
      setProblem(probRes.data);
      setSubmissions(subRes.data);
      setCustomInput((prev) => prev || probRes.data.sampleInput || '');
    } catch (err) {
      setApiError(getErrorMessage(err, 'Failed to load problem'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setRunResult(null);
    setSubmitResult(null);
    setApiError('');
    loadProblemAndSubmissions();
  }, [id]);

  const handleRunCode = async () => {
    setRunning(true);
    setApiError('');
    setSubmitResult(null);
    setConsoleTab('output');
    try {
      const res = await api.post('/compiler/run', {
        problemId: Number(id),
        language,
        sourceCode: codeByLang[language],
        customInput,
      });
      setRunResult(res.data);
    } catch (err) {
      setApiError(getErrorMessage(err, 'Failed to execute code via Judge0'));
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitSolution = async () => {
    setSubmitting(true);
    setApiError('');
    setRunResult(null);
    setConsoleTab('output');
    try {
      const res = await api.post('/submissions/submit', {
        problemId: Number(id),
        language,
        sourceCode: codeByLang[language],
      });
      setSubmitResult(res.data);
      await loadProblemAndSubmissions();
    } catch (err) {
      setApiError(getErrorMessage(err, 'Submission failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const resetTemplate = () => {
    setCodeByLang((prev) => ({ ...prev, [language]: STARTER_TEMPLATES[language] }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="card-surface p-6 text-rose-500">
        {apiError || 'Problem not found'}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/student/problems"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-navy-800"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold">
                #{problem.id}. {problem.title}
              </h1>
              <DifficultyBadge difficulty={problem.difficulty} />
              {problem.solved && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Solved
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Topic: {problem.topic} • Time Limit: {problem.timeLimitSeconds}s • Memory Limit:{' '}
              {Math.round(problem.memoryLimitKb / 1024)} MB
            </p>
          </div>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left Panel: Description & Submissions */}
        <div className="xl:col-span-5 card-surface flex flex-col xl:h-[calc(100vh-11rem)] overflow-hidden">
          <div className="flex border-b border-slate-200 dark:border-slate-800 px-3 pt-2 gap-1">
            <button
              onClick={() => setLeftTab('description')}
              className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition ${
                leftTab === 'description'
                  ? 'border-blue-500 text-blue-500'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              Description
            </button>
            <button
              onClick={() => setLeftTab('submissions')}
              className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition ${
                leftTab === 'submissions'
                  ? 'border-blue-500 text-blue-500'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              Submissions ({submissions.length})
            </button>
          </div>

          <div className="p-5 overflow-y-auto space-y-5 text-sm leading-relaxed flex-1">
            {leftTab === 'description' ? (
              <>
                <div>
                  <h2 className="font-semibold text-base mb-1.5">Problem Statement</h2>
                  <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                    {problem.description}
                  </p>
                </div>

                {problem.inputFormat && (
                  <div>
                    <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400 mb-1">
                      Input Format
                    </h3>
                    <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                      {problem.inputFormat}
                    </p>
                  </div>
                )}

                {problem.outputFormat && (
                  <div>
                    <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400 mb-1">
                      Output Format
                    </h3>
                    <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                      {problem.outputFormat}
                    </p>
                  </div>
                )}

                {problem.constraints && (
                  <div>
                    <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400 mb-1">
                      Constraints
                    </h3>
                    <pre className="p-3 rounded-lg bg-slate-100 dark:bg-navy-950 font-mono text-xs whitespace-pre-wrap border border-slate-200 dark:border-slate-800">
                      {problem.constraints}
                    </pre>
                  </div>
                )}

                {problem.sampleTestCases?.length > 0 ? (
                  <div className="space-y-3">
                    <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400">
                      Sample Test Cases
                    </h3>
                    {problem.sampleTestCases.map((tc, idx) => (
                      <div
                        key={tc.id || idx}
                        className="p-3.5 rounded-lg bg-slate-100 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-2"
                      >
                        <p className="text-xs font-semibold text-blue-400">Sample #{idx + 1}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <span className="text-[11px] uppercase text-slate-400">Input</span>
                            <pre className="mt-1 p-2 rounded bg-white dark:bg-navy-900 font-mono text-xs whitespace-pre-wrap">
                              {tc.input}
                            </pre>
                          </div>
                          <div>
                            <span className="text-[11px] uppercase text-slate-400">Output</span>
                            <pre className="mt-1 p-2 rounded bg-white dark:bg-navy-900 font-mono text-xs whitespace-pre-wrap">
                              {tc.expectedOutput}
                            </pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  (problem.sampleInput || problem.sampleOutput) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="text-xs uppercase text-slate-400">Sample Input</span>
                        <pre className="mt-1 p-3 rounded-lg bg-slate-100 dark:bg-navy-950 font-mono text-xs whitespace-pre-wrap">
                          {problem.sampleInput}
                        </pre>
                      </div>
                      <div>
                        <span className="text-xs uppercase text-slate-400">Sample Output</span>
                        <pre className="mt-1 p-3 rounded-lg bg-slate-100 dark:bg-navy-950 font-mono text-xs whitespace-pre-wrap">
                          {problem.sampleOutput}
                        </pre>
                      </div>
                    </div>
                  )
                )}

                {problem.explanation && (
                  <div>
                    <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-400 mb-1">
                      Explanation
                    </h3>
                    <p className="whitespace-pre-wrap text-slate-600 dark:text-slate-400">
                      {problem.explanation}
                    </p>
                  </div>
                )}
              </>
            ) : submissions.length === 0 ? (
              <p className="text-center text-slate-500 py-10">
                You have not submitted a solution for this problem yet.
              </p>
            ) : (
              <div className="space-y-3">
                {submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950/60 flex items-center justify-between gap-3"
                  >
                    <div>
                      <StatusBadge status={sub.status} label={sub.statusLabel} />
                      <p className="text-xs text-slate-500 mt-1.5">
                        {sub.language} • {sub.passedTestCases}/{sub.totalTestCases} passed •{' '}
                        {new Date(sub.submittedAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedSubmission(sub)}
                      className="btn-secondary py-1.5 px-3 text-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Monaco Editor + Console */}
        <div className="xl:col-span-7 flex flex-col gap-4 xl:h-[calc(100vh-11rem)]">
          {/* Editor Card */}
          <div className="card-surface flex flex-col flex-1 min-h-[380px] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 dark:bg-navy-950 border border-slate-300 dark:border-slate-700 focus:outline-none"
                >
                  <option value="PYTHON">Python 3</option>
                  <option value="CPP">C++ (GCC)</option>
                  <option value="C">C (GCC)</option>
                  <option value="JAVA">Java (OpenJDK)</option>
                </select>
                <button
                  onClick={resetTemplate}
                  title="Reset starter template"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleRunCode}
                  disabled={running || submitting}
                  className="btn-secondary py-1.5 px-3.5 text-sm"
                >
                  <Play className="w-4 h-4 text-emerald-500" />
                  {running ? 'Running...' : 'Run Code'}
                </button>
                <button
                  onClick={handleSubmitSolution}
                  disabled={running || submitting}
                  className="btn-primary py-1.5 px-4 text-sm"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Evaluating...' : 'Submit Solution'}
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-[300px]">
              <Editor
                height="100%"
                language={MONACO_LANG[language]}
                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                value={codeByLang[language]}
                onChange={(val) =>
                  setCodeByLang((prev) => ({ ...prev, [language]: val ?? '' }))
                }
                options={{
                  fontSize: 14,
                  fontFamily: 'JetBrains Mono, Fira Code, monospace',
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 4,
                }}
              />
            </div>
          </div>

          {/* Bottom Console */}
          <div className="card-surface h-56 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 pt-2 border-b border-slate-200 dark:border-slate-800">
              <div className="flex gap-2">
                <button
                  onClick={() => setConsoleTab('output')}
                  className={`px-3 py-1.5 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
                    consoleTab === 'output'
                      ? 'border-blue-500 text-blue-500'
                      : 'border-transparent text-slate-500'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  Output Console
                </button>
                <button
                  onClick={() => setConsoleTab('input')}
                  className={`px-3 py-1.5 text-xs font-semibold border-b-2 transition ${
                    consoleTab === 'input'
                      ? 'border-blue-500 text-blue-500'
                      : 'border-transparent text-slate-500'
                  }`}
                >
                  Custom Input (stdin)
                </button>
              </div>

              {(runResult || submitResult) && (
                <div className="flex items-center gap-3 text-xs text-slate-400 pb-1">
                  {(runResult?.executionTime != null || submitResult?.executionTime != null) && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {runResult?.executionTime ?? submitResult?.executionTime}s
                    </span>
                  )}
                  {(runResult?.memoryUsed != null || submitResult?.memoryUsed != null) && (
                    <span className="flex items-center gap-1">
                      <Cpu className="w-3.5 h-3.5" />
                      {runResult?.memoryUsed ?? submitResult?.memoryUsed} KB
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 flex-1 overflow-y-auto text-xs font-mono">
              {consoleTab === 'input' ? (
                <textarea
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="Enter custom input for Run Code..."
                  className="w-full h-full bg-transparent resize-none focus:outline-none text-slate-800 dark:text-slate-200"
                />
              ) : apiError ? (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 whitespace-pre-wrap">
                  {apiError}
                </div>
              ) : submitResult ? (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <StatusBadge status={submitResult.status} label={submitResult.statusLabel} />
                    <span className="text-slate-400">
                      Passed {submitResult.passedTestCases} / {submitResult.totalTestCases} test cases
                    </span>
                  </div>
                  {submitResult.errorMessage ? (
                    <pre className="p-2.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 whitespace-pre-wrap">
                      {submitResult.errorMessage}
                    </pre>
                  ) : (
                    <p className="text-emerald-400">
                      All sample and hidden test cases passed! Your progress has been recorded.
                    </p>
                  )}
                </div>
              ) : runResult ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-bold ${
                        runResult.success ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      Status: {runResult.status}
                    </span>
                  </div>
                  {runResult.compileOutput && (
                    <pre className="p-2.5 rounded bg-orange-500/10 border border-orange-500/20 text-orange-400 whitespace-pre-wrap">
                      {runResult.compileOutput}
                    </pre>
                  )}
                  {runResult.stderr && (
                    <pre className="p-2.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 whitespace-pre-wrap">
                      {runResult.stderr}
                    </pre>
                  )}
                  {runResult.stdout && (
                    <div>
                      <span className="text-slate-400 block mb-1">Standard Output:</span>
                      <pre className="p-2.5 rounded bg-slate-100 dark:bg-navy-950 text-slate-900 dark:text-slate-100 whitespace-pre-wrap">
                        {runResult.stdout}
                      </pre>
                    </div>
                  )}
                  {!runResult.stdout && !runResult.stderr && !runResult.compileOutput && (
                    <p className="text-slate-500">(Program produced no output)</p>
                  )}
                </div>
              ) : (
                <p className="text-slate-500">
                  Click "Run Code" to test with custom input or "Submit Solution" to evaluate against all test cases.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <CodeModal submission={selectedSubmission} onClose={() => setSelectedSubmission(null)} />
    </div>
  );
}
