import { NextResponse } from 'next/server';
import { getAdminPayload, getClientIp } from '@/lib/authConfig';
import { checkRateLimit } from '@/lib/redis';
import { isPmsApiConfigured, pmsTenantId, requestPms } from '@/lib/pmsServerBridge';
import { fetchAllLiveProperties } from '@/lib/pmsLiveAvailability';

export async function GET(request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`ratelimit:camps_read:${ip}`, 120, 60);
  if (!limit.allowed) return NextResponse.json({ success: false, message: 'Too many requests' }, { status: 429 });
  if (isPmsApiConfigured()) {
    try {
      const tenantId = pmsTenantId();
      const qs = tenantId ? `?tenantId=${encodeURIComponent(tenantId)}` : '';
      const result = await requestPms(`/api/public/bootstrap${qs}`);
      if (result.status === 200 && result.payload?.success && Array.isArray(result.payload.properties)) {
        return NextResponse.json(result.payload.properties, { headers: { 'Cache-Control': 'no-store' } });
      }
      const fallbackProps = await requestPms(`/api/properties${qs}`);
      if (fallbackProps.status === 200 && fallbackProps.payload?.success && Array.isArray(fallbackProps.payload.properties)) {
        return NextResponse.json(fallbackProps.payload.properties, { headers: { 'Cache-Control': 'no-store' } });
      }
    } catch {
      // Fall back to legacy PMS Postgres pool below if configured
    }
  }

  try {
    const dbProperties = await fetchAllLiveProperties();
    if (Array.isArray(dbProperties) && dbProperties.length > 0) {
      return NextResponse.json(dbProperties, { headers: { 'Cache-Control': 'no-store' } });
    }
  } catch {
    // Ignore and return 503
  }

  return NextResponse.json({ success: false, message: 'PMS catalog unavailable' }, { status: 503 });
}

export async function POST(request) {
  const admin = getAdminPayload(request);
  if (!admin) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ success: false, message: 'Catalog editing must be done in PMS; website bulk sync is not supported.' }, { status: 501 });
}
