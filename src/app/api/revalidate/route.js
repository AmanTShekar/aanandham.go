import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

function verifyPmsSignature(rawBody, secret, signatureHeader, maxSkewSec = 300) {
  if (!rawBody || !secret || !signatureHeader) return false;
  const parts = Object.fromEntries(
    String(signatureHeader)
      .split(',')
      .map((kv) => kv.split('=').map((s) => s.trim()))
      .filter(([k, v]) => k && v),
  );
  const ts = Number(parts.t);
  const v1 = parts.v1;
  if (!Number.isFinite(ts) || !v1) return false;
  if (Math.abs(Math.floor(Date.now() / 1000) - ts) > maxSkewSec) return false;

  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${ts}.${rawBody}`)
    .digest('hex');

  const a = Buffer.from(v1, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(request) {
  const secret = process.env.PMS_WEBHOOK_SECRET || process.env.REVALIDATE_SECRET || '';
  if (!secret) {
    return NextResponse.json(
      { success: false, message: 'PMS_WEBHOOK_SECRET is not configured' },
      { status: 503 },
    );
  }

  const rawBody = await request.text().catch(() => '');
  const sigHeader = request.headers.get('x-pms-signature') || '';
  if (!verifyPmsSignature(rawBody, secret, sigHeader)) {
    return NextResponse.json(
      { success: false, message: 'Invalid or expired webhook signature' },
      { status: 403 },
    );
  }

  let payload = {};
  try {
    payload = JSON.parse(rawBody);
  } catch {
    payload = {};
  }

  revalidatePath('/', 'layout');
  revalidatePath('/camps', 'page');
  revalidatePath('/camps/[id]', 'page');
  if (payload?.propertyId) {
    revalidatePath(`/camps/${payload.propertyId}`, 'page');
  }

  return NextResponse.json({
    success: true,
    revalidated: true,
    event: payload?.event || 'catalog.updated',
    propertyId: payload?.propertyId || null,
  });
}
