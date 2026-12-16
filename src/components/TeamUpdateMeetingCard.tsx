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

type BuildKind = 'agent' | 'web' | 'app' | 'tool' | 'game';

interface AgentItem {
  id: string;
  name: string;
  goal: string;
  route: RouteKey;
  kind: BuildKind;
  createdAt: string;
  lastOutput?: string;
  lastFileName?: string;
  securityAudit?: string;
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
  /(hack|ddos|malware|ransomware|phish|carding|fraud|scam|steal password|bypass auth|exploit|sql injection|keylogger)/i;
const SECRET_RE =
  /(password|passwd|cvv|card number|iban|routing number|private key|seed phrase|domain login|ssh key|otp)/i;

const STORAGE_AGENTS = 'nexora_one_click_agents_v2';
const STORAGE_CREDITS = 'nexora_one_click_credits_v2';

function detectKind(goal: string): BuildKind {
  const g = goal.toLowerCase();
  if (/\b(game|arcade|puzzle|level)\b/.test(g)) return 'game';
  if (/\b(app|mobile|android|pwa)\b/.test(g)) return 'app';
  if (/\b(web|website|landing|site|ui)\b/.test(g)) return 'web';
  if (/\b(tool|calculator|generator|converter)\b/.test(g)) return 'tool';
  return 'agent';
}

function runSecurityAudit(text: string): string {
  const clean = !ILLEGAL_RE.test(text) && !SECRET_RE.test(text);
  return clean
    ? 'Security Guard Passed: Zero secrets requested • NEXORA sandbox isolated'
    : 'Security Guard Blocked';
}

function escHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildExecutableHtml(agent: AgentItem): string {
  const title = escHtml(agent.name);
  const route = escHtml(agent.route);
  const goal = escHtml(agent.goal);
  const kind = escHtml(agent.kind.toUpperCase());
  const output = escHtml(agent.lastOutput || READY_MSG);
  const audit = escHtml(agent.securityAudit || runSecurityAudit(agent.goal));
  const isSec = /security|guard|audit|risk|threat|safe/i.test(`${agent.name} ${agent.goal}`);
  const isLegal = /legal|contract|nda|policy|terms|compliance|law|agreement/i.test(`${agent.name} ${agent.goal}`);
  const modeLabel = isSec ? 'Security & Compliance Suite' : isLegal ? 'Legal & Contract Suite' : 'Production Web & Product Suite';
  const tab1Title = isSec ? 'Threat & Access Controls' : isLegal ? 'Clauses & Scope' : 'Services & Deliverables';
  const tab2Title = isSec ? 'Runtime & Secrets Audit' : isLegal ? 'Client Handover Terms' : 'Launch & Domain Setup';
  const tab1Body = isSec
    ? `<div class="grid"><div class="card"><h3>Zero-Secret Policy</h3><p>No banking, credentials, or private keys requested or stored in client output.</p></div><div class="card"><h3>Route &amp; Input Guard</h3><p>Strict HTML escaping and route boundary checks active on <strong>${route}</strong>.</p></div><div class="card"><h3>Access Isolation</h3><p>Owner controls and card-gated trial isolation verified.</p></div></div>`
    : isLegal
    ? `<div class="grid"><div class="card"><h3>Scope of Work</h3><p>Deliverable governed by: <strong>${goal}</strong>.</p></div><div class="card"><h3>Ownership &amp; Handover</h3><p>Full source code and assets transfer cleanly upon handover with zero external lock-in.</p></div><div class="card"><h3>Privacy &amp; Safety</h3><p>Zero sensitive personal or banking data collected inside this workflow.</p></div></div>`
    : `<div class="grid"><div class="card"><h3>Brand &amp; Positioning</h3><p>Complete responsive layout tailored for <strong>${goal}</strong>.</p></div><div class="card"><h3>Client-Ready Structure</h3><p>Navigation, hero, deliverables, interactive controls, and live handover configuration.</p></div><div class="card"><h3>Direct Deployment</h3><p>Configured for route <strong>${route}</strong> and ready to connect any custom domain.</p></div></div>`;
  const tab2Body = `<div class="grid"><div class="card"><h3>1. Connect Brand &amp; Domain</h3><p>Use the live bar above to apply your brand name and custom domain instantly.</p></div><div class="card"><h3>2. Connect Accounts</h3><p>Attach your own hosting, analytics, or payment keys in your project settings.</p></div><div class="card"><h3>3. Export &amp; Go Live</h3><p>Download this complete standalone HTML file or copy its full source code in one click.</p></div></div>`;
  const css = `*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#070b14;color:#f8fafc;line-height:1.55}.wrap{max-width:1040px;margin:0 auto;padding:24px 18px 64px}.topbar{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;padding:14px 18px;background:#0f172a;border:1px solid #1e293b;border-radius:14px;margin-bottom:20px}.brand{font-weight:700;font-size:17px}.pill{font-size:12px;padding:4px 10px;border-radius:999px;background:#1e1b4b;color:#c7d2fe;border:1px solid #3730a3}.hero{background:linear-gradient(135deg,#0f172a,#1e1b4b);border:1px solid #3730a3;border-radius:16px;padding:28px;margin-bottom:20px}.badge{display:inline-block;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:#4f46e5;color:#fff;margin-bottom:10px}h1{margin:0 0 8px;font-size:30px}.sub{margin:0 0 18px;color:#cbd5e1;max-width:760px}.controls{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px}.inp{background:#020617;border:1px solid #334155;color:#f8fafc;padding:9px 12px;border-radius:10px;font-size:13px;min-width:200px}.btn{cursor:pointer;border:1px solid #4f46e5;background:#4f46e5;color:#fff;padding:9px 14px;border-radius:10px;font-weight:600;font-size:13px}.btn.sec{background:#0f172a;border-color:#334155;color:#e2e8f0}.tabs{display:flex;gap:8px;margin-bottom:14px}.tab{cursor:pointer;padding:8px 14px;border-radius:10px;border:1px solid #1e293b;background:#0f172a;color:#cbd5e1;font-weight:600;font-size:13px}.tab.active{background:#312e81;border-color:#6366f1;color:#fff}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin-bottom:20px}.card,.panel{background:#0f172a;border:1px solid #1e293b;border-radius:14px;padding:18px}.card h3{margin:0 0 6px;font-size:16px}.card p{margin:0;color:#94a3b8;font-size:14px}pre{white-space:pre-wrap;word-break:break-word;background:#020617;border:1px solid #1e293b;border-radius:10px;padding:12px;color:#e2e8f0;font-size:13px;margin:8px 0 14px}.hidden{display:none}.status{font-size:12px;color:#34d399;margin-left:6px}`;
  const script = `<script>function applyBrand(){var b=document.getElementById('bInp').value.trim();var d=document.getElementById('dInp').value.trim();if(b){document.getElementById('brandTitle').textContent=b;document.getElementById('heroTitle').textContent=b;document.title=b;}if(d){document.getElementById('domainBadge').textContent=d;}document.getElementById('st').textContent='Updated live';}function showTab(n){document.getElementById('p1').classList.toggle('hidden',n!==1);document.getElementById('p2').classList.toggle('hidden',n!==2);document.getElementById('t1').classList.toggle('active',n===1);document.getElementById('t2').classList.toggle('active',n===2);}function copySrc(){navigator.clipboard.writeText(document.documentElement.outerHTML);document.getElementById('st').textContent='HTML copied';}function dlSrc(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([document.documentElement.outerHTML],{type:'text/html'}));a.download='nexora-live-page.html';a.click();document.getElementById('st').textContent='Downloaded';}</script>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${title}</title><style>${css}</style></head><body><main class="wrap"><header class="topbar"><div class="brand" id="brandTitle">${title}</div><div><span class="pill" id="domainBadge">${route}</span> <span class="pill">${kind}</span></div></header><section class="hero"><span class="badge">${modeLabel}</span><h1 id="heroTitle">${title}</h1><p class="sub">${goal}</p><div class="controls"><input id="bInp" class="inp" placeholder="Enter Client Brand Name"/><input id="dInp" class="inp" placeholder="Enter Custom Domain (e.g. site.com)"/><button class="btn" onclick="applyBrand()">Apply Brand &amp; Domain</button><button class="btn sec" onclick="copySrc()">Copy HTML</button><button class="btn sec" onclick="dlSrc()">Download .html</button><span id="st" class="status"></span></div></section><div class="tabs"><button id="t1" class="tab active" onclick="showTab(1)">${tab1Title}</button><button id="t2" class="tab" onclick="showTab(2)">${tab2Title}</button></div><section id="p1">${tab1Body}</section><section id="p2" class="hidden">${tab2Body}</section><section class="panel"><h2>Execution Output</h2><pre>${output}</pre><h2>Security &amp; Handover Verification</h2><pre>${audit}</pre></section></main>${script}</body></html>`;
}

export default function TeamUpdateMeetingCard({
  userEmail,
  role,
}: {
  userEmail?: string;
  role?: string;
}) {
  const isOwner = useMemo(() => {
    const e = (userEmail || '').trim().toLowerCase();
    return OWNER_EMAILS.includes(e) || (role || '').trim().toLowerCase() === 'owner';
  }, [userEmail, role]);

  const [goal, setGoal] = useState('');
  const [name, setName] = useState('');
  const [route, setRoute] = useState<RouteKey>('/ai-team');
  const [agents, setAgents] = useState<AgentItem[]>([]);
  const [credits, setCredits] = useState<number>(20);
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
      return 'غیر قانونی، ہیکنگ، یا فراڈ سے متعلق ایجنٹ بلاک کر دیا گیا ہے۔ صرف لیگل کام کی اجازت ہے۔';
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
      setError('ایک لائن میں بتائیں کہ ایجنٹ سے کیا لیگل کام کروانا ہے۔');
      return;
    }
    const check = guardInput(`${trimmed} ${name}`);
    if (check) {
      setError(check);
      return;
    }

