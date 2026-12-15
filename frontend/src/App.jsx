import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  FlaskConical,
  Loader2,
  Rocket,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import Header from './components/Header';
import ResumeDropzone from './components/ResumeDropzone';
import ScoreGauge from './components/ScoreGauge';
import SkillGapMatrix from './components/SkillGapMatrix';
import BulletRewrites from './components/BulletRewrites';
import EmptyAnalysisState from './components/EmptyAnalysisState';
import ErrorBanner from './components/ErrorBanner';
import PipelineView from './components/PipelineView';
import CompareView from './components/CompareView';
import CareerPathsView from './components/CareerPathsView';
import ResumeBuilder from './components/ResumeBuilder';
import AuthPage from './components/AuthPage';
import AccountModal from './components/AccountModal';
import {
  analyzeResume,
  checkHealth,
  clearScreenings,
  deleteScreening,
  fetchCurrentUser,
  fetchScreenings,
  logoutUser,
  saveScreening,
  setUnauthorizedHandler,
  toggleScreeningShortlist,
} from './services/api';
import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
} from './utils/authStorage';
import {
  DEMO_ANALYSIS_RESULT,
  ROLE_PRESET_CHIPS,
  SAMPLE_JOB_DESCRIPTION,
  SAMPLE_PIPELINE_RECORDS,
  createSampleResumeFile,
} from './data/sampleData';
import {
  computeDashboardKpis,
  downloadAnalysisReportJson,
  extractJobTitleFromJd,
  loadScreeningHistory,
  saveScreeningHistory,
} from './utils/storage';

const THEME_STORAGE_KEY = 'kryteria_theme_v1';

