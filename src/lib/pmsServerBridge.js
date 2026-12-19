import 'server-only';

export function isPmsApiConfigured() {
  return Boolean(process.env.PMS_API_URL || process.env.PMS_BASE_URL || process.env.NEXT_PUBLIC_PMS_URL);
}

export function pmsServerUrl() {
  const configured = process.env.PMS_API_URL || process.env.PMS_BASE_URL || process.env.NEXT_PUBLIC_PMS_URL;
  if (!configured) throw new Error('PMS_API_URL / PMS_BASE_URL is not configured');
  const url = new URL(configured);
  if (url.protocol !== 'https:' && !(['localhost', '127.0.0.1'].includes(url.hostname) && url.protocol === 'http:')) {
    throw new Error('PMS_API_URL must use HTTPS');
  }
  return url.origin;
}

export function pmsApiKey() {
  return (
    process.env.PMS_API_KEY ||
    process.env.PMS_SECRET_API_KEY ||
    process.env.NEXT_PUBLIC_PMS_API_KEY ||
    ''
  ).trim();
}

export function pmsTenantId() {
  const tenantId = process.env.PMS_TENANT_ID || process.env.NEXT_PUBLIC_PMS_TENANT_ID;
  if (!tenantId && !pmsApiKey() && process.env.NODE_ENV === 'production') {
    throw new Error('Either PMS_API_KEY or PMS_TENANT_ID must be configured');
  }
  return tenantId || '';
}

export async function requestPms(path, { method = 'GET', body, idempotencyKey, apiKey, timeoutMs = 10000 } = {}) {
  const effectiveKey = String(apiKey || pmsApiKey() || '').trim();
  const tenant = pmsTenantId();
  const headers = {
    Accept: 'application/json',
  };
  if (tenant) {
    headers['X-PMS-Tenant-Id'] = tenant;
  }
  if (effectiveKey) {
    headers.Authorization = `Bearer ${effectiveKey}`;
    headers['X-PMS-Key'] = effectiveKey;
    headers['X-API-Key'] = effectiveKey;
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

  const response = await fetch(`${pmsServerUrl()}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(timeoutMs),
  });
  const payload = await response.json().catch(() => null);
  if (!payload || typeof payload !== 'object') {
    return { status: 502, payload: { success: false, message: 'PMS returned an invalid response' } };
  }
  return { status: response.status, payload };
}
