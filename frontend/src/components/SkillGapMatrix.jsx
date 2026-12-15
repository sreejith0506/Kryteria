import { useMemo, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, Search } from 'lucide-react';

export default function SkillGapMatrix({ matchingSkills = [], missingSkills = [] }) {
  const [copied, setCopied] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');

  const normalizedQuery = filterQuery.trim().toLowerCase();

  const filteredMatching = useMemo(() => {
    if (!normalizedQuery) return matchingSkills;
    return matchingSkills.filter((skill) => skill.toLowerCase().includes(normalizedQuery));
  }, [matchingSkills, normalizedQuery]);

  const filteredMissing = useMemo(() => {
    if (!normalizedQuery) return missingSkills;
    return missingSkills.filter((skill) => skill.toLowerCase().includes(normalizedQuery));
  }, [missingSkills, normalizedQuery]);

  const handleCopyMissing = async () => {
    if (!missingSkills.length) return;
    try {
      await navigator.clipboard.writeText(missingSkills.join(', '));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const showFilter = matchingSkills.length + missingSkills.length > 6;

  return (
    <section className="bento-card p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
            Skill-Gap Matrix
          </span>
          <h3 className="mt-0.5 text-base font-bold tracking-tight text-zinc-900 dark:text-white">
            Competency &amp; Keyword Breakdown
          </h3>
        </div>

        {showFilter && (
          <div className="no-print flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50 px-3 py-1.5 dark:border-white/[0.08] dark:bg-zinc-950/60">
            <Search className="h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Filter skills..."
              className="w-36 bg-transparent text-xs text-zinc-800 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500 sm:w-44"
            />
            {filterQuery && (
              <button
                type="button"
                onClick={() => setFilterQuery('')}
                className="font-mono text-[10px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                CLEAR
              </button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Matched Skills Column */}
        <div className="bento-subcard p-4">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
              </span>
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
                Matched Skills
              </h4>
            </div>
            <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              {filteredMatching.length}
            </span>
          </div>

          {filteredMatching.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {filteredMatching.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                >
                  <Check className="h-3 w-3 shrink-0" />
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs italic text-zinc-400 dark:text-zinc-500">
              {normalizedQuery
                ? 'No matched skills match your filter.'
                : 'No overlapping skills identified.'}
            </p>
          )}
        </div>

        {/* Missing Keywords Column */}
        <div className="bento-subcard p-4">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="h-3.5 w-3.5" />
              </span>
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
                Missing Keywords
              </h4>
              <span className="rounded-full border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                {filteredMissing.length}
              </span>
            </div>

            {missingSkills.length > 0 && (
              <button
                type="button"
                onClick={handleCopyMissing}
                className={`no-print inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
                  copied
                    ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                    : 'border-zinc-200/80 bg-white text-zinc-600 hover:border-indigo-400/50 hover:text-indigo-600 dark:border-white/[0.08] dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy All Missing</span>
                  </>
                )}
              </button>
            )}
          </div>

          {filteredMissing.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {filteredMissing.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-rose-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300"
                >
                  <AlertTriangle className="h-3 w-3 shrink-0 text-amber-500 dark:text-rose-400" />
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {normalizedQuery
                ? 'No missing keywords match your filter.'
                : 'Zero critical skill gaps detected against the job description.'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
