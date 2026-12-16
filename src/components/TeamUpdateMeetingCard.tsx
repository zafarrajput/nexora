'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';

type RouteKey =
  | '/ai-team'
  | '/outreach'
  | '/folder-studio'
  | '/content-hq'
  | '/video-studio'
  | '/whatsapp-bridge'
  | '/sentinel'
  | '/mcn';

interface AgentItem {
  id: string;
  name: string;
  goal: string;
  route: RouteKey;
  createdAt: string;
  lastOutput?: string;
  lastFileName?: string;
}

const OWNER_EMAILS = [
  'zafarrajput@gmail.com',
  'zafarrajput989870@gmail.com',
  'usamaali567654567@gmail.com',
  'team.geniusworkagency@gmail.com',
];

const ROUTES: RouteKey[] = [
  '/ai-team',
  '/outreach',
  '/folder-studio',
  '/content-hq',
  '/video-studio',
  '/whatsapp-bridge',
  '/sentinel',
  '/mcn',
];

const READY_MSG =
  'ہاں سر میں ریڈی ہوں، آپ جو بھی کام کروانا چاہ رہے ہیں یا نہیں کروانا چاہ رہے تو اپنے حساب سے مینج کر لیں۔';

const ILLEGAL_RE =
  /(hack|ddos|malware|ransomware|phish|carding|fraud|scam|steal password|bypass auth|exploit)/i;
const SECRET_RE =
  /(password|passwd|cvv|card number|iban|routing number|private key|seed phrase|domain login|ssh key)/i;

const STORAGE_AGENTS = 'nexora_one_click_agents_v1';
const STORAGE_CREDITS = 'nexora_one_click_credits_v1';

