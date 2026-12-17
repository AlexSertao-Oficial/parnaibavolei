import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { gameSchema, gameDate, gameTime, localGameDate, saveGameSchema, gameAccessFull, gameAccessLimits, gameMemberNameSchema, releasesGameSeatOnLogout, showGameOrganization } from "@/lib/games-schema";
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
  it("hides the organization area from visitors when all four seats are occupied", () => {
    expect(showGameOrganization(false, 3, 1)).toBe(false);
  });
  it("shows the organization area when at least one team seat is free", () => {
    expect(showGameOrganization(false, 2, 1)).toBe(true);
  });
  it("shows the organization area when the administrator seat is free", () => {
    expect(showGameOrganization(false, 3, 0)).toBe(true);
  });
  it("keeps the organization area visible to authorized users with all seats occupied", () => {
    expect(showGameOrganization(true, 3, 1)).toBe(true);
  });
  it("requires a nonblank team member name and trims it", () => {
    expect(gameMemberNameSchema.safeParse("").success).toBe(false);
    expect(gameMemberNameSchema.safeParse("   ").success).toBe(false);
    expect(gameMemberNameSchema.parse("  Responsável da equipe  ")).toBe("Responsável da equipe");
    expect(gameMemberNameSchema.safeParse("a".repeat(121)).success).toBe(false);
  });
  it("releases the seat only when an administrator logs out", () => {
    expect(releasesGameSeatOnLogout("admin")).toBe(true);
    expect(releasesGameSeatOnLogout("member")).toBe(false);
    expect(releasesGameSeatOnLogout(undefined)).toBe(false);
  });
  const expected = "test-only-access-value";
  const fingerprint = createHash("sha256").update(expected.toUpperCase()).digest("hex");
  const verifiedSession = { fingerprint, expires: 2000, memberId: "member-id", deviceId: "device-id", role: "member" as const };
  it("accepts either key with uppercase or lowercase letters", () => {
    expect(keyMatches(expected.toLowerCase(), expected.toUpperCase())).toBe(true);
    expect(keyMatches(expected.toUpperCase(), expected.toLowerCase())).toBe(true);
    expect(keyMatches("incorrect", expected)).toBe(false);
  });
  it("allows exactly three team devices and one administrator device", () => {
    expect(gameAccessLimits.member).toBe(3);
    expect(gameAccessFull("member", 2)).toBe(false);
    expect(gameAccessFull("member", 3)).toBe(true);
    expect(gameAccessLimits.admin).toBe(1);
    expect(gameAccessFull("admin", 0)).toBe(false);
    expect(gameAccessFull("admin", 1)).toBe(true);
  });
  it("denies all access before the owner configures a key", () => {
    expect(validGamesSession(verifiedSession, undefined, 1000)).toBe(false);
  });
  it("requires a verified member and device for management", () => {
    expect(validGamesSession({}, expected, 1000)).toBe(false);
    expect(validGamesSession({ fingerprint, expires: 2000 }, expected, 1000)).toBe(false);
    expect(validGamesSession(verifiedSession, expected, 1000)).toBe(true);
  });
  it("rejects expired sessions", () => {
    expect(validGamesSession({ ...verifiedSession, expires: 1000 }, expected, 1000)).toBe(false);
  });
  it("revokes sessions when the key changes", () => {
    expect(validGamesSession(verifiedSession, "rotated-test-value", 1000)).toBe(false);
  });
});
