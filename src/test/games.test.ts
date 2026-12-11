import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { gameSchema, gameDate, gameTime, localGameDate, saveGameSchema } from "@/lib/games-schema";
import { keyMatches, validGamesSession } from "@/lib/games-access.server";

const fixture = { opponent: "Equipe visitante", squad: "Feminino", starts_at: "2027-01-10T18:00:00-03:00", venue: "Ginásio", city: "Parnaíba / PI", status: "Confirmado" };
describe("Upcoming game data", () => {
  it("requires the opponent, date, venue and squad", () => {
    expect(gameSchema.safeParse(fixture).success).toBe(true);
    for (const field of ["opponent", "starts_at", "venue", "squad"]) {
      expect(gameSchema.safeParse({ ...fixture, [field]: "" }).success).toBe(false);
    }
  });
  it("allows Feminino, Masculino and Sub-18 masculino only", () => {
    for (const squad of ["Feminino", "Masculino", "Sub-18 masculino"]) expect(gameSchema.safeParse({ ...fixture, squad }).success).toBe(true);
    expect(gameSchema.safeParse({ ...fixture, squad: "Outro" }).success).toBe(false);
  });
  it("keeps date and time in the club timezone", () => {
    expect(gameTime("2027-01-10T21:00:00Z")).toBe("18:00");
    expect(gameDate("2027-01-10T01:00:00Z")).toBe("9 de janeiro de 2027");
    expect(localGameDate("2027-01-10T21:00:00Z")).toBe("2027-01-10T18:00");
  });
  it("rejects invalid edit IDs", () => {
    expect(saveGameSchema.safeParse({ ...fixture, id: "other-row" }).success).toBe(false);
  });
});
describe("Reserved game access", () => {
  const expected = "test-only-access-value";
  const fingerprint = createHash("sha256").update(expected).digest("hex");
  it("rejects a different key", () => {
    expect(keyMatches("incorrect", expected)).toBe(false);
    expect(keyMatches(expected, expected)).toBe(true);
  });
  it("denies all access before the owner configures a key", () => {
    expect(validGamesSession({ fingerprint, expires: 2000 }, undefined, 1000)).toBe(false);
  });
  it("requires a verified session for management", () => {
    expect(validGamesSession({}, expected, 1000)).toBe(false);
    expect(validGamesSession({ fingerprint, expires: 2000 }, expected, 1000)).toBe(true);
  });
  it("rejects expired sessions", () => {
    expect(validGamesSession({ fingerprint, expires: 1000 }, expected, 1000)).toBe(false);
  });
  it("revokes sessions when the key changes", () => {
    expect(validGamesSession({ fingerprint, expires: 2000 }, "rotated-test-value", 1000)).toBe(false);
  });
});
