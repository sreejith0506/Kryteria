import { useRef, useState } from 'react';
import { CheckCircle2, FileText, Sparkles, UploadCloud, X } from 'lucide-react';

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ResumeDropzone({
  file,
  onFileSelect,
  onFileRemove,
  onValidationError,
  disabled,
  isAnalyzing = false,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndSelect = (candidateFile) => {
    if (!candidateFile) return;

    const isPdfExtension = candidateFile.name?.toLowerCase().endsWith('.pdf');
    const isPdfMime = !candidateFile.type || candidateFile.type === 'application/pdf';

    if (!isPdfExtension || !isPdfMime) {
      onValidationError('Invalid file format. Please upload a .pdf resume file.');
      return;
    }

    if (candidateFile.size === 0) {
      onValidationError('The selected PDF file is empty.');
      return;
    }

    if (candidateFile.size > MAX_SIZE_BYTES) {
      onValidationError('Resume PDF exceeds the 5MB maximum upload limit.');
      return;
    }

    onFileSelect(candidateFile);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const droppedFile = event.dataTransfer.files?.[0];
    validateAndSelect(droppedFile);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleInputChange = (event) => {
    const selected = event.target.files?.[0];
    validateAndSelect(selected);
    event.target.value = '';
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Candidate Resume
        </label>
        <span className="rounded-md border border-zinc-200/80 bg-zinc-100/80 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-zinc-600 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-zinc-400">
          PDF • MAX 5MB
        </span>
      </div>

      {!file ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed px-5 py-7 text-center transition-all duration-200 ${
            isDragging
              ? 'border-indigo-500 bg-indigo-500/10 ring-4 ring-indigo-500/15'
              : 'border-zinc-300 bg-zinc-50/70 hover:border-indigo-500/60 hover:bg-indigo-500/[0.04] hover:shadow-[0_0_28px_-8px_rgba(99,102,241,0.35)] dark:border-white/[0.14] dark:bg-zinc-950/50 dark:hover:border-indigo-400/50 dark:hover:bg-indigo-500/[0.06]'
          } ${disabled ? 'pointer-events-none opacity-60' : ''}`}
        >
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200/80 bg-white text-indigo-600 shadow-editorial-sm transition duration-200 group-hover:scale-105 group-hover:border-indigo-400/50 dark:border-white/[0.08] dark:bg-zinc-900 dark:text-indigo-400">
            <UploadCloud className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            Drop resume PDF here, or{' '}
            <span className="text-indigo-600 underline decoration-indigo-500/40 underline-offset-2 dark:text-indigo-400">
              browse files
            </span>
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Text-selectable PDF for instant ATS extraction
          </p>
        </div>
      ) : (
        <div
          className={`relative overflow-hidden rounded-xl border p-3.5 transition-all duration-200 ${
            isAnalyzing
              ? 'border-indigo-500/50 bg-indigo-500/[0.07] shadow-[0_0_24px_-6px_rgba(99,102,241,0.35)] dark:border-indigo-400/40 dark:bg-indigo-500/10'
              : 'border-indigo-500/25 bg-indigo-500/[0.05] dark:border-indigo-400/20 dark:bg-indigo-500/[0.07]'
          }`}
        >
          {/* Animated scan-line overlay while analyzing */}
          {isAnalyzing && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-8 animate-scan-line bg-gradient-to-b from-transparent via-indigo-400/30 to-transparent dark:via-indigo-400/35"
            >
              <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-indigo-400 to-transparent shadow-[0_0_12px_rgba(129,140,248,0.9)]" />
            </div>
          )}

          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
                {isAnalyzing ? (
                  <Sparkles className="h-[18px] w-[18px] animate-pulse" />
                ) : (
                  <FileText className="h-[18px] w-[18px]" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {file.name}
                  </p>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                </div>
                <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  <span>{formatBytes(file.size)}</span>
                  <span className="text-zinc-300 dark:text-zinc-700">•</span>
                  <span className={isAnalyzing ? 'text-indigo-600 dark:text-indigo-300' : ''}>
                    {isAnalyzing ? 'Scanning document...' : 'Ready for ATS scan'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onFileRemove}
              disabled={disabled}
              aria-label="Remove selected resume"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-zinc-400 transition hover:border-rose-500/25 hover:bg-rose-500/10 hover:text-rose-500 disabled:pointer-events-none disabled:opacity-40"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleInputChange}
        className="hidden"
      />
    </div>
  );
}
