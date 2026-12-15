import { Cpu, FileSearch, FlaskConical, Sparkles, Target } from 'lucide-react';

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'PDF Text Extraction',
    description: 'Parses multi-section resume layouts into clean, structured text tokens.',
    icon: FileSearch,
    accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
  },
  {
    step: '02',
    title: 'ATS Skill-Gap Mapping',
    description: 'Scores semantic alignment and surfaces exact matched vs. missing keywords.',
    icon: Target,
    accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  },
  {
    step: '03',
    title: 'AI Bullet Rewriting',
    description: 'Crafts metrics-driven impact bullets tailored to close identified gaps.',
    icon: Cpu,
    accent: 'text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/20',
  },
];

export default function EmptyAnalysisState({ onLoadDemo }) {
  return (
    <div className="bento-card flex min-h-[580px] flex-col justify-between p-6 sm:p-8">
      {/* Top Preview Header */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
            <Sparkles className="h-3 w-3" />
            <span>KRYTERIA ATS PIPELINE</span>
          </div>

          {onLoadDemo && (
            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-indigo-400/60 hover:text-indigo-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
            >
              <FlaskConical className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
              <span>Load Sample Resume &amp; JD</span>
            </button>
          )}
        </div>

        <h2 className="mt-5 text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">
          Ready to benchmark candidate alignment
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          Upload a PDF resume and select a role preset or paste a job description on the left to
          generate a calibrated match score, skill-gap matrix, and tailored bullet rewrites.
        </p>
      </div>

      {/* Sleek Skeleton Preview Illustration */}
      <div className="my-6 rounded-2xl border border-zinc-200/70 bg-zinc-50/70 p-5 dark:border-white/[0.06] dark:bg-zinc-950/60">
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          {/* Ghost Radial Ring */}
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-[7px] border-zinc-200/80 dark:border-white/[0.07]">
            <div className="absolute inset-[-7px] rounded-full border-[7px] border-transparent border-r-indigo-500/40 border-t-indigo-500/60" />
            <span className="font-mono text-sm font-bold text-zinc-400 dark:text-zinc-500">
              --%
            </span>
          </div>

          <div className="w-full flex-1 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="h-5 w-28 rounded-full bg-zinc-200/80 dark:bg-white/[0.08]" />
              <div className="h-5 w-20 rounded-full bg-emerald-500/15" />
            </div>
            <div className="h-3 w-full rounded bg-zinc-200/70 dark:bg-white/[0.06]" />
            <div className="h-3 w-4/5 rounded bg-zinc-200/60 dark:bg-white/[0.05]" />
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-600/80 dark:text-emerald-400/80">
                + Matched Skill
              </span>
              <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-600/80 dark:text-emerald-400/80">
                + Core Stack
              </span>
              <span className="rounded-md border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] text-rose-600/80 dark:text-rose-400/80">
                ! Missing Keyword
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Step ATS Pipeline Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {PIPELINE_STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.step} className="bento-subcard p-4">
              <div className="mb-3 flex items-center justify-between">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border ${item.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="font-mono text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
                  {item.step}
                </span>
              </div>
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{item.title}</h3>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
