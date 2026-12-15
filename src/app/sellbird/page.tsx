"use client";

import React, { useState, useEffect, useCallback } from "react";
import type { Lead, Niche, EmailStatus, Priority, OutreachDraft } from "@/lib/sellbirdEngine";
import { NICHES, EMAIL_STATUSES, PRIORITY_ORDER } from "@/lib/sellbirdEngine";

interface PipelineStats {
  total: number;
  byPriority: Record<Priority, number>;
  byNiche: Record<Niche, number>;
  byEmailStatus: Record<EmailStatus, number>;
  avgScore: number;
  pendingApproval: number;
  approved: number;
}

interface ApiResponse {
  leads: Lead[];
  stats: PipelineStats;
}

function PriorityBadge({ priority }: { priority: Priority }) {
  const colors: Record<Priority, string> = {
  hot: "bg-red-100 text-red-800 border-red-200",
  warm: "bg-amber-100 text-amber-800 border-amber-200",
  cold: "bg-blue-100 text-blue-800 border-blue-200",
  };
  return (
  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${colors[priority]}`}>
  {priority.toUpperCase()}
  </span>
  );
}

function EmailBadge({ status }: { status: EmailStatus }) {
  const colors: Record<EmailStatus, string> = {
  verified: "bg-green-100 text-green-800 border-green-200",
  risky: "bg-yellow-100 text-yellow-800 border-yellow-200",
  invalid: "bg-gray-100 text-gray-800 border-gray-200",
  pending: "bg-purple-100 text-purple-800 border-purple-200",
  };
  return (
  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${colors[status]}`}>
  {status}
  </span>
  );
}

function ScoreBar({ score }: { score: number }) {
  const color =
  score >= 70 ? "bg-red-500" :
  score >= 40 ? "bg-amber-500" : "bg-blue-500";
  return (
  <div className="w-full bg-gray-200 rounded-full h-2">
  <div
  className={`${color} h-2 rounded-full transition-all duration-500`}
  style={{ width: `${score}%` }}
  />
  </div>
  );
}

function OutreachPreview({ drafts }: { drafts: OutreachDraft[] }) {
  const [expanded, setExpanded] = useState(false);
  if (drafts.length === 0) return null;
  return (
  <div className="mt-2 border-t pt-2">
  <button
  onClick={() => setExpanded(!expanded)}
  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
  >
  {expanded ? "Hide" : "Show"} {drafts.length}-Step Outreach Drafts
  </button>
  {expanded && (
  <div className="mt-2 space-y-2">
  {drafts.map((d) => (
  <div key={d.step} className="bg-gray-50 rounded p-2 text-xs">
  <div className="flex items-center justify-between mb-1">
  <span className="font-semibold text-gray-700">Step {d.step}</span>
  <span className={`text-xs px-1.5 py-0.5 rounded ${
  d.status === "draft" ? "bg-gray-200 text-gray-600" :
  d.status === "sent" ? "bg-green-100 text-green-700" :
  "bg-blue-100 text-blue-700"
  }`}>
  {d.status}
  </span>
  </div>
  <div className="font-medium text-gray-800">{d.subject}</div>
  <pre className="mt-1 whitespace-pre-wrap text-gray-600 font-normal">{d.body}</pre>
  </div>
  ))}
  </div>
  )}
  </div>
  );
}

function StatsCard({ stats }: { stats: PipelineStats }) {
  return (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
  <div className="bg-white rounded-lg border p-4">
  <div className="text-2xl font-bold">{stats.total}</div>
  <div className="text-sm text-gray-500">Total Leads</div>
  </div>
  <div className="bg-white rounded-lg border p-4">
  <div className="text-2xl font-bold text-red-600">{stats.byPriority.hot}</div>
  <div className="text-sm text-gray-500">Hot Leads</div>
  </div>
  <div className="bg-white rounded-lg border p-4">
  <div className="text-2xl font-bold">{stats.avgScore}</div>
  <div className="text-sm text-gray-500">Avg Score</div>
  </div>
  <div className="bg-white rounded-lg border p-4">
  <div className="text-2xl font-bold text-orange-600">{stats.pendingApproval}</div>
  <div className="text-sm text-gray-500">Pending Approval</div>
  </div>
  </div>
  );
}

function AddLeadModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (lead: Partial<Lead>) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [niche, setNiche] = useState<Niche>("podcast_editor");
  const [emailStatus, setEmailStatus] = useState<EmailStatus>("pending");

  const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();
  if (!name.trim() || !email.trim()) return;
  onAdd({ name: name.trim(), email: email.trim(), niche, emailStatus });
  onClose();
  };

  return (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
  <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
  <h2 className="text-lg font-bold mb-4">Add New Lead</h2>
  <form onSubmit={handleSubmit} className="space-y-4">
  <div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
  <input
  type="text"
  value={name}
  onChange={(e) => setName(e.target.value)}
  className="w-full border rounded px-3 py-2 text-sm"
  placeholder="John Doe"
  required
  />
  </div>
  <div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
  <input
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  className="w-full border rounded px-3 py-2 text-sm"
  placeholder="john@example.com"
  required
  />
  </div>
  <div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Niche</label>
  <select
  value={niche}
  onChange={(e) => setNiche(e.target.value as Niche)}
  className="w-full border rounded px-3 py-2 text-sm"
  >
  {NICHES.map((n) => (
  <option key={n} value={n}>{n.replace(/_/g, " ")}</option>
  ))}
  </select>
  </div>
  <div>
  <label className="block text-sm font-medium text-gray-700 mb-1">Email Status</label>
  <select
  value={emailStatus}
  onChange={(e) => setEmailStatus(e.target.value as EmailStatus)}
  className="w-full border rounded px-3 py-2 text-sm"
  >
  {EMAIL_STATUSES.map((s) => (
  <option key={s} value={s}>{s}</option>
  ))}
  </select>
  </div>
  <div className="flex gap-2 justify-end">
  <button
  type="button"
  onClick={onClose}
  className="px-4 py-2 text-sm border rounded hover:bg-gray-50"
  >
  Cancel
  </button>
  <button
  type="submit"
  className="px-4 py-2 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700"
  >
  Add Lead
  </button>
  </div>
  </form>
  </div>
  </div>
  );
}

function LeadCard({ lead }: { lead: Lead }) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleAction = async (action: string, notes = "") => {
  setActionLoading(action);
  try {
  await fetch("/api/sellbird/pipeline", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ action, leadId: lead.id, reviewer: "Usman", notes }),
  });
  window.location.reload();
  } catch (err) {
  console.error(`Action ${action} failed:`, err);
  } finally {
  setActionLoading(null);
  }
  };

  return (
  <div className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow">
  <div className="flex items-start justify-between mb-2">
  <div className="flex-1">
  <div className="flex items-center gap-2 mb-1">
  <h3 className="font-semibold text-gray-900">{lead.name}</h3>
  <PriorityBadge priority={lead.priority} />
  <EmailBadge status={lead.emailStatus} />
  </div>
  <p className="text-sm text-gray-500">{lead.email}</p>
  <p className="text-xs text-gray-400 mt-0.5">
  {lead.niche.replace(/_/g, " ")} • Score: {lead.score}/100
  </p>
  <ScoreBar score={lead.score} />
  </div>
  </div>

  <div className="flex items-center gap-2 mt-3 mb-2">
  <button
  onClick={() => handleAction("approve")}
  disabled={actionLoading !== null}
  className="px-3 py-1 text-xs bg-green-50 text-green-700 border border-green-200 rounded hover:bg-green-100 disabled:opacity-50"
  >
  {actionLoading === "approve" ? "..." : "Approve"}
  </button>
  <button
  onClick={() => handleAction("reject")}
  disabled={actionLoading !== null}
  className="px-3 py-1 text-xs bg-red-50 text-red-700 border border-red-200 rounded hover:bg-red-100 disabled:opacity-50"
  >
  {actionLoading === "reject" ? "..." : "Reject"}
  </button>
  <button
  onClick={() => handleAction("flag")}
  disabled={actionLoading !== null}
  className="px-3 py-1 text-xs bg-orange-50 text-orange-700 border border-orange-200 rounded hover:bg-orange-100 disabled:opacity-50"
  >
  {actionLoading === "flag" ? "..." : "Flag"}
  </button>
  <button
  onClick={() => handleAction("advanceOutreach")}
  disabled={actionLoading !== null || lead.approved}
  className="px-3 py-1 text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 rounded hover:bg-indigo-100 disabled:opacity-50"
  >
  {actionLoading === "advanceOutreach" ? "..." : `Advance (${lead.outreachStep}/3)`}
  </button>
  </div>

  <OutreachPreview drafts={lead.outreachDrafts} />
  </div>
  );
}

