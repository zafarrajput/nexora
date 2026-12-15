'use client';

import React, { useEffect, useState } from 'react';
import {
  Cpu,
  ExternalLink,
  Layers,
  Lock,
  Play,
  ShieldCheck,
  X,
  Video,
  Share2,
  Search,
  Users,
  Megaphone,
  ShoppingBag,
  Briefcase,
  Code2,
  GraduationCap,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Target,
  Zap,
  CheckCircle2,
  Globe,
  Terminal,
  FileText,
  Layers3,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface HermesSkillHubCardProps {
  role?: 'owner' | 'user' | null;
  userEmail?: string | null;
  isPaidUser?: boolean;
  onRequireUpgrade?: () => void;
  onUpgradeClick?: () => void;
}

type SkillCategoryKey =
  | 'video'
  | 'social'
  | 'seo'
  | 'leads'
  | 'copy'
  | 'ecom'
  | 'ops'
  | 'dev'
  | 'edu'
  | 'qa';

interface HermesSkillItem {
  id: string;
  name: string;
  category: SkillCategoryKey;
  categoryLabel: string;
}

const DELIVERY_GATEWAYS = [
  'Web Dashboard',
  'Telegram Bridge',
  'WhatsApp Bridge',
  'Webhook JSON',
] as const;

const SKILL_ICONS = [
  Sparkles,
  TrendingUp,
  Target,
  Zap,
  CheckCircle2,
  Globe,
  Terminal,
  FileText,
  Layers3,
  Cpu,
] as const;

const CATEGORY_META: Array<{
  key: SkillCategoryKey;
  label: string;
  Icon: LucideIcon;
  names: string[];
}> = [
  {
    key: 'video',
    label: 'Video & Shorts',
    Icon: Video,
    names: [
      'Viral Short Hook Architect', '30s/45s/60s Reels Scriptwriter', 'YouTube CTR Title & Thumbnail Pack',
      'Competitor Channel Gap Auditor', 'Retention Drop-Off Fixer', 'Documentary Storyboard Planner',
      'Faceless Channel Niche Finder', 'Series Episodic Hook Builder', 'YouTube Description & Chapters SEO',
      'Community Post Engagement Engine', 'Live Stream Run-of-Show Planner', 'Podcast Clip Extractor Plan',
      'Sponsor Pitch & Media Kit Script', 'Channel Rebrand & Positioning Audit', 'Trending Audio & Angle Matcher',
      'End-Screen & Playlist Funnel Plan', 'Comment-to-Video Idea Miner', 'Multi-Language Dubbing Script Prep',
      'B-Roll & Visual Cue Breakdown', '30-Day Channel Upload Sprint',
    ],
  },
  {
    key: 'social',
    label: 'Social Media',
    Icon: Share2,
    names: [
      'Social Media & Growth Manager', '30-Day Multi-Platform Calendar', 'LinkedIn Authority Post Writer',
      'X/Twitter Viral Thread Architect', 'Instagram Carousel Slide Planner', 'Profile Bio & Link Funnel Optimizer',
      'Brand Voice & Style Guidelines', 'Crisis & Negative Comment Handler', 'Creator Collaboration Outreach',
      'Daily Engagement Routine SOP', 'Hashtag & Discovery Reach Matrix', 'Newsletter-to-Social Repurposer',
      'Launch Countdown Campaign Plan', 'UGC Creator Brief Generator', 'Audience Persona & Pain-Point Map',
      'Story Poll & DM Funnel Builder', 'Pinterest Pin SEO Planner', 'Threads Engagement Starter',
      'Community Launch Playbook', 'Cross-Post Format Adapter',
    ],
  },
  {
    key: 'seo',
    label: 'SEO & Search',
    Icon: Search,
    names: [
      'Global Keyword Cluster Builder', 'High-Ranking Blog Outline & H2s', 'Meta Title & Description Optimizer',
      'Local Business Maps SEO Plan', 'Search Intent & SERP Gap Analyzer', 'Internal Linking Architecture',
      'FAQ Schema & Snippet Optimizer', 'Programmatic SEO Page Blueprint', 'Content Refresh & Decay Fixer',
      'Backlink Outreach Angle Finder', 'YouTube Search & Suggested SEO', 'Multilingual Market SEO Adapter',
      'Technical SEO Audit Checklist', 'Competitor Top-Pages Reverse Plan', 'E-E-A-T Authority Booster',
      'Featured Snippet Formatter', 'Topic Pillar Hub Mapper', 'Image Alt & File SEO Pack',
      'CTR Rewrite Audit', 'Index & Crawl Recovery Plan',
    ],
  },
  {
    key: 'leads',
    label: 'Lead Gen & CRM',
    Icon: Users,
    names: [
      'Ideal Client Profile (ICP) Builder', 'Personalized Cold Email Sequence', 'WhatsApp & DM Setter Script',
      'LinkedIn Connection & Follow-Up Flow', 'B2B Lead Magnet Concept & Hook', 'Objection Handling Playbook',
      'Discovery Call Question Script', 'Local Business Audit Pitch', 'Agency Retainer Closing Framework',
      'Referral & Partner Intro Script', 'No-Show Meeting Revival Sequence', 'Case Study One-Pager Builder',
      'Industry Vertical Targeting Matrix', 'Cold Outreach Subject Line Tester', 'CRM Pipeline Stage Automator',
      'Inbound Lead Qualifier Flow', 'Warm Reactivation Campaign', 'Partner Co-Sell Pitch',
      'Proposal Follow-Up Cadence', 'Churn Win-Back Script',
    ],
  },
  {
    key: 'copy',
    label: 'Ads & Copy',
    Icon: Megaphone,
    names: [
      'Facebook & Instagram Ad Copy Pack', 'TikTok & Shorts Ad Hook Script', 'Landing Page Hero & CTA Rewriter',
      'Video Sales Letter (VSL) Outline', 'High-Converting Offer Stack Builder', 'Email Launch Sequence (5-Part)',
      'Abandoned Cart Recovery Copy', 'Headline & Subheadline Split-Tester', 'Pain-Agitate-Solve (PAS) Closer',
      'Testimonial & Social Proof Framer', 'Pricing Page Tier Comparison Copy', 'Webinar Registration Page Copy',
      'Retargeting Ad Angle Generator', 'Guarantee & Risk-Reversal Framer', 'Direct-Response CTA Optimizer',
      'Comparison Table Copywriter', 'Checkout Trust Box Copy', 'SMS Flash Offer Templates',
      'Founder Story Sales Page', 'Affiliate Promo Swipe Pack',
    ],
  },
  {
    key: 'ecom',
    label: 'E-Commerce',
    Icon: ShoppingBag,
    names: [
      'Winning Product Angle Finder', 'Shopify Product Description Writer', 'Amazon Listing Bullet & SEO Pack',
      'Upsell & Cross-Sell Bundle Builder', 'Post-Purchase Retention Flow', 'Customer Review Response Templates',
      'Seasonal Sale Promo Blueprint', 'Supplier Negotiation Message Pack', 'Checkout Friction Audit Checklist',
      'Influencer Seeding Outreach Script', 'Subscription Box Value Framer', 'Return & Refund Policy Clear-Writer',
      'Collection Page SEO & Copy', 'Flash Sale Urgency Campaign', 'Store Launch 14-Day Checklist',
      'VIP Loyalty Tier Designer', 'UGC Ad Angle Matrix', 'Free-Shipping Threshold Planner',
      'Cart Drawer Copy Optimizer', 'Pre-Order Launch Blueprint',
    ],
  },
  {
    key: 'ops',
    label: 'Agency & Ops',
    Icon: Briefcase,
    names: [
      'Client Proposal & Scope Builder', 'SaaS/Service Pricing Tier Architect', 'Standard Operating Procedure (SOP)',
      'Weekly Executive KPI Dashboard Plan', 'Client Onboarding Checklist', 'Scope Creep Boundary Script',
      '90-Day Business Growth Roadmap', 'Delegation & Hiring Role Scorecard', 'Meeting Agenda & Action Extractor',
      'Competitor SWOT & Moat Analysis', 'Unit Economics & Margin Sanity Check', 'Service Productization Blueprint',
      'Quarterly OKR Goal Setter', 'Vendor & Tool Stack Consolidator', 'Risk & Bottleneck Mitigation Plan',
      'SLA & Turnaround Matrix', 'Retainer Renewal Deck Outline', 'Contractor Brief Generator',
      'Monthly Billing Audit Checklist', 'Escalation & Handover Protocol',
    ],
  },
  {
    key: 'dev',
    label: 'Code & APIs',
    Icon: Code2,
    names: [
      'REST/Next.js API Endpoint Spec', 'Database Schema & Index Planner', 'Bug Root-Cause Triage Checklist',
      'Webhook & Automation Flow Map', 'Auth & Rate-Limit Security Design', 'Frontend UX Friction Auditor',
      'Performance & Latency Optimizer', 'Deployment & Rollback Checklist', 'Third-Party API Integration Guide',
      'Regex & Data Validation Helper', 'Cron Job & Background Worker Plan', 'Error Handling & Fallback Matrix',
      'MVP Feature Scope Prioritizer', 'Code Review & Refactor Checklist', 'System Architecture Summary',
      'Edge Cache Strategy Plan', 'Env & Secret Rotation Guide', 'Payload Sanitizer Blueprint',
      'Queue Retry Policy Spec', 'Smoke Test Case Generator',
    ],
  },
  {
    key: 'edu',
    label: 'Research & Docs',
    Icon: GraduationCap,
    names: [
      'Global Language & Tone Localizer', 'Complex Topic Simple Explainer', 'Executive Research Brief',
      'Interactive Quiz & Assessment Builder', 'Course Curriculum & Module Outline', 'Book/Article Key Takeaways Extractor',
      'Step-by-Step How-To Tutorial Writer', 'Presentation Deck Slide Outline', 'SOP Training Guide for New Staff',
      'Comparative Pros & Cons Matrix', 'Interview Prep Question Bank', 'Glossary & Terminology Builder',
      'Public Speech & Keynote Script', 'Fact-Synthesis & Source Checklist', 'Daily Micro-Learning Lesson Plan',
      'Case Breakdown Summary', 'Workshop Runbook Builder', 'Checklist-to-Guide Converter',
      'Executive Memo Formatter', 'Onboarding FAQ Compiler',
    ],
  },
  {
    key: 'qa',
    label: 'QA & Guardrails',
    Icon: ShieldAlert,
    names: [
      'Ad Policy & Platform Safety Check', 'YouTube/Meta Monetization Safe Audit', 'Brand Tone & Claim Verifier',
      'Pre-Publish Quality Assurance Gate', 'Privacy & Data Minimization Check', 'Outreach Anti-Spam Compliance Check',
      'AI Output Hallucination Guardrail', 'Contract & Terms Red-Flag Scanner', 'Customer Support Escalation Matrix',
      'Final Launch Readiness Sign-Off', 'Copyright & Attribution Check', 'Medical/Finance Claim Disclaimer',
      'Landing Page Trust Audit', 'Refund Abuse Guardrail', 'Webhook Replay Protection Check',
      'Prompt Injection Defense Check', 'Accessibility Contrast Check', 'Release Notes Sanity Gate',
      'Backup & Snapshot Verifier', 'Incident Post-Mortem Template',
    ],
  },
];

const VERIFIED_SKILLS_200: HermesSkillItem[] = CATEGORY_META.flatMap((cat) =>
  cat.names.map((name, idx) => ({
    id: `${cat.key}_${String(idx + 1).padStart(2, '0')}`,
    name,
    category: cat.key,
    categoryLabel: cat.label,
  }))
);

function getDeviceId(): string {
  if (typeof window === 'undefined') return '';
  const key = 'nexora_device_id';
  let id = window.localStorage.getItem(key);
  if (!id) {
    id = `dev_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
    window.localStorage.setItem(key, id);
  }
  return id;
}

export default function HermesSkillHubCard({
  role = 'user',
  userEmail = '',
  isPaidUser = false,
  onRequireUpgrade,
  onUpgradeClick,
}: HermesSkillHubCardProps) {
  const [open, setOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<SkillCategoryKey>('video');
  const [selectedSkill, setSelectedSkill] = useState<HermesSkillItem>(VERIFIED_SKILLS_200[0]);
  const [gateway, setGateway] = useState<string>(DELIVERY_GATEWAYS[0]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [quotaNote, setQuotaNote] = useState('');
  const [remainingFree, setRemainingFree] = useState<number | null>(5);
  const [isUnlimited, setIsUnlimited] = useState(role === 'owner' || isPaidUser);

  const visibleSkills = VERIFIED_SKILLS_200.filter((s) => s.category === activeCategory);

  useEffect(() => {
    const deviceId = getDeviceId();
    fetch('/api/hermes/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        checkOnly: true,
        userEmail: userEmail || '',
        isPaidUser: role === 'owner' || isPaidUser,
        deviceId,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok) {
          setIsUnlimited(Boolean(data.isUnlimited));
          setRemainingFree(
            typeof data.remainingFree === 'number' ? data.remainingFree : null
          );
        }
      })
      .catch(() => {});
  }, [userEmail, isPaidUser, role]);

  const runHermesSkill = async (skillOverride?: HermesSkillItem, e?: React.FormEvent) => {
    e?.preventDefault?.();
    setError('');
    setQuotaNote('');
    setSteps([]);

    const deviceId = getDeviceId();
    try {
      setLoading(true);
      const res = await fetch('/api/hermes/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skillId: (skillOverride ?? selectedSkill).id,
          skill: (skillOverride ?? selectedSkill).name,
          gateway,
          prompt,
          userEmail: userEmail || '',
          isPaidUser: role === 'owner' || isPaidUser,
          deviceId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        const msg = data?.error || 'Skill execution failed.';
        setError(msg);
        if (typeof data?.remainingFree === 'number') setRemainingFree(data.remainingFree);
        if (data?.code === 'IP_FREE_LIMIT_REACHED') { (onRequireUpgrade || onUpgradeClick)?.(); }
        return;
      }
      setSteps(Array.isArray(data.steps) ? data.steps : []);
      setIsUnlimited(Boolean(data.isUnlimited));
      setRemainingFree(
        typeof data.remainingFree === 'number' ? data.remainingFree : null
      );
      setQuotaNote(
        data.isUnlimited
          ? 'Unlimited Mode active.'
          : `Skill executed. Remaining free runs on this IP/Device: ${data.remainingFree}.`
      );
    } catch {
      setError('Network error while running skill.');
    } finally {
      setLoading(false);
    }
  };
  const handleRunSkill = (e: React.FormEvent) => { void runHermesSkill(undefined, e); };

  return (
    <>
      <div className="rounded-2xl border border-cyan-500/25 bg-slate-950/80 p-5 text-slate-100 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-cyan-400" />
            <h3 className="text-base font-semibold">Hermes Autonomous Skill Hub</h3>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-xs text-cyan-300">
            <Layers size={11} /> 200 Verified Skills
          </span>
        </div>

        <p className="mt-2 text-xs text-slate-400">
          200 global skills across 10 categories — 5 free runs per IP/Device, then Pro Plan required.
        </p>

        <button
          type="button"
          onClick={() => {
            if (typeof remainingFree === 'number' && remainingFree <= 0 && !isUnlimited) { const cb = onRequireUpgrade || onUpgradeClick; if (cb) { cb(); return; } }
            setOpen(true);
          }}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-400"
        >
          Open Skill Hub <ExternalLink size={15} />
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hermes-hub-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3"
        >
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-950 p-5 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h2 id="hermes-hub-title" className="text-lg font-bold">
                  Hermes Autonomous Skill Hub
                </h2>
                <p className="text-xs text-slate-400">
                  200 verified skills in 10 icon categories —{' '}
                  {isUnlimited ? 'Unlimited Runs' : `${remainingFree ?? 5}/5 Free Runs Left`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            {/* Category Icon Tabs (No search bar) */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {CATEGORY_META.map((cat) => {
                const CatIcon = cat.Icon;
                const active = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.key);
                      const first = VERIFIED_SKILLS_200.find((s) => s.category === cat.key);
                      if (first) setSelectedSkill(first);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <CatIcon size={13} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 20 Distinct Skills with Separate Icons for Selected Category */}
            <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                <span>Selected: <strong className="text-cyan-300">{selectedSkill.name}</strong></span>
                <span>200 Total Skills</span>
              </div>
              <div className="grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {visibleSkills.map((item, idx) => {
                  const IconComp = SKILL_ICONS[idx % SKILL_ICONS.length];
                  const isSelected = selectedSkill.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => { setSelectedSkill(item); void runHermesSkill(item); }}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                        isSelected
                          ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <IconComp size={14} className="shrink-0 text-cyan-400" />
                      <span className="truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>



            <form onSubmit={handleRunSkill} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Delivery Gateway</label>
                <select
                  value={gateway}
                  onChange={(e) => setGateway(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
                >
                  {DELIVERY_GATEWAYS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Command / Task Prompt</label>
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Monitor top 3 competitors and give 3 viral hooks"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-60"
                >
                  <Play size={14} />
                  {loading ? 'Running Skill...' : 'Run Autonomous Skill'}
                </button>
                <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                  <Lock size={12} /> 1 Free Trial per IP/Device (5 Runs)
                </span>
              </div>
            </form>

            {error && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                <span>{error}</span>
                <a
                  href="/pricing"
                  className="rounded-lg bg-cyan-400 px-3 py-1.5 font-semibold text-slate-950 hover:bg-cyan-300"
                >
                  Upgrade to Pro
                </a>
              </div>
            )}

            {quotaNote && (
              <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-300">
                <ShieldCheck size={14} /> {quotaNote}
              </div>
            )}

            {steps.length > 0 && (
              <ol className="mt-3 list-decimal space-y-1.5 rounded-xl border border-slate-800 bg-slate-900 p-4 pl-8 text-xs text-slate-200">
                {steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
    </>
  );
}






