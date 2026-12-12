import { describe, it, expect } from "vitest";
import { atletaDoJogo, elencoFem, elencoSub18 } from "@/lib/elenco";
describe("atletaDoJogo", () => {
  it("usa só atletas do elenco do jogo e não repete até passar por todas", () => {
    const nomes = elencoFem.map((_, i) => atletaDoJogo("Feminino", i, 0)!.nome);
    expect(new Set(nomes).size).toBe(elencoFem.length);
    expect(elencoSub18.map(a => a.nome)).toContain(atletaDoJogo("Sub-18 masculino", 3, 5)!.nome);
  });
});
