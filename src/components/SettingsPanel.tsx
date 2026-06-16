import { useEffect, useState } from 'react';
import { fetchHealth, HealthInfo } from '../lib/api';

interface Props {
  apiUrl: string;
  apiKey: string;
  onChange: (next: { apiUrl: string; apiKey: string }) => void;
}

type HealthState =
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'ok'; info: HealthInfo }
  | { kind: 'error'; message: string };

export function SettingsPanel({ apiUrl, apiKey, onChange }: Props) {
  const [showKey, setShowKey] = useState(false);
  const [health, setHealth] = useState<HealthState>({ kind: 'idle' });

  useEffect(() => {
    let cancelled = false;
    const ac = new AbortController();
    setHealth({ kind: 'checking' });
    fetchHealth(apiUrl, ac.signal)
      .then((info) => {
        if (!cancelled) setHealth({ kind: 'ok', info });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Unable to reach service';
        setHealth({ kind: 'error', message });
      });
    return () => {
      cancelled = true;
      ac.abort();
    };
  }, [apiUrl]);

  return (
    <section className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold text-primary">Service Settings</h2>
        <HealthBadge state={health} />
      </div>

      <div className="space-y-3">
        <label className="block">
          <span className="label">PDF service URL</span>
          <input
            className="input mt-1"
            value={apiUrl}
            onChange={(e) => onChange({ apiUrl: e.target.value, apiKey })}
            placeholder="http://localhost:4000"
            autoComplete="off"
            spellCheck={false}
          />
        </label>

        <label className="block">
          <span className="label">API key (X-API-Key)</span>
          <div className="mt-1 flex gap-2">
            <input
              className="input font-mono"
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => onChange({ apiUrl, apiKey: e.target.value })}
              placeholder="paste your key…"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="btn-secondary shrink-0"
              title={showKey ? 'Hide key' : 'Show key'}
            >
              {showKey ? 'Hide' : 'Show'}
            </button>
          </div>
        </label>

        <p className="text-xs text-muted-fg">
          Settings are stored locally in your browser. For production, never expose your real key in
          the client — proxy through your backend instead (see <code>README.md</code>).
        </p>
      </div>
    </section>
  );
}

function HealthBadge({ state }: { state: HealthState }) {
  if (state.kind === 'checking')
    return <span className="chip border-border bg-secondary text-primary">Checking…</span>;
  if (state.kind === 'ok')
    return (
      <span
        className="chip border-[#BFDFC2] bg-[#E8F4E9] text-success"
        title={`uptime ${state.info.uptime.toFixed(0)}s · ${state.info.env}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-success" /> Online
      </span>
    );
  if (state.kind === 'error')
    return (
      <span
        className="chip border-[#EFB6B6] bg-[#FBE6E6] text-destructive"
        title={state.message}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-destructive" /> Offline
      </span>
    );
  return null;
}
