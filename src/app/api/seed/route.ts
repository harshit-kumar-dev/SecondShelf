import { NextRequest, NextResponse } from 'next/server';
import { ensureDatabaseSeeded } from '@/lib/seedDatabase';

export async function POST(request: NextRequest) {
  try {
    const reset = request.nextUrl.searchParams.get('reset') === 'true';
    const result = await ensureDatabaseSeeded(reset);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error('Failed to seed database:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to seed database' },
      { status: 500 }
    );
  }
}
