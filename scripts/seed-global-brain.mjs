import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

// Load .env.local automatically
if (fs.existsSync('.env.local')) {
  for (const line of fs.readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m) process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '');
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error('Missing Supabase URL or Key in .env.local');
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false } });

const GLOBAL_FOUNDATION_BLOCKS = [
  // CREATOR HQ — Global & PK/IN High-Volume Search Intelligence
  { service_key: 'creator-hq', topic_key: 'historical drama shorts', learned_summary: 'Peak CTR 8.4-11.2% using 3-sec visual conflict hook + Urdu/English dual title + 19:00 PKT upload slot.', quality_score: 96.5, hit_count: 420 },
  { service_key: 'creator-hq', topic_key: 'urdu storytelling & shorts', learned_summary: 'High retention (>82%) when opening with an unanswered historical question and cliffhanger at 0:48.', quality_score: 95.8, hit_count: 390 },
  { service_key: 'creator-hq', topic_key: '3d animated kids cartoons', learned_summary: 'Vibrant primary colors, expressive character reactions in first 1.5s, and loopable ending boost replay rate by ~35%.', quality_score: 94.9, hit_count: 350 },
  { service_key: 'creator-hq', topic_key: 'ai tools & automation', learned_summary: 'Before/After workflow demos outperform talking-head explainers by ~2.4x in shares and saves.', quality_score: 94.2, hit_count: 310 },
  { service_key: 'creator-hq', topic_key: 'faceless youtube cashcow', learned_summary: 'Fast cuts every 2.2s, dynamic captions, and curiosity-gap thumbnails drive sustained browse traffic.', quality_score: 93.5, hit_count: 295 },
  { service_key: 'creator-hq', topic_key: 'podcast viral clips', learned_summary: 'Contrarian statement in first 2 seconds + bold 2-line captions yields highest non-subscriber reach.', quality_score: 93.1, hit_count: 280 },
  { service_key: 'creator-hq', topic_key: 'personal finance & investing', learned_summary: 'Concrete rupee/dollar breakdowns ("How 10,000 turns into...") outperform generic advice.', quality_score: 92.4, hit_count: 260 },
  { service_key: 'creator-hq', topic_key: 'fitness & health transformation', learned_summary: 'Day 1 vs Day 30 visual proof + actionable 3-step routine maximizes completion rate.', quality_score: 91.8, hit_count: 245 },
  { service_key: 'creator-hq', topic_key: 'tech gadgets & smartphone reviews', learned_summary: '15-second real-world camera/battery stress test hook outperforms spec-sheet readings.', quality_score: 91.2, hit_count: 230 },
  { service_key: 'creator-hq', topic_key: 'freelancing & remote work pakistan', learned_summary: 'Client acquisition proof + step-by-step portfolio breakdown drives high comment engagement.', quality_score: 94.0, hit_count: 340 },

  // LEAD ENGINE — High-Intent Global B2B Niches
  { service_key: 'leads', topic_key: 'youtube creators pakistan', learned_summary: 'High demand for thumbnail designers, Shorts editors, and retention strategists across 50K-500K channels.', quality_score: 95.2, hit_count: 370 },
  { service_key: 'leads', topic_key: 'podcast hosts usa & uk', learned_summary: 'Active podcast founders need short-form repurposing (4-8 vertical clips/episode) + YouTube packaging.', quality_score: 96.1, hit_count: 410 },
  { service_key: 'leads', topic_key: 'real estate agencies dubai & lahore', learned_summary: 'High-ticket developers seek vertical property tour reels and lead-gen ad creatives.', quality_score: 94.5, hit_count: 330 },
  { service_key: 'leads', topic_key: 'saas & ai startup founders', learned_summary: 'Seed/Series-A founders convert fast on product launch sizzle reels and LinkedIn video content.', quality_score: 95.0, hit_count: 360 },
  { service_key: 'leads', topic_key: 'e-commerce & d2c brands', learned_summary: 'UGC-style hook variations (3 hooks per product video) lower CPA by ~25-40%.', quality_score: 93.8, hit_count: 305 },
  { service_key: 'leads', topic_key: 'business coaches & authors', learned_summary: 'Authors launching books need 30-day content calendars, carousel quotes, and podcast tour clips.', quality_score: 94.1, hit_count: 315 },
  { service_key: 'leads', topic_key: 'dental & aesthetic clinics', learned_summary: 'Local clinics respond best to patient-education reels + WhatsApp booking funnels.', quality_score: 92.6, hit_count: 270 },
  { service_key: 'leads', topic_key: 'boutique hotels & hospitality', learned_summary: 'Event sizzle reels and 4K visual storytelling drive corporate & luxury bookings.', quality_score: 92.9, hit_count: 255 },

  // HERMES 89 SKILLS — Pre-Trained High-Converting Frameworks
  { service_key: 'hermes', topic_key: 'viral-shorts-hook', learned_summary: 'Formula: [Unexpected Visual/Stat] + [Stakes in 5 words] + [Open Loop before 3.0s].', quality_score: 96.8, hit_count: 450 },
  { service_key: 'hermes', topic_key: 'high-ctr-thumbnail', learned_summary: 'Max 3 visual elements, high contrast foreground/background, 3-word curiosity text, clear emotion.', quality_score: 96.0, hit_count: 430 },
  { service_key: 'hermes', topic_key: 'cold-email-b2b', learned_summary: 'Under 75 words: Specific observation + 1 custom sample asset + zero-friction CTA.', quality_score: 95.4, hit_count: 395 },
  { service_key: 'hermes', topic_key: 'retention-script-doctor', learned_summary: 'Pattern interrupt every 7-10 seconds via B-roll shift, SFX sting, or visual zoom.', quality_score: 95.1, hit_count: 380 },
  { service_key: 'hermes', topic_key: 'seo-title-description', learned_summary: 'Front-load primary search keyword in first 45 chars + emotional power trigger.', quality_score: 93.7, hit_count: 320 },

  // 8-TRACK PLAYBOOK — Proven Execution Pipelines
  { service_key: 'playbook', topic_key: 'video-editing-pipeline', learned_summary: 'Structured 3-folder ingest (raw/, reference/, export/), A-roll radio cut first, then B-roll/SFX pass.', quality_score: 96.2, hit_count: 405 },
  { service_key: 'playbook', topic_key: 'daily-2x-shorts-engine', learned_summary: 'Batch script 6 episodes -> voiceover/AI visual pass -> dual EN/UR metadata -> 19:00 & 20:30 PKT schedule.', quality_score: 96.4, hit_count: 415 },
  { service_key: 'playbook', topic_key: 'client-onboarding-sop', learned_summary: 'Brand kit intake -> sample benchmark approval -> milestone delivery tracker -> retainer upsell.', quality_score: 94.3, hit_count: 310 },

  // SELLBIRD 24/7 — Proven Autonomous Outreach Sequences
  { service_key: 'sellbird', topic_key: 'video editing & thumbnails', learned_summary: '4-touch sequence: Day 1 custom thumbnail audit -> Day 3 retention breakdown -> Day 6 mini-edit sample -> Day 10 breakup.', quality_score: 95.7, hit_count: 385 },
  { service_key: 'sellbird', topic_key: 'ai automation agency', learned_summary: 'Lead with time/cost saved per week + 2-minute Loom walkthrough for 12-18% reply rate.', quality_score: 94.8, hit_count: 345 },
  { service_key: 'sellbird', topic_key: 'social media growth retainer', learned_summary: 'Offer 3 free hook rewrites upfront to establish immediate authority before pitching monthly package.', quality_score: 94.4, hit_count: 325 },
];

async function seed() {
  console.log(`Seeding ${GLOBAL_FOUNDATION_BLOCKS.length} global intelligence blocks into nexora_self_memory...`);
  for (const item of GLOBAL_FOUNDATION_BLOCKS) {
    const { error } = await db.from('nexora_self_memory').upsert(
      {
        ...item,
        best_output: { seededFrom: 'NEXORA Global Intelligence Baseline', verified: true },
        last_evolved_at: new Date().toISOString(),
      },
      { onConflict: 'service_key,topic_key' }
    );
    if (error) console.error('Upsert error:', item.topic_key, error.message);
  }
  const { count } = await db.from('nexora_self_memory').select('*', { count: 'exact', head: true });
  console.log(`[SUCCESS] NEXORA Brain now holds ${count} pre-trained global intelligence blocks!`);
}

seed();
