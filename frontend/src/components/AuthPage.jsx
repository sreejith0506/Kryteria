import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FlaskConical,
  Lock,
  Mail,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  User,
  UserCheck,
} from 'lucide-react';
import KryteriaLogo from './KryteriaLogo';
import { loginDemoUser, loginUser, registerUser } from '../services/api';
import { OFFLINE_DEMO_USER } from '../utils/authStorage';

const ROLE_OPTIONS = [
  'Technical Recruiter',
  'Hiring Manager',
  'Talent Acquisition Lead',
  'Engineering Manager',
  'Candidate / Job Seeker',
];

function evaluatePasswordStrength(password) {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    numberOrSymbol: /[\d\W_]/.test(password),
    lowercase: /[a-z]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;
  const label =
    score <= 1 ? 'Weak' : score === 2 ? 'Fair' : score === 3 ? 'Good' : 'Strong';
  return { checks, score, label };
}

export default function AuthPage({
  healthState,
  onRecheckHealth,
  onAuthenticated,
  authNotice,
  onDismissNotice,
  theme = 'dark',
  onToggleTheme,
}) {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [fullName, setFullName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState(ROLE_OPTIONS[0]);
  const [registerPassword, setRegisterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(registerPassword),
    [registerPassword]
  );

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMessage('');
    onDismissNotice?.();
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const normalizedEmail = loginEmail.trim();
    if (!normalizedEmail || !loginPassword) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await loginUser({ email: normalizedEmail, password: loginPassword });
      onAuthenticated(
        { token: data.token, user: data.user, isOfflineDemo: false },
        rememberMe
      );
    } catch (err) {
      setErrorMessage(err.message || 'Sign in failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (fullName.trim().length < 2) {
      setErrorMessage('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!registerEmail.trim()) {
      setErrorMessage('Please enter a valid work email address.');
      return;
    }
    if (registerPassword.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (registerPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter to confirm.');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await registerUser({
        fullName: fullName.trim(),
        email: registerEmail.trim(),
        password: registerPassword,
        company: company.trim(),
        role,
      });
      onAuthenticated(
        { token: data.token, user: data.user, isOfflineDemo: false },
        rememberMe
      );
    } catch (err) {
      setErrorMessage(err.message || 'Unable to create your account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoAccess = async () => {
    setErrorMessage('');
    setIsDemoLoading(true);
    try {
      const data = await loginDemoUser();
      onAuthenticated(
        { token: data.token, user: data.user, isOfflineDemo: false },
        true
      );
    } catch {
      onAuthenticated(
        {
          token: 'offline-demo-token',
          user: OFFLINE_DEMO_USER,
          isOfflineDemo: true,
        },
        true
      );
    } finally {
      setIsDemoLoading(false);
    }
  };

  const apiStatus = healthState?.status || 'checking';

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FAFAFB] text-zinc-900 transition-colors duration-200 dark:bg-[#09090B] dark:text-zinc-100 lg:grid lg:grid-cols-12">
      {/* Ambient Radial Indigo/Violet Mesh Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(99,102,241,0.16),transparent)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(99,102,241,0.22),rgba(139,92,246,0.08)_45%,transparent)]"
      />

      {/* Left Brand Showcase */}
      <section className="relative z-10 flex flex-col justify-between border-b border-zinc-200/80 px-6 py-8 dark:border-white/[0.06] sm:px-10 lg:col-span-5 lg:border-b-0 lg:border-r lg:px-12 lg:py-10">
        {/* Top Brand + Controls */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <KryteriaLogo className="h-9 w-9 shadow-sm" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  Kryteria
                </span>
                <span className="rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                  ATS 2.0
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                AI Resume Screener &amp; Skill-Gap Analyzer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRecheckHealth}
              title="Check Spring Boot backend status"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/80 px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-600 transition hover:border-zinc-300 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.08]"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  apiStatus === 'online'
                    ? 'bg-emerald-500'
                    : apiStatus === 'offline'
                    ? 'bg-rose-500'
                    : 'animate-pulse bg-amber-400'
                }`}
              />
              <span>
                {apiStatus === 'online'
                  ? 'API Online'
                  : apiStatus === 'offline'
                  ? 'Offline'
                  : 'Checking'}
              </span>
              <RefreshCw
                className={`h-3 w-3 opacity-70 ${apiStatus === 'checking' ? 'animate-spin' : ''}`}
              />
            </button>

            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Toggle color theme"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200/80 bg-white/80 text-zinc-600 transition hover:bg-zinc-100 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.08]"
              >
                {theme === 'dark' ? (
                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-indigo-600" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Hero Copy + Bento Snapshot */}
        <div className="my-10 space-y-7">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              HIGH-CRAFT ATS INTELLIGENCE
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
              Screen resumes with obsidian precision.
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Evaluate PDF resumes against role requirements, surface missing skill keywords, and
              generate metrics-driven bullet rewrites in seconds.
            </p>
          </div>

          <div className="bento-card p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  Live ATS Snapshot
                </p>
                <p className="mt-0.5 text-sm font-bold text-zinc-900 dark:text-white">
                  Senior Full-Stack Engineer · Alex Rivera
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                84%
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {['Java 21', 'Spring Boot 3', 'React 18', 'PostgreSQL'].map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {skill}
                </span>
              ))}
              {['Kubernetes', 'Kafka'].map((gap) => (
                <span
                  key={gap}
                  className="rounded-md border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-rose-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300"
                >
                  Gap: {gap}
                </span>
              ))}
            </div>
          </div>

          <ul className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>Apache PDFBox resume text extraction &amp; Gemini ATS evaluation</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>Persistent Scan History &amp; side-by-side Version Comparison</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>One-click Demo Recruiter workspace when testing offline</span>
            </li>
          </ul>
        </div>

        <p className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
          KRYTERIA TALENT INTELLIGENCE · SPRING BOOT + REACT
        </p>
      </section>

      {/* Right Auth Form */}
      <section className="relative z-10 flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7 lg:px-12">
        <div className="w-full max-w-md">
          <div className="bento-card p-6 sm:p-8">
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-zinc-200/70 bg-zinc-100/80 p-1 dark:border-white/[0.06] dark:bg-zinc-950/60">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  mode === 'login'
                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`rounded-lg py-2 text-xs font-bold transition ${
                  mode === 'register'
                    ? 'bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                {mode === 'login' ? 'Welcome back' : 'Create your Kryteria account'}
              </h2>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {mode === 'login'
                  ? 'Sign in to access Analyzer, Scan History, and Version Compare.'
                  : 'Set up your recruiting workspace in under 30 seconds.'}
              </p>
            </div>

            {authNotice && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span>{authNotice}</span>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Work Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(e.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      placeholder="name@company.com"
                      className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50 py-2.5 pl-9 pr-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-950"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50 py-2.5 pl-9 pr-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-950"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-700 dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-white/20 dark:bg-zinc-900"
                  />
                  <span>Keep me signed in on this device</span>
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting || isDemoLoading}
                  className="cta-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 focus:outline-none focus:ring-4 focus:ring-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>{isSubmitting ? 'Signing in...' : 'Sign In to Workspace'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="reg-fullname"
                    className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      id="reg-fullname"
                      type="text"
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50 py-2.5 pl-9 pr-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Work Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50 py-2.5 pl-9 pr-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-company"
                      className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                    >
                      Company <span className="font-normal text-zinc-400">(optional)</span>
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                      <input
                        id="reg-company"
                        type="text"
                        autoComplete="organization"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Acme Talent"
                        className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-role"
                      className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                    >
                      Role
                    </label>
                    <select
                      id="reg-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100"
                    >
                      {ROLE_OPTIONS.map((option) => (
                        <option key={option} value={option} className="dark:bg-zinc-900">
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-password"
                    className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50 py-2.5 pl-9 pr-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-700 dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  {registerPassword.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4].map((bar) => (
                          <div
                            key={bar}
                            className={`h-1.5 flex-1 rounded-full transition ${
                              passwordStrength.score >= bar
                                ? passwordStrength.score >= 3
                                  ? 'bg-emerald-500'
                                  : passwordStrength.score === 2
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                                : 'bg-zinc-200 dark:bg-white/[0.08]'
                            }`}
                          />
                        ))}
                        <span className="ml-1 font-mono text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
                          {passwordStrength.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                        <span
                          className={`inline-flex items-center gap-1 ${
                            passwordStrength.checks.length
                              ? 'font-medium text-emerald-600 dark:text-emerald-400'
                              : ''
                          }`}
                        >
                          <Check className="h-3 w-3" /> 8+ chars
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 ${
                            passwordStrength.checks.uppercase
                              ? 'font-medium text-emerald-600 dark:text-emerald-400'
                              : ''
                          }`}
                        >
                          <Check className="h-3 w-3" /> Uppercase
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 ${
                            passwordStrength.checks.numberOrSymbol
                              ? 'font-medium text-emerald-600 dark:text-emerald-400'
                              : ''
                          }`}
                        >
                          <Check className="h-3 w-3" /> Number / symbol
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm-password"
                    className="mb-1 block text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                      id="reg-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full rounded-xl border border-zinc-200/90 bg-zinc-50 py-2.5 pl-9 pr-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-700 dark:hover:bg-white/[0.08] dark:hover:text-zinc-200"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {confirmPassword && confirmPassword !== registerPassword && (
                    <p className="mt-1 text-[11px] font-medium text-rose-500">
                      Passwords do not match yet.
                    </p>
                  )}
                </div>

                <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-white/20 dark:bg-zinc-900"
                  />
                  <span>Keep me signed in on this device</span>
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting || isDemoLoading}
                  className="cta-shimmer inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 focus:outline-none focus:ring-4 focus:ring-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>{isSubmitting ? 'Creating account...' : 'Create Kryteria Account'}</span>
                </button>
              </form>
            )}

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-zinc-200 dark:bg-white/[0.08]" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                or quick access
              </span>
              <div className="h-px flex-1 bg-zinc-200 dark:bg-white/[0.08]" />
            </div>

            <button
              type="button"
              onClick={handleDemoAccess}
              disabled={isSubmitting || isDemoLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-2.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-500/15 disabled:opacity-50 dark:text-indigo-300"
            >
              <FlaskConical className="h-4 w-4" />
              <span>
                {isDemoLoading
                  ? 'Launching Demo Workspace...'
                  : apiStatus === 'offline'
                  ? 'Continue in Offline Demo Workspace'
                  : 'Continue as Demo Recruiter (demo@kryteria.ai)'}
              </span>
            </button>

            <p className="mt-4 text-center text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              {mode === 'login' ? (
                <>
                  New to Kryteria?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Create a free account
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    Sign in instead
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
