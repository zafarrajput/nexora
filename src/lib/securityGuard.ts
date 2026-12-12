const SUSPICIOUS_PATTERNS = [
  /<script\b/i,
  /javascript:/i,
  /on\w+\s*=/i,
  /\b(union\s+select|drop\s+table|xp_cmdshell)\b/i,
  /\b(127\.0\.0\.1|localhost|169\.254\.169\.254|0\.0\.0\.0)\b/i,
];

export function inspectPayload(raw: string, maxBytes = 200_000): {
  safe: boolean;
  reason?: string;
} {
  if (Buffer.byteLength(raw, 'utf8') > maxBytes) {
    return { safe: false, reason: 'Payload exceeds size limit' };
  }
  const hit = SUSPICIOUS_PATTERNS.find((re) => re.test(raw));
  if (hit) {
    return { safe: false, reason: 'Blocked suspicious pattern' };
  }
  return { safe: true };
}