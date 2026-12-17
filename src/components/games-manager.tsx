import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { KeyRound, LogOut, Plus, Save, Pencil, Trash2, X, ShieldCheck, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { gameSchema, squads, gameStatuses, gameDate, localGameDate, gameAccessLimits, type Game } from "@/lib/games-schema";
import { getGamesAccess, unlockGames, lockGames, listGames, saveGame, deleteGame, listGameAccessMembers, revokeGameAccessMember } from "@/lib/games.functions";

const selectClass = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";
export function GamesManager({ standalone = false }: { standalone?: boolean }) {
  const queryClient = useQueryClient();
  const accessFn = useServerFn(getGamesAccess);
  const unlockFn = useServerFn(unlockGames);
  const lockFn = useServerFn(lockGames);
  const listFn = useServerFn(listGames);
  const saveFn = useServerFn(saveGame);
  const deleteFn = useServerFn(deleteGame);
  const membersFn = useServerFn(listGameAccessMembers);
  const revokeFn = useServerFn(revokeGameAccessMember);
  const [opened, setOpened] = useState(standalone);
  const [key, setKey] = useState("");
  const [name, setName] = useState("");
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Game | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const access = useQuery({ queryKey: ["games-access"], queryFn: () => accessFn(), enabled: opened, staleTime: 0, retry: false });
  const authorized = access.data?.authorized === true;
  const isAdmin = authorized && access.data?.role === "admin";
  const games = useQuery({ queryKey: ["games-management", page], queryFn: () => listFn({ data: { page, management: true } }), enabled: opened && authorized, retry: false });
  const members = useQuery({ queryKey: ["game-access-members"], queryFn: () => membersFn(), enabled: opened && isAdmin, retry: false });

  async function unlock(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try { const result = await unlockFn({ data: { key, name } }); setMessage(result.message); setKey(""); if (result.ok) { setName(""); await access.refetch(); } }
    catch { setMessage("Não foi possível entrar. Tente novamente."); }
    finally { setBusy(false); }
  }
  async function logout() {
    setBusy(true);
    try {
      await queryClient.cancelQueries({ queryKey: ["games-management"] });
      await lockFn();
      queryClient.removeQueries({ queryKey: ["games-management"] });
      queryClient.removeQueries({ queryKey: ["game-access-members"] });
      setLogoutOpen(false); setFormOpen(false); setEditing(null); setMessage(""); await access.refetch();
    } catch { setMessage("Não foi possível sair. Tente novamente."); }
    finally { setBusy(false); }
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const date = String(fields.get("date") ?? "");
    const time = String(fields.get("time") ?? "");
    const parsed = gameSchema.safeParse({
      opponent: fields.get("opponent"), squad: fields.get("squad"), starts_at: `${date}T${time}:00-03:00`,
      venue: fields.get("venue"), city: fields.get("city"), competition: fields.get("competition"),
      address: fields.get("address"), admission: fields.get("admission"), notes: fields.get("notes"), status: fields.get("status"),
    });
    if (!parsed.success) { setMessage(parsed.error.issues[0]?.message ?? "Confira os campos do jogo."); return; }
    setBusy(true); setMessage("");
    try {
      await saveFn({ data: { ...parsed.data, ...(editing ? { id: editing.id } : {}) } });
      setFormOpen(false); setEditing(null); setMessage("Jogo salvo e publicado na agenda.");
      await queryClient.invalidateQueries({ queryKey: ["games"] });
      await queryClient.invalidateQueries({ queryKey: ["games-management"] });
    } catch (error) { setMessage(error instanceof Error ? error.message : "Não foi possível salvar o jogo."); await access.refetch(); }
    finally { setBusy(false); }
  }
  async function remove(id: string) {
    setBusy(true);
    try {
      await deleteFn({ data: { id } }); setDeleting(null); setMessage("Jogo excluído.");
      await queryClient.invalidateQueries({ queryKey: ["games"] });
      await queryClient.invalidateQueries({ queryKey: ["games-management"] });
    } catch { setMessage("Não foi possível excluir o jogo. Confira seu acesso."); await access.refetch(); }
    finally { setBusy(false); }
  }
  async function revoke(id: string) {
    setBusy(true); setMessage("");
    try {
      await revokeFn({ data: { id } });
      setRevoking(null); setMessage("Vaga liberada. Um novo dispositivo já pode usar a chave da equipe.");
      await members.refetch(); await access.refetch();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Não foi possível liberar a vaga."); await access.refetch(); }
    finally { setBusy(false); }
  }
  const local = editing ? localGameDate(editing.starts_at) : "";
  return (
    <section className={standalone ? "" : "mt-16 border-t border-border pt-8"} aria-label="Acesso reservado">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="font-semibold">Área da organização</p><p className="mt-1 text-sm text-muted-foreground">Acesso reservado aos responsáveis pela agenda.</p></div>
        {!standalone && <Button variant="outline" onClick={() => { setOpened(!opened); setMessage(""); }}><KeyRound />{opened ? "Fechar área reservada" : "Acesso com chave"}</Button>}
      </div>
      {opened && <div className="mt-6">
        {access.isPending && <p className="text-muted-foreground" role="status">Verificando acesso…</p>}
        {access.isError && <p role="alert">Não foi possível verificar o acesso. <Button variant="link" onClick={() => access.refetch()}>Tentar novamente</Button></p>}
        {access.data && !authorized && <form onSubmit={unlock} className="max-w-md space-y-4">
          {!access.data.configured && <p className="text-sm text-muted-foreground">O acesso reservado ainda não foi ativado.</p>}
          {access.data.seatsFull && <p className="text-sm text-muted-foreground">As três vagas da equipe estão ocupadas. Novos dispositivos não podem entrar com a chave da equipe; quem já tem uma vaga e o administrador ainda podem acessar.</p>}
          <label className="block text-sm font-semibold">Chave de acesso<Input className="mt-2" type="password" autoComplete="current-password" value={key} maxLength={256} required disabled={!access.data.configured || busy} onChange={e => setKey(e.target.value)} /></label>
          <label className="block text-sm font-semibold">Seu nome<Input className="mt-2" autoComplete="name" value={name} maxLength={120} disabled={!access.data.configured || busy} onChange={e => setName(e.target.value)} /></label>
          <p className="text-sm text-muted-foreground">Obrigatório para a equipe. Seu nome será mostrado somente ao administrador. O administrador pode deixar este campo vazio.</p>
          <Button type="submit" disabled={!access.data.configured || busy}><KeyRound />{busy ? "Entrando…" : "Entrar"}</Button>
        </form>}
        {authorized && <>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <Button disabled={busy} onClick={() => { setEditing(null); setFormOpen(true); setMessage(""); }}><Plus />Cadastrar jogo</Button>
            <Button variant="outline" disabled={busy} onClick={() => isAdmin ? setLogoutOpen(true) : void logout()}><LogOut />Sair</Button>
            <span className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-2 text-sm font-semibold">
              {isAdmin ? <><ShieldCheck className="size-4" />Administrador</> : <><UsersRound className="size-4" />Acesso {access.data?.slot} de {gameAccessLimits.member}</>}
            </span>
          </div>
          {isAdmin && <AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>Deseja realmente sair?</AlertDialogTitle><AlertDialogDescription>Ao confirmar, você será desconectado e sua vaga de administrador será liberada. Se cancelar, seu acesso e o formulário permanecerão como estão.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel disabled={busy}>Não, continuar</AlertDialogCancel><Button disabled={busy} onClick={() => void logout()}>{busy ? "Saindo…" : "Sim, sair e liberar vaga"}</Button></AlertDialogFooter>
              {message && <p role="alert" className="text-sm">{message}</p>}
            </AlertDialogContent>
          </AlertDialog>}
          {isAdmin && <section className="mb-8 rounded-lg border border-border p-5" aria-labelledby="access-title">
            <h2 id="access-title" className="font-display text-3xl">Acessos da equipe</h2>
            <p className="mt-2 text-sm text-muted-foreground">Somente o administrador pode ver e liberar estas vagas. Ao liberar, o dispositivo anterior perde o acesso.</p>
            {members.isPending && <p className="mt-4 text-sm" role="status">Carregando acessos…</p>}
            {members.isError && <p className="mt-4 text-sm" role="alert">Não foi possível carregar os acessos. <Button variant="link" onClick={() => members.refetch()}>Tentar novamente</Button></p>}
            {members.data && <div className="mt-4 divide-y divide-border">
              {Array.from({ length: gameAccessLimits.member }, (_, index) => index + 1).map(slot => {
                const member = members.data.members.find(item => item.slot === slot);
                return <div key={slot} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0"><p className="font-semibold">Acesso {slot}</p><p className="break-words text-sm text-muted-foreground">{member ? member.display_name || "Nome ainda não informado" : "Vaga livre"}</p></div>
                  {member && (revoking === member.id ? <div className="flex flex-wrap items-center gap-2"><span className="text-sm">Liberar esta vaga?</span><Button variant="destructive" disabled={busy} onClick={() => revoke(member.id)}>Liberar</Button><Button variant="outline" disabled={busy} onClick={() => setRevoking(null)}>Cancelar</Button></div> : <Button variant="outline" disabled={busy} onClick={() => setRevoking(member.id)}>Liberar acesso</Button>)}
                </div>;
              })}
            </div>}
          </section>}
          {formOpen && <form key={editing?.id ?? "new"} onSubmit={save} className="mb-8 max-w-3xl space-y-5 border-y border-border py-6">
            <div className="flex items-center justify-between"><h2 className="font-display text-3xl">{editing ? "Editar jogo" : "Novo jogo"}</h2><Button type="button" variant="ghost" size="icon" aria-label="Fechar formulário" onClick={() => setFormOpen(false)} disabled={busy}><X /></Button></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Adversário"><Input name="opponent" defaultValue={editing?.opponent ?? ""} maxLength={120} required /></Field>
              <Field label="Elenco"><select className={selectClass} name="squad" defaultValue={editing?.squad ?? "Feminino"}>{squads.map(s => <option key={s}>{s}</option>)}</select></Field>
              <Field label="Data"><Input name="date" type="date" defaultValue={local.split("T")[0] ?? ""} required /></Field>
              <Field label="Horário (horário de Brasília)"><Input name="time" type="time" defaultValue={local.split("T")[1] ?? ""} required /></Field>
              <Field label="Local / ginásio"><Input name="venue" defaultValue={editing?.venue ?? ""} maxLength={160} required /></Field>
              <Field label="Cidade / estado"><Input name="city" defaultValue={editing?.city ?? ""} maxLength={120} required /></Field>
              <Field label="Competição (opcional)"><Input name="competition" defaultValue={editing?.competition ?? ""} maxLength={160} /></Field>
              <Field label="Situação"><select className={selectClass} name="status" defaultValue={editing?.status ?? "Confirmado"}>{gameStatuses.map(s => <option key={s}>{s}</option>)}</select></Field>
              <Field label="Endereço (opcional)"><Input name="address" defaultValue={editing?.address ?? ""} maxLength={240} /></Field>
              <Field label="Entrada / ingressos (opcional)"><Input name="admission" defaultValue={editing?.admission ?? ""} maxLength={160} /></Field>
            </div>
            <Field label="Informações adicionais (opcional)"><Textarea name="notes" defaultValue={editing?.notes ?? ""} maxLength={1500} rows={4} /></Field>
            <div className="flex gap-3"><Button type="submit" disabled={busy}><Save />{busy ? "Salvando…" : "Salvar e publicar"}</Button><Button type="button" variant="outline" disabled={busy} onClick={() => setFormOpen(false)}>Cancelar</Button></div>
          </form>}
          {games.isPending && <p role="status">Carregando jogos…</p>}
          {games.isError && <p role="alert">Não foi possível carregar a agenda. <Button variant="link" onClick={() => games.refetch()}>Tentar novamente</Button></p>}
          {games.data?.games.length === 0 && <p className="text-muted-foreground">Nenhum jogo cadastrado.</p>}
          <div className="divide-y divide-border">{games.data?.games.map(game => <div key={game.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="min-w-0"><p className="break-words font-semibold">AAPV × {game.opponent}</p><p className="text-sm text-muted-foreground">{game.squad} · {gameDate(game.starts_at)} · {game.status}</p></div>
            <div className="flex flex-wrap items-center gap-2">{deleting === game.id ? <><span className="text-sm">Excluir este jogo?</span><Button variant="destructive" disabled={busy} onClick={() => remove(game.id)}>Excluir</Button><Button variant="outline" disabled={busy} onClick={() => setDeleting(null)}>Cancelar</Button></> : <><Button variant="outline" size="icon" aria-label={`Editar jogo contra ${game.opponent}`} title="Editar jogo" disabled={busy} onClick={() => { setEditing(game as Game); setFormOpen(true); setMessage(""); }}><Pencil /></Button><Button variant="outline" size="icon" aria-label={`Excluir jogo contra ${game.opponent}`} title="Excluir jogo" disabled={busy} onClick={() => setDeleting(game.id)}><Trash2 /></Button></>}</div>
          </div>)}</div>
          {(page > 0 || games.data?.hasMore) && <div className="mt-4 flex gap-3"><Button variant="outline" disabled={page === 0 || games.isFetching} onClick={() => setPage(page - 1)}>Anterior</Button><Button variant="outline" disabled={!games.data?.hasMore || games.isFetching} onClick={() => setPage(page + 1)}>Próxima página</Button></div>}
        </>}
        {message && <p className="mt-4 text-sm" role="status">{message}</p>}
      </div>}
    </section>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block space-y-2 text-sm font-semibold"><span>{label}</span>{children}</label>;
}