const ANALYSIS_STAGES = [
  'Extracting PDF text...',
  'Evaluating ATS alignment...',
  'Generating bullet rewrites...',
];

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);

  const [authSession, setAuthSession] = useState(() => loadAuthSession());
  const [authChecked, setAuthChecked] = useState(() => {
    const initial = loadAuthSession();
    return !initial || Boolean(initial.isOfflineDemo);
  });
  const [authNotice, setAuthNotice] = useState('');
  const [accountModalOpen, setAccountModalOpen] = useState(false);

  const [activeView, setActiveView] = useState('studio');
  const [activePresetId, setActivePresetId] = useState(null);
  const [builderTargetRole, setBuilderTargetRole] = useState('');

  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  const currentUserId = authSession?.user?.id || null;
  const isBackendSession = Boolean(authSession && !authSession.isOfflineDemo);

  const [history, setHistory] = useState(() =>
    currentUserId ? loadScreeningHistory(currentUserId) : []
  );
  const [activeRecordId, setActiveRecordId] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [resultFromDemo, setResultFromDemo] = useState(false);

  const [healthState, setHealthState] = useState({
    status: 'checking',
    model: 'gemini-2.5-flash',
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures in restricted modes
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const resetSessionWorkspace = useCallback(() => {
    setActiveView('studio');
    setAccountModalOpen(false);
    setResumeFile(null);
    setJobDescription('');
    setActivePresetId(null);
    setIsDemoMode(false);
    setAnalysisResult(null);
    setActiveRecordId(null);
    setResultFromDemo(false);
    setErrorMessage('');
  }, []);

  const handleSignOut = useCallback(
    (notice = '') => {
      logoutUser();
      clearAuthSession();
      setAuthSession(null);
      setHistory([]);
      resetSessionWorkspace();
      setAuthNotice(typeof notice === 'string' ? notice : '');
    },
    [resetSessionWorkspace]
  );

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      handleSignOut(message || 'Your session expired. Please sign in again.');
    });
    return () => setUnauthorizedHandler(null);
  }, [handleSignOut]);

  useEffect(() => {
    let cancelled = false;
    const saved = loadAuthSession();
    if (!saved || saved.isOfflineDemo) {
      setAuthChecked(true);
      return undefined;
    }

    fetchCurrentUser()
      .then((freshUser) => {
        if (cancelled) return;
        const nextSession = { ...saved, user: freshUser };
        saveAuthSession(nextSession, saved.rememberMe !== false);
        setAuthSession(nextSession);
      })
      .catch(() => {
        // 401 is handled by interceptor; keep local session if backend is offline
      })
      .finally(() => {
        if (!cancelled) setAuthChecked(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!currentUserId) {
      setHistory([]);
      return;
    }
    const localRecords = loadScreeningHistory(currentUserId);
    setHistory(localRecords);

    if (!isBackendSession) {
      return;
    }

    let cancelled = false;
    fetchScreenings()
      .then((remoteRecords) => {
        if (!cancelled && Array.isArray(remoteRecords)) {
          setHistory(remoteRecords);
          saveScreeningHistory(remoteRecords, currentUserId);
        }
      })
      .catch(() => {
        // Keep local cache if backend is unreachable
      });

    return () => {
      cancelled = true;
    };
  }, [currentUserId, isBackendSession]);

  useEffect(() => {
    if (currentUserId) {
      saveScreeningHistory(history, currentUserId);
    }
  }, [history, currentUserId]);

  const handleAuthenticated = (session, rememberMe = true) => {
    saveAuthSession(session, rememberMe);
    setAuthSession(session);
    setAuthChecked(true);
    setAuthNotice('');
    resetSessionWorkspace();
  };

  useEffect(() => {
    if (!isAnalyzing) {
      setStageIndex(0);
      return;
    }
    const timer = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % ANALYSIS_STAGES.length);
    }, 1050);
    return () => clearInterval(timer);
  }, [isAnalyzing]);

  const refreshHealth = useCallback(async () => {
    setHealthState((prev) => ({ ...prev, status: 'checking' }));
    try {
      const data = await checkHealth();
      setHealthState({
        status: data?.status === 'UP' ? 'online' : 'offline',
        model: data?.model || 'gemini-2.5-flash',
      });
    } catch {
      setHealthState((prev) => ({ ...prev, status: 'offline' }));
    }
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  const kpis = useMemo(
    () => computeDashboardKpis(history, analysisResult),
    [history, analysisResult]
  );

  const activeRecord = useMemo(
    () => history.find((item) => item.id === activeRecordId) || null,
    [history, activeRecordId]
  );

  const handleFileSelect = (file) => {
    setErrorMessage('');
    setResumeFile(file);
    setIsDemoMode(false);
  };

  const handleFileRemove = () => {
    setResumeFile(null);
    setIsDemoMode(false);
  };

  const handleLoadSampleDemo = () => {
    setErrorMessage('');
    setJobDescription(SAMPLE_JOB_DESCRIPTION);
    setActivePresetId('fullstack-react-java');
    setResumeFile(createSampleResumeFile());
    setIsDemoMode(true);
  };

  const handleSelectPresetChip = (preset) => {
    setErrorMessage('');
    setJobDescription(preset.description);
    setActivePresetId(preset.id);
  };

  const handleResetWorkspace = () => {
    setErrorMessage('');
    setResumeFile(null);
    setJobDescription('');
    setActivePresetId(null);
    setIsDemoMode(false);
    setAnalysisResult(null);
    setActiveRecordId(null);
    setResultFromDemo(false);
  };

  const handleToggleShortlist = (recordId) => {
    setHistory((prev) =>
      prev.map((item) =>
        item.id === recordId ? { ...item, shortlisted: !item.shortlisted } : item
      )
    );
    if (isBackendSession) {
      toggleScreeningShortlist(recordId).catch(() => {});
    }
  };

  const handleDeleteRecord = (recordId) => {
    setHistory((prev) => prev.filter((item) => item.id !== recordId));
    if (activeRecordId === recordId) {
      setActiveRecordId(null);
    }
    if (isBackendSession) {
      deleteScreening(recordId).catch(() => {});
    }
  };

  const handleSeedSamples = () => {
    const existingIds = new Set(history.map((r) => r.id));
    const newOnes = SAMPLE_PIPELINE_RECORDS.filter((sample) => !existingIds.has(sample.id));
    if (newOnes.length === 0) return;

    setHistory((prev) => {
      const prevIds = new Set(prev.map((r) => r.id));
      const unique = newOnes.filter((sample) => !prevIds.has(sample.id));
      return [...unique, ...prev];
    });

    if (isBackendSession) {
      newOnes.forEach((sample) => {
        saveScreening(sample).catch(() => {});
      });
    }
  };

  const handleInspectRecord = (record) => {
    setErrorMessage('');
    setAnalysisResult(record.analysis);
    setActiveRecordId(record.id);
    setResultFromDemo(Boolean(record.isDemo));
    if (record.jobDescription) {
      setJobDescription(record.jobDescription);
      setActivePresetId(null);
    }
    setActiveView('studio');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!resumeFile) {
      setErrorMessage('Please upload a candidate resume PDF before running analysis.');
      return;
    }

    const trimmedJd = jobDescription.trim();
    if (trimmedJd.length < 20) {
      setErrorMessage('Please enter a Job Description of at least 20 characters.');
      return;
    }

    setIsAnalyzing(true);
    try {
      let result;
      let usedDemo = false;

      if (isDemoMode) {
        await new Promise((resolve) => setTimeout(resolve, 1100));
        result = DEMO_ANALYSIS_RESULT;
        usedDemo = true;
      } else {
        result = await analyzeResume(resumeFile, trimmedJd);
      }

      const newRecord = {
        id: `scr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        fileName: resumeFile.name,
        jobTitle: extractJobTitleFromJd(trimmedJd),
        jobDescription: trimmedJd,
        isDemo: usedDemo,
        shortlisted: false,
        analysis: result,
      };

      setHistory((prev) => [newRecord, ...prev]);
      setActiveRecordId(newRecord.id);
      setAnalysisResult(result);
      setResultFromDemo(usedDemo);

      if (isBackendSession) {
        saveScreening(newRecord).catch(() => {});
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to complete ATS analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const wordCount = useMemo(() => {
    const trimmed = jobDescription.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [jobDescription]);

  if (!authChecked) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFB] text-zinc-700 dark:bg-[#09090B] dark:text-zinc-200">
        <div className="bento-card flex items-center gap-3 px-6 py-4">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
          <span className="text-sm font-semibold">Verifying your Kryteria session...</span>
        </div>
      </div>
    );
  }

  if (!authSession) {
    return (
      <AuthPage
        healthState={healthState}
        onRecheckHealth={refreshHealth}
        onAuthenticated={handleAuthenticated}
        authNotice={authNotice}
        onDismissNotice={() => setAuthNotice('')}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-[#FAFAFB] text-zinc-900 transition-colors duration-200 dark:bg-[#09090B] dark:text-zinc-100">
      {/* Subtle Top Radial Indigo/Violet Ambient Mesh Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[500px] bg-[radial-gradient(ellipse_80%_50%_at_50%_-15%,rgba(99,102,241,0.10),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-15%,rgba(99,102,241,0.20),rgba(139,92,246,0.08)_45%,transparent)]"
      />

      <div className="relative z-10 flex min-h-screen flex-col pt-3">
        <Header
          activeView={activeView}
          onSelectView={setActiveView}
          historyCount={history.length}
          isDemoMode={isDemoMode}
          healthState={healthState}
          onRecheckHealth={refreshHealth}
          theme={theme}
          onToggleTheme={toggleTheme}
          currentUser={authSession.user}
          isOfflineDemo={Boolean(authSession.isOfflineDemo)}
          onOpenAccount={() => setAccountModalOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeView === 'studio' && (
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-10">
              {/* Left Column — Input Bento Card (40% width on desktop) */}
              <div className="no-print lg:col-span-4">
                <form onSubmit={handleSubmit} className="bento-card p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                        Input Studio
                      </span>
                      <h1 className="mt-0.5 text-base font-bold tracking-tight text-zinc-900 dark:text-white">
                        ATS Resume Screener
                      </h1>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {(resumeFile || jobDescription || analysisResult) && (
                        <button
                          type="button"
                          onClick={handleResetWorkspace}
                          disabled={isAnalyzing}
                          title="Reset workspace"
                          aria-label="Reset workspace"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200/80 bg-zinc-50 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-50 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleLoadSampleDemo}
                        disabled={isAnalyzing}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-500/15 disabled:opacity-50 dark:text-indigo-300"
                      >
                        <FlaskConical className="h-3.5 w-3.5" />
                        <span>Sample Demo</span>
                      </button>
                    </div>
                  </div>

                  {isDemoMode && (
                    <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-2.5 text-xs text-indigo-700 dark:text-indigo-200">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-500 dark:text-indigo-300" />
                        <span>
                          <strong>Demo Mode:</strong> Simulated ATS output enabled.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsDemoMode(false)}
                        className="shrink-0 font-mono text-[11px] font-semibold underline hover:opacity-80"
                      >
                        Use Live API
                      </button>
                    </div>
                  )}

                  <div className="space-y-5">
                    <ResumeDropzone
                      file={resumeFile}
                      onFileSelect={handleFileSelect}
                      onFileRemove={handleFileRemove}
                      onValidationError={setErrorMessage}
                      disabled={isAnalyzing}
                      isAnalyzing={isAnalyzing}
                    />

                    {/* Job Description Composer */}
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <label
                          htmlFor="job-description"
                          className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                        >
                          Job Description
                        </label>
                        <span className="font-mono text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                          {wordCount}w · {jobDescription.length.toLocaleString()}c
                        </span>
                      </div>

                      {/* 3 Quick-Fill Role Preset Chips */}
                      <div className="mb-2.5 flex flex-wrap gap-1.5">
                        {ROLE_PRESET_CHIPS.map((preset) => {
                          const isSelected = activePresetId === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              disabled={isAnalyzing}
                              onClick={() => handleSelectPresetChip(preset)}
                              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition disabled:opacity-50 ${
                                isSelected
                                  ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                                  : 'border-zinc-200/80 bg-zinc-100/70 text-zinc-600 hover:border-indigo-400/50 hover:text-indigo-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>

                      <textarea
                        id="job-description"
                        rows={10}
                        value={jobDescription}
                        onChange={(e) => {
                          setJobDescription(e.target.value);
                          setActivePresetId(null);
                          if (errorMessage) setErrorMessage('');
                        }}
                        disabled={isAnalyzing}
                        placeholder="Paste target role requirements, tech stack, and seniority criteria..."
                        className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50/70 px-3.5 py-3 text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60 dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-indigo-400/70 dark:focus:bg-zinc-950"
                      />
                    </div>

                    <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage('')} />

                    <button
                      type="submit"
                      disabled={isAnalyzing}
                      className="cta-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(99,102,241,0.55)] transition hover:opacity-95 focus:outline-none focus:ring-4 focus:ring-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="font-mono text-xs">{ANALYSIS_STAGES[stageIndex]}</span>
                        </>
                      ) : (
                        <>
                          <Rocket className="h-4 w-4" />
                          <span>Run Kryteria Analysis</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column — Results Bento Dashboard (60% width on desktop) */}
              <div className="lg:col-span-6">
                {isAnalyzing ? (
                  <div className="space-y-5">
                    <div className="bento-card animate-pulse p-6">
                      <div className="flex flex-col items-center gap-6 sm:flex-row">
                        <div className="h-36 w-36 shrink-0 rounded-full bg-zinc-200 dark:bg-white/[0.07]" />
                        <div className="w-full flex-1 space-y-3">
                          <div className="h-5 w-40 rounded-full bg-zinc-200 dark:bg-white/[0.08]" />
                          <div className="h-4 w-full rounded bg-zinc-200/80 dark:bg-white/[0.06]" />
                          <div className="h-4 w-5/6 rounded bg-zinc-200/60 dark:bg-white/[0.05]" />
                        </div>
                      </div>
                      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="h-14 rounded-xl bg-zinc-100 dark:bg-white/[0.04]" />
                        <div className="h-14 rounded-xl bg-zinc-100 dark:bg-white/[0.04]" />
                        <div className="h-14 rounded-xl bg-zinc-100 dark:bg-white/[0.04]" />
                      </div>
                    </div>
                    <div className="bento-card h-52 animate-pulse p-6" />
                    <div className="bento-card h-56 animate-pulse p-6" />
                  </div>
                ) : analysisResult ? (
                  <div className="space-y-5">
                    <ScoreGauge
                      analysisResult={analysisResult}
                      isDemoResult={resultFromDemo}
                      shortlisted={Boolean(activeRecord?.shortlisted)}
                      onToggleShortlist={
                        activeRecord ? () => handleToggleShortlist(activeRecord.id) : undefined
                      }
                      onExportJson={() =>
                        downloadAnalysisReportJson(
                          activeRecord || {
                            fileName: resumeFile?.name || 'resume.pdf',
                            jobTitle: extractJobTitleFromJd(jobDescription),
                            analysis: analysisResult,
                          }
                        )
                      }
                      onPrintReport={() => window.print()}
                    />
                    <SkillGapMatrix
                      matchingSkills={analysisResult.matchingSkills}
                      missingSkills={analysisResult.missingSkills}
                    />
                    <BulletRewrites suggestions={analysisResult.bulletRewriteSuggestions} />

                    {/* Compact #1 Recommended Career Path Preview */}
                    {analysisResult.careerSuggestions?.length > 0 && (
                      <section className="bento-card p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                              <Compass className="h-4 w-4" />
                            </span>
                            <div>
                              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                                #1 AI Career Path Match
                              </span>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                                  {analysisResult.careerSuggestions[0].roleTitle}
                                </h3>
                                <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                                  {analysisResult.careerSuggestions[0].fitPercentage}% Fit
                                </span>
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setActiveView('careers')}
                            className="no-print inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/80 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-indigo-400/50 hover:text-indigo-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
                          >
                            <span>View all 3 paths</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="mt-2.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                          {analysisResult.careerSuggestions[0].reasoning}
                        </p>

                        {analysisResult.careerSuggestions[0].nextSkillsToLearn?.length > 0 && (
                          <div className="mt-3 flex flex-wrap items-center gap-1.5">
                            <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                              Unlock:
                            </span>
                            {analysisResult.careerSuggestions[0].nextSkillsToLearn.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-md border border-violet-500/20 bg-violet-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-violet-700 dark:text-violet-300"
                              >
                                + {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </section>
                    )}
                  </div>
                ) : (
                  <EmptyAnalysisState onLoadDemo={handleLoadSampleDemo} />
                )}
              </div>
            </div>
          )}

          {activeView === 'pipeline' && (
            <PipelineView
              records={history}
              kpis={kpis}
              onInspectRecord={handleInspectRecord}
              onToggleShortlist={handleToggleShortlist}
              onDeleteRecord={handleDeleteRecord}
              onClearAll={() => {
                setHistory([]);
                setActiveRecordId(null);
                if (isBackendSession) {
                  clearScreenings().catch(() => {});
                }
              }}
              onSeedSamples={handleSeedSamples}
              onGoToStudio={() => setActiveView('studio')}
            />
          )}

          {activeView === 'compare' && (
            <CompareView
              records={history}
              isBackendSession={isBackendSession}
              onSeedSamples={handleSeedSamples}
              onGoToStudio={() => setActiveView('studio')}
            />
          )}

          {activeView === 'careers' && (
            <CareerPathsView
              analysisResult={analysisResult}
              records={history}
              onSelectRecord={(record) => {
                setAnalysisResult(record.analysis);
                setActiveRecordId(record.id);
              }}
              onTailorResumeForRole={(roleTitle) => {
                setBuilderTargetRole(roleTitle);
                setActiveView('builder');
              }}
              onRunSampleDemo={() => {
                handleLoadSampleDemo();
                setAnalysisResult(DEMO_ANALYSIS_RESULT);
                setResultFromDemo(true);
              }}
              onGoToAnalyzer={() => setActiveView('studio')}
            />
          )}

          {activeView === 'builder' && (
            <ResumeBuilder
              analysisResult={analysisResult}
              latestRecord={activeRecord || history[0] || null}
              targetRoleHint={builderTargetRole}
              isOfflineDemo={!isBackendSession}
            />
          )}
        </main>
      </div>

      <AccountModal
        user={authSession.user}
        isOfflineDemo={Boolean(authSession.isOfflineDemo)}
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        onSignOut={() => handleSignOut()}
      />
    </div>
  );
}
