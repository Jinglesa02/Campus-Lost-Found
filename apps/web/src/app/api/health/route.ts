import { NextResponse } from 'next/server';
import type { ApiSuccessResponse, HealthCheckResponse } from '@campus/types';

export async function GET() {
  const payload: ApiSuccessResponse<HealthCheckResponse> = {
    ok: true,
    data: {
      status: 'ok',
      service: 'campus-lost-found-web',
      version: '0.1.0',
      phase: 'phase-1-foundation',
      timestamp: new Date().toISOString(),
    },
  };

  return NextResponse.json(payload, { status: 200 });
}
