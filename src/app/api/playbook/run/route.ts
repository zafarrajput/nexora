import { recallLearnedKnowledge, evolveFromInteraction } from '@/lib/selfEvolve';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

const OWNER_EMAIL = 'zafarrajput@gmail.com';
const FREE_RUN_LIMIT = 3;
const memoryPlaybookQuota = new Map<string, number>();

function sha256(value: string): string {
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY || 'nexora-playbook-salt-v1';
  return crypto.createHash('sha256').update(`${salt}:${value}`).digest('hex');
}

function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return (
    req.headers.get('x-real-ip')?.trim() ||
    req.headers.get('cf-connecting-ip')?.trim() ||
    'unknown-ip'
  );
}

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

const BLUEPRINTS: Record<string, { folders: string[]; checklist: string[] }> = {
  'AI Video Editing Pipeline': {
    folders: ['raw/', 'reference/', 'export/'],
    checklist: [
      'Raw ویڈیو اور آڈیو کو raw/ میں رکھیں، اسٹائل کے لیے 1 ویڈیو reference/ میں ڈالیں۔',
      'Silence cuts، pacing، اور captions کے لیے workflow جنریٹ کریں۔',
      'فائنل آؤٹ پٹ export/ میں نکال کر کم قیمت والے پیکیج کے لیے تیار کریں۔',
    ],
  },
  'Meta Ads & UGC Creative Pack': {
    folders: ['product-shots/', 'hooks/', 'paid-variants/'],
    checklist: [
      'پراڈکٹ تصویر کے ساتھ 3 hook angles اور UGC اسکرپٹس بنائیں۔',
      'Creative fatigue سے بچنے کے لیے ہفتہ وار نئے variants ٹیسٹ کریں۔',
    ],
  },
  'Digital Products & POD Kit': {
    folders: ['svg-masters/', 'printables/', 'listings/'],
    checklist: [
      'بین الاقوامی مارکیٹ کے لیے SVG، PNG، Notion templates، اور ebooks تیار کریں۔',
      'Fiverr یا ڈائریکٹ کلائنٹ آؤٹ ریچ کے لیے bundle listing ترتیب دیں۔',
    ],
  },
  'YouTube Thumbnail System': {
    folders: ['faces/', 'references/', 'exports/'],
    checklist: [
      'چہرے کے تاثرات، ریفرنس ڈیزائن، اور 3 شارٹ ٹیکسٹ آپشنز الگ رکھیں۔',
      'A/B ٹیسٹ کے لیے high-contrast variants برآمد کریں۔',
    ],
  },
  'Maps No-Website Outreach': {
    folders: ['prospects/', 'mockups/', 'pitches/'],
    checklist: [
      'اچھے ریویوز والے لیکن بغیر ویب سائٹ والے مقامی کاروبار چھانٹیں۔',
      'ڈیمو لینڈنگ پیج کے ساتھ مختصر پچ بھیج کر ڈومین پر منتقل کریں۔',
    ],
  },
  'Viral Clipping Engine': {
    folders: ['long-cuts/', 'highlights/', 'vertical-9x16/'],
    checklist: [
      'طویل ویڈیوز یا لائیو اسٹریمز سے 30–60 سیکنڈ کے hooks نکالیں۔',
      'Reels، Shorts، اور TikTok کے لیے کیپشنز کے ساتھ شیڈول کریں۔',
    ],
  },
  'Faceless Explainer Studio': {
    folders: ['topics/', 'scripts/', 'renders/'],
    checklist: [
      'بغیر چہرے کے موضوع پر اسکرپٹ، وائس اوور نوٹس، اور B-roll میپنگ بنائیں۔',
      'پاکستانی اور عالمی ناظرین کے لیے سیریز کے طور پر پبلش کریں۔',
    ],
  },
  'E-Commerce Launch Blueprint': {
    folders: ['research/', 'store-copy/', 'ad-angles/'],
    checklist: [
      'پراڈکٹ ریسرچ، اسٹور کاپی، اور میٹا ایڈز کی ٹیسٹنگ/اسکیلنگ ترتیب دیں۔',
      'کم کارکردگی والے ایڈز روک کر فاتح کریئیٹوز کو اسکیل کریں۔',
    ],
  },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const __topic = String(body.trackId || body.goal || 'playbook');
    const __recalled = await recallLearnedKnowledge('playbook', __topic);
    void evolveFromInteraction({
      serviceKeyName: 'playbook',
      queryTopic: __topic,
      summary: `Auto-learned from user search: ${__topic} (hits: ${__recalled.totalLearnedCount})`,
      outputPayload: { topic: __topic, timestamp: new Date().toISOString() },
    });
    const method = String(body?.method || 'AI Video Editing Pipeline').slice(0, 80);
    const brief = String(body?.brief || '').trim().slice(0, 400);
    const userEmail = String(body?.userEmail || '').trim().toLowerCase();
    const deviceId = String(body?.deviceId || '').trim().slice(0, 120);
    const isPaidUser = Boolean(body?.isPaidUser);
    const checkOnly = Boolean(body?.checkOnly);

    const isOwner = userEmail === OWNER_EMAIL;
    const isUnlimited = isOwner || isPaidUser;

    const ipHash = sha256(extractClientIp(req));
    const deviceHash = deviceId ? sha256(deviceId) : '';
    const supabase = getServiceSupabase();

    let alreadyUsed = memoryPlaybookQuota.get(ipHash) || 0;
    if (deviceHash) {
      alreadyUsed = Math.max(alreadyUsed, memoryPlaybookQuota.get(`dev:${deviceHash}`) || 0);
    }

    if (supabase) {
      const orFilter = deviceHash
        ? `ip_hash.eq.${ipHash},device_hash.eq.${deviceHash}`
        : `ip_hash.eq.${ipHash}`;
      const { data: rows } = await supabase
        .from('playbook_trial_usage')
        .select('runs_used')
        .or(orFilter);
      if (rows && rows.length > 0) {
        alreadyUsed = Math.max(
          alreadyUsed,
          ...rows.map((r) => Number(r.runs_used) || 0)
        );
      }
    }

    const remainingFree = isUnlimited
      ? 999999
      : Math.max(0, FREE_RUN_LIMIT - alreadyUsed);

    if (checkOnly) {
      return NextResponse.json({
        ok: true,
        isUnlimited,
        used: alreadyUsed,
        remainingFree: isUnlimited ? null : remainingFree,
        limit: FREE_RUN_LIMIT,
      });
    }

    if (!brief) {
      return NextResponse.json(
        { ok: false, error: 'اپنا ہدف یا کلائنٹ کا مختصر بریف لکھیں۔' },
        { status: 400 }
      );
    }

    if (!isUnlimited) {
      if (remainingFree <= 0) {
        return NextResponse.json(
          {
            ok: false,
            code: 'IP_FREE_LIMIT_REACHED',
            remainingFree: 0,
            error:
              'اس IP / ڈیوائس پر 3 فری بلیو پرنٹ رنز مکمل ہو چکے ہیں۔ نئے اکاؤنٹ سے دوبارہ فری ٹرائل نہیں ملے گا — Pro پلان لیں۔',
          },
          { status: 402 }
        );
      }

      const nextUsed = alreadyUsed + 1;
      memoryPlaybookQuota.set(ipHash, nextUsed);
      if (deviceHash) memoryPlaybookQuota.set(`dev:${deviceHash}`, nextUsed);

      if (supabase) {
        await supabase.from('playbook_trial_usage').upsert(
          {
            ip_hash: ipHash,
            device_hash: deviceHash,
            user_email: userEmail || null,
            runs_used: nextUsed,
            max_free_runs: FREE_RUN_LIMIT,
            last_used_at: new Date().toISOString(),
          },
          { onConflict: 'ip_hash' }
        );
      }
    }

    const spec = BLUEPRINTS[method] || BLUEPRINTS['AI Video Editing Pipeline'];
    return NextResponse.json({
      ok: true,
      isUnlimited,
      remainingFree: isUnlimited ? null : Math.max(0, remainingFree - 1),
      folders: spec.folders,
      checklist: [...spec.checklist, `بریف کے مطابق ہدف: ${brief}`],
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Playbook generation failed.' },
      { status: 500 }
    );
  }
}
