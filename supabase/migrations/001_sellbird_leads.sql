-- SellBird Leads Table Schema
-- Run this in your Supabase SQL Editor

CREATE TABLE sellbird_leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  niche TEXT NOT NULL CHECK (niche IN ('podcast_editor', 'youtube_retention', 'shorts_reels', 'event_sizzle', 'wedding_retouch')),
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  priority TEXT NOT NULL CHECK (priority IN ('hot', 'warm', 'cold')),
  email_status TEXT NOT NULL CHECK (email_status IN ('verified', 'risky', 'invalid', 'pending')),
  outreach_step INTEGER NOT NULL DEFAULT 0,
  outreach_drafts JSONB NOT NULL DEFAULT '[]'::jsonb,
  approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX idx_sellbird_leads_niche ON sellbird_leads(niche);
CREATE INDEX idx_sellbird_leads_priority ON sellbird_leads(priority);
CREATE INDEX idx_sellbird_leads_email_status ON sellbird_leads(email_status);
CREATE INDEX idx_sellbird_leads_approved ON sellbird_leads(approved);

-- Row Level Security (RLS)
ALTER TABLE sellbird_leads ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read all leads
CREATE POLICY "Allow authenticated read" ON sellbird_leads
  FOR SELECT USING (auth.role() = 'authenticated');

-- Allow authenticated users to insert leads
CREATE POLICY "Allow authenticated insert" ON sellbird_leads
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Allow authenticated users to update leads
CREATE POLICY "Allow authenticated update" ON sellbird_leads
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Allow authenticated users to delete leads
CREATE POLICY "Allow authenticated delete" ON sellbird_leads
  FOR DELETE USING (auth.role() = 'authenticated');

