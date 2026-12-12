import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { accessKeySchema, gameIdSchema, gamesListSchema, saveGameSchema } from "./games-schema";
import type { Database } from "@/integrations/supabase/types";

export const listGames = createServerFn({ method: "GET" })
  .inputValidator((input) => gamesListSchema.parse(input))
  .handler(async ({ data }) => {
    const { setResponseHeader } = await import("@tanstack/react-start/server");
    setResponseHeader("Cache-Control", "no-store");
    if (data.management) {
      const { requireGamesAccess } = await import("./games-access.server");
      await requireGamesAccess();
    }
    const url = process.env['SUPABASE_URL'];
    const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
    if (!url || !key) throw new Error("Agenda temporariamente indisponível.");
    const client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } } });
    const db = data.management ? (await import("@/integrations/supabase/client.server")).supabaseAdmin : client;
    let query = db.from("upcoming_games").select("id,opponent,squad,starts_at,venue,city,competition,address,admission,notes,status,updated_at");
    if (!data.management) query = query.gte("starts_at", new Date().toISOString());
    if (data.squad) query = query.eq("squad", data.squad);
    const { data: rows, error } = await query.order("starts_at", { ascending: !data.management }).order("id").range(data.page * 20, data.page * 20 + 20);
    if (error) throw new Error("Não foi possível carregar os jogos. Tente novamente.");
    return { games: (rows ?? []).slice(0, 20), hasMore: (rows?.length ?? 0) > 20 };
  });

export const getGamesAccess = createServerFn({ method: "GET" }).handler(async () => {
  const { setResponseHeader } = await import("@tanstack/react-start/server");
  setResponseHeader("Cache-Control", "no-store");
  const { gamesAccess } = await import("./games-access.server");
  return gamesAccess();
});
export const unlockGames = createServerFn({ method: "POST" })
  .inputValidator((input) => accessKeySchema.parse(input))
  .handler(async ({ data }) => {
    const expected = process.env['GAMES_ACCESS_KEY'];
    if (!expected) return { ok: false, message: "O acesso reservado ainda não foi ativado." };
    const { createHash } = await import("node:crypto");
    const { getRequestIP, setResponseHeader } = await import("@tanstack/react-start/server");
    setResponseHeader("Cache-Control", "no-store");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const clientHash = createHash("sha256").update(getRequestIP({ xForwardedFor: true }) ?? "unknown").digest("hex");
    const { data: allowed, error } = await supabaseAdmin.rpc("consume_game_access_attempt", { p_client_hash: clientHash });
    if (error || !allowed) return { ok: false, message: "Não foi possível entrar. Aguarde 15 minutos e tente novamente." };
    const { keyMatches, openGamesSession } = await import("./games-access.server");
    if (!keyMatches(data.key, expected)) return { ok: false, message: "Chave inválida." };
    await openGamesSession(expected);
    return { ok: true, message: "Acesso autorizado." };
  });
export const lockGames = createServerFn({ method: "POST" }).handler(async () => {
  const { gamesSession } = await import("./games-access.server");
  await (await gamesSession()).clear();
  return { ok: true };
});
export const saveGame = createServerFn({ method: "POST" })
  .inputValidator((input) => saveGameSchema.parse(input))
  .handler(async ({ data }) => {
    const { requireGamesAccess } = await import("./games-access.server");
    await requireGamesAccess();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { id, ...game } = data;
    const payload = { ...game, updated_at: new Date().toISOString() };
    const result = id
      ? await supabaseAdmin.from("upcoming_games").update(payload).eq("id", id).select("id").single()
      : await supabaseAdmin.from("upcoming_games").insert(payload).select("id").single();
    if (result.error) throw new Error("Não foi possível salvar o jogo. Tente novamente.");
    return { id: result.data.id };
  });
export const deleteGame = createServerFn({ method: "POST" })
  .inputValidator((input) => gameIdSchema.parse(input))
  .handler(async ({ data }) => {
    const { requireGamesAccess } = await import("./games-access.server");
    await requireGamesAccess();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("upcoming_games").delete().eq("id", data.id);
    if (error) throw new Error("Não foi possível excluir o jogo.");
    return { ok: true };
  });