export default function TeamUpdateMeetingCard({ userEmail, role }: { userEmail?: string; role?: string }) {
  const isOwner = useMemo(() => {
    const e = (userEmail || '').trim().toLowerCase();
    return OWNER_EMAILS.includes(e) || (role || '').toLowerCase() === 'owner';
  }, [userEmail, role]);

  const [goal, setGoal] = useState('');
  const [name, setName] = useState('');
  const [route, setRoute] = useState<RouteKey>('/ai-team');
  const [agents, setAgents] = useState<AgentItem[]>([]);
  const [credits, setCredits] = useState<number>(25);
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    agentId: string;
    kind: 'run' | 'html';
  } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      const rawA = localStorage.getItem(STORAGE_AGENTS);
      if (rawA) setAgents(JSON.parse(rawA));
      const rawC = localStorage.getItem(STORAGE_CREDITS);
      if (rawC !== null) setCredits(Math.max(0, Number(rawC) || 0));
    } catch {}
  }, []);

  const persistAgents = (next: AgentItem[]) => {
    setAgents(next);
    try {
      localStorage.setItem(STORAGE_AGENTS, JSON.stringify(next));
    } catch {}
  };

  const persistCredits = (next: number) => {
    const safe = Math.max(0, next);
    setCredits(safe);
    try {
      localStorage.setItem(STORAGE_CREDITS, String(safe));
    } catch {}
  };

  const guardInput = (text: string) => {
    if (ILLEGAL_RE.test(text)) {
      return 'غیر قانونی، ہیکنگ، یا فراڈ سے متعلق ایجنٹ بلاک کر دیا گیا ہے۔';
    }
    if (SECRET_RE.test(text)) {
      return 'پاس ورڈ، کارڈ/بینک، یا ڈومین لاگ ان مانگنے یا محفوظ کرنے کی اجازت نہیں ہے۔';
    }
    return '';
  };

  const handleCreate = () => {
    setError('');
    const trimmed = goal.trim();
    if (!trimmed) {
      setError('ایک لائن میں ایجنٹ کا جائز مقصد لکھیں۔');
      return;
    }
    const g = guardInput(`${trimmed} ${name}`);
    if (g) {
      setError(g);
      return;
    }

    const item: AgentItem = {
      id: String(Date.now()),
      name: (name.trim() || 'NEXORA Agent').slice(0, 60),
      goal: trimmed,
      route,
      createdAt: new Date().toISOString(),
      lastOutput: READY_MSG,
    };
    persistAgents([item, ...agents]);
    setGoal('');
    setName('');
    setStatus(READY_MSG);
  };

  const buildStarterHtml = (agent: AgentItem) => {
    const esc = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${esc(agent.name)} — NEXORA Starter</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;background:#0b1020;color:#e2e8f0;margin:0;padding:32px}
    .card{max-width:720px;margin:0 auto;background:#111827;border:1px solid #334155;border-radius:14px;padding:24px}
    .badge{display:inline-block;background:#701a75;color:#f5d0fe;padding:4px 10px;border-radius:999px;font-size:12px}
    pre{background:#020617;padding:14px;border-radius:10px;overflow:auto;font-size:13px}
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">NEXORA-ONLY • LEGAL GUARD</span>
    <h1>${esc(agent.name)}</h1>
    <p><strong>Target Route:</strong> ${esc(agent.route)}</p>
    <p><strong>Goal:</strong> ${esc(agent.goal)}</p>
    <pre>${esc(agent.lastOutput || READY_MSG)}</pre>
  </div>
</body>
</html>`;
  };

  const executeAgent = async (agent: AgentItem, kind: 'run' | 'html') => {
    setError('');
    const g = guardInput(`${agent.goal} ${agent.name}`);
    if (g) {
      setError(g);
      return;
    }

    if (!isOwner && credits <= 0) {
      setPendingAction({ agentId: agent.id, kind });
      setShowUpgrade(true);
      return;
    }

    if (kind === 'html') {
      const html = buildStarterHtml(agent);
      const fileName = `${agent.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'nexora-agent'}-starter.html`;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
      if (!isOwner) persistCredits(credits - 1);
      const next = agents.map((x) => (x.id === agent.id ? { ...x, lastFileName: fileName } : x));
      persistAgents(next);
      setStatus(`Starter .html ڈاؤن لوڈ ہو گیا: ${fileName}`);
      return;
    }

    setIsRunning(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/skills/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          action: 'run',
          agentName: agent.name,
          goal: agent.goal,
          route: agent.route,
          scope: 'NEXORA_ONLY',
        }),
      });
      const data = await res.json().catch(() => ({}));
      const output = String(data?.output || data?.message || READY_MSG);
      const next = agents.map((x) => (x.id === agent.id ? { ...x, lastOutput: output } : x));
      persistAgents(next);
      if (!isOwner) persistCredits(credits - 1);
      setStatus(output);
    } catch (err: unknown) {
      if (controller.signal.aborted) {
        setError('Run cancelled.');
      } else {
        const fallback = `NEXORA safe run (${agent.route}): ${agent.goal}`;
        const next = agents.map((x) => (x.id === agent.id ? { ...x, lastOutput: fallback } : x));
        persistAgents(next);
        setStatus(fallback);
      }
    } finally {
      setIsRunning(false);
      abortRef.current = null;
    }
  };

  const handleUpgradeConfirm = () => {
    persistCredits(credits + 50);
    setShowUpgrade(false);
    if (pendingAction) {
      const found = agents.find((a) => a.id === pendingAction.agentId);
      const kind = pendingAction.kind;
      setPendingAction(null);
      if (found) void executeAgent(found, kind);
    }
  };

  const saveRename = (id: string) => {
    const clean = renameText.trim().slice(0, 60);
    if (!clean) return;
    persistAgents(agents.map((a) => (a.id === id ? { ...a, name: clean } : a)));
    setEditingId(null);
  };

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5 text-slate-100 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">One Click To Build Your AI Agent</h2>
          <p className="text-xs text-slate-400">
            NEXORA-only • Legal & Secret Guard • Never asks for passwords, cards, or domain logins
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs rounded bg-slate-800 px-3 py-1">
            Credits: {isOwner ? 'Unlimited (Owner)' : credits}
          </span>
          {isRunning && (
            <button
              onClick={() => abortRef.current?.abort()}
              className="rounded bg-amber-700 px-2.5 py-1 text-xs"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-2 md:grid-cols-4">
        <input
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleCreate();
          }}
          placeholder="1-line legal goal inside NEXORA..."
          className="md:col-span-2 rounded bg-slate-800 px-3 py-2 text-sm outline-none border border-slate-700 focus:border-fuchsia-500"
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Agent name (optional)"
          className="rounded bg-slate-800 px-3 py-2 text-sm outline-none border border-slate-700 focus:border-fuchsia-500"
        />
        <select
          value={route}
          onChange={(e) => setRoute(e.target.value as RouteKey)}
          className="rounded bg-slate-800 px-3 py-2 text-sm outline-none border border-slate-700 focus:border-fuchsia-500"
        >
          {ROUTES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleCreate}
          className="rounded bg-fuchsia-600 px-4 py-2 text-sm font-medium hover:bg-fuchsia-500"
        >
          Create Agent
        </button>
        <button
          onClick={() => {
            setName('Security Guard Agent');
            setGoal('Audit NEXORA routes for exposed secrets and policy compliance');
            setRoute('/sentinel');
          }}
          className="rounded bg-slate-800 px-3 py-2 text-sm border border-slate-700 hover:bg-slate-700"
        >
          1-Click Security Guard
        </button>
      </div>

      {error && (
        <div className="rounded bg-red-950/60 border border-red-700 px-3 py-2 text-sm text-red-200">
          {error}
        </div>
      )}
      {status && (
        <div className="rounded bg-emerald-950/50 border border-emerald-700 px-3 py-2 text-sm text-emerald-200">
          {status}
        </div>
      )}

      <div className="space-y-2">
        {agents.map((a) => (
          <div
            key={a.id}
            className="rounded border border-slate-800 bg-slate-950/60 p-3 flex flex-col gap-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              {editingId === a.id ? (
                <div className="flex gap-2">
                  <input
                    value={renameText}
                    onChange={(e) => setRenameText(e.target.value)}
                    className="rounded bg-slate-800 px-2 py-1 text-sm border border-slate-700"
                  />
                  <button
                    onClick={() => saveRename(a.id)}
                    className="rounded bg-emerald-700 px-2 py-1 text-xs"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="rounded bg-slate-800 px-2 py-1 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="font-medium text-sm">
                  {a.name} <span className="text-xs text-slate-400">({a.route})</span>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setEditingId(a.id);
                    setRenameText(a.name);
                  }}
                  className="rounded bg-slate-800 px-2 py-1 text-xs hover:bg-slate-700"
                >
                  Rename
                </button>
                <button
                  disabled={isRunning}
                  onClick={() => void executeAgent(a, 'run')}
                  className="rounded bg-indigo-600 px-2 py-1 text-xs hover:bg-indigo-500 disabled:opacity-50"
                >
                  Run Now
                </button>
                <button
                  disabled={isRunning}
                  onClick={() => void executeAgent(a, 'html')}
                  className="rounded bg-slate-700 px-2 py-1 text-xs hover:bg-slate-600 disabled:opacity-50"
                >
                  .html
                </button>
              </div>
            </div>
            <div className="text-xs text-slate-300">{a.goal}</div>
            {a.lastOutput && <div className="text-xs text-fuchsia-300">{a.lastOutput}</div>}
            {a.lastFileName && (
              <div className="text-[11px] text-slate-400">Starter build: {a.lastFileName}</div>
            )}
          </div>
        ))}
      </div>

      {showUpgrade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-5 space-y-3">
            <h3 className="text-base font-semibold">Credits Exhausted — Inline Upgrade</h3>
            <p className="text-xs text-slate-300">
              کام رکے گا نہیں؛ کریڈٹس ایڈ کر کے وہیں سے ریزیوم کریں یا /pricing?from=ai-agent-studio کھولیں۔
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleUpgradeConfirm}
                className="rounded bg-fuchsia-600 px-4 py-2 text-sm font-medium hover:bg-fuchsia-500"
              >
                Add +50 Credits & Resume
              </button>
              <a
                href="/pricing?from=ai-agent-studio"
                className="rounded bg-slate-800 px-3 py-2 text-sm border border-slate-700"
              >
                Open Pricing
              </a>
              <button
                onClick={() => setShowUpgrade(false)}
                className="rounded bg-slate-800 px-3 py-2 text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}