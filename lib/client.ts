export type ApiData = { error?: string; wait?: number; detail?: string; id?: string };

export async function api(method: string, url: string, body?: unknown): Promise<{ ok: boolean; data: ApiData }> {
  try {
    const res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = (await res.json().catch(() => ({}))) as ApiData;
    return { ok: res.ok, data: res.ok || data.error ? data : { error: 'server' } };
  } catch {
    return { ok: false, data: { error: 'server' } };
  }
}

export function errText(t: (k: string, v?: Record<string, string | number>) => string, d: ApiData) {
  const key = 'err.' + d.error;
  const txt = t(key, { s: d.wait ?? '' });
  const base = txt === key ? d.error || t('err.server') : txt;
  return d.detail ? `${base}: ${d.detail}` : base;
}
