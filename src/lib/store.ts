import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AuditLog, Challenge, ContentPost, FeatureFlag, Goal, PlatformRule,
  PlatformUser, Promotion, Role, SessionUser, Task,
  TrendingSong, StudioProject, PacingPreset, ColorGrade, TimelineClip,
} from '@/types/domain';
import { OWNER_EMAIL } from '@/lib/config';
import { uid } from '@/lib/utils';

export type {
  AuditLog, Challenge, ContentPost, FeatureFlag, Goal, PlatformRule,
  PlatformUser, Promotion, SessionUser, Task,
};

const now = () => new Date().toISOString();
const daysFromNow = (days: number) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
const ts = now();

const seedTasks: Task[] = [
  { id: 't1', title: "Script this week's hero video", description: 'Outline, hook in first 5 seconds, end-screen CTA.', status: 'in-progress', priority: 'high', dueDate: daysFromNow(1), createdAt: ts },
  { id: 't2', title: 'Film B-roll batch (10 clips)', description: 'One session, reuse across shorts and the long-form cut.', status: 'todo', priority: 'medium', dueDate: daysFromNow(2), createdAt: ts },
  { id: 't3', title: 'Review retention curve on last 5 uploads', description: 'Note exact timestamps where viewers drop more than 8%.', status: 'done', priority: 'high', dueDate: daysFromNow(-1), createdAt: ts },
];
const seedGoals: Goal[] = [
  { id: 'g1', title: 'Reach 100k subscribers', description: 'Cadence: 2 long-form + 4 shorts per week.', targetDate: daysFromNow(90), progress: 42, status: 'active', createdAt: ts },
  { id: 'g2', title: 'Average CTR above 8%', description: 'Test two thumbnail concepts per upload, keep the winner.', targetDate: daysFromNow(45), progress: 65, status: 'active', createdAt: ts },
];
const seedChallenges: Challenge[] = [{
  id: 'c1', title: 'Viewers drop off at minute 2', description: 'Average view duration falls sharply right after the intro.',
  category: 'retention', severity: 'high', status: 'diagnosing', createdAt: ts,
  steps: [
    { id: uid(), text: 'Gather baseline metrics for the affected area', completed: true },
    { id: uid(), text: 'Identify the single biggest constraint', completed: true },
    { id: uid(), text: 'Move the payoff earlier — deliver value before minute 1', completed: false },
    { id: uid(), text: 'Execute and review results within 7 days', completed: false },
  ],
}];
const seedContent: ContentPost[] = [{
  id: 'p1', title: '10 Video Ideas That Grew My Channel Fast', hook: 'I tested 30 formats. Only these 10 actually worked.',
  script: 'Hook (0-5s): state the promise. Body: one idea per segment with proof.',
  thumbnailConcept: 'Bold number + expressive face, 3 words max', seoKeywords: 'creator growth, video ideas, youtube growth',
  ctrScore: 82, status: 'ready', createdAt: ts,
}];
const seedPromotions: Promotion[] = [
  { id: 'pr1', campaignName: 'Launch: Flagship video', channel: 'youtube', budget: 300, spent: 120, startDate: daysFromNow(-3), endDate: daysFromNow(4), status: 'active', notes: 'Community post + pinned comment in first hour.' },
];
const seedFlags: FeatureFlag[] = [
  { id: 'ff1', key: 'ai-content-suggestions', name: 'Rule-Based Content Suggestions', description: 'Deterministic scoring and suggestions in Content Studio (no paid AI).', enabled: true, rollout: 100 },
  { id: 'ff2', key: 'paid-promotions', name: 'Paid Promotions', description: 'Allow paid campaign scheduling and budget tracking.', enabled: true, rollout: 100 },
  { id: 'ff3', key: 'advanced-analytics', name: 'Advanced Analytics', description: 'Retention, CTR and SEO diagnostics engine.', enabled: true, rollout: 100 },
  { id: 'ff4', key: 'public-profiles', name: 'Public Creator Profiles', description: 'Publish a public NEXORA profile page per creator.', enabled: false, rollout: 0 },
];
const seedUsers: PlatformUser[] = [
  { id: 'u-owner', email: OWNER_EMAIL, name: 'Platform Owner', role: 'owner', status: 'active', joinedAt: daysFromNow(-180) },
  { id: 'u-demo', email: 'creator@nexora.com', name: 'Demo Creator', role: 'creator', status: 'active', joinedAt: daysFromNow(-60) },
];
const seedRules: PlatformRule[] = [
  { id: 'r1', title: 'One goal per bottleneck', body: 'Pick the single metric hurting you most this week and fix only that first.' },
  { id: 'r2', title: 'Publish, then polish', body: 'Ship on schedule. Improvements compound faster than perfect drafts.' },
  { id: 'r3', title: 'Measure every upload', body: 'Check CTR and retention within 48 hours of publishing and log one lesson.' },
];
const seedAudit: AuditLog[] = [
  { id: 'a1', action: 'Platform initialized', resource: 'system', actor: 'system', severity: 'info', timestamp: ts },
];

