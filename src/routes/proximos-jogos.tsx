import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQuery, useQueryErrorResetBoundary, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { atletaDoJogo } from "@/lib/elenco";
import { ArrowLeft, UserRound, KeyRound, CalendarDays, Clock, MapPin, Ticket, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getGamesAccess, listGames } from "@/lib/games.functions";
import { gameDate, gameTime, squads } from "@/lib/games-schema";
import escudo from "@/assets/escudo-do-time.png.asset.json";

const firstGames = queryOptions({ queryKey: ["games", 0, "Todos os elencos"], queryFn: () => listGames({ data: { page: 0, management: false } }), staleTime: 0, refetchInterval: 60000 });
export const Route = createFileRoute("/proximos-jogos")({
  loader: ({ context }) => context.queryClient.ensureQueryData(firstGames),
  head: () => ({ meta: [
    { title: "Próximos jogos — AA Parnaíba Vôlei" },
    { name: "description", content: "Agenda oficial da AA Parnaíba Vôlei: adversários, elencos, datas, horários e locais das próximas partidas." },
    { property: "og:title", content: "Próximos jogos — AA Parnaíba Vôlei" },
    { property: "og:description", content: "Confira datas, locais e adversários das próximas partidas da Associação Atlética Parnaíba Vôlei." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: UpcomingGames,
  pendingComponent: () => <main className="mx-auto max-w-6xl px-6 py-16"><p role="status">Carregando jogos…</p></main>,
  errorComponent: GamesLoadError,
  notFoundComponent: () => <main className="mx-auto max-w-6xl px-6 py-16"><h1 className="font-display text-4xl">Página não encontrada</h1><Button asChild className="mt-6"><Link to="/">Voltar ao site</Link></Button></main>,
});
function GamesLoadError({ reset }: { reset: () => void }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const queryError = useQueryErrorResetBoundary();
  return <main className="mx-auto max-w-6xl px-6 py-16">
    <h1 className="font-display text-5xl">Próximos jogos</h1>
    <p role="alert" className="mt-6 text-muted-foreground">Não foi possível carregar a agenda. Tente novamente.</p>
    <div className="mt-6 flex flex-wrap gap-4"><Button onClick={() => {
      queryError.reset();
      queryClient.removeQueries({ queryKey: firstGames.queryKey, exact: true });
      void router.invalidate();
      reset();
    }}>Tentar novamente</Button><Button asChild variant="outline"><Link to="/">Voltar ao site</Link></Button></div>
  </main>;
}
function UpcomingGames() {
  const initial = useSuspenseQuery(firstGames);
  const listFn = useServerFn(listGames);
  const accessFn = useServerFn(getGamesAccess);
  const access = useQuery({ queryKey: ["games-access"], queryFn: () => accessFn(), staleTime: 0, refetchInterval: 60000, retry: false });
  const [page, setPage] = useState(0);
  const [squad, setSquad] = useState<typeof squads[number] | "Todos os elencos">("Todos os elencos");
  const more = useQuery({ queryKey: ["games", page, squad], queryFn: () => listFn({ data: { page, management: false, ...(squad === "Todos os elencos" ? {} : { squad }) } }), enabled: page > 0 || squad !== "Todos os elencos", refetchInterval: 60000 });
  const result = page === 0 && squad === "Todos os elencos" ? initial : more;
  const games = result.data?.games ?? [];
  return <div className="min-h-screen bg-background">
    <header className="border-b border-border"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
      <Link to="/" className="flex items-center gap-3"><img src={escudo.url} className="h-12 w-12" alt="Escudo da AA Parnaíba Vôlei" /><span className="font-display text-2xl">AA PARNAÍBA <span className="text-primary">VÔLEI</span></span></Link>
      <Button asChild variant="outline"><Link to="/"><ArrowLeft />Voltar ao site</Link></Button>
    </div></header>
    <main className="mx-auto max-w-6xl px-6 py-12 md:py-16">
      <p className="text-sm font-semibold uppercase text-primary">Agenda oficial</p><h1 className="mt-2 font-display text-5xl md:text-6xl">Próximos jogos</h1>
      <div className="my-8 flex flex-wrap items-end justify-between gap-4"><p className="max-w-xl text-muted-foreground">As próximas partidas da Associação Atlética Parnaíba Vôlei.</p><label className="text-sm font-semibold">Elenco<select className="mt-2 block h-10 rounded-md border border-input bg-background px-3" value={squad} onChange={event => { const value = event.target.value; setSquad(squads.find(s => s === value) ?? "Todos os elencos"); setPage(0); }}><option>Todos os elencos</option>{squads.map(s => <option key={s}>{s}</option>)}</select></label></div>
      {result.isPending && <p role="status">Carregando jogos…</p>}
      {result.isError && <p role="alert">Não foi possível atualizar a agenda. <Button variant="link" onClick={() => result.refetch()}>Tentar novamente</Button></p>}
      {result.data && games.length === 0 && <div className="border-y border-border py-12 text-center"><CalendarDays className="mx-auto mb-4 h-10 w-10 text-primary" /><h2 className="font-display text-3xl">{result.data.games.length ? "Nenhum jogo deste elenco nesta página" : "Agenda a confirmar"}</h2><p className="mt-3 text-muted-foreground">{result.data.games.length ? "Confira os outros elencos ou as próximas páginas." : "As próximas partidas serão divulgadas aqui assim que forem cadastradas."}</p></div>}
      <div className="grid gap-6 md:grid-cols-2">{games.map((game, i) => { const ordem = games.slice(0, i).filter(g => g.squad === game.squad).length + page * 20; const atleta = atletaDoJogo(game.squad, ordem); return <article key={game.id} className="rounded-lg border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold text-primary">{game.squad}</p><div className="flex items-center gap-3"><span className={`text-sm font-semibold ${game.status === "Cancelado" ? "text-destructive" : "text-muted-foreground"}`}>{game.status}</span><img src={escudo.url} alt="Escudo da AA Parnaíba Vôlei" className="h-12 w-12 shrink-0" /></div></div>
        <h2 className="mt-5 break-words font-display text-3xl">AA Parnaíba Vôlei <span className="text-primary">×</span> {game.opponent}</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-[minmax(0,1fr)_10rem]"><dl className="min-w-0 space-y-4 text-sm"><Detail icon={<CalendarDays />} label="Data" value={gameDate(game.starts_at)} /><Detail icon={<Clock />} label="Horário" value={`${gameTime(game.starts_at)} (horário de Brasília)`} /><Detail icon={<MapPin />} label="Local" value={`${game.venue} — ${game.city}${game.address ? ` · ${game.address}` : ""}`} />{game.competition && <Detail icon={<Trophy />} label="Competição" value={game.competition} />}{game.admission && <Detail icon={<Ticket />} label="Entrada" value={game.admission} />}</dl>{atleta && <figure className="overflow-hidden rounded-md border border-border bg-muted/30"><div className="aspect-[3/4] w-full">{atleta.foto ? <img src={atleta.foto} alt={atleta.nome} loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-muted-foreground"><UserRound className="h-16 w-16" aria-hidden /></div>}</div><figcaption className="p-2 text-xs"><span className="block truncate font-semibold">{atleta.nome}</span><span className="text-muted-foreground">{atleta.pos}</span></figcaption></figure>}</div>
        {game.notes && <p className="mt-6 whitespace-pre-wrap break-words border-t border-border pt-4 text-sm text-muted-foreground">{game.notes}</p>}
      </article>; })}</div>
      {(page > 0 || result.data?.hasMore) && <div className="mt-8 flex items-center justify-center gap-4"><Button variant="outline" disabled={page === 0 || result.isFetching} onClick={() => setPage(page - 1)}>Anterior</Button><span className="text-sm">Página {page + 1}</span><Button variant="outline" disabled={!result.data?.hasMore || result.isFetching} onClick={() => setPage(page + 1)}>Próxima</Button></div>}
      {access.data?.organizationVisible && !access.isError && <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8"><div><p className="font-semibold">Área da organização</p><p className="mt-1 text-sm text-muted-foreground">Acesso reservado aos responsáveis pela agenda.</p></div><Button asChild variant="outline"><Link to="/area-reservada"><KeyRound />Acesso com chave</Link></Button></div>}
    </main>
    <footer className="border-t border-border px-6 py-8 text-center text-sm text-muted-foreground">Associação Atlética Parnaíba Vôlei</footer>
  </div>;
}
function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="flex gap-3"><span className="mt-0.5 shrink-0 text-primary [&_svg]:h-4 [&_svg]:w-4">{icon}</span><div className="min-w-0"><dt className="font-semibold">{label}</dt><dd className="mt-1 break-words text-muted-foreground">{value}</dd></div></div>;
}
