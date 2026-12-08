import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import fotoElenco from "@/assets/foto-elenco-completo.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Associação Atlética Parnaíba Vôlei — Site oficial" },
      { name: "description", content: "Elenco, próximos jogos, resultados e conquistas do Associação Atlética Parnaíba Vôlei." },
      { property: "og:title", content: "Associação Atlética Parnaíba Vôlei — Site oficial" },
      { property: "og:description", content: "Elenco, próximos jogos, resultados e conquistas do Associação Atlética Parnaíba Vôlei." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const jogos = [
  { data: "13 DEZ", hora: "19h00", adv: "Águias da Serra", local: "Ginásio Municipal", casa: true },
  { data: "20 DEZ", hora: "16h30", adv: "Furacão VC", local: "Arena Furacão", casa: false },
  { data: "10 JAN", hora: "20h00", adv: "Leões do Vale", local: "Ginásio Municipal", casa: true },
];
const resultados = [
  { adv: "Atlético Praia", placar: "3 × 1", v: true },
  { adv: "Real Vôlei", placar: "3 × 0", v: true },
  { adv: "Estrela Azul", placar: "2 × 3", v: false },
];
const elencoFem = [
  { n: 2, nome: "Ana Souza", pos: "Levantadora" },
  { n: 5, nome: "Juliana Ferreira", pos: "Ponteira" },
  { n: 8, nome: "Camila Rocha", pos: "Oposta" },
  { n: 10, nome: "Beatriz Lima", pos: "Central" },
  { n: 11, nome: "Larissa Mendes", pos: "Central" },
  { n: 15, nome: "Fernanda Alves", pos: "Ponteira" },
  { n: 4, nome: "Gabriela Nunes", pos: "Líbero" },
  { n: 17, nome: "Mariana Costa", pos: "Oposta" },
];
const elenco = [
  { n: 1, nome: "Bruno Costa", pos: "Levantador" },
  { n: 7, nome: "Rafael Lima", pos: "Ponteiro" },
  { n: 9, nome: "Diego Alves", pos: "Oposto" },
  { n: 12, nome: "Lucas Rocha", pos: "Central" },
  { n: 14, nome: "Mateus Silva", pos: "Central" },
  { n: 18, nome: "Pedro Nunes", pos: "Ponteiro" },
  { n: 3, nome: "Thiago Melo", pos: "Líbero" },
  { n: 21, nome: "Caio Ramos", pos: "Oposto" },
];
const titulos = [
  { ano: "2025", t: "Campeão Estadual" },
  { ano: "2024", t: "Vice Copa Regional" },
  { ano: "2023", t: "Campeão Liga da Cidade" },
];

function Titulo({ k, t }: { k: string; t: string }) {
  return (
    <div className="mb-8">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">{k}</p>
      <h2 className="font-display text-5xl tracking-wide md:text-6xl">{t}</h2>
    </div>
  );
}

function Index() {
  const [time, setTime] = useState<"fem" | "masc">("fem");
  const lista = time === "fem" ? elencoFem : elenco;
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#inicio" className="font-display text-2xl tracking-wider">
            AA PARNAÍBA <span className="text-primary">VÔLEI</span>
          </a>
          <div className="hidden gap-6 text-sm font-semibold md:flex">
            <a href="#jogos" className="hover:text-primary">Jogos</a>
            <a href="#elenco" className="hover:text-primary">Elenco</a>
            <a href="#historia" className="hover:text-primary">História</a>
            <a href="#contato" className="hover:text-primary">Contato</a>
          </div>
        </nav>
      </header>

      <section id="inicio" className="relative overflow-hidden" style={{ background: "var(--gradient-court)" }}>
        <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <p className="mb-4 inline-block rounded-full border border-primary px-4 py-1 text-sm font-semibold text-primary">
            Temporada 2026/27
          </p>
          <h1 className="font-display text-7xl leading-none tracking-wide md:text-[9rem]">
            Parnaíba<br /><span className="text-primary">Vôlei</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Garra na rede, união na quadra. Acompanhe o time, os jogos e venha torcer com a gente.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <a href="#jogos" className="rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:opacity-90">
              Próximos jogos
            </a>
            <a href="#elenco" className="rounded-md border border-border px-6 py-3 font-semibold transition hover:border-primary">
              Conheça o elenco
            </a>
          </div>
          <figure className="mt-14 overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
            <img
              src={fotoElenco.url}
              alt="Elenco completo da Associação Atlética Parnaíba Vôlei posando na quadra, em frente à rede"
              className="block h-auto w-full object-cover"
            />
            <figcaption className="border-t border-border px-5 py-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Elenco completo · Temporada 2026/27
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="jogos" className="mx-auto grid max-w-6xl gap-12 px-6 py-24 lg:grid-cols-[2fr_1fr]">
        <div>
          <Titulo k="Calendário" t="Próximos jogos" />
          <div className="space-y-4">
            {jogos.map((j) => (
              <div key={j.data} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-6 rounded-lg border border-border bg-card p-5">
                <div className="text-center">
                  <p className="font-display text-3xl text-primary">{j.data}</p>
                  <p className="text-xs text-muted-foreground">{j.hora}</p>
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">Parnaíba × {j.adv}</p>
                  <p className="text-sm text-muted-foreground">
                    {j.local} · {j.casa ? "Em casa" : "Fora"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <Titulo k="Últimos" t="Resultados" />
          <div className="space-y-3">
            {resultados.map((r) => (
              <div key={r.adv} className="flex items-center justify-between rounded-lg bg-secondary p-4">
                <span className="min-w-0 truncate text-sm">vs {r.adv}</span>
                <span className={`shrink-0 font-display text-2xl ${r.v ? "text-primary" : "text-muted-foreground"}`}>
                  {r.placar}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="elenco" className="bg-card py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Titulo k="Nosso time" t="Elenco" />
          <div className="mb-8 flex gap-2" role="tablist">
            {([["fem", "Feminino"], ["masc", "Masculino"]] as const).map(([v, l]) => (
              <button
                key={v}
                role="tab"
                aria-selected={time === v}
                onClick={() => setTime(v)}
                className={`rounded-md px-5 py-2 font-semibold transition ${time === v ? "bg-primary text-primary-foreground" : "border border-border hover:border-primary"}`}
              >
                {l}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {lista.map((a) => (
              <div key={a.n} className="group rounded-lg border border-border bg-background p-6 transition hover:border-primary">
                <p className="font-display text-6xl text-accent transition group-hover:text-primary">{a.n}</p>
                <p className="mt-2 font-semibold">{a.nome}</p>
                <p className="text-sm text-muted-foreground">{a.pos}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="historia" className="mx-auto grid max-w-6xl gap-12 px-6 py-24 md:grid-cols-2">
        <div>
          <Titulo k="Desde 2015" t="Nossa história" />
          <p className="text-muted-foreground">
            Nascida de um grupo de amigos na quadra do bairro, a AA Parnaíba cresceu e virou referência no vôlei da região.
            Hoje, além do time adulto, mantemos categorias de base para formar novos atletas.
          </p>
        </div>
        <div className="space-y-4">
          {titulos.map((t) => (
            <div key={t.ano} className="flex items-center gap-6 border-b border-border pb-4">
              <span className="font-display text-4xl text-primary">{t.ano}</span>
              <span className="text-lg font-semibold">{t.t}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="contato" className="border-t border-border py-24 text-center">
        <div className="mx-auto max-w-2xl px-6">
          <h2 className="font-display text-5xl tracking-wide md:text-6xl">Vem pro <span className="text-primary">time</span></h2>
          <p className="mt-4 text-muted-foreground">
            Quer jogar, torcer ou patrocinar? Fale com a gente.
          </p>
          <p className="mt-8 font-semibold">contato@seutime.com.br · (00) 00000-0000</p>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © 2026 Associação Atlética Parnaíba Vôlei
      </footer>
    </div>
  );
}
