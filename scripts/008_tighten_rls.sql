-- Public (anon) can read; only the service role (server-side admin actions) can write.
-- Run AFTER deploying the server-side admin auth and setting SUPABASE_SERVICE_ROLE_KEY.
-- The service role bypasses RLS, so no write policies are needed.

DO $$
DECLARE t text; p record;
BEGIN
  FOREACH t IN ARRAY ARRAY['places','about_me','homepage_settings','activities','highlights','place_drafts','system_logs']
  LOOP
    IF to_regclass('public.' || t) IS NULL THEN CONTINUE; END IF;
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = t LOOP
      EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, t);
    END LOOP;
  END LOOP;
END $$;

CREATE POLICY "public read" ON places FOR SELECT USING (true);
CREATE POLICY "public read" ON about_me FOR SELECT USING (true);
CREATE POLICY "public read" ON homepage_settings FOR SELECT USING (true);
CREATE POLICY "public read active" ON activities FOR SELECT USING (status = 'active');
CREATE POLICY "public read published" ON highlights FOR SELECT USING (is_published = true);
-- place_drafts and system_logs: no anon policy at all, so only the service role can read or write.
