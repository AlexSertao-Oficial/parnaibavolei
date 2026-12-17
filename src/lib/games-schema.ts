import { z } from "zod";

export const squads = ["Feminino", "Masculino", "Sub-18 masculino"] as const;
export const gameStatuses = ["Confirmado", "A confirmar", "Adiado", "Cancelado"] as const;
export const gameSchema = z.object({
  opponent: z.string().trim().min(1, "Informe o adversário.").max(120),
  squad: z.enum(squads),
  starts_at: z.iso.datetime({ offset: true }),
  venue: z.string().trim().min(1, "Informe o local.").max(160),
  city: z.string().trim().min(1, "Informe a cidade.").max(120),
  competition: z.string().trim().max(160).default(""),
  address: z.string().trim().max(240).default(""),
  admission: z.string().trim().max(160).default(""),
  notes: z.string().trim().max(1500).default(""),
  status: z.enum(gameStatuses),
});
export const saveGameSchema = gameSchema.extend({ id: z.uuid().optional() });
export const gameIdSchema = z.object({ id: z.uuid() });
export const accessKeySchema = z.object({ key: z.string().min(1).max(256), name: z.string().trim().max(120).default("") });
export const gameMemberNameSchema = z.string().trim().min(1, "Informe seu nome para entrar com a chave da equipe.").max(120);
export const gameAccessRoles = ["member", "admin"] as const;
export type GameAccessRole = (typeof gameAccessRoles)[number];
export function releasesGameSeatOnLogout(role: GameAccessRole | undefined) {
  return role === "admin";
}
export const gameAccessLimits: Record<GameAccessRole, number> = { member: 3, admin: 1 };
export function gameAccessFull(role: GameAccessRole, activeCount: number) {
  return activeCount >= gameAccessLimits[role];
}
export function showGameOrganization(authorized: boolean, memberCount: number, adminCount: number) {
  return authorized || !gameAccessFull("member", memberCount) || !gameAccessFull("admin", adminCount);
}
export const gamesListSchema = z.object({ page: z.number().int().min(0).max(1000).default(0), management: z.boolean().default(false), squad: z.enum(squads).optional() });
export type GameInput = z.infer<typeof gameSchema>;
export type Game = GameInput & { id: string; updated_at: string };
export const gameDate = (value: string) => new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeZone: "America/Fortaleza" }).format(new Date(value));
export const gameTime = (value: string) => new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Fortaleza" }).format(new Date(value));
// All fixtures are scheduled in the club's local time, independent of the editor's device.
export function localGameDate(value: string) {
  const date = new Date(value);
  const parts = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Fortaleza", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
  return parts.replace(" ", "T");
}
