import { useMemo, useRef } from 'react';

interface Props {
  value: string;
  onChange: (next: string) => void;
  onLoadSample: () => void;
  onClear: () => void;
}

export interface ParsedSummary {
  valid: boolean;
  error?: string;
  vrm?: string;
  make?: string;
  model?: string;
  status?: string;
  bytes: number;
}

export function summariseJson(text: string): ParsedSummary {
  const bytes = new Blob([text]).size;
  if (!text.trim()) return { valid: false, bytes, error: 'JSON is empty' };
  try {
    const parsed = JSON.parse(text) as Record<string, unknown> | undefined;
    if (!parsed || typeof parsed !== 'object') {
      return { valid: false, bytes, error: 'Top-level value must be an object' };
    }
    const reportData = (parsed as { report_data?: Record<string, unknown> }).report_data;
    const vehicle =
      reportData && typeof reportData === 'object'
        ? ((reportData as { vehicle?: Record<string, unknown> }).vehicle ?? {})
        : {};
    const pick = (key: string): string | undefined => {
      const v = (parsed as Record<string, unknown>)[key];
      return typeof v === 'string' ? v : v != null ? String(v) : undefined;
    };
    const pickVeh = (key: string): string | undefined => {
      const v = (vehicle as Record<string, unknown>)[key];
      return typeof v === 'string' ? v : v != null ? String(v) : undefined;
    };
    return {
      valid: true,
      bytes,
      vrm: pick('registration_number') || pickVeh('vrm'),
      make: pick('make') || pickVeh('make'),
      model: pick('model') || pickVeh('model'),
      status: pick('overall_status'),
    };
  } catch (err) {
    return {
      valid: false,
      bytes,
      error: err instanceof Error ? err.message : 'Invalid JSON',
    };
  }
}

export function JsonEditor({ value, onChange, onLoadSample, onClear }: Props) {
  const summary = useMemo(() => summariseJson(value), [value]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFile = async (file: File) => {
    const text = await file.text();
    onChange(text);
  };

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(value);
      onChange(JSON.stringify(parsed, null, 2));
    } catch {
      /* leave as-is on parse error */
    }
  };

  return (
    <section className="card flex h-full min-h-0 flex-col p-4">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-primary">Report JSON</h2>
          <p className="text-xs text-muted-fg">
            Paste the vehicle-report payload (see <code>sample.json</code>).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = '';
            }}
          />
          <button className="btn-secondary" onClick={() => fileRef.current?.click()}>
            Upload .json
          </button>
          <button className="btn-secondary" onClick={onLoadSample}>
            Load sample
          </button>
          <button className="btn-secondary" onClick={handleFormat} disabled={!summary.valid}>
            Format
          </button>
          <button className="btn-ghost text-destructive" onClick={onClear}>
            Clear
          </button>
        </div>
      </header>

      <SummaryBar summary={summary} />

      <div className="mt-3 flex-1 min-h-0">
        <textarea
          spellCheck={false}
          className="json-area resize-none"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder='{ "registration_number": "YG13AYN", ... }'
        />
      </div>
    </section>
  );
}

function SummaryBar({ summary }: { summary: ParsedSummary }) {
  const kb = (summary.bytes / 1024).toFixed(1);
  if (!summary.valid) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-[#EFB6B6] bg-[#FBE6E6] px-3 py-1.5 text-xs text-destructive">
        <span className="font-semibold">Invalid JSON</span>
        <span className="truncate">{summary.error}</span>
        <span className="ml-auto opacity-70">{kb} KB</span>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#BFDFC2] bg-[#E8F4E9] px-3 py-1.5 text-xs text-success">
      <span className="font-semibold">Valid</span>
      {summary.vrm && <span className="chip border-success/30 bg-white text-success">{summary.vrm}</span>}
      {(summary.make || summary.model) && (
        <span className="text-success/80">
          {summary.make} {summary.model}
        </span>
      )}
      {summary.status && (
        <span className="chip border-success/30 bg-white text-success">
          {summary.status}
        </span>
      )}
      <span className="ml-auto opacity-70">{kb} KB</span>
    </div>
  );
}
