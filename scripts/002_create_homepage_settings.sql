-- Create homepage_settings table for hero and featured places
CREATE TABLE IF NOT EXISTS public.homepage_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hero_title TEXT NOT NULL DEFAULT 'My Places',
  hero_subtitle TEXT DEFAULT 'A personal collection of favorite restaurants, bars, and experiences from my travels.',
  hero_image_url TEXT,
  featured_place_ids UUID[] DEFAULT '{}',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.homepage_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Allow public read access to homepage_settings" ON public.homepage_settings
  FOR SELECT USING (true);

-- Allow all operations (admin uses service role / anon key)
CREATE POLICY "Allow all operations for homepage_settings" ON public.homepage_settings
  FOR ALL USING (true) WITH CHECK (true);

-- Insert default settings if none exist
INSERT INTO public.homepage_settings (hero_title, hero_subtitle)
VALUES (
  'My Places',
  'A personal collection of favorite restaurants, bars, and experiences from my travels.'
)
ON CONFLICT DO NOTHING;
