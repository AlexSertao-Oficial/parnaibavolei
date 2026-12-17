import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { gamesAccess } from "@/lib/games-access.server";

const state = vi.hoisted(() => ({
  memberCount: 3,
  adminCount: 1,
  session: {} as { fingerprint?: string; expires?: number; memberId?: string; deviceId?: string; role?: "member" | "admin" },
}));
vi.mock("@tanstack/react-start/server", () => ({
  useSession: vi.fn(async () => ({ data: state.session })),
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => ({
      select: (_fields: string, options?: { head?: boolean }) => {
        if (options?.head) return { eq: (_field: string, role: string) => Promise.resolve({ count: role === "member" ? state.memberCount : state.adminCount, error: null }) };
        const query = { eq: () => query, maybeSingle: async () => ({ data: { id: "member-test", role: "member", slot: 1 } }) };
        return query;
      },
    }),
  },
}));

describe("Visibilidade da organização conforme vagas registradas", () => {
  beforeEach(() => {
    vi.stubEnv("GAMES_ACCESS_KEY", "team-test-key");
    vi.stubEnv("GAMES_ADMIN_KEY", "admin-test-key");
    vi.stubEnv("GAMES_SESSION_SECRET", "session-test-key");
    state.memberCount = 3;
    state.adminCount = 1;
    state.session = {};
  });
  it("oculta para um visitante quando as quatro vagas estão ocupadas", async () => {
    expect((await gamesAccess()).organizationVisible).toBe(false);
  });
  it("reaparece quando uma vaga da equipe é liberada", async () => {
    state.memberCount = 2;
    expect((await gamesAccess()).organizationVisible).toBe(true);
  });
  it("reaparece quando a vaga administrativa é liberada", async () => {
    state.adminCount = 0;
    expect((await gamesAccess()).organizationVisible).toBe(true);
  });
  it("continua disponível para quem já está autorizado com todas as vagas ocupadas", async () => {
    state.session = { fingerprint: createHash("sha256").update("TEAM-TEST-KEY").digest("hex"), expires: Date.now() + 60000, memberId: "member-test", deviceId: "device-test", role: "member" };
    expect(await gamesAccess()).toMatchObject({ authorized: true, organizationVisible: true });
  });
});