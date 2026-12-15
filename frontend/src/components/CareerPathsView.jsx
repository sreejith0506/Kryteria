import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  FileText,
  FlaskConical,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

function getFitBadgeClasses(score) {
  if (score >= 80) {
    return 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
  }
  if (score >= 65) {
    return 'border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300';
  }
  return 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300';
}

export default function CareerPathsView({
  analysisResult,
  records = [],
  onSelectRecord,
  onTailorResumeForRole,
  onRunSampleDemo,
  onGoToAnalyzer,
}) {
  const [copiedSummary, setCopiedSummary] = useState(false);

  const sourceAnalysis = analysisResult || records[0]?.analysis || null;
  const suggestions = sourceAnalysis?.careerSuggestions || [];
  const tailoredSummary = sourceAnalysis?.tailoredSummary || sourceAnalysis?.executiveSummary || '';

  const handleCopySummary = async () => {
    if (!tailoredSummary) return;
    try {
      await navigator.clipboard.writeText(tailoredSummary);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Ignore restricted clipboard environments
    }
  };

  if (!sourceAnalysis || suggestions.length === 0) {
    return (
      <section className="bento-card flex min-h-[460px] flex-col items-center justify-center p-10 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
          <Compass className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
          AI Career Path Recommendations Ready
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          Run a resume evaluation in Analyzer—or launch a 1-click sample scan—to unlock your top 3
          best-fit career tracks, role fit scores, and upskilling roadmap.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onRunSampleDemo && (
            <button
              type="button"
              onClick={onRunSampleDemo}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-700 transition hover:border-indigo-400/50 hover:text-indigo-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-indigo-400/40"
            >
              <FlaskConical className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
              <span>Run Sample Scan</span>
            </button>
          )}
          <button
            type="button"
            onClick={onGoToAnalyzer}
            className="cta-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
          >
            <span>Open Analyzer</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Top Overview + Tailored Summary Bento */}
      <div className="bento-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-300">
                <Sparkles className="h-3 w-3" />
                AI Career Intelligence
              </span>
              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                {sourceAnalysis.candidateName || 'Candidate'}
              </span>
            </div>
            <h1 className="mt-2 text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Recommended Career Paths &amp; Upskilling Roadmap
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Top 3 roles aligned with verified resume strengths and progression potential.
            </p>
          </div>

          {records.length > 1 && onSelectRecord && (
            <div className="min-w-[230px]">
              <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                Source Scan
              </label>
              <select
                value={records.find((r) => r.analysis === sourceAnalysis)?.id || ''}
                onChange={(e) => {
                  const picked = records.find((r) => r.id === e.target.value);
                  if (picked) onSelectRecord(picked);
                }}
                className="w-full rounded-xl border border-zinc-200/80 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100"
              >
                {records.map((r) => (
                  <option key={r.id} value={r.id} className="dark:bg-zinc-900">
                    {r.analysis?.candidateName || r.fileName} ({r.analysis?.matchScore ?? 0}% ·{' '}
                    {r.jobTitle})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {tailoredSummary && (
          <div className="bento-subcard mt-5 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                ATS-Tailored Professional Summary
              </span>
              <button
                type="button"
                onClick={handleCopySummary}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                  copiedSummary
                    ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                    : 'border-zinc-200/80 bg-white text-zinc-600 hover:border-indigo-400/50 hover:text-indigo-600 dark:border-white/[0.08] dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-indigo-400/40'
                }`}
              >
                {copiedSummary ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy Summary</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">
              {tailoredSummary}
            </p>
          </div>
        )}
      </div>

      {/* 3 Career Path Bento Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {suggestions.slice(0, 3).map((career, index) => {
          const isTop = index === 0;
          const fit = Math.max(0, Math.min(100, Math.round(career.fitPercentage ?? 0)));
          return (
            <article
              key={`${career.roleTitle}-${index}`}
              className={`bento-card flex flex-col justify-between p-6 ${
                isTop
                  ? 'ring-1 ring-indigo-500/30 dark:border-indigo-400/30 dark:ring-indigo-400/20'
                  : ''
              }`}
            >
              <div>
                {/* Rank & Fit Badge */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      isTop
                        ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300'
                        : 'border-zinc-200/80 bg-zinc-100 text-zinc-600 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-zinc-400'
                    }`}
                  >
                    <TrendingUp className="h-3 w-3" />
                    {isTop ? '#1 Best Fit' : `Track 0${index + 1}`}
                  </span>

                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${getFitBadgeClasses(
                      fit
                    )}`}
                  >
                    {fit}% Fit
                  </span>
                </div>

                {/* Role Title & Fit Bar */}
                <h2 className="mt-4 text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
                  {career.roleTitle}
                </h2>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-white/[0.07]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
                    style={{ width: `${fit}%` }}
                  />
                </div>

                {/* Fit Reasoning */}
                <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {career.reasoning}
                </p>

                {/* Skills to Unlock */}
                <div className="mt-5 border-t border-zinc-200/70 pt-4 dark:border-white/[0.06]">
                  <p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                    Skills to Unlock
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(career.nextSkillsToLearn || []).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-violet-500/20 bg-violet-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-violet-700 dark:text-violet-300"
                      >
                        + {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {onTailorResumeForRole && (
                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onTailorResumeForRole(career.roleTitle)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-800 transition hover:border-indigo-400/60 hover:bg-indigo-500/10 hover:text-indigo-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Tailor Resume in Builder</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
