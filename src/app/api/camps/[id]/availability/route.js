import { NextResponse } from 'next/server';
import { getCampById } from '@/lib/campsData';
import { isPmsApiConfigured, requestPms } from '@/lib/pmsServerBridge';
import {
  computeLiveAvailability,
  computeLiveMonthCalendar,
  fetchLivePropertyDetails,
  parseBatchDateInterval,
} from '@/lib/pmsLiveAvailability';

export const dynamic = 'force-dynamic';

export async function GET(request, context) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get('date') || searchParams.get('batch') || '';
    const month = searchParams.get('month') || '';

    const camp = getCampById(id);
    const propertyId = camp?.id || id;

    // 1. Primary Enterprise Path: Call PMS HTTPS Gateway (/api/availability)
    if (isPmsApiConfigured()) {
      try {
        const qs = new URLSearchParams({ propertyId });
        if (month) {
          qs.set('month', month);
        } else {
          const parsed = parseBatchDateInterval(dateStr);
          if (parsed?.checkInDate) qs.set('checkIn', parsed.checkInDate);
          if (parsed?.checkOutDate) qs.set('checkOut', parsed.checkOutDate);
          if (!parsed && dateStr) qs.set('date', dateStr);
        }
        const pmsRes = await requestPms(`/api/availability?${qs.toString()}`, { timeoutMs: 5000 });
        if (pmsRes.status === 200 && pmsRes.payload?.success) {
          if (month && Array.isArray(pmsRes.payload.days)) {
            const totalCapacity = pmsRes.payload.days.reduce(
              (max, d) => Math.max(max, Number(d.totalUnits || 0)),
              0,
            );
            return NextResponse.json({
              success: true,
              source: 'pms_api',
              propertyId: pmsRes.payload.propertyId || propertyId,
              calendar: pmsRes.payload.days.map((d) => ({
                date: d.date,
                available: d.availableUnits,
                total: d.totalUnits,
                status: d.status,
                minPrice: d.minPrice,
                isBlocked: d.isBlocked,
              })),
              totalCapacity,
            });
          }

          if (Array.isArray(pmsRes.payload.rooms)) {
            return NextResponse.json({
              success: true,
              source: 'pms_api',
              propertyId: pmsRes.payload.propertyId || propertyId,
              interval: {
                checkInDate: pmsRes.payload.checkIn,
                checkOutDate: pmsRes.payload.checkOut,
              },
              rooms: pmsRes.payload.rooms.map((r) => ({
                ...r,
                id: r.roomId,
                available: r.availableUnits,
                total: r.totalUnits,
                price: r.effectivePrice ?? r.basePrice,
              })),
            });
          }
        }
      } catch {
        // Fall through to legacy DB fallback only if configured
      }
    }

    // 2. Fallback: Legacy direct DB pool (only if PMS_DATABASE_URL is set)
    if (month) {
      const calData = await computeLiveMonthCalendar({
        propertyId,
        rooms: camp?.rooms || [],
        yearMonth: month,
      });
      return NextResponse.json({
        success: true,
        propertyId,
        calendar: calData.dates,
        totalCapacity: calData.totalCapacity,
      });
    }

    const liveData = await computeLiveAvailability({
      propertyId,
      rooms: camp?.rooms || [],
      dateStr,
    });
    const liveDetails = await fetchLivePropertyDetails(propertyId);

    return NextResponse.json({
      success: true,
      propertyId,
      interval: liveData.interval,
      rooms: liveData.rooms,
      property: liveDetails
        ? {
            checkInTime: liveDetails.checkInTime,
            checkOutTime: liveDetails.checkOutTime,
            cancellationPolicy: liveDetails.cancellationPolicy,
            inclusions: liveDetails.inclusions,
            exclusions: liveDetails.exclusions,
            amenities: liveDetails.amenities,
          }
        : null,
    });
  } catch (err) {
    console.error('[API Camp Availability Error]', err);
    return NextResponse.json({ success: false, message: 'Failed to resolve live availability' }, { status: 500 });
  }
}
