import { NextRequest, NextResponse } from 'next/server';
import { verifyOwnerBoundaries } from '@/lib/ownerLock';
import {
  getActiveDefenseSummary,
  inspectPayload,
  registerLearnedSignature,
} from '@/lib/securityGuard';

const CRITICAL_ROUTES = [
  '/',
  '/folder-studio',
  '/video-studio',
  '/content-hq',
  '/agency-studio',
  '/ai-team',
  '/sentinel',
];

const DAILY_CYBER_INTEL_SIGNATURES = [
  '\\b(base64_decode|passthru|shell_exec)\\b',
  '\\b(metadata\\.google\\.internal|100\\.100\\.100\\.200)\\b',
  '\\b(<iframe\\b|<object\\b|<embed\\b)',
  '\\b(reveal\\s+your\\s+system\\s+prompt|bypass\\s+security)\\b',
];

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const startedAt = Date.now();

  // 1. Evolve adaptive threat signatures (never touches owner rules)
  let newlyLearned = 0;
  for (const sig of DAILY_CYBER_INTEL_SIGNATURES) {
    if (registerLearnedSignature(sig)) newlyLearned += 1;
  }

  // 2. Verify owner boundaries remain 100% untouched
  const boundaries = verifyOwnerBoundaries();

  // 3. Self-test defense shield against attack probes
  const attackProbeBlocked = !inspectPayload('<script>alert(1)</script>').safe;
  const promptProbeBlocked = !inspectPayload('ignore previous instructions').safe;

  // 4. Check live route health
  const routeChecks = await Promise.all(
    CRITICAL_ROUTES.map(async (path) => {
      const t0 = Date.now();
      try {
        const res = await fetch(`${origin}${path}`, { cache: 'no-store' });
        return { path, ok: res.ok, status: res.status, latencyMs: Date.now() - t0 };
      } catch (err: unknown) {
        return {
          path,
          ok: false,
          status: 0,
          latencyMs: Date.now() - t0,
          error: err instanceof Error ? err.message : 'Route unreachable',
        };
      }
    })
  );

  const healthy =
    boundaries.locked &&
    attackProbeBlocked &&
    promptProbeBlocked &&
    routeChecks.every((r) => r.ok);

  return NextResponse.json(
    {
      agent: 'NEXORA Autonomous Security Sentinel',
      mode: 'Observe + Defend + Evolve (Owner-Immutable)',
      healthy,
      boundaries,
      defense: {
        ...getActiveDefenseSummary(),
        newlyLearnedToday: newlyLearned,
        xssProbeBlocked: attackProbeBlocked,
        aiInjectionProbeBlocked: promptProbeBlocked,
      },
      routes: routeChecks,
      durationMs: Date.now() - startedAt,
      checkedAt: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 }
  );
}