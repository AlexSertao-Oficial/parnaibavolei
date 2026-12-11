import { createHash, timingSafeEqual } from "node:crypto";
import { useSession } from "@tanstack/react-start/server";

type GamesSession = { fingerprint?: string; expires?: number };
function digest(value: string) { return createHash("sha256").update(value, "utf8").digest(); }
export function keyMatches(input: string, expected: string) {
  return timingSafeEqual(digest(input), digest(expected));
}
export function validGamesSession(data: GamesSession, expected: string | undefined, now = Date.now()) {
  return Boolean(expected && data.fingerprint && data.expires && data.expires > now && keyMatches(data.fingerprint, digest(expected).toString("hex")));
}
export async function gamesSession() {
  const password = process.env['GAMES_SESSION_SECRET'];
  if (!password) throw new Error("Acesso reservado indisponível.");
  return useSession<GamesSession>({ password, name: "aapv-games", maxAge: 7200, cookie: { httpOnly: true, secure: true, sameSite: "lax", path: "/" } });
}
export async function gamesAccess() {
  const expected = process.env['GAMES_ACCESS_KEY'];
  if (!expected) return { configured: false, authorized: false };
  const session = await gamesSession();
  return { configured: true, authorized: validGamesSession(session.data, expected) };
}
export async function requireGamesAccess() {
  const access = await gamesAccess();
  if (!access.authorized) throw new Error("Acesso negado. Entre com a chave autorizada.");
}
export async function openGamesSession(expected: string) {
  const session = await gamesSession();
  await session.update({ fingerprint: digest(expected).toString("hex"), expires: Date.now() + 7200000 });
}
