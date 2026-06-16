export interface GeneratePdfOptions {
  baseUrl: string;
  apiKey: string;
  payload: unknown;
  filename?: string;
  inline?: boolean;
  signal?: AbortSignal;
}

export interface GeneratePdfResult {
  blob: Blob;
  filename: string;
  generationMs: number | null;
}

function extractFilenameFromDisposition(value: string | null): string | null {
  if (!value) return null;
  // Examples:
  //   attachment; filename="motovo-car-check-YG13AYN.pdf"
  //   inline; filename=report.pdf
  const m = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(value);
  return m?.[1] ?? null;
}

export async function generatePdf(opts: GeneratePdfOptions): Promise<GeneratePdfResult> {
  const url = new URL(
    '/generate-car-check-pdf',
    opts.baseUrl.replace(/\/+$/, '') + '/',
  );
  if (opts.filename) url.searchParams.set('filename', opts.filename);
  if (opts.inline) url.searchParams.set('inline', '1');

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': opts.apiKey,
    },
    body: JSON.stringify(opts.payload),
    signal: opts.signal,
  });

  if (!res.ok) {
    let detail = '';
    try {
      const body = await res.json();
      detail = body.message || body.error || JSON.stringify(body);
    } catch {
      detail = await res.text().catch(() => '');
    }
    throw new Error(`PDF service responded ${res.status}: ${detail || res.statusText}`);
  }

  const blob = await res.blob();
  const filename =
    extractFilenameFromDisposition(res.headers.get('content-disposition')) ||
    `${opts.filename || 'motovo-car-check'}.pdf`;
  const genMsRaw = res.headers.get('x-generation-time-ms');
  const generationMs = genMsRaw ? Number(genMsRaw) : null;

  return { blob, filename, generationMs };
}

export interface HealthInfo {
  status: string;
  uptime: number;
  env: string;
}

export async function fetchHealth(baseUrl: string, signal?: AbortSignal): Promise<HealthInfo> {
  const url = new URL('/health', baseUrl.replace(/\/+$/, '') + '/');
  const res = await fetch(url.toString(), { signal });
  if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
  return res.json();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