interface AppState {
  autoPickTrending: boolean;
  applyColorLuts: boolean;
  smartPeakFlagging: boolean;
  user: SessionUser | null;
  tasks: Task[]; goals: Goal[]; challenges: Challenge[]; contentPosts: ContentPost[];
  promotions: Promotion[]; auditLogs: AuditLog[]; featureFlags: FeatureFlag[];
  platformUsers: PlatformUser[]; platformRules: PlatformRule[];
  trendingSongs: TrendingSong[]; projects: StudioProject[]; clips: TimelineClip[];
  login: (email: string, name?: string) => SessionUser;
  logout: () => void;
  addTask: (t: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  addGoal: (g: Omit<Goal, 'id' | 'createdAt'>) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  addChallenge: (c: Omit<Challenge, 'id' | 'createdAt' | 'steps'>) => void;
  toggleChallengeStep: (challengeId: string, stepId: string) => void;
  updateChallenge: (id: string, patch: Partial<Challenge>) => void;
  deleteChallenge: (id: string) => void;
  addContentPost: (p: Omit<ContentPost, 'id' | 'createdAt'>) => void;
  updateContentPost: (id: string, patch: Partial<ContentPost>) => void;
  deleteContentPost: (id: string) => void;
  addPromotion: (p: Omit<Promotion, 'id'>) => void;
  updatePromotion: (id: string, patch: Partial<Promotion>) => void;
  deletePromotion: (id: string) => void;
  logAudit: (action: string, resource: string, severity?: AuditLog['severity']) => void;
  toggleFeatureFlag: (id: string) => void;
  setFeatureFlagRollout: (id: string, rollout: number) => void;
  addPlatformRule: (title: string, body: string) => void;
  deletePlatformRule: (id: string) => void;
  setUserStatus: (id: string, status: PlatformUser['status']) => void;
  setUserRole: (id: string, role: Role) => void;
  addTrendingSong: (song: Omit<TrendingSong, 'id' | 'addedBy' | 'addedAt'>) => void;
  removeTrendingSong: (id: string) => void;
  setAutoPickTrending: (value: boolean) => void;
  setApplyColorLuts: (value: boolean) => void;
  setSmartPeakFlagging: (value: boolean) => void;
  addProject: (name: string, pace: PacingPreset, colorGrade: ColorGrade, applyLuts: boolean, smartPeak: boolean, autoPick: boolean, musicMode: 'auto-trending' | 'manual-pick' | 'custom-upload', selectedId: string | null, customId: string | null) => void;
  updateProject: (id: string, patch: Partial<StudioProject>) => void;
  deleteProject: (id: string) => void;
}

/** Role derived from the configured owner identity — 'owner' is granted only to OWNER_EMAIL. */
export function roleForEmail(email: string): Role {
  return email.trim().toLowerCase() === OWNER_EMAIL ? 'owner' : 'creator';
}

export { OWNER_EMAIL };

// (No module-level UI state lives here — navigation is derived in the Shell.)


export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      trendingSongs: [],
      projects: [],
      clips: [],
      autoPickTrending: true,
      applyColorLuts: true,
      smartPeakFlagging: true,
      user: null,
      tasks: seedTasks, goals: seedGoals, challenges: seedChallenges,
      contentPosts: seedContent, promotions: seedPromotions, auditLogs: seedAudit,
      featureFlags: seedFlags, platformUsers: seedUsers, platformRules: seedRules,
      login: (email, name) => {
        const clean = email.trim().toLowerCase();
        const user: SessionUser = {
          id: `local-${clean}`,
          email: clean,
          name: name?.trim() || clean.split('@')[0] || 'Creator',
          role: roleForEmail(clean),
        };
        set({ user });
        get().logAudit(user.role === 'owner' ? 'Owner signed in' : 'Creator signed in', 'auth');
        return user;
      },
      logout: () => set({ user: null }),
      addTask: (t) => set((s) => ({ tasks: [{ ...t, id: uid(), createdAt: now() }, ...s.tasks] })),
      updateTask: (id, patch) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      addGoal: (g) => set((s) => ({ goals: [{ ...g, id: uid(), createdAt: now() }, ...s.goals] })),
      updateGoal: (id, patch) => set((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) })),
      deleteGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),
      addChallenge: (c) => set((s) => ({ challenges: [{
        ...c, id: uid(), createdAt: now(),
        steps: [
          { id: uid(), text: 'Gather baseline metrics for the affected area', completed: false },
          { id: uid(), text: 'Identify the single biggest constraint', completed: false },
          { id: uid(), text: 'Define one measurable experiment', completed: false },
          { id: uid(), text: 'Execute and review results within 7 days', completed: false },
        ],
      }, ...s.challenges] })),
      toggleChallengeStep: (cid, sid) => set((s) => ({
        challenges: s.challenges.map((c) => c.id === cid ? { ...c, steps: c.steps.map((st) => (st.id === sid ? { ...st, completed: !st.completed } : st)) } : c),
      })),
      updateChallenge: (id, patch) => set((s) => ({ challenges: s.challenges.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),
      deleteChallenge: (id) => set((s) => ({ challenges: s.challenges.filter((c) => c.id !== id) })),
      addContentPost: (p) => set((s) => ({ contentPosts: [{ ...p, id: uid(), createdAt: now() }, ...s.contentPosts] })),
      updateContentPost: (id, patch) => set((s) => ({ contentPosts: s.contentPosts.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      deleteContentPost: (id) => set((s) => ({ contentPosts: s.contentPosts.filter((p) => p.id !== id) })),
      addPromotion: (p) => set((s) => ({ promotions: [{ ...p, id: uid() }, ...s.promotions] })),
      updatePromotion: (id, patch) => set((s) => ({ promotions: s.promotions.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      deletePromotion: (id) => set((s) => ({ promotions: s.promotions.filter((p) => p.id !== id) })),
      logAudit: (action, resource, severity = 'info') => set((s) => ({
        auditLogs: [{ id: uid(), action, resource, actor: s.user?.email ?? 'guest', severity, timestamp: now() }, ...s.auditLogs].slice(0, 200),
      })),
      toggleFeatureFlag: (id) => set((s) => ({ featureFlags: s.featureFlags.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)) })),
      setFeatureFlagRollout: (id, rollout) => set((s) => ({ featureFlags: s.featureFlags.map((f) => (f.id === id ? { ...f, rollout } : f)) })),
      addPlatformRule: (title, body) => set((s) => ({ platformRules: [...s.platformRules, { id: uid(), title, body }] })),
      deletePlatformRule: (id) => set((s) => ({ platformRules: s.platformRules.filter((r) => r.id !== id) })),
      setUserStatus: (id, status) => set((s) => ({ platformUsers: s.platformUsers.map((u) => (u.id === id ? { ...u, status } : u)) })),
      setUserRole: (id, role) => set((s) => ({ platformUsers: s.platformUsers.map((u) => (u.id === id ? { ...u, role } : u)) })),

      // ---- NEXORA Post-Suite studio state ----
      addTrendingSong: (song: Omit<TrendingSong, 'id' | 'addedBy' | 'addedAt'>) =>
      set((s) => ({ trendingSongs: [...s.trendingSongs, { ...song, id: uid(), addedBy: OWNER_EMAIL, addedAt: now() }] })),
    removeTrendingSong: (id: string) => set((s) => ({ trendingSongs: s.trendingSongs.filter((t) => t.id !== id) })),
      setAutoPickTrending: (value: boolean) => set({ autoPickTrending: value }),
      setApplyColorLuts: (value: boolean) => set({ applyColorLuts: value }),
      setSmartPeakFlagging: (value: boolean) => set({ smartPeakFlagging: value }),
      addProject: (name: string, pace: PacingPreset, colorGrade: ColorGrade, applyLuts: boolean, smartPeak: boolean, autoPick: boolean, musicMode: 'auto-trending' | 'manual-pick' | 'custom-upload', selectedId: string | null, customId: string | null) =>
        set((s) => ({ projects: [...s.projects, { id: uid(), name, pace, colorGrade, applyColorLuts: applyLuts, smartPeakFlagging: smartPeak, autoPickTrending: autoPick, musicMode, selectedSongId: selectedId, customSongId: customId, clips: [], createdAt: now(), updatedAt: now() }] })),
      updateProject: (id: string, patch: Partial<StudioProject>) =>
        set((s) => ({ projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),
      deleteProject: (id: string) => set((s) => ({ projects: s.projects.filter((p) => p.id !== id) })),
    }),
    { name: 'nexora-store-v1' },
  ),
);

export function useProject(projectId?: string) {
  return useAppStore((s) => (s.projects || []).find((p: any) => p.id === projectId) || (s.projects || [])[0] || null);
}