export default function SellBirdPipelinePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<PipelineStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filters, setFilters] = useState({
  niche: "" as Niche | "",
  emailStatus: "" as EmailStatus | "",
  priority: "" as Priority | "",
  pending: false,
  });

  const fetchPipeline = useCallback(async () => {
  setLoading(true);
  try {
  const params = new URLSearchParams();
  if (filters.niche) params.set("niche", filters.niche);
  if (filters.emailStatus) params.set("emailStatus", filters.emailStatus);
  if (filters.priority) params.set("priority", filters.priority);
  if (filters.pending) params.set("pending", "true");
  const res = await fetch(`/api/sellbird/pipeline?${params}`);
  const data: ApiResponse = await res.json();
  setLeads(data.leads);
  setStats(data.stats);
  } catch (err) {
  console.error("Failed to fetch pipeline:", err);
  } finally {
  setLoading(false);
  }
  }, [filters]);

  useEffect(() => {
  fetchPipeline();
  }, [fetchPipeline]);

  const handleAddLead = async (lead: Partial<Lead>) => {
  try {
  await fetch("/api/sellbird/pipeline", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ action: "add", ...lead }),
  });
  fetchPipeline();
  } catch (err) {
  console.error("Failed to add lead:", err);
  }
  };

  return (
  <div className="min-h-screen bg-gray-50">
  <div className="bg-white border-b px-6 py-4">
  <div className="flex items-center justify-between">
  <div>
  <h1 className="text-2xl font-bold text-gray-900">NEXORA Business Outreach Pipeline</h1>
  <p className="text-sm text-gray-500">Lead scoring, outreach, and approval workflow</p>
  </div>
  <button
  onClick={() => setShowAddModal(true)}
  className="px-4 py-2 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700"
  >
  + Add Lead
  </button>
  </div>
  </div>

  <div className="max-w-7xl mx-auto px-6 py-6">
  {stats && <StatsCard stats={stats} />}

  <div className="bg-white rounded-lg border p-4 mb-6">
  <div className="flex flex-wrap gap-4 items-end">
  <div>
  <label className="block text-xs font-medium text-gray-600 mb-1">Niche</label>
  <select
  value={filters.niche}
  onChange={(e) => setFilters((f) => ({ ...f, niche: e.target.value as Niche | "" }))}
  className="border rounded px-3 py-1.5 text-sm"
  >
  <option value="">All Niches</option>
  {NICHES.map((n) => (
  <option key={n} value={n}>{n.replace(/_/g, " ")}</option>
  ))}
  </select>
  </div>
  <div>
  <label className="block text-xs font-medium text-gray-600 mb-1">Email Status</label>
  <select
  value={filters.emailStatus}
  onChange={(e) => setFilters((f) => ({ ...f, emailStatus: e.target.value as EmailStatus | "" }))}
  className="border rounded px-3 py-1.5 text-sm"
  >
  <option value="">All</option>
  {EMAIL_STATUSES.map((s) => (
  <option key={s} value={s}>{s}</option>
  ))}
  </select>
  </div>
  <div>
  <label className="block text-xs font-medium text-gray-600 mb-1">Priority</label>
  <select
  value={filters.priority}
  onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value as Priority | "" }))}
  className="border rounded px-3 py-1.5 text-sm"
  >
  <option value="">All</option>
  {PRIORITY_ORDER.map((p) => (
  <option key={p} value={p}>{p}</option>
  ))}
  </select>
  </div>
  <label className="flex items-center gap-2 text-sm">
  <input
  type="checkbox"
  checked={filters.pending}
  onChange={(e) => setFilters((f) => ({ ...f, pending: e.target.checked }))}
  className="rounded"
  />
  Pending Approval
  </label>
  </div>
  </div>

  {loading ? (
  <div className="text-center py-12 text-gray-500">Loading pipeline...</div>
  ) : leads.length === 0 ? (
  <div className="text-center py-12 text-gray-500">No leads found. Add a new lead to get started.</div>
  ) : (
  <div className="space-y-4">
  {leads.map((lead) => (
  <LeadCard key={lead.id} lead={lead} />
  ))}
  </div>
  )}
  </div>

  {showAddModal && (
  <AddLeadModal
  onClose={() => setShowAddModal(false)}
  onAdd={handleAddLead}
  />
  )}
  </div>
  );
}

