-- Highlights: weekly picks (products, services, activities). Separate from the events in `activities`.
CREATE TABLE IF NOT EXISTS highlights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  type text NOT NULL CHECK (type IN ('product', 'service', 'activity')),
  summary text,
  body text,
  image_url text,
  price_label text,
  cta_label text,
  cta_url text,
  is_affiliate boolean NOT NULL DEFAULT false,
  week_start date NOT NULL DEFAULT date_trunc('week', now())::date,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE highlights ENABLE ROW LEVEL SECURITY;

-- Public can read published highlights only
CREATE POLICY "Public can read published highlights" ON highlights
  FOR SELECT USING (is_published = true);

-- Writes go through server-side admin actions using the service role (bypasses RLS).

-- Optional card/filter fields on places
ALTER TABLE places ADD COLUMN IF NOT EXISTS location_label text;
ALTER TABLE places ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}';
ALTER TABLE places ADD COLUMN IF NOT EXISTS price_label text;

-- Draft approval copies tags/address, so drafts keep their existing columns.

-- Homepage: curated highlights
ALTER TABLE homepage_settings ADD COLUMN IF NOT EXISTS featured_highlight_ids uuid[] DEFAULT '{}';
