import { Award, BarChart3, CheckCircle2, Users } from 'lucide-react';

export default function KpiStrip({ kpis }) {
  const {
    totalCount,
    shortlistedCount,
    avgScore,
    topRecord,
    coveragePct,
    matchedCount,
    totalSkillsCount,
  } = kpis;

  const cards = [
    {
      label: 'Total Scans',
      value: totalCount > 0 ? String(totalCount) : '0',
      subtext:
        shortlistedCount > 0
          ? `${shortlistedCount} shortlisted`
          : 'Run an analysis to populate',
      icon: Users,
      iconClass: 'border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    },
    {
      label: 'Average Match',
      value: avgScore !== null ? `${avgScore}%` : '—',
      subtext:
        avgScore === null
          ? 'Awaiting evaluation'
          : avgScore >= 75
          ? 'Strong pipeline alignment'
          : avgScore >= 50
          ? 'Moderate alignment'
          : 'High skill gap',
      icon: BarChart3,
      iconClass: 'border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400',
    },
    {
      label: 'Skill Coverage',
      value: coveragePct !== null ? `${coveragePct}%` : '—',
      subtext:
        totalSkillsCount > 0
          ? `${matchedCount}/${totalSkillsCount} target skills`
          : 'Matched vs. missing',
      icon: CheckCircle2,
      iconClass: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Top Candidate',
      value: topRecord ? `${topRecord.analysis?.matchScore ?? 0}%` : '—',
      subtext: topRecord
        ? topRecord.analysis?.candidateName || topRecord.fileName
        : 'No scans ranked yet',
      icon: Award,
      iconClass: 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
  ];

  return (
    <section className="no-print mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bento-card flex items-center justify-between gap-3 px-4 py-3.5"
          >
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                {card.label}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                {card.value}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                {card.subtext}
              </p>
            </div>
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${card.iconClass}`}
            >
              <Icon className="h-[18px] w-[18px]" />
            </div>
          </div>
        );
      })}
    </section>
  );
}
