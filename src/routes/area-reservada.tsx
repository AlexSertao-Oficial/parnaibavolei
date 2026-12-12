import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GamesManager } from "@/components/games-manager";

export const Route = createFileRoute("/area-reservada")({
  head: () => ({ meta: [{ title: "Área reservada — AA Parnaíba Vôlei" }, { name: "robots", content: "noindex" }] }),
  component: ReservedArea,
});
function ReservedArea() {
  return <div className="min-h-screen bg-background">
    <main className="mx-auto max-w-4xl px-6 py-12">
      <Button asChild variant="outline"><Link to="/proximos-jogos"><ArrowLeft />Voltar aos próximos jogos</Link></Button>
      <p className="mt-8 text-sm font-semibold uppercase text-primary">Área reservada</p>
      <h1 className="mt-2 mb-8 font-display text-5xl">Cadastrar partidas</h1>
      <GamesManager standalone />
    </main>
  </div>;
}
