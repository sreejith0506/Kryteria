import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Eye,
  FileText,
  FlaskConical,
  History,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { getFitTier } from '../utils/storage';
import KpiStrip from './KpiStrip';

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'shortlisted', label: 'Shortlisted' },
  { id: 'strong', label: 'Strong (75%+)' },
  { id: 'moderate', label: 'Moderate (50–74%)' },
  { id: 'gap', label: 'Gap (<50%)' },
];

function getScoreBadgeClasses(score) {
  if (score >= 75) {
    return 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400';
  }
  if (score >= 50) {
    return 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400';
  }
  return 'border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-400';
}

function getBarColor(score) {
  if (score >= 75) return 'bg-emerald-500';
  if (score >= 50) return 'bg-amber-500';
  return 'bg-rose-500';
}

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return 'Recent';
  }
}

export default function PipelineView({
  records,
  kpis,
  onInspectRecord,
  onToggleShortlist,
  onDeleteRecord,
  onClearAll,
  onSeedSamples,
  onGoToStudio,
}) {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    return records
      .filter((record) => {
        const score = record.analysis?.matchScore ?? 0;
        if (activeFilter === 'shortlisted' && !record.shortlisted) return false;
        if (activeFilter === 'strong' && getFitTier(score) !== 'strong') return false;
        if (activeFilter === 'moderate' && getFitTier(score) !== 'moderate') return false;
        if (activeFilter === 'gap' && getFitTier(score) !== 'gap') return false;

        if (!query) return true;

        const haystack = [
          record.analysis?.candidateName,
          record.fileName,
          record.jobTitle,
          ...(record.analysis?.matchingSkills || []),
          ...(record.analysis?.missingSkills || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return haystack.includes(query);
      })
      .sort((a, b) => {
        if (sortBy === 'score-desc') {
          return (b.analysis?.matchScore ?? 0) - (a.analysis?.matchScore ?? 0);
        }
        if (sortBy === 'score-asc') {
          return (a.analysis?.matchScore ?? 0) - (b.analysis?.matchScore ?? 0);
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [records, search, activeFilter, sortBy]);

  if (records.length === 0) {
    return (
      <section className="bento-card flex min-h-[460px] flex-col items-center justify-center p-10 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
          <History className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Scan History is Empty
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          Every resume evaluated in Analyzer is automatically logged here for filtering,
          shortlisting, and side-by-side version comparison.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onSeedSamples}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-700 transition hover:border-indigo-400/50 hover:text-indigo-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-indigo-400/40"
          >
            <FlaskConical className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
            <span>Load 3 Sample Scans</span>
          </button>
          <button
            type="button"
            onClick={onGoToStudio}
            className="cta-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
          >
            <span>Open Analyzer</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      {kpis && <KpiStrip kpis={kpis} />}

      {/* Toolbar Bento */}
      <div className="bento-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeFilter === tab.id
                  ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70 dark:bg-white/[0.05] dark:text-zinc-400 dark:hover:bg-white/[0.1] dark:hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[210px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate, skill, role..."
              className="w-full rounded-xl border border-zinc-200/80 bg-zinc-50 py-1.5 pl-8 pr-3 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-600 dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-300">
            <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort candidates"
              className="bg-transparent font-semibold text-zinc-700 focus:outline-none dark:text-zinc-200"
            >
              <option value="newest" className="dark:bg-zinc-900">
                Newest First
              </option>
              <option value="score-desc" className="dark:bg-zinc-900">
                Highest Score
              </option>
              <option value="score-asc" className="dark:bg-zinc-900">
                Lowest Score
              </option>
            </select>
          </div>

          <button
            type="button"
            onClick={onClearAll}
            className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Table Bento Card */}
      <div className="bento-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-200/70 text-left text-sm dark:divide-white/[0.06]">
            <thead className="bg-zinc-50/80 font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-500 dark:bg-zinc-950/50 dark:text-zinc-400">
              <tr>
                <th className="px-5 py-3.5">Candidate</th>
                <th className="px-5 py-3.5">Target Role</th>
                <th className="px-5 py-3.5">ATS Match</th>
                <th className="px-5 py-3.5">Skills Snapshot</th>
                <th className="px-5 py-3.5">Screened</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/60 dark:divide-white/[0.05]">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-xs text-zinc-500 dark:text-zinc-400"
                  >
                    No candidate screenings match your current search or filter.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => {
                  const score = record.analysis?.matchScore ?? 0;
                  const matched = record.analysis?.matchingSkills?.length ?? 0;
                  const missing = record.analysis?.missingSkills?.length ?? 0;

                  return (
                    <tr
                      key={record.id}
                      className="transition hover:bg-zinc-50/80 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onToggleShortlist(record.id)}
                            title={
                              record.shortlisted ? 'Remove from shortlist' : 'Shortlist candidate'
                            }
                            className="rounded-md p-1 transition hover:bg-amber-500/10"
                          >
                            <Star
                              className={`h-4 w-4 ${
                                record.shortlisted
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'text-zinc-300 hover:text-amber-400 dark:text-zinc-600'
                              }`}
                            />
                          </button>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                                {record.analysis?.candidateName || 'Candidate'}
                              </p>
                              {record.isDemo && (
                                <span className="rounded border border-indigo-500/20 bg-indigo-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-indigo-600 dark:text-indigo-300">
                                  DEMO
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 flex items-center gap-1 truncate font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                              <FileText className="h-3 w-3 shrink-0" />
                              <span className="truncate">{record.fileName}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                        {record.jobTitle || 'Target Role'}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${getScoreBadgeClasses(
                              score
                            )}`}
                          >
                            {score}%
                          </span>
                          <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-zinc-200/80 dark:bg-white/[0.08] sm:block">
                            <div
                              className={`h-full rounded-full ${getBarColor(score)}`}
                              style={{ width: `${score}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-mono text-xs">
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {matched} matched
                        </span>
                        <span className="mx-1.5 text-zinc-300 dark:text-zinc-700">·</span>
                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                          {missing} missing
                        </span>
                      </td>

                      <td className="px-5 py-4 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        {formatDate(record.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onInspectRecord(record)}
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200/80 bg-zinc-50 px-2.5 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-indigo-400/50 hover:text-indigo-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Inspect</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(record.id)}
                            aria-label="Delete screening record"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-zinc-400 transition hover:border-rose-500/25 hover:bg-rose-500/10 hover:text-rose-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
