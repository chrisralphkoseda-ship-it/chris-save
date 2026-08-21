import { NextResponse } from 'next/server';
import { PUBLIC_BUILD_SHA } from '../../../lib/public-config';

export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json({ ok: true, service: 'chris-save-web', build: PUBLIC_BUILD_SHA }, {
    headers: { 'cache-control': 'no-store' }
  });
}
