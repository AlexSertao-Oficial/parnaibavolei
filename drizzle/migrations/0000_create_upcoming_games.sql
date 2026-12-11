CREATE TABLE public.upcoming_games (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 opponent text NOT NULL CHECK (char_length(opponent) BETWEEN 1 AND 120),
 squad text NOT NULL CHECK (squad IN ('Feminino', 'Masculino', 'Sub-18 masculino')),
 starts_at timestamptz NOT NULL,
 venue text NOT NULL CHECK (char_length(venue) BETWEEN 1 AND 160),
 city text NOT NULL CHECK (char_length(city) BETWEEN 1 AND 120),
 competition text NOT NULL DEFAULT '' CHECK (char_length(competition) <= 160),
 address text NOT NULL DEFAULT '' CHECK (char_length(address) <= 240),
 admission text NOT NULL DEFAULT '' CHECK (char_length(admission) <= 160),
 notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 1500),
 status text NOT NULL DEFAULT 'Confirmado' CHECK (status IN ('Confirmado', 'A confirmar', 'Adiado', 'Cancelado')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.upcoming_games TO anon, authenticated;
GRANT ALL ON public.upcoming_games TO service_role;
ALTER TABLE public.upcoming_games ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public game schedule" ON public.upcoming_games FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX upcoming_games_starts_at_idx ON public.upcoming_games (starts_at);
CREATE TABLE public.game_access_attempts (
 client_hash text PRIMARY KEY,
 window_start timestamptz NOT NULL DEFAULT now(),
 attempts integer NOT NULL DEFAULT 1
);
GRANT ALL ON public.game_access_attempts TO service_role;
ALTER TABLE public.game_access_attempts ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.consume_game_access_attempt(p_client_hash text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
 INSERT INTO public.game_access_attempts AS a (client_hash) VALUES (p_client_hash)
 ON CONFLICT (client_hash) DO UPDATE SET
 attempts = CASE WHEN a.window_start < now() - interval '15 minutes' THEN 1 ELSE a.attempts + 1 END,
 window_start = CASE WHEN a.window_start < now() - interval '15 minutes' THEN now() ELSE a.window_start END
 RETURNING attempts INTO n;
 RETURN n <= 5;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_game_access_attempt(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_game_access_attempt(text) TO service_role;