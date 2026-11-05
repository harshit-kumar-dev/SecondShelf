import { NextResponse } from 'next/server';
import { connection } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET() {
  await connection();
  try {
    await connectToDatabase();
    return NextResponse.json({ ok: true, database: 'connected' });
  } catch (error) {
    console.error('Database healthcheck failed:', error);
    return NextResponse.json(
      { ok: false, error: 'Database connection failed' },
      { status: 500 }
    );
  }
}
