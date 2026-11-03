-- Automated QC screenshot (Varsity + Zerodha Online) — internal-only storage
-- Run once in Supabase SQL Editor

ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS automated_qc_screenshot_path TEXT NULL;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'automated-qc',
  'automated-qc',
  false,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Varsity SLA row (12h = half day). Adjust sort_order on later stages if you already customized SLA in DB.
INSERT INTO settings_stage_sla (stage_name, role_owner, duration_hours, sort_order)
SELECT 'Automated QC', 'Internal', 12, 9
WHERE NOT EXISTS (
  SELECT 1 FROM settings_stage_sla WHERE stage_name = 'Automated QC'
);

UPDATE settings_stage_sla SET sort_order = sort_order + 1
WHERE stage_name IN ('Video/Thumbnail Review', 'Final Changes', 'Sound', 'Final Delivery')
  AND sort_order >= 9
  AND EXISTS (SELECT 1 FROM settings_stage_sla WHERE stage_name = 'Automated QC' AND sort_order = 9);

INSERT INTO channel_stage_sla (channel_slug, stage_name, role_owner, duration_hours, sort_order)
SELECT 'zerodha-online', 'Automated QC', 'Internal', 12, 9
WHERE NOT EXISTS (
  SELECT 1 FROM channel_stage_sla
  WHERE channel_slug = 'zerodha-online' AND stage_name = 'Automated QC'
);

UPDATE channel_stage_sla SET sort_order = sort_order + 1
WHERE channel_slug = 'zerodha-online'
  AND stage_name NOT IN ('Automated QC')
  AND sort_order >= 9
  AND EXISTS (
    SELECT 1 FROM channel_stage_sla
    WHERE channel_slug = 'zerodha-online' AND stage_name = 'Automated QC' AND sort_order = 9
  );
