import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { useSession } from "@tanstack/react-start/server";
import { gameAccessFull, showGameOrganization, releasesGameSeatOnLogout, type GameAccessRole } from "./games-schema";

const sessionSeconds = 60 * 60 * 24 * 30;
type GamesSession = {
  fingerprint?: string;
  expires?: number;
  memberId?: string;
  deviceId?: string;
  role?: GameAccessRole;
};
export type GamesAccessState = {
  configured: boolean;
  authorized: boolean;
  role: GameAccessRole | null;
  slot: number | null;
  seatsFull: boolean;
  organizationVisible: boolean;
};
function digest(value: string) {
  return createHash("sha256").update(value, "utf8").digest();
}
export function normalizeAccessKey(value: string) {
  return value.trim().toUpperCase();
}
export function keyMatches(input: string, expected: string) {
  return timingSafeEqual(digest(normalizeAccessKey(input)), digest(normalizeAccessKey(expected)));
}
export function validGamesSession(data: GamesSession, expected: string | undefined, now = Date.now()) {
  return Boolean(
    expected &&
      data.fingerprint &&
      data.expires &&
      data.expires > now &&
      data.memberId &&
      data.deviceId &&
      (data.role === "member" || data.role === "admin") &&
      keyMatches(data.fingerprint, digest(normalizeAccessKey(expected)).toString("hex")),
  );
}
export async function gamesSession() {
  const password = process.env['GAMES_SESSION_SECRET'];
  if (!password) throw new Error("Acesso reservado indisponível.");
  return useSession<GamesSession>({
    password,
    name: "aapv-games",
    maxAge: sessionSeconds,
    cookie: { httpOnly: true, secure: true, sameSite: "lax", path: "/" },
  });
}
export async function gamesAccess(): Promise<GamesAccessState> {
  const regularKey = process.env['GAMES_ACCESS_KEY'];
  const adminKey = process.env['GAMES_ADMIN_KEY'];
  const configured = Boolean(regularKey || adminKey);
  const anonymous: GamesAccessState = { configured, authorized: false, role: null, slot: null, seatsFull: false, organizationVisible: false };
  if (!configured) return anonymous;

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [members, admins] = await Promise.all([
    supabaseAdmin.from("game_access_members").select("id", { count: "exact", head: true }).eq("role", "member"),
    supabaseAdmin.from("game_access_members").select("id", { count: "exact", head: true }).eq("role", "admin"),
  ]);
  if (members.error || admins.error || members.count === null || admins.count === null) {
    throw new Error("Não foi possível verificar as vagas de acesso.");
  }
  const seatsFull = gameAccessFull("member", members.count);
  const organizationVisible = showGameOrganization(false, members.count, admins.count);
  const session = await gamesSession();
  const role = session.data.role;
  const expected = role === "admin" ? adminKey : role === "member" ? regularKey : undefined;
  if (!role || !validGamesSession(session.data, expected)) return { ...anonymous, seatsFull, organizationVisible };

  const { data: member } = await supabaseAdmin
    .from("game_access_members")
    .select("id, role, slot")
    .eq("id", session.data.memberId!)
    .eq("role", role)
    .maybeSingle();
  if (!member) return { ...anonymous, seatsFull, organizationVisible };
  return { configured, authorized: true, role, slot: member.slot, seatsFull, organizationVisible: true };
}
export async function requireGamesAccess() {
  const access = await gamesAccess();
  if (!access.authorized) throw new Error("Acesso negado. Entre com a chave autorizada.");
  return access;
}
export async function requireGamesAdmin() {
  const access = await requireGamesAccess();
  if (access.role !== "admin") throw new Error("Somente o administrador pode gerenciar os acessos.");
  return access;
}
export async function openGamesSession(expected: string, role: GameAccessRole, name: string) {
  const session = await gamesSession();
  const deviceId = session.data.deviceId ?? randomUUID();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("claim_game_access", {
    p_device_hash: digest(deviceId).toString("hex"),
    p_role: role,
  });
  if (error) throw new Error("Não foi possível validar a vaga de acesso.");
  const member = data?.[0];
  if (!member) {
    return {
      ok: false,
      message: role === "member"
        ? "As três vagas da equipe já estão ocupadas. Peça ao administrador para liberar uma vaga."
        : "O acesso de administrador já está vinculado a um dispositivo.",
    };
  }
  if (role === "member") {
    const { error: nameError } = await supabaseAdmin.from("game_access_members")
      .update({ display_name: name }).eq("id", member.member_id).eq("role", "member")
      .eq("device_hash", digest(deviceId).toString("hex"));
    if (nameError) throw new Error("Não foi possível registrar seu nome. Tente novamente.");
  }
  await session.update({
    fingerprint: digest(normalizeAccessKey(expected)).toString("hex"),
    expires: Date.now() + sessionSeconds * 1000,
    memberId: member.member_id,
    deviceId,
    role,
  });
  return { ok: true, message: role === "admin" ? "Acesso de administrador autorizado." : "Acesso autorizado." };
}
export async function lockGamesSession() {
  const session = await gamesSession();
  const deviceId = session.data.deviceId;
  if (releasesGameSeatOnLogout(session.data.role)) {
    await requireGamesAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("game_access_members").delete()
      .eq("id", session.data.memberId!).eq("role", "admin")
      .eq("device_hash", digest(deviceId!).toString("hex"));
    if (error) throw new Error("Não foi possível liberar sua vaga. Tente novamente.");
  }
  await session.update(data => {
    delete data.fingerprint;
    delete data.expires;
    delete data.memberId;
    delete data.role;
    return deviceId ? { deviceId } : {};
  });
}
