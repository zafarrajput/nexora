import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

function getDb() {
  if (!supabaseUrl || !serviceKey) return null;
  return createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
}

export interface LearnedPattern {
  topic_key: string;
  learned_summary: string;
  hit_count: number;
  quality_score: number;
  best_output: Record<string, unknown>;
}

/**
 * 1. Recall: Tool chalne se pehle pichle users aur searches se seekha hua best data nikaalta hai
 */
export async function recallLearnedKnowledge(
  serviceKeyName: string,
  queryTopic: string
): Promise<{
  topPatterns: LearnedPattern[];
  totalLearnedCount: number;
  brainGeneration: string;
}> {
  const db = getDb();
  const cleanTopic = (queryTopic || 'general').trim().toLowerCase().slice(0, 120);

  if (!db) {
    return {
      topPatterns: [],
      totalLearnedCount: 1,
      brainGeneration: 'NEXORA-Evo-v1.0 (Local)',
    };
  }

  try {
    const { data: exact } = await db
      .from('nexora_self_memory')
      .select('topic_key, learned_summary, hit_count, quality_score, best_output')
      .eq('service_key', serviceKeyName)
      .ilike('topic_key', `%${cleanTopic.split(' ')[0] || ''}%`)
      .order('quality_score', { ascending: false })
      .order('hit_count', { ascending: false })
      .limit(5);

    const { count } = await db
      .from('nexora_self_memory')
      .select('*', { count: 'exact', head: true });

    const total = count || 1;
    const genMajor = Math.floor(total / 25) + 1;
    const genMinor = total % 25;

    return {
      topPatterns: (exact as LearnedPattern[]) || [],
      totalLearnedCount: total,
      brainGeneration: `NEXORA-Evo-v${genMajor}.${genMinor}`,
    };
  } catch {
    return {
      topPatterns: [],
      totalLearnedCount: 1,
      brainGeneration: 'NEXORA-Evo-v1.0',
    };
  }
}

/**
 * 2. Evolve: Har search aur user interaction ke baad khud memory aur quality score upgrade karta hai
 */
export async function evolveFromInteraction(params: {
  serviceKeyName: string;
  queryTopic: string;
  summary: string;
  outputPayload: Record<string, unknown>;
}): Promise<{ evolved: boolean; newScore: number; hits: number }> {
  const db = getDb();
  const topicKey = (params.queryTopic || 'general').trim().toLowerCase().slice(0, 120);

  if (!db) {
    return { evolved: false, newScore: 80, hits: 1 };
  }

  try {
    const { data: existing } = await db
      .from('nexora_self_memory')
      .select('id, hit_count, quality_score')
      .eq('service_key', params.serviceKeyName)
      .eq('topic_key', topicKey)
      .maybeSingle();

    if (existing) {
      const nextHits = (existing.hit_count || 1) + 1;
      const nextScore = Math.min(99.9, Number(existing.quality_score || 75) + 0.65);

      await db
        .from('nexora_self_memory')
        .update({
          learned_summary: params.summary.slice(0, 500),
          best_output: params.outputPayload,
          hit_count: nextHits,
          quality_score: nextScore,
          last_evolved_at: new Date().toISOString(),
        })
        .eq('id', existing.id);

      return { evolved: true, newScore: nextScore, hits: nextHits };
    } else {
      await db.from('nexora_self_memory').insert({
        service_key: params.serviceKeyName,
        topic_key: topicKey,
        learned_summary: params.summary.slice(0, 500),
        best_output: params.outputPayload,
        hit_count: 1,
        quality_score: 78.5,
      });

      return { evolved: true, newScore: 78.5, hits: 1 };
    }
  } catch {
    return { evolved: false, newScore: 78.5, hits: 1 };
  }
}