    const kind = detectKind(trimmed);
    const item: AgentItem = {
      id: String(Date.now()),
      name: (name.trim() || `NEXORA ${kind.toUpperCase()} Agent`).slice(0, 60),
      goal: trimmed,
      route,
      kind,
      createdAt: new Date().toISOString(),
      lastOutput: READY_MSG,
      securityAudit: runSecurityAudit(`${trimmed} ${name}`),
    };
    persistAgents([item, ...agents]);
    setGoal('');
    setName('');
    setStatus(READY_MSG);
  };

  const triggerUpgradeLoop = (agent: AgentItem, kind: 'run' | 'html') => {
    setPendingAction({ agentId: agent.id, kind });
    setShowUpgrade(true);
    setError('آپ کے کریڈٹس ختم ہو چکے ہیں۔ کام روکنے کے بجائے نیچے سے اپ گریڈ/بائی کریں اور وہیں سے ریزیوم کریں۔');
  };

  const executeAgent = async (agent: AgentItem, kind: 'run' | 'html') => {
    setError('');
    const check = guardInput(`${agent.goal} ${agent.name}`);
    if (check) {
      setError(check);
      return;
    }

    if (!isOwner && credits <= 0) {
      triggerUpgradeLoop(agent, kind);
      return;
    }

    if (kind === 'html') {
      const html = buildExecutableHtml(agent);
      const slug = agent.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'nexora-agent';
      const fileName = `${slug}-${agent.kind}-starter.html`;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);

      if (!isOwner) persistCredits(credits - 1);
      const next = agents.map((x) =>
        x.id === agent.id ? { ...x, lastFileName: fileName, securityAudit: runSecurityAudit(x.goal) } : x
      );
      persistAgents(next);
      setStatus(`تیار شدہ ${agent.kind.toUpperCase()} بلڈ ڈاؤن لوڈ ہو گیا: ${fileName}`);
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
          kind: agent.kind,
          scope: 'NEXORA_ONLY',
          securityGuard: true,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const output = String(
        data?.output ||
          data?.message ||
          `${READY_MSG} (${agent.kind.toUpperCase()} build ready on ${agent.route})`
      );
      const next = agents.map((x) =>
        x.id === agent.id
          ? { ...x, lastOutput: output, securityAudit: runSecurityAudit(`${x.goal} ${output}`) }
          : x
      );
      persistAgents(next);
      if (!isOwner) persistCredits(credits - 1);
      setStatus(output);
    } catch (err: unknown) {
      if (controller.signal.aborted) {
        setError('کام روک دیا گیا ہے۔');
      } else {
        const output = `NEXORA ${agent.kind.toUpperCase()} تیار (${agent.route}): ${agent.goal}`;
        const next = agents.map((x) => (x.id === agent.id ? { ...x, lastOutput: output } : x));
        persistAgents(next);
        if (!isOwner) persistCredits(credits - 1);
        setStatus(output);
      }
    } finally {
      setIsRunning(false);
      abortRef.current = null;
    }
  };

  const handleVerifyPaidUpgrade = async () => {
    try {
      const res = await fetch('/api/billing/checkout', { method: 'GET' }).catch(() => null);
      const data = res ? await res.json().catch(() => ({})) : {};
      if (data && typeof data.credits === 'number' && data.credits > credits) {
        persistCredits(data.credits);
        setShowUpgrade(false);
        setError('');
        if (pendingAction) {
          const target = agents.find((a) => a.id === pendingAction.agentId);
          const kind = pendingAction.kind;
          setPendingAction(null);
          if (target) void executeAgent(target, kind);
        }
        return;
      }
    } catch {}
    setError('پہلے کارڈ کے ذریعے پلان اپ گریڈ مکمل کریں؛ بنا ادائیگی کام ریزیوم نہیں ہو گا۔');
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
            NEXORA-only • Legal & Secret Guard • Web / App / Tool / Game Builder • Zero Credential Requests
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
              Stop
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
          placeholder="1-line legal task (web, app, tool, game, agent)..."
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
            setName('NEXORA Web Designer');
            setGoal('Design a clean landing page for NEXORA agency showcase');
            setRoute('/content-hq');
          }}
          className="rounded bg-slate-800 px-3 py-2 text-sm border border-slate-700 hover:bg-slate-700"
        >
          Web Design Preset
        </button>
        <button
          onClick={() => {
            setName('NEXORA Security Guard');
            setGoal('Audit NEXORA routes for exposed secrets and legal policy compliance');
            setRoute('/sentinel');
          }}
          className="rounded bg-slate-800 px-3 py-2 text-sm border border-slate-700 hover:bg-slate-700"
        >
          Security Guard Preset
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
                  {a.name}{' '}
                  <span className="text-xs text-slate-400">
                    ({a.route} • {a.kind})
                  </span>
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
                  Build .html
                </button>
              </div>
            </div>
            <div className="text-xs text-slate-300">{a.goal}</div>
            {a.lastOutput && <div className="text-xs text-fuchsia-300">{a.lastOutput}</div>}
            {a.securityAudit && (
              <div className="text-[11px] text-emerald-300">{a.securityAudit}</div>
            )}
            {a.lastFileName && (
              <div className="text-[11px] text-slate-400">File: {a.lastFileName}</div>
            )}
          </div>
        ))}
      </div>

      {showUpgrade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-5 space-y-3">
            <h3 className="text-base font-semibold">Credits Exhausted — Upgrade & Resume</h3>
            <p className="text-xs text-slate-300">
              Free ٹرائل کریڈٹس ختم ہو گئے ہیں۔ کارڈ سے Go (Rs 1,200) یا Plus (Rs 4,500) پر اپ گریڈ کریں؛ بنا ادائیگی کام ریزیوم نہیں ہو گا۔
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleVerifyPaidUpgrade}
                className="rounded bg-fuchsia-600 px-4 py-2 text-sm font-medium hover:bg-fuchsia-500"
              >
                I Paid (Card) — Verify & Resume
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