import { useEffect, useState } from 'react';
import { Award, Download, Printer, Star, UserCheck } from 'lucide-react';
import { computeSubMetrics } from '../utils/storage';

function getScoreTheme(score) {
  if (score >= 75) {
    return {
      stroke: '#10B981',
      glow: 'rgba(16, 185, 129, 0.48)',
      bar: 'from-emerald-500 to-teal-400',
      text: 'text-emerald-600 dark:text-emerald-400',
      badge:
        'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
      label: 'Strong Fit',
    };
  }
  if (score >= 50) {
    return {
      stroke: '#F59E0B',
      glow: 'rgba(245, 158, 11, 0.45)',
      bar: 'from-amber-500 to-orange-400',
      text: 'text-amber-600 dark:text-amber-400',
      badge: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300',
      label: 'Moderate Fit',
    };
  }
  return {
    stroke: '#F43F5E',
    glow: 'rgba(244, 63, 94, 0.45)',
    bar: 'from-rose-500 to-pink-500',
    text: 'text-rose-600 dark:text-rose-400',
    badge: 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300',
    label: 'Skill Gap',
  };
}

export default function ScoreGauge({
  analysisResult,
  isDemoResult,
  shortlisted = false,
  onToggleShortlist,
  onExportJson,
  onPrintReport,
}) {
  const safeScore = Math.max(0, Math.min(100, Math.round(analysisResult?.matchScore ?? 0)));
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    setAnimatedScore(0);
    const frame = requestAnimationFrame(() => {
      setAnimatedScore(safeScore);
    });
    return () => cancelAnimationFrame(frame);
  }, [safeScore]);

  const theme = getScoreTheme(safeScore);
  const size = 152;
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  const subMetrics = computeSubMetrics(analysisResult);
  const metricRows = [
    { label: 'Keyword Alignment', value: subMetrics.keywordAlignment },
    { label: 'Role Relevance', value: subMetrics.roleRelevance },
    { label: 'Impact & Clarity', value: subMetrics.impactClarity },
  ];

  return (
    <section className="bento-card p-6">
      {/* Top Action Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/70 pb-3.5 dark:border-white/[0.06]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
            ATS Match Telemetry
          </span>
          {isDemoResult && (
            <span className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-600 dark:text-indigo-300">
              DEMO PREVIEW
            </span>
          )}
        </div>

        {(onToggleShortlist || onExportJson || onPrintReport) && (
          <div className="no-print flex flex-wrap items-center gap-1.5">
            {onToggleShortlist && (
              <button
                type="button"
                onClick={onToggleShortlist}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  shortlisted
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    : 'border-zinc-200/80 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/[0.08]'
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${
                    shortlisted
                      ? 'fill-amber-400 text-amber-500'
                      : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                />
                <span>{shortlisted ? 'Shortlisted' : 'Shortlist'}</span>
              </button>
            )}
            {onExportJson && (
              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-100 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/[0.08]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>JSON</span>
              </button>
            )}
            {onPrintReport && (
              <button
                type="button"
                onClick={onPrintReport}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-100 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:bg-white/[0.08]"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Hero Row */}
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        {/* Radial Progress Ring */}
        <div className="relative flex shrink-0 items-center justify-center">
          <svg
            width={size}
            height={size}
            className="-rotate-90 transform overflow-visible"
            aria-label={`ATS Match Score ${safeScore}%`}
          >
            {/* Background Track */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke="currentColor"
              strokeWidth={strokeWidth}
              className="text-zinc-200/80 dark:text-white/[0.07]"
            />
            {/* Progress Arc */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke={theme.stroke}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              style={{
                filter: `drop-shadow(0 0 10px ${theme.glow})`,
              }}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className={`font-mono text-3xl font-bold tracking-tight ${theme.text}`}>
              {safeScore}%
            </span>
            <span className="mt-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
              MATCH
            </span>
          </div>
        </div>

        {/* Candidate Identity + Summary */}
        <div className="min-w-0 flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-100/80 px-2.5 py-1 text-xs font-semibold text-zinc-800 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-zinc-100">
              <UserCheck className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
              {analysisResult?.candidateName || 'Candidate'}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold ${theme.badge}`}
            >
              <Award className="h-3 w-3" />
              {theme.label}
            </span>
          </div>

          <h2 className="mt-3 text-base font-bold tracking-tight text-zinc-900 dark:text-white">
            Executive Summary
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            {analysisResult?.executiveSummary}
          </p>
        </div>
      </div>

      {/* 3 Horizontal Sub-Metric Bars */}
      <div className="mt-6 grid grid-cols-1 gap-3.5 border-t border-zinc-200/70 pt-5 dark:border-white/[0.06] sm:grid-cols-3">
        {metricRows.map((metric) => {
          const barTheme = getScoreTheme(metric.value);
          return (
            <div key={metric.label} className="bento-subcard px-3.5 py-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {metric.label}
                </span>
                <span className={`font-mono text-xs font-bold ${barTheme.text}`}>
                  {metric.value}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-white/[0.07]">
                <div
                  className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ease-out ${barTheme.bar}`}
                  style={{ width: `${animatedScore > 0 ? metric.value : 0}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
