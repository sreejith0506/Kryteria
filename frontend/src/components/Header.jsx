import {
  Compass,
  FileText,
  GitCompareArrows,
  History,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import KryteriaLogo from './KryteriaLogo';

function getInitials(name) {
  if (!name) return 'K';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const WORKSPACE_TABS = [
  { id: 'studio', label: 'Analyzer', icon: Sparkles },
  { id: 'pipeline', label: 'Scan History', icon: History },
  { id: 'compare', label: 'Compare Versions', icon: GitCompareArrows },
  { id: 'careers', label: 'Career Paths', icon: Compass },
  { id: 'builder', label: 'Resume Builder', icon: FileText },
];

export default function Header({
  activeView = 'studio',
  onSelectView,
  historyCount = 0,
  isDemoMode = false,
  healthState,
  onRecheckHealth,
  theme = 'dark',
  onToggleTheme,
  currentUser,
  isOfflineDemo = false,
  onOpenAccount,
}) {
  const { status, model } = healthState;

  const statusMeta = {
    online: {
      pill: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      dot: 'bg-emerald-500',
      ping: 'bg-emerald-400',
      label: 'API Online',
    },
    offline: {
      pill: 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300',
      dot: 'bg-rose-500',
      ping: '',
      label: 'Offline',
    },
    checking: {
      pill: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300',
      dot: 'bg-amber-400',
      ping: 'bg-amber-400',
      label: 'Checking',
    },
  };

  const currentStatus = statusMeta[status] || statusMeta.checking;

  return (
    <header className="no-print sticky top-3 z-40 mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-zinc-200/80 bg-white/85 px-3 py-2 shadow-nav-pill-light backdrop-blur-xl transition-colors duration-200 dark:border-white/[0.08] dark:bg-zinc-900/75 dark:shadow-nav-pill-dark lg:rounded-full lg:px-4">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Brand Emblem */}
          <div className="flex shrink-0 items-center gap-2.5 pl-1">
            <KryteriaLogo className="h-8 w-8 shrink-0 shadow-sm" />
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-bold tracking-tight text-zinc-900 dark:text-white">
                Kryteria
              </span>
              <span className="hidden rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300 xl:inline-flex">
                ATS 2.0
              </span>
              {isDemoMode && (
                <span className="hidden rounded-full border border-violet-500/25 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-violet-600 dark:text-violet-300 2xl:inline-flex">
                  DEMO
                </span>
              )}
            </div>
          </div>

          {/* Center: Workspace Tabs (Desktop) */}
          <nav
            aria-label="Workspace navigation"
            className="hidden items-center gap-1 rounded-full border border-zinc-200/70 bg-zinc-100/80 p-1 dark:border-white/[0.06] dark:bg-zinc-950/60 lg:flex"
          >
            {WORKSPACE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectView(tab.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.id === 'pipeline' && historyCount > 0 && (
                    <span
                      className={`ml-0.5 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none ${
                        isActive
                          ? 'bg-white/20 text-white dark:bg-zinc-900/15 dark:text-zinc-900'
                          : 'bg-zinc-200/80 text-zinc-700 dark:bg-white/[0.08] dark:text-zinc-300'
                      }`}
                    >
                      {historyCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Health Pulse, Theme Switcher, User Pill */}
          <div className="flex shrink-0 items-center gap-2">
          
<a
  href="https://view.officeapps.live.com/op/view.aspx?src=https%3A%2F%2Fkryteria.vercel.app%2FKryteria-Presentation.pptx"
  target="_blank"
  rel="noopener noreferrer"
  className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300/60 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
>
  View PPT
</a>

<a
  href="/Kryteria-Presentation.pptx"
  download="Kryteria-Presentation.pptx"
  className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
>
  Download
</a>

            <button
              type="button"
              onClick={onRecheckHealth}
              title={`Backend health (${model || 'gemini-2.5-flash'}) — click to recheck`}
              className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1.5 font-mono text-[11px] font-medium transition hover:opacity-90 ${currentStatus.pill}`}
            >
              <span className="relative flex h-2 w-2">
                {currentStatus.ping && (
                  <span
                    className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${currentStatus.ping}`}
                  />
                )}
                <span className={`relative inline-flex h-2 w-2 rounded-full ${currentStatus.dot}`} />
              </span>
              <span>{currentStatus.label}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Editorial Light mode' : 'Switch to Obsidian Dark mode'}
              title={theme === 'dark' ? 'Switch to Editorial Light' : 'Switch to Obsidian Dark'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200/80 bg-zinc-50 text-zinc-600 transition hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.1] dark:hover:text-white"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-300 transition-transform duration-300" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-indigo-600 transition-transform duration-300" />
              )}
            </button>

            {currentUser && (
              <button
                type="button"
                onClick={onOpenAccount}
                title="Account & workspace settings"
                className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50 py-1 pl-1 pr-2.5 text-left transition hover:border-indigo-400/50 dark:border-white/[0.08] dark:bg-white/[0.04] dark:hover:border-white/[0.18]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 font-mono text-[10px] font-bold text-white">
                  {getInitials(currentUser.fullName)}
                </span>
                <span className="hidden max-w-[90px] truncate text-xs font-semibold text-zinc-800 dark:text-zinc-200 xl:inline">
                  {currentUser.fullName.split(' ')[0]}
                </span>
                {isOfflineDemo && (
                  <span className="hidden rounded-full bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-amber-600 dark:text-amber-300 2xl:inline">
                    Demo
                  </span>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Tablet & Mobile Workspace Tabs */}
        <nav
          aria-label="Mobile workspace navigation"
          className="mt-2 flex flex-wrap items-center justify-center gap-1 rounded-xl border border-zinc-200/70 bg-zinc-100/80 p-1 dark:border-white/[0.06] dark:bg-zinc-950/60 lg:hidden"
        >
          {WORKSPACE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectView(tab.id)}
                className={`inline-flex flex-1 basis-[calc(33%-0.25rem)] items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[11px] font-semibold transition sm:basis-auto ${
                  isActive
                    ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3 w-3 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
