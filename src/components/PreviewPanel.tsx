import { useEffect, useState } from 'react';
import { downloadBlob } from '../lib/api';

export interface PreviewState {
  kind: 'idle' | 'loading' | 'error' | 'ready';
  blob?: Blob;
  filename?: string;
  generationMs?: number | null;
  errorMessage?: string;
}

interface Props {
  state: PreviewState;
  onGenerate: () => void;
  onCancel?: () => void;
  canGenerate: boolean;
}

export function PreviewPanel({ state, onGenerate, onCancel, canGenerate }: Props) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (state.kind !== 'ready' || !state.blob) {
      setObjectUrl(null);
      return;
    }
    const url = URL.createObjectURL(state.blob);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [state]);

  return (
    <section className="card flex h-full min-h-0 flex-col p-4">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-primary">PDF Preview</h2>
          <p className="text-xs text-muted-fg">
            Generated live via your PDF service (Playwright + Chromium).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {state.kind === 'loading' && onCancel && (
            <button className="btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button
            className="btn-primary"
            onClick={onGenerate}
            disabled={!canGenerate || state.kind === 'loading'}
          >
            {state.kind === 'loading' ? <Spinner /> : null}
            {state.kind === 'loading' ? 'Generating…' : 'Generate PDF'}
          </button>
          <button
            className="btn-accent"
            disabled={state.kind !== 'ready' || !state.blob}
            onClick={() => state.blob && state.filename && downloadBlob(state.blob, state.filename)}
            title="Download generated PDF"
          >
            Download
          </button>
        </div>
      </header>

      <StatusStrip state={state} />

      <div className="mt-3 flex-1 min-h-0 overflow-hidden rounded-lg border border-border bg-secondary">
        {state.kind === 'ready' && objectUrl ? (
          <iframe
            title="Generated PDF preview"
            src={`${objectUrl}#toolbar=1&navpanes=0`}
            className="h-full w-full bg-white"
          />
        ) : state.kind === 'loading' ? (
          <PlaceholderLoading />
        ) : state.kind === 'error' ? (
          <PlaceholderError message={state.errorMessage || 'Unknown error'} />
        ) : (
          <PlaceholderIdle />
        )}
      </div>
    </section>
  );
}

function StatusStrip({ state }: { state: PreviewState }) {
  if (state.kind === 'ready') {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#BFDFC2] bg-[#E8F4E9] px-3 py-1.5 text-xs text-success">
        <span className="font-semibold">PDF ready</span>
        {state.filename && (
          <span className="chip border-success/30 bg-white text-success truncate max-w-[260px]">
            {state.filename}
          </span>
        )}
        {state.blob && (
          <span className="opacity-80">{(state.blob.size / 1024).toFixed(1)} KB</span>
        )}
        {typeof state.generationMs === 'number' && (
          <span className="ml-auto opacity-80">
            Generated in <strong>{state.generationMs.toLocaleString()}</strong> ms
          </span>
        )}
      </div>
    );
  }
  if (state.kind === 'error') {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-[#EFB6B6] bg-[#FBE6E6] px-3 py-1.5 text-xs text-destructive">
        <strong>Failed:</strong> <span className="break-words">{state.errorMessage}</span>
      </div>
    );
  }
  if (state.kind === 'loading') {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs text-primary">
        <Spinner /> Sending payload to PDF service…
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-border bg-secondary/60 px-3 py-1.5 text-xs text-muted-fg">
      Press <strong>Generate PDF</strong> to render the report.
    </div>
  );
}

function PlaceholderIdle() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-fg shadow-soft">
        <DocIcon />
      </div>
      <p className="text-sm font-semibold text-primary">No PDF generated yet</p>
      <p className="max-w-sm text-xs text-muted-fg">
        Paste a vehicle report on the left, then press <strong>Generate PDF</strong> to render an
        A4 dealer-grade report with selectable text and embedded damage diagram.
      </p>
    </div>
  );
}

function PlaceholderLoading() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
      <Spinner className="h-7 w-7 text-primary" />
      <p className="text-sm font-semibold text-primary">Rendering report…</p>
      <p className="text-xs text-muted-fg">
        Playwright is composing your PDF — typically 2–5 seconds.
      </p>
    </div>
  );
}

function PlaceholderError({ message }: { message: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-destructive text-destructive-fg shadow-soft">
        !
      </div>
      <p className="text-sm font-semibold text-destructive">Generation failed</p>
      <pre className="max-w-md whitespace-pre-wrap rounded-md bg-white p-2 text-left text-[11px] text-destructive">
        {message}
      </pre>
    </div>
  );
}

function Spinner({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`h-4 w-4 animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DocIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M14 3v5h5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 13h6M9 17h6M9 9h2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
