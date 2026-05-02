-- Create places table for storing all content (places, food, drinks)
CREATE TABLE IF NOT EXISTS public.places (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT,
  body TEXT,
  category TEXT NOT NULL CHECK (category IN ('places', 'food', 'drinks')),
  slug TEXT NOT NULL UNIQUE,
  header_image_url TEXT,
  google_maps_url TEXT,
  ctas JSONB DEFAULT '[]'::jsonb, -- Array of {label: string, url: string}
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create about_me table for the about page content
CREATE TABLE IF NOT EXISTS public.about_me (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL DEFAULT 'About Me',
  body TEXT,
  profile_image_url TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster category queries
CREATE INDEX IF NOT EXISTS idx_places_category ON public.places(category);
CREATE INDEX IF NOT EXISTS idx_places_slug ON public.places(slug);
CREATE INDEX IF NOT EXISTS idx_places_created_at ON public.places(created_at DESC);

-- Enable RLS but allow public read access (this is a public blog)
ALTER TABLE public.places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.about_me ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read places (public content)
CREATE POLICY "Allow public read access to places" ON public.places
  FOR SELECT USING (true);

-- Allow anyone to read about_me (public content)
CREATE POLICY "Allow public read access to about_me" ON public.about_me
  FOR SELECT USING (true);

-- For admin operations, we'll use service role key or anon key with additional policies
-- Since this is a simple password-protected admin, we'll allow all operations with anon key
-- In production, you might want to use service role or add more restrictive policies

CREATE POLICY "Allow all operations for places" ON public.places
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for about_me" ON public.about_me
  FOR ALL USING (true) WITH CHECK (true);

-- Insert a default about_me row if none exists
INSERT INTO public.about_me (title, body)
VALUES ('About Me', 'Welcome to my personal travel blog! I love discovering new places, trying delicious food, and finding the best spots in every city I visit.')
ON CONFLICT DO NOTHING;
