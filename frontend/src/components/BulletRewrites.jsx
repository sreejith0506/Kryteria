import { useState } from 'react';
import { Check, Copy, Wand2 } from 'lucide-react';

export default function BulletRewrites({ suggestions = [] }) {
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopyBullet = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleCopyAll = async () => {
    if (!suggestions.length) return;
    try {
      await navigator.clipboard.writeText(suggestions.map((b) => `• ${b}`).join('\n'));
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <section className="bento-card p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Wand2 className="h-4 w-4" />
          </div>
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
              AI Bullet-Point Rewriter
            </span>
            <h3 className="text-base font-bold tracking-tight text-zinc-900 dark:text-white">
              Impact &amp; Keyword Optimization
            </h3>
          </div>
        </div>

        {suggestions.length > 0 && (
          <button
            type="button"
            onClick={handleCopyAll}
            className={`no-print inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition ${
              copiedAll
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                : 'border-zinc-200/80 bg-zinc-50 text-zinc-600 hover:border-indigo-400/50 hover:text-indigo-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300'
            }`}
          >
            {copiedAll ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied All!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy All</span>
              </>
            )}
          </button>
        )}
      </div>

      {suggestions.length > 0 ? (
        <div className="space-y-2.5">
          {suggestions.map((bullet, idx) => {
            const isCopied = copiedIndex === idx;
            return (
              <div
                key={`${idx}-${bullet.slice(0, 20)}`}
                className="group relative flex items-start justify-between gap-3 rounded-xl border border-zinc-200/80 border-l-2 border-l-indigo-500 bg-zinc-50/70 p-4 transition-all duration-150 hover:border-zinc-300 hover:bg-white dark:border-white/[0.07] dark:border-l-indigo-400 dark:bg-zinc-950/60 dark:hover:border-white/[0.14] dark:hover:bg-zinc-900/80"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-indigo-500/20 bg-indigo-500/10 font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">
                    {bullet}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyBullet(bullet, idx)}
                  title="Copy bullet rewrite"
                  className={`no-print inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition ${
                    isCopied
                      ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                      : 'border-zinc-200/80 bg-white text-zinc-500 hover:border-indigo-400/50 hover:text-indigo-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-400 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3 w-3" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs italic text-zinc-400 dark:text-zinc-500">
          No bullet rewrite suggestions generated.
        </p>
      )}
    </section>
  );
}
