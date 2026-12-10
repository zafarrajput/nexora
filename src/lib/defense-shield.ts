export type SecurityMode = 'NORMAL_ACTIVE' | 'HEIGHTENED_GUARD' | 'SAFE_ZONE';

export interface ThreatEvent {
  id: string;
  kind: 'payload_probe' | 'burst_traffic' | 'account_anomaly' | 'safe_zone_shift';
  severity: 'low' | 'medium' | 'high' | 'critical';
  detail: string;
  timestamp: string;
}

export interface ShieldState {
  mode: SecurityMode;
  threatLevel: number;
  blockedAttacks: number;
  protectedUsersCount: number;
  safeZoneReason: string | null;
  lastUpdated: string;
  events: ThreatEvent[];
}

const SHIELD_KEY = 'nexora_defense_shield_v1';

const DEFAULT_SHIELD: ShieldState = {
  mode: 'NORMAL_ACTIVE',
  threatLevel: 8,
  blockedAttacks: 0,
  protectedUsersCount: 1,
  safeZoneReason: null,
  lastUpdated: new Date().toISOString(),
  events: [],
};

export function readShieldState(): ShieldState {
  if (typeof window === 'undefined') return DEFAULT_SHIELD;
  try {
    const raw = window.localStorage.getItem(SHIELD_KEY);
    if (!raw) return DEFAULT_SHIELD;
    return { ...DEFAULT_SHIELD, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SHIELD;
  }
}

export function inspectInputForAttack(input: string): { suspicious: boolean; reason?: string } {
  const s = String(input || '');
  if (/(<script|javascript:|onerror=|onload=|union\s+select|drop\s+table|\.\.\/|__proto__|constructor\[)/i.test(s)) {
    return { suspicious: true, reason: 'Malicious injection or traversal pattern neutralized' };
  }
  return { suspicious: false };
}

export function sanitizeUserPayload<T>(payload: T): T {
  if (typeof payload === 'string') {
    return payload.replace(/<[^>]*>?/gm, '').slice(0, 2000) as unknown as T;
  }
  if (Array.isArray(payload)) {
    return payload.map((item) => sanitizeUserPayload(item)) as unknown as T;
  }
  if (payload && typeof payload === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(payload as Record<string, unknown>)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      clean[k] = sanitizeUserPayload(v);
    }
    return clean as T;
  }
  return payload;
}

export function reportSecuritySignal(params: { kind: ThreatEvent['kind']; detail: string; delta?: number; mainAccountAttack?: boolean }): ShieldState {
  const cur = readShieldState();
  const bump = params.mainAccountAttack ? 45 : (params.delta ?? 18);
  const nextLevel = Math.min(100, Math.max(0, cur.threatLevel + bump));
  const shouldEnterSafeZone = Boolean(params.mainAccountAttack) || nextLevel >= 70;
  const nextMode: SecurityMode = shouldEnterSafeZone ? 'SAFE_ZONE' : nextLevel >= 35 ? 'HEIGHTENED_GUARD' : 'NORMAL_ACTIVE';
  const ev: ThreatEvent = {
    id: 'ev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
    kind: shouldEnterSafeZone && cur.mode !== 'SAFE_ZONE' ? 'safe_zone_shift' : params.kind,
    severity: shouldEnterSafeZone ? 'critical' : nextLevel >= 35 ? 'high' : 'medium',
    detail: params.detail,
    timestamp: new Date().toISOString(),
  };
  const nextState: ShieldState = {
    mode: nextMode,
    threatLevel: nextLevel,
    blockedAttacks: cur.blockedAttacks + 1,
    protectedUsersCount: Math.max(1, cur.protectedUsersCount),
    safeZoneReason: shouldEnterSafeZone ? (params.mainAccountAttack ? 'Main account attack detected - automatic Safe Zone engaged to protect owner & users' : 'High threat score (' + nextLevel + '/100) - automatic Safe Zone engaged') : cur.safeZoneReason,
    lastUpdated: new Date().toISOString(),
    events: [ev, ...cur.events].slice(0, 30),
  };
  if (typeof window !== 'undefined') {
    try { window.localStorage.setItem(SHIELD_KEY, JSON.stringify(nextState)); } catch {}
    fetch('/api/security/shield', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: nextState, event: ev }),
      keepalive: true,
    }).catch(() => {});
  }
  return nextState;
}

export function recoverFromSafeZone(): ShieldState {
  const cur = readShieldState();
  const restored: ShieldState = {
    ...cur,
    mode: 'NORMAL_ACTIVE',
    threatLevel: 10,
    safeZoneReason: null,
    lastUpdated: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try { window.localStorage.setItem(SHIELD_KEY, JSON.stringify(restored)); } catch {}
    fetch('/api/security/shield', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state: restored, action: 'recover' }),
      keepalive: true,
    }).catch(() => {});
  }
  return restored;
}
