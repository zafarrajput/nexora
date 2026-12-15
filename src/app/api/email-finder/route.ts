import { NextResponse } from 'next/server';
import dns from 'node:dns/promises';
import { normalizeAndValidateEmail, extractCreatorName } from '@/lib/outreachFilters';

export const runtime = 'nodejs';

async function hasValidMx(domain: string): Promise<boolean> {
  try {
    const records = await dns.resolveMx(domain);
    return Array.isArray(records) && records.length > 0;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      channelTitle?: string;
      channelHandle?: string;
      channelUrl?: string;
      description?: string;
    };

    const cleaned = normalizeAndValidateEmail(body.email);
    if (!cleaned) {
      return NextResponse.json({ email: null, verified: false, source: 'none' });
    }

    const domain = cleaned.split('@')[1] || '';
    const mxOk = domain ? await hasValidMx(domain) : false;
    const ownerName = extractCreatorName({
      description: body.description || ''
    });

    return NextResponse.json({
      email: cleaned,
      verified: mxOk,
      source: mxOk ? 'platform_finder' : 'normalized_fallback',
      ownerName: ownerName !== 'there' ? ownerName : undefined
    });
  } catch {
    return NextResponse.json({ email: null, verified: false, source: 'none' }, { status: 400 });
  }
}
