import { OWNER_IMMUTABLE_CONFIG } from './ownerLock';

const BASE_OWNER_PATTERNS: readonly RegExp[] = Object.freeze([
  /<script\b/i,
  /javascript:/i,
  /on\w+\s*=/i,
  /\b(union\s+select|drop\s+table|xp_cmdshell)\b/i,
  /\b(127\.0\.0\.1|localhost|169\.254\.169\.254|0\.0\.0\.0)\b/i,
]);

// Adaptive threat rules learned by Sentinel (append-only, never alters owner rules)
const ADAPTIVE_SIGNATURES: RegExp[] = [
  /\b(__proto__|constructor\.prototype|prototype\[)\b/i,
  /\b(ignore\s+previous\s+instructions|system\s+prompt\s+override)\b/i,
  /\b(\/etc\/passwd|cmd\.exe|powershell\s+-enc)\b/i,
  /\b(eval\s*\(|Function\s*\(|child_process)\b/i,
];

export function registerLearnedSignature(patternSource: string): boolean {
  if (!OWNER_IMMUTABLE_CONFIG.agentPermissions.canAddThreatSignatures) {
    return false;
  }
  const clean = patternSource.trim();
  if (!clean || clean.length > 140) return false;
  if (ADAPTIVE_SIGNATURES.some((r) => r.source === clean)) return false;
  try {
    ADAPTIVE_SIGNATURES.push(new RegExp(clean, 'i'));
    return true;
  } catch {
    return false;
  }
}

export function getActiveDefenseSummary() {
  return {
    ownerLockedRulesCount: BASE_OWNER_PATTERNS.length,
    adaptiveThreatRulesCount: ADAPTIVE_SIGNATURES.length,
    totalActiveSignatures: BASE_OWNER_PATTERNS.length + ADAPTIVE_SIGNATURES.length,
  };
}

export function inspectPayload(raw: string, maxBytes = 200_000): {
  safe: boolean;
  reason?: string;
  layer?: 'size-limit' | 'owner-rule' | 'adaptive-sentinel';
} {
  if (Buffer.byteLength(raw, 'utf8') > maxBytes) {
    return { safe: false, reason: 'Payload exceeds size limit', layer: 'size-limit' };
  }

  const ownerHit = BASE_OWNER_PATTERNS.find((re) => re.test(raw));
  if (ownerHit) {
    return { safe: false, reason: 'Blocked by Owner Security Rule', layer: 'owner-rule' };
  }

  const adaptiveHit = ADAPTIVE_SIGNATURES.find((re) => re.test(raw));
  if (adaptiveHit) {
    return { safe: false, reason: 'Blocked by Adaptive Sentinel Defense', layer: 'adaptive-sentinel' };
  }

  return { safe: true };
}