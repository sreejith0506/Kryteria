import { Building2, LogOut, Mail, ShieldCheck, User, X } from 'lucide-react';

function getInitials(name) {
  if (!name) return 'K';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AccountModal({ user, isOfflineDemo, isOpen, onClose, onSignOut }) {
  if (!isOpen || !user) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="bento-card w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 font-mono text-sm font-bold text-white shadow-sm">
              {getInitials(user.fullName)}
            </div>
            <div>
              <h2 id="account-modal-title" className="text-base font-bold text-zinc-900 dark:text-white">
                {user.fullName}
              </h2>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {user.role || 'Technical Recruiter'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-white/[0.06] dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="bento-subcard mt-5 space-y-3 p-4 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
              <Mail className="h-3.5 w-3.5" />
              Email
            </span>
            <span className="font-semibold text-zinc-800 dark:text-zinc-100">{user.email}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
              <Building2 className="h-3.5 w-3.5" />
              Workspace
            </span>
            <span className="font-semibold text-zinc-800 dark:text-zinc-100">
              {user.company || 'Independent Workspace'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
              <User className="h-3.5 w-3.5" />
              Account ID
            </span>
            <span className="font-mono text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
              {user.id}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2.5 dark:border-white/[0.06]">
            <span className="inline-flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Session Mode
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                isOfflineDemo
                  ? 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {isOfflineDemo ? 'OFFLINE DEMO' : 'JWT SESSION'}
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-200/80 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:bg-white/[0.08]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-500"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
