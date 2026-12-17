import { beforeEach, describe, expect, it, vi } from "vitest";
import { lockGamesSession } from "@/lib/games-access.server";

const session = vi.hoisted(() => ({
  data: {} as { fingerprint?: string; expires?: number; memberId?: string; deviceId?: string; role?: "member" | "admin" },
}));
vi.mock("@tanstack/react-start/server", () => ({
  useSession: vi.fn(async () => ({
    data: session.data,
    update: async (update: (data: typeof session.data) => Partial<typeof session.data>) => {
      Object.assign(session.data, update(session.data));
    },
  })),
}));

describe("Saída da equipe", () => {
  beforeEach(() => {
    vi.stubEnv("GAMES_SESSION_SECRET", "session-test-only");
    session.data = { fingerprint: "verified-test", expires: 2000, memberId: "member-test", deviceId: "device-test", role: "member" };
  });
  it("remove a autorização e conserva apenas a identificação do dispositivo", async () => {
    await lockGamesSession();
    expect(session.data).toEqual({ deviceId: "device-test" });
  });
});