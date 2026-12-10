export type Role = 'owner' | 'creator' | 'admin';
export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type GoalStatus = 'active' | 'paused' | 'completed';
export type ChallengeCategory = 'retention' | 'ctr' | 'growth' | 'monetization' | 'workflow' | 'other';
export type ChallengeSeverity = 'low' | 'medium' | 'high';
export type ChallengeStatus = 'open' | 'diagnosing' | 'resolved';
export type ContentStatus = 'idea' | 'draft' | 'ready' | 'published';
export type PromotionChannel = 'youtube' | 'tiktok' | 'instagram' | 'twitter' | 'newsletter' | 'paid-ads';
export type PromotionStatus = 'planned' | 'active' | 'completed' | 'paused';
export type Severity = 'info' | 'warning' | 'critical';

export interface SessionUser { id: string; email: string; name: string; role: Role; }
export interface Task { id: string; title: string; description: string; status: TaskStatus; priority: TaskPriority; dueDate: string; createdAt: string; }
export interface Goal { id: string; title: string; description: string; targetDate: string; progress: number; status: GoalStatus; createdAt: string; }
export interface ChallengeStep { id: string; text: string; completed: boolean; }
export interface Challenge { id: string; title: string; description: string; category: ChallengeCategory; severity: ChallengeSeverity; status: ChallengeStatus; steps: ChallengeStep[]; createdAt: string; }
export interface ContentPost { id: string; title: string; hook: string; script: string; thumbnailConcept: string; seoKeywords: string; ctrScore: number; status: ContentStatus; createdAt: string; }
export interface Promotion { id: string; campaignName: string; channel: PromotionChannel; budget: number; spent: number; startDate: string; endDate: string; status: PromotionStatus; notes: string; }
export interface AuditLog { id: string; action: string; resource: string; actor: string; severity: Severity; timestamp: string; }
export interface FeatureFlag { id: string; key: string; name: string; description: string; enabled: boolean; rollout: number; }
export interface PlatformRule { id: string; title: string; body: string; }
export interface PlatformUser { id: string; email: string; name: string; role: Role; status: 'active' | 'suspended'; joinedAt: string; }

// ---- NEXORA Post-Suite (Post Production) domain types ----

export type PacingPreset = 'high-tempo-dance' | 'cinematic-entrance' | 'formal-reception' | 'full-documentary';
export type ExportFormat = 'xml' | 'mp4';
export type ColorGrade = 'raw' | 'vivid';

export interface TrendingSong {
  id: string;
  title: string;
  artist: string;
  genre: string;
  mood: string;
  bpm: number;
  duration: number;      // seconds
  url: string;           // local audio URL / manifest URL
  previewUrl?: string;   // optional local preview clip URL
  addedBy: string;       // owner email who added it
  addedAt: string;
}

export interface TimelineClip {
  id: string;
  sourceId: string;      // references MediaAsset.id
  start: number;         // seconds on timeline
  end: number;           // seconds on timeline
  sourceStart: number;   // seconds in source file
  sourceEnd: number;     // seconds in source file
  speed: number;         // 1.0 normal, 0.5 slow motion
  slowMotion: boolean;
  beatSynced: boolean;
  track: 'v1' | 'a1' | 'a2' | 'a3';
  peakFlagged: boolean;
  markers: TimelineMarker[];
}

export interface TimelineMarker {
  id: string;
  time: number;          // seconds
  type: 'speech' | 'clap' | 'drum' | 'laughter' | 'music';
  label: string;
}

export interface MediaAsset {
  id: string;
  file: File;            // local file reference (client-side only)
  url: string;           // object URL
  type: 'video' | 'audio';
  name: string;
  size: number;
  duration: number;      // seconds
  width: number;
  height: number;
  portrait: boolean;
  audioPeaks: AudioPeak[];
  beatEnergy: number[];  // per-second energy scores
}

export interface AudioPeak {
  time: number;
  level: number;         // 0-1 normalised level
  type: 'speech' | 'clap' | 'drum' | 'laughter';
  flagged: boolean;
}

export interface StudioProject {
  id: string;
  name: string;
  pace: PacingPreset;
  colorGrade: ColorGrade;
  applyColorLuts: boolean;
  smartPeakFlagging: boolean;
  autoPickTrending: boolean;
  musicMode: 'auto-trending' | 'manual-pick' | 'custom-upload';
  selectedSongId: string | null;
  customSongId: string | null;
  clips: TimelineClip[];
  createdAt: string;
  updatedAt: string;
}
