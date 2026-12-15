import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  GitCompareArrows,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { compareScreenings } from '../services/api';

function scoreAccent(score) {
  if (score >= 75) {
    return 'text-emerald-600 dark:text-emerald-400 border-emerald-500/25 bg-emerald-500/10';
  }
  if (score >= 50) {
    return 'text-amber-600 dark:text-amber-400 border-amber-500/25 bg-amber-500/10';
  }
  return 'text-rose-600 dark:text-rose-400 border-rose-500/25 bg-rose-500/10';
}

export default function CompareView({
  records,
  isBackendSession = false,
  onSeedSamples,
  onGoToStudio,
}) {
  const [idA, setIdA] = useState(records[0]?.id || '');
  const [idB, setIdB] = useState(records[1]?.id || records[0]?.id || '');
  const [serverComparison, setServerComparison] = useState(null);

  useEffect(() => {
    if (records.length >= 2) {
      if (!records.some((r) => r.id === idA)) setIdA(records[0].id);
      if (!records.some((r) => r.id === idB)) setIdB(records[1].id);
    }
  }, [records, idA, idB]);

  useEffect(() => {
    setServerComparison(null);
    if (!isBackendSession || !idA || !idB || idA === idB) {
      return undefined;
    }

    let cancelled = false;
    compareScreenings(idA, idB)
      .then((data) => {
        if (!cancelled && data) {
          setServerComparison(data);
        }
      })
      .catch(() => {
        // Fall back to local comparison when records are only cached locally
      });

    return () => {
      cancelled = true;
    };
  }, [isBackendSession, idA, idB]);

  const candidateA = useMemo(() => records.find((r) => r.id === idA), [records, idA]);
  const candidateB = useMemo(() => records.find((r) => r.id === idB), [records, idB]);

  const comparison = useMemo(() => {
    if (!candidateA || !candidateB) return null;

    if (
      serverComparison &&
      serverComparison.base?.id === idA &&
      serverComparison.target?.id === idB
    ) {
      return {
        sharedMatched: serverComparison.sharedMatched || [],
        uniqueToA: serverComparison.uniqueToBase || [],
        uniqueToB: serverComparison.uniqueToTarget || [],
        sharedMissing: serverComparison.sharedMissing || [],
        resolvedGaps: serverComparison.resolvedGaps || [],
        scoreA: serverComparison.base?.analysis?.matchScore ?? 0,
        scoreB: serverComparison.target?.analysis?.matchScore ?? 0,
        delta: serverComparison.scoreSpread ?? 0,
        leader: serverComparison.leader || 'Tie',
      };
    }

    const skillsA = new Set(candidateA.analysis?.matchingSkills || []);
    const skillsB = new Set(candidateB.analysis?.matchingSkills || []);
    const missingA = new Set(candidateA.analysis?.missingSkills || []);
    const missingB = new Set(candidateB.analysis?.missingSkills || []);

    const sharedMatched = [...skillsA].filter((s) => skillsB.has(s));
    const uniqueToA = [...skillsA].filter((s) => !skillsB.has(s));
    const uniqueToB = [...skillsB].filter((s) => !skillsA.has(s));
    const sharedMissing = [...missingA].filter((s) => missingB.has(s));
    const resolvedGaps = [...missingA].filter((s) => skillsB.has(s));

    const scoreA = candidateA.analysis?.matchScore ?? 0;
    const scoreB = candidateB.analysis?.matchScore ?? 0;

    return {
      sharedMatched,
      uniqueToA,
      uniqueToB,
      sharedMissing,
      resolvedGaps,
      scoreA,
      scoreB,
      delta: Math.abs(scoreA - scoreB),
      leader:
        scoreA === scoreB
          ? 'Tie'
          : scoreA > scoreB
          ? candidateA.analysis?.candidateName || 'Version A'
          : candidateB.analysis?.candidateName || 'Version B',
    };
  }, [candidateA, candidateB, serverComparison, idA, idB]);

  if (records.length < 2) {
    return (
      <section className="bento-card flex min-h-[460px] flex-col items-center justify-center p-10 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
          <GitCompareArrows className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Need at Least 2 Screened Versions
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
          Run two or more resume scans in Analyzer—or load sample scans—to compare ATS match
          scores, shared competencies, and unique skill gaps side by side.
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
    <section className="space-y-5">
      {/* Selector Header Bento */}
      <div className="bento-card grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
            Version / Candidate A
          </label>
          <select
            value={idA}
            onChange={(e) => setIdA(e.target.value)}
            className="w-full rounded-xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-2.5 text-sm font-semibold text-zinc-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100"
          >
            {records.map((r) => (
              <option key={r.id} value={r.id} className="dark:bg-zinc-900">
                {r.analysis?.candidateName || r.fileName} ({r.analysis?.matchScore ?? 0}% ·{' '}
                {r.jobTitle})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
            Version / Candidate B
          </label>
          <select
            value={idB}
            onChange={(e) => setIdB(e.target.value)}
            className="w-full rounded-xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-2.5 text-sm font-semibold text-zinc-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-white/[0.08] dark:bg-zinc-950/60 dark:text-zinc-100"
          >
            {records.map((r) => (
              <option key={r.id} value={r.id} className="dark:bg-zinc-900">
                {r.analysis?.candidateName || r.fileName} ({r.analysis?.matchScore ?? 0}% ·{' '}
                {r.jobTitle})
              </option>
            ))}
          </select>
        </div>
      </div>

      {comparison && candidateA && candidateB && (
        <>
          {/* Score Comparison Banner */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="bento-card p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                    Version A
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-zinc-900 dark:text-white">
                    {candidateA.analysis?.candidateName}
                  </h3>
                </div>
                <span
                  className={`rounded-xl border px-3 py-1.5 font-mono text-xl font-bold ${scoreAccent(
                    comparison.scoreA
                  )}`}
                >
                  {comparison.scoreA}%
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {candidateA.analysis?.executiveSummary}
              </p>
            </div>

            <div className="bento-card flex flex-col items-center justify-center border-indigo-500/25 bg-gradient-to-br from-indigo-500/[0.08] to-violet-500/[0.04] p-5 text-center">
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
                <Trophy className="h-5 w-5" />
              </div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-300">
                {comparison.leader === 'Tie' ? 'Even Match' : 'Higher ATS Alignment'}
              </p>
              <p className="mt-1 text-lg font-extrabold text-zinc-900 dark:text-white">
                {comparison.leader}
              </p>
              <p className="mt-1 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                {comparison.delta === 0
                  ? '0 pt delta'
                  : `+${comparison.delta}% score spread`}
              </p>
            </div>

            <div className="bento-card p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                    Version B
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-zinc-900 dark:text-white">
                    {candidateB.analysis?.candidateName}
                  </h3>
                </div>
                <span
                  className={`rounded-xl border px-3 py-1.5 font-mono text-xl font-bold ${scoreAccent(
                    comparison.scoreB
                  )}`}
                >
                  {comparison.scoreB}%
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                {candidateB.analysis?.executiveSummary}
              </p>
            </div>
          </div>

          {/* Differentiator Matrix */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="bento-card p-5">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Unique Strengths — {candidateA.analysis?.candidateName}
                </h4>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {comparison.uniqueToA.length > 0 ? (
                  comparison.uniqueToA.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-indigo-700 dark:text-indigo-300"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs italic text-zinc-400 dark:text-zinc-500">
                    No unique verified skills beyond Version B.
                  </p>
                )}
              </div>
            </div>

            <div className="bento-card p-5">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-violet-500 dark:text-violet-400" />
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Unique Strengths — {candidateB.analysis?.candidateName}
                </h4>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {comparison.uniqueToB.length > 0 ? (
                  comparison.uniqueToB.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-violet-500/20 bg-violet-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-violet-700 dark:text-violet-300"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs italic text-zinc-400 dark:text-zinc-500">
                    No unique verified skills beyond Version A.
                  </p>
                )}
              </div>
            </div>

            <div className="bento-card p-5">
              <div className="mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Shared Verified Skills
                </h4>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {comparison.sharedMatched.length > 0 ? (
                  comparison.sharedMatched.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-400"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs italic text-zinc-400 dark:text-zinc-500">
                    No overlapping verified skills.
                  </p>
                )}
              </div>
            </div>

            <div className="bento-card p-5">
              <div className="mb-3 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500 dark:text-rose-400" />
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Shared Missing Keywords
                </h4>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {comparison.sharedMissing.length > 0 ? (
                  comparison.sharedMissing.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-rose-700 dark:text-rose-300"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    No shared missing skills across both versions.
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
