import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Logo } from './components/Logo';
import { SettingsPanel } from './components/SettingsPanel';
import { JsonEditor, summariseJson } from './components/JsonEditor';
import { PreviewPanel, PreviewState } from './components/PreviewPanel';
import { generatePdf } from './lib/api';
import { sampleReport } from './lib/sample';

const STORAGE_KEYS = {
  apiUrl: 'motovo.pdfApiUrl',
  apiKey: 'motovo.pdfApiKey',
  json: 'motovo.lastJson',
};

const DEFAULT_API_URL = import.meta.env.VITE_PDF_API_URL || 'http://localhost:4000';
const DEFAULT_API_KEY = import.meta.env.VITE_PDF_API_KEY || '';

function loadInitialJson(): string {
  const stored = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.json) : null;
  if (stored) return stored;
  return JSON.stringify(sampleReport, null, 2);
}

export default function App() {
  const [apiUrl, setApiUrl] = useState<string>(
    () => localStorage.getItem(STORAGE_KEYS.apiUrl) || DEFAULT_API_URL,
  );
  const [apiKey, setApiKey] = useState<string>(
    () => localStorage.getItem(STORAGE_KEYS.apiKey) || DEFAULT_API_KEY,
  );
  const [json, setJson] = useState<string>(() => loadInitialJson());
  const [preview, setPreview] = useState<PreviewState>({ kind: 'idle' });
  const abortRef = useRef<AbortController | null>(null);

  // Persist settings + last JSON
  useEffect(() => localStorage.setItem(STORAGE_KEYS.apiUrl, apiUrl), [apiUrl]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.apiKey, apiKey), [apiKey]);
  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem(STORAGE_KEYS.json, json), 400);
    return () => clearTimeout(t);
  }, [json]);

  const summary = useMemo(() => summariseJson(json), [json]);

  const canGenerate = summary.valid && !!apiUrl.trim() && !!apiKey.trim();

  const handleGenerate = useCallback(async () => {
    if (!canGenerate) return;
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;

    setPreview({ kind: 'loading' });
    try {
      const payload = JSON.parse(json);
      const result = await generatePdf({
        baseUrl: apiUrl,
        apiKey,
        payload,
        signal: ac.signal,
        inline: true,
      });
      setPreview({
        kind: 'ready',
        blob: result.blob,
        filename: result.filename,
        generationMs: result.generationMs,
      });
    } catch (err) {
      if ((err as { name?: string } | undefined)?.name === 'AbortError') {
        setPreview({ kind: 'idle' });
        return;
      }
      const message = err instanceof Error ? err.message : 'Unknown error';
      setPreview({ kind: 'error', errorMessage: message });
    }
  }, [apiKey, apiUrl, canGenerate, json]);

  const handleCancel = () => abortRef.current?.abort();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleGenerate();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleGenerate]);

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        canGenerate={canGenerate}
        isLoading={preview.kind === 'loading'}
        onGenerate={handleGenerate}
      />

      <main className="mx-auto grid w-full max-w-[1400px] flex-1 grid-cols-1 gap-4 px-4 pb-6 lg:grid-cols-[360px_minmax(0,1fr)_minmax(0,1fr)]">
        <aside className="flex flex-col gap-4 lg:sticky lg:top-[88px] lg:max-h-[calc(100vh-104px)]">
          <SettingsPanel
            apiUrl={apiUrl}
            apiKey={apiKey}
            onChange={({ apiUrl: u, apiKey: k }) => {
              setApiUrl(u);
              setApiKey(k);
            }}
          />
          <InfoCard />
        </aside>

        <div className="min-h-[70vh] lg:h-[calc(100vh-104px)]">
          <JsonEditor
            value={json}
            onChange={setJson}
            onLoadSample={() => setJson(JSON.stringify(sampleReport, null, 2))}
            onClear={() => setJson('')}
          />
        </div>

        <div className="min-h-[70vh] lg:h-[calc(100vh-104px)]">
          <PreviewPanel
            state={preview}
            onGenerate={handleGenerate}
            onCancel={handleCancel}
            canGenerate={canGenerate}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}

function TopBar({
  canGenerate,
  isLoading,
  onGenerate,
}: {
  canGenerate: boolean;
  isLoading: boolean;
  onGenerate: () => void;
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3">
        <Logo />
        <nav className="hidden items-center gap-2 text-xs text-muted-fg md:flex">
          <span className="chip border-border bg-secondary text-primary">
            Playwright · A4 · Selectable text
          </span>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer noopener"
            className="hidden text-muted-fg hover:text-primary lg:inline"
          >
            Docs
          </a>
        </nav>
        <button
          className="btn-primary"
          onClick={onGenerate}
          disabled={!canGenerate || isLoading}
          title={!canGenerate ? 'Settings or JSON not ready' : 'Generate PDF (Ctrl/Cmd+Enter)'}
        >
          {isLoading ? 'Generating…' : 'Generate PDF'}
        </button>
      </div>
    </header>
  );
}

function InfoCard() {
  return (
    <section className="card p-4 text-xs leading-relaxed text-muted-fg">
      <h3 className="mb-2 text-sm font-bold text-primary">Quick tips</h3>
      <ul className="space-y-1.5 list-disc pl-5">
        <li>
          The editor saves your last payload locally, so you can refresh without losing work.
        </li>
        <li>
          Use <kbd className="rounded border border-border bg-white px-1">Ctrl/Cmd</kbd>+
          <kbd className="rounded border border-border bg-white px-1">Enter</kbd> in the JSON box to
          regenerate.
        </li>
        <li>
          For production, never expose your API key in the browser. Proxy through your own server
          (see backend README).
        </li>
      </ul>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mx-auto w-full max-w-[1400px] px-4 pb-6 text-center text-xs text-muted-fg">
      © {new Date().getFullYear()} Motovo · PDF Studio for vehicle history reports.
    </footer>
  );
}
