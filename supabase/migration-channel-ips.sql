-- Per-channel IP options for project forms and board filters
-- Run once in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS channel_ips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_slug TEXT NOT NULL REFERENCES channels(slug) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (channel_slug, name)
);

CREATE INDEX IF NOT EXISTS idx_channel_ips_slug ON channel_ips(channel_slug, sort_order);

ALTER TABLE channel_ips ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "channel_ips_select" ON channel_ips;
CREATE POLICY "channel_ips_select" ON channel_ips
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "channel_ips_admin" ON channel_ips;
CREATE POLICY "channel_ips_admin" ON channel_ips
  FOR ALL TO authenticated
  USING (get_my_role() IN ('Super Admin', 'Channel Admin', 'Channel Super Admin'))
  WITH CHECK (get_my_role() IN ('Super Admin', 'Channel Admin', 'Channel Super Admin'));

-- Ensure workspace rows exist for FK (safe if already present)
INSERT INTO channels (slug, name, db_name, sort_order) VALUES
  ('varsity', 'Varsity', 'Varsity', 1),
  ('zerodha-online', 'Zerodha Online', 'Zerodha Online', 2),
  ('cash-and-copium', 'Cash & Copium', 'Cash & Copium', 3),
  ('zerodha-backoffice', 'Zerodha Backoffice', 'Zerodha Backoffice', 4),
  ('la-social', 'LA Social', 'LA Social', 10)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO channel_ips (channel_slug, name, sort_order) VALUES
  ('varsity', 'Varsity English', 1),
  ('varsity', 'Varsity Hindi', 2),
  ('varsity', 'Varsity MF', 3),
  ('varsity', 'Bootcamp', 4),
  ('zerodha-online', 'IPO', 1),
  ('zerodha-online', 'Product', 2),
  ('zerodha-online', 'Podcast', 3),
  ('cash-and-copium', 'C&C', 1),
  ('zerodha-backoffice', 'Backoffice', 1),
  ('la-social', 'PS', 1),
  ('la-social', 'Zero1', 2)
ON CONFLICT (channel_slug, name) DO NOTHING;