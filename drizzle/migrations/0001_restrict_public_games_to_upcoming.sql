DROP POLICY IF EXISTS "Public game schedule" ON public.upcoming_games;
CREATE POLICY "Public upcoming game schedule" ON public.upcoming_games FOR SELECT TO anon, authenticated USING (starts_at >= now());
CREATE INDEX IF NOT EXISTS upcoming_games_starts_at_idx ON public.upcoming_games (starts_at);