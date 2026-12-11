import fs from 'fs';
import path from 'path';

const BASE = 'http://localhost:3000';

const API_TESTS = [
  {
    name: '1. NEXORA Lead Engine (/api/leads/extract)',
    url: '/api/leads/extract',
    body: { niche: 'YouTube Creators Pakistan', city: 'Lahore', limit: 5, userEmail: 'zafarrajput@gmail.com', deviceFp: 'owner_test_fp' },
  },
  {
    name: '2. NEXORA Hermes 89 Skills (/api/hermes/run)',
    url: '/api/hermes/run',
    body: { skillId: 'viral-shorts-hook', prompt: 'Historical drama hook', userEmail: 'zafarrajput@gmail.com', deviceFp: 'owner_test_fp' },
  },
  {
    name: '3. NEXORA 8-Track Playbook (/api/playbook/run)',
    url: '/api/playbook/run',
    body: { trackId: 'video-editing-pipeline', goal: 'Dastaan-e-Fatah workflow brief', brief: 'Short-form historical reels', userEmail: 'zafarrajput@gmail.com', deviceFp: 'owner_test_fp' },
  },
  {
    name: '4. NEXORA Sellbird 24/7 (/api/sellbird/run)',
    url: '/api/sellbird/run',
    body: { offer: 'Video Editing & Thumbnails', icp: 'Podcast Hosts', idealCustomer: 'Podcast Hosts', userEmail: 'zafarrajput@gmail.com', deviceFp: 'owner_test_fp' },
  },
  {
    name: '5. NEXORA Creator HQ (/api/creator-hq/run)',
    url: '/api/creator-hq/run',
    body: { topic: 'Urdu Storytelling & Shorts', niche: 'Historical Drama', competitors: '@dastaan-e-fatah', userEmail: 'zafarrajput@gmail.com', deviceFp: 'owner_test_fp' },
  },
];

for (const page of ['src/app/page.tsx', 'src/app/(app)/dashboard/page.tsx']) {
  if (fs.existsSync(page)) {
    const txt = fs.readFileSync(page, 'utf8');
    const hasModal = txt.includes('StartServicesLauncherModal') || txt.includes('Start NEXORA Tools');
    console.log(hasModal ? `[OK] Start Hub referenced in ${page}` : `[CHECK] ${page} has no direct StartServicesLauncherModal import`);
  }
}

for (const t of API_TESTS) {
  const res = await fetch(BASE + t.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(t.body),
  });
  const text = await res.text();
  console.log(`${res.ok ? '[PASS' : '[FAIL'} ${res.status}] ${t.name} -> ${text.slice(0, 150).replace(/\s+/g, ' ')}`);
}
