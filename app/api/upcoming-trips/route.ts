import { NextResponse } from 'next/server';
import { getGroupTrips } from '@/lib/group-trips';

export const revalidate = 300;

export async function GET() {
  const trips = await getGroupTrips();
  return NextResponse.json({ trips: trips.slice(0, 6) }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
}
