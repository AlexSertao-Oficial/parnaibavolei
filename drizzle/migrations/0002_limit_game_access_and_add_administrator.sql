CREATE TABLE public.game_access_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('member', 'admin')),
  slot INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (
    (role = 'member' AND slot BETWEEN 1 AND 3)
    OR (role = 'admin' AND slot IS NULL)
  )
);

GRANT ALL ON public.game_access_members TO service_role;

ALTER TABLE public.game_access_members ENABLE ROW LEVEL SECURITY;

CREATE UNIQUE INDEX game_access_members_device_role_idx
  ON public.game_access_members (device_hash, role);
CREATE UNIQUE INDEX game_access_members_member_slot_idx
  ON public.game_access_members (slot)
  WHERE role = 'member';
CREATE UNIQUE INDEX game_access_members_single_admin_idx
  ON public.game_access_members ((role))
  WHERE role = 'admin';

CREATE FUNCTION public.claim_game_access(
  p_device_hash TEXT,
  p_role TEXT
)
RETURNS TABLE (member_id UUID, member_slot INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
  v_slot INTEGER;
  v_count INTEGER;
BEGIN
  IF p_device_hash !~ '^[0-9a-f]{64}$' OR p_role NOT IN ('member', 'admin') THEN
    RAISE EXCEPTION 'Invalid game access claim';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('aapv_game_access_members'));

  SELECT id, slot INTO v_id, v_slot
  FROM public.game_access_members
  WHERE device_hash = p_device_hash AND role = p_role;

  IF v_id IS NOT NULL THEN
    UPDATE public.game_access_members
    SET last_seen_at = now()
    WHERE id = v_id;
    RETURN QUERY SELECT v_id, v_slot;
    RETURN;
  END IF;

  SELECT count(*) INTO v_count
  FROM public.game_access_members
  WHERE role = p_role;

  IF (p_role = 'member' AND v_count >= 3)
    OR (p_role = 'admin' AND v_count >= 1) THEN
    RETURN;
  END IF;

  IF p_role = 'member' THEN
    SELECT min(candidate.slot) INTO v_slot
    FROM generate_series(1, 3) AS candidate(slot)
    WHERE NOT EXISTS (
      SELECT 1 FROM public.game_access_members member
      WHERE member.role = 'member' AND member.slot = candidate.slot
    );
  ELSE
    v_slot := NULL;
  END IF;

  INSERT INTO public.game_access_members (device_hash, role, slot)
  VALUES (p_device_hash, p_role, v_slot)
  RETURNING id INTO v_id;

  RETURN QUERY SELECT v_id, v_slot;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.claim_game_access(TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_game_access(TEXT, TEXT) TO service_role;