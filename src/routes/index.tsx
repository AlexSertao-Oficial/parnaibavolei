import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import fotoElenco from "@/assets/foto-elenco-completo.jpg.asset.json";
import fotoPresidente from "@/assets/raynna-viriato.jpeg.asset.json";
import escudo from "@/assets/escudo-do-time.png.asset.json";
import { elencoFem, elenco, elencoSub18 } from "@/lib/elenco";
import portfolio from "@/assets/portfolio-aapv.pdf.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Associação Atlética Parnaíba Vôlei — Site oficial" },
      { name: "description", content: "Campanhas na Superliga C, elenco, história e direção da Associação Atlética Parnaíba Vôlei." },
      { property: "og:title", content: "Associação Atlética Parnaíba Vôlei — Site oficial" },
      { property: "og:description", content: "Campanhas na Superliga C, elenco, história e direção da Associação Atlética Parnaíba Vôlei." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: fotoElenco.url },
      { name: "twitter:image", content: fotoElenco.url },
    ],
  }),
  component: Index,
});

const campanhas = [
  {
    ano: "2025",
    t: "Superliga C — estreia nacional",
    linhas: [
      "Estreante na Superliga C Feminina, no Grupo Nordeste 2",
      "5º lugar, com uma vitória e quatro derrotas",
      "Vitória sobre o IAPE por 3 sets a 2",
    ],
  },
  {
    ano: "2026",
    t: "Superliga C — etapa Nordeste",
    linhas: [
      "Fortaleza, de 5 a 9 de agosto",
      "1ª rodada: virada por 3 sets a 1 sobre o Sampaio Corrêa/NVI",
      "Jogo disputado no BNB Clube",
    ],
  },
];
const conquistas: { ano: string; t: string; destaque?: boolean }[] = [
  { ano: "2025", t: "Campeãs do Campeonato Piauiense de Vôlei de Quadra Adulto", destaque: true },
  { ano: "2025", t: "Campeãs do Torneio Villa Viçosa — Viçosa (CE)", destaque: true },
  { ano: "2025", t: "Vice-campeonato da Copa Aberta — Federação Piauiense de Vôlei" },
  { ano: "2025", t: "Vice-campeonato da Liga Parnaibana — Parnaíba (PI)" },
  { ano: "2024", t: "Campeãs da IV edição do Torneio Fênix — Chapadinha (MA)", destaque: true },
  { ano: "2024", t: "Vice-campeonato da Liga Parnaibana — Parnaíba (PI)" },
  { ano: "2023", t: "Campeãs da Copa Sambeneditense — São Benedito (CE)", destaque: true },
  { ano: "2023", t: "Campeãs do 1º Bolão de Vôlei Feminino Adulto de Parnaíba (PI)", destaque: true },
  { ano: "2023", t: "Campeãs do 1º Bolão de Vôlei Feminino — Camocim (CE)", destaque: true },
  { ano: "2023", t: "Vice-campeãs do Torneio Fênix — Chapadinha (MA)" },
  { ano: "2023", t: "Vice-campeãs do Campeonato Alpha Vôlei Feminino Adulto — Luís Correia (PI)" },
  { ano: "2023", t: "Liga Ibiapana: vice-campeãs em Tianguá e 3º lugar em São Benedito (CE)" },
  { ano: "2021–22", t: "Copa Sambeneditense — São Benedito (CE), ambos os naipes" },
  { ano: "2020", t: "Torneio Fênix de Vôlei Feminino — Chapadinha (MA)" },
];
const diretoria = [
  { nome: "Raynna Viriato", cargo: "Presidente", tel: "5586988023604", fmt: "(86) 98802-3604" },
  { nome: "Fabíola Lima da Silva", cargo: "Vice-presidente", tel: "5586994380114", fmt: "(86) 99438-0114" },
  { nome: "Jairon Carvalho", cargo: "Diretor Administrativo e Financeiro", tel: "5586998039210", fmt: "(86) 99803-9210" },
  { nome: "Eduardo Sousa", cargo: "Diretor de Esporte", tel: "5586995696199", fmt: "(86) 99569-6199" },
  { nome: "Wanderson Oliveira", cargo: "Diretor de Comunicação", tel: "5586994509167", fmt: "(86) 99450-9167" },
];
type Time = "fem" | "masc" | "sub18";
const opcoesElenco: { v: Time; l: string }[] = [
  { v: "fem", l: "Feminino" },
  { v: "masc", l: "Masculino" },
  { v: "sub18", l: "Sub-18 masculino" },
];
const historia = [
  {
    ano: "2025",
    t: "A estreia nacional, em 2025.",
    d: "Primeira participação do clube na Superliga C Feminina, no Grupo Nordeste 2.",
  },
  {
    ano: "2026",
    t: "Estreia com vitória em 2026.",
    d: "Etapa Nordeste da Superliga C, em Fortaleza: virada por 3 sets a 1 sobre o Sampaio Corrêa/NVI, no BNB Clube.",
  },
  {
    ano: "Nov 2026",
    t: "1º Parnaíba Open de Vôlei de Praia.",
    d: "Realizado na Arena 1505 Beach. Campeãs: Dandara Diniz e Karyn Victoria (MA).",
  },
];
const eventosOrganizados = [
  { t: "Divas", d: "Campeonato exclusivo para mulheres, realizado anualmente em março. Em 2027, será a 4ª edição." },
  { t: "OpenZaaze de Vôlei de Praia", d: "Campeonato de vôlei de praia organizado pelo clube." },
  { t: "Copa Parnaibana de Vôlei de Quadra", d: "Competição de vôlei de quadra organizada pelo clube." },
  { t: "1º Parnaíba Open de Vôlei de Praia", d: "Evento de vôlei de praia organizado pela AAPV." },
  { t: "1º Open Ilhagrandense de Futevôlei", d: "Evento de futevôlei organizado pelo clube." },
];

function FotoAtleta({ src, nome }: { src: string | undefined; nome: string }) {
  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden bg-secondary">
      {src ? (
        <img src={src} alt={`${nome}, atleta da Associação Atlética Parnaíba Vôlei`} className="h-full w-full object-cover" />
      ) : (
        <svg
          viewBox="0 0 100 134"
          aria-hidden
          className="h-full w-full text-muted-foreground/30 transition group-hover:text-muted-foreground/50"
          fill="currentColor"
        >
          <circle cx="50" cy="40" r="17" />
          <path d="M18 134c0-21 14-36 32-36s32 15 32 36z" />
        </svg>
      )}
    </div>
  );
}

function BotaoElenco({ o, time, setTime }: { o: { v: Time; l: string }; time: Time; setTime: (v: Time) => void }) {
  return (
    <button
      role="tab"
      aria-selected={time === o.v}
      onClick={() => setTime(o.v)}
      className={`rounded-md px-5 py-2 font-semibold transition ${time === o.v ? "bg-primary text-primary-foreground" : "border border-border hover:border-primary"}`}
    >
      {o.l}
    </button>
  );
}

function Titulo({ k, t }: { k: string; t: string }) {
  return (
    <div className="mb-8">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">{k}</p>
      <h2 className="font-display text-5xl tracking-wide md:text-6xl">{t}</h2>
    </div>
  );
}

const menu = [
  ["jogos", "Jogos"],
  ["conquistas", "Conquistas"],
  ["elenco", "Elenco"],
  ["historia", "História"],
  ["projetos-sociais", "Projetos Sociais"],
  ["transparencia", "Transparência"],
  ["parcerias", "Parcerias"],
  ["contato", "Contato"],
] as const;

function Bloco({ t, d }: { t: string; d: string }) {
  return (
    <div className="rounded-lg border border-border bg-background p-6">
      <p className="font-semibold">{t}</p>
      <p className="mt-2 text-sm text-muted-foreground">{d}</p>
    </div>
  );
}

function Index() {
  const [time, setTime] = useState<Time>("fem");
  const lista = time === "fem" ? elencoFem : time === "masc" ? elenco : elencoSub18;
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#inicio" className="flex items-center gap-3">
            <img
              src={escudo.url}
              alt="Escudo da Associação Atlética Parnaíba Vôlei"
              className="h-10 w-10 shrink-0"
            />
            <span className="font-display text-2xl tracking-wider">
              AA PARNAÍBA <span className="text-primary">VÔLEI</span>
            </span>
          </a>
          <div className="hidden gap-5 text-sm font-semibold lg:flex">
            {menu.map(([id, l]) => (
              <a key={id} href={`#${id}`} className="hover:text-primary">{l}</a>
            ))}
          </div>
          <details className="relative lg:hidden">
            <summary className="cursor-pointer list-none rounded-md border border-border px-4 py-2 text-sm font-semibold">Menu</summary>
            <div className="absolute right-0 mt-2 flex w-56 flex-col rounded-lg border border-border bg-background p-2 shadow-lg">
              {menu.map(([id, l]) => (
                <a key={id} href={`#${id}`} className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-card hover:text-primary">{l}</a>
              ))}
            </div>
          </details>
        </nav>
      </header>

      <section id="inicio" className="relative flex min-h-[640px] items-start overflow-hidden md:min-h-[760px]" style={{ background: "var(--gradient-court)" }}>
        {/* Foto do elenco como fundo, deslocada para a direita e mais transparente */}
        <img
          src={fotoElenco.url}
          alt="Elenco completo da Associação Atlética Parnaíba Vôlei posando na quadra, em frente à rede"
          className="hero-team-photo pointer-events-none absolute inset-y-0 right-0 h-full w-full object-contain object-right opacity-20 md:w-[68%] md:opacity-45"
          style={{
            maskImage: "linear-gradient(90deg, transparent 0%, black 12%, black 100%)",
            WebkitMaskImage: "linear-gradient(90deg, transparent 0%, black 12%, black 100%)",
          }}
        />
        {/* Véu escuro atrás do texto para manter a leitura */}
        <div
          className="pointer-events-none absolute inset-0 hidden md:block"
          style={{
            background:
              "linear-gradient(90deg, var(--background) 0%, color-mix(in oklab, var(--background) 78%, transparent) 24%, transparent 48%)",
          }}
        />

        {/* Véu extra no celular, onde o texto fica sobre a foto */}
        <div
          className="pointer-events-none absolute inset-0 hidden"
          style={{
            background:
              "linear-gradient(180deg, color-mix(in oklab, var(--background) 90%, transparent) 0%, color-mix(in oklab, var(--background) 72%, transparent) 55%, transparent 100%)",
          }}
        />

        <div className="hero-copy relative mx-auto w-full max-w-6xl px-6 pt-12 pb-24 md:pt-14 md:pb-32">
          <img
            src={escudo.url}
            alt="Escudo da Associação Atlética Parnaíba Vôlei"
            className="mb-6 h-24 w-24 drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
          />
          <p className="mb-4 inline-block rounded-full border border-primary px-4 py-1 text-sm font-semibold text-primary">
            Temporada 2026
          </p>
          <h1 className="font-display text-7xl leading-none tracking-wide md:text-[9rem]">
            Parnaíba<br /><span className="text-primary">Vôlei</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Garra na rede, união na quadra. Acompanhe o time, os jogos e venha torcer com a gente.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button asChild size="lg" className="h-auto px-6 py-3 font-semibold">
              <Link to="/proximos-jogos">Próximos jogos</Link>
            </Button>
            <a href="#elenco" className="rounded-md border border-border px-6 py-3 font-semibold transition hover:border-primary">
              Conheça o elenco
            </a>
          </div>
        </div>

        <p className="pointer-events-none absolute bottom-5 right-6 text-xs font-semibold uppercase tracking-widest text-muted-foreground drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
          Elenco completo · AA Parnaíba Vôlei
        </p>
      </section>

      <section id="jogos" className="mx-auto max-w-6xl px-6 py-24">
        <Titulo k="Campanhas" t="Jogos e resultados" />
        <div className="mb-10">
          <h3 className="text-xl font-semibold">Últimos jogos</h3>
          <p className="mt-2 text-muted-foreground">A competição mais recente foi o Campeonato Piauiense de Vôlei de Quadra Adulto.</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-primary bg-card p-6">
              <p className="font-semibold">Masculino</p>
              <p className="mt-2 font-display text-4xl text-primary">3º lugar</p>
            </div>
            <div className="rounded-lg border border-primary bg-card p-6">
              <p className="font-semibold">Feminino</p>
              <p className="mt-2 font-display text-4xl text-primary">4º lugar</p>
            </div>
          </div>
        </div>
        <h3 className="mb-4 text-xl font-semibold">Campanhas anteriores</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {campanhas.map((c) => (
            <div key={c.ano} className="rounded-lg border border-border bg-card p-6">
              <div className="flex items-baseline gap-4">
                <p className="font-display text-4xl text-primary">{c.ano}</p>
                <p className="font-semibold">{c.t}</p>
              </div>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {c.linhas.map((l) => (
                  <li key={l} className="flex gap-2">
                    <span className="text-primary">·</span>
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Button asChild variant="outline" className="mt-8">
          <Link to="/proximos-jogos">Ver próximos jogos</Link>
        </Button>
      </section>

      <section id="conquistas" className="mx-auto max-w-6xl px-6 pb-24">
        <Titulo k="Experiência" t="Conquistas" />
        <ul className="grid gap-3 md:grid-cols-2">
          {conquistas.map((c) => (
            <li key={`${c.ano}-${c.t}`} className={`flex gap-4 rounded-lg border bg-card p-4 ${c.destaque ? "border-primary" : "border-border"}`}>
              <span className="w-16 shrink-0 font-display text-2xl text-primary">{c.ano}</span>
              <span className={c.destaque ? "font-semibold" : "text-muted-foreground"}>{c.t}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="elenco" className="bg-card py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Titulo k="Nosso time" t="Elenco" />
          <div className="mb-8 flex flex-col gap-2" role="tablist">
            <div className="flex flex-wrap gap-2">
              {opcoesElenco.slice(0, 2).map((o) => (
                <BotaoElenco key={o.v} o={o} time={time} setTime={setTime} />
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {opcoesElenco.slice(2).map((o) => (
                <BotaoElenco key={o.v} o={o} time={time} setTime={setTime} />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {lista.map((a) => (
              <div key={a.n} className="group overflow-hidden rounded-lg border border-border bg-background transition hover:border-primary">
                <FotoAtleta src={a.foto} nome={a.nome} />
                <div className="flex items-end justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-semibold leading-tight">{a.nome}</p>
                    <p className="text-sm text-muted-foreground">{a.pos}</p>
                  </div>
                  <p className="font-display text-2xl leading-none text-accent transition group-hover:text-primary">{a.n}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm text-muted-foreground">
            Fotos das atletas a divulgar em breve.
          </p>
        </div>
      </section>

      <section id="historia" className="mx-auto grid max-w-6xl gap-12 px-6 py-24 md:grid-cols-2">
        <div>
          <Titulo k="Trajetória" t="Nossa história" />
          <p className="mb-4 text-muted-foreground">
             Somos a Associação Atlética Parnaíba Vôlei, um time de vôlei de quadra. Disputamos competições no Piauí, no Ceará e no
            Maranhão e também organizamos campeonatos de vôlei de praia e de quadra, levando o nome de Parnaíba por onde vamos.
          </p>
          <p className="text-muted-foreground">
            Somos o primeiro time feminino do Piauí a competir na Superliga de vôlei e o primeiro time do estado a ser campeão no feminino e no
            masculino do Campeonato de vôlei de quadra adulto no mesmo ano.
          </p>
          <div className="mt-8 overflow-hidden rounded-lg border border-border bg-card">
            <img
              src={fotoPresidente.url}
              alt="Raynna Viriato, presidente da Associação Atlética Parnaíba Vôlei, com a camiseta do clube"
              className="h-80 w-full object-cover"
              style={{ objectPosition: "50% 45%" }}
            />
            <div className="p-6">
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">Direção</p>
              <p className="mt-2 font-display text-3xl tracking-wide">Raynna Viriato</p>
              <p className="text-sm text-muted-foreground">Presidente do clube</p>
            </div>
          </div>
        </div>
        <div className="space-y-5">
          {historia.map((h) => (
            <div key={h.ano} className="border-b border-border pb-5">
              <p className="font-display text-3xl text-primary">{h.ano}</p>
              <p className="mt-1 text-lg font-semibold">{h.t}</p>
              <p className="mt-1 text-sm text-muted-foreground">{h.d}</p>
            </div>
          ))}
          <div className="pt-3">
            <h3 className="text-xl font-semibold">Eventos organizados pelo clube</h3>
            <ul className="mt-5 space-y-5">
              {eventosOrganizados.map((evento) => (
                <li key={evento.t} className="border-b border-border pb-5">
                  <p className="text-lg font-semibold text-primary">{evento.t}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{evento.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="projetos-sociais" className="bg-card py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Titulo k="Formação" t="Projetos Sociais" />
          <p className="max-w-3xl text-muted-foreground">
            Ações de iniciação e formação no vôlei, levando o esporte a crianças e jovens de Parnaíba.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
             <Bloco t="Núcleos de base" d="Os núcleos serão divulgados em breve." />
             <Bloco t="Público atendido" d="As informações serão divulgadas em breve." />
             <Bloco t="Locais de treino" d="Os locais serão divulgados em breve." />
             <Bloco t="Inscrições" d="O período de inscrições será divulgado em breve. Fale com a gente pelos canais de contato." />
          </div>
        </div>
      </section>

      <section id="transparencia" className="mx-auto max-w-6xl px-6 py-24">
        <Titulo k="Prestação pública" t="Transparência" />
        <div className="mb-6 rounded-lg border border-primary bg-card p-6">
          <p className="font-display text-3xl tracking-wide text-primary">Siespi 2026</p>
          <p className="mt-2 text-muted-foreground">Projeto aprovado para Captação de Recursos via Lei de Incentivo ao Esporte Estadual - Siespi 2026.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {["Projetos e planos de trabalho", "Prestações de contas"].map((t) => (
            <div key={t} className="rounded-lg border border-border bg-card p-6">
              <p className="font-display text-3xl tracking-wide text-primary">{t}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Documentos organizados por projeto e ano, com data de publicação e PDF para baixar.
              </p>
              <p className="mt-6 rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
                Nenhum documento publicado ainda.
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="parcerias" className="bg-card py-24">
        <div className="mx-auto max-w-6xl px-6">
          <Titulo k="Quem apoia" t="Parcerias" />
          <div className="rounded-lg border border-primary bg-background p-8">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">Em destaque</p>
            <p className="mt-2 font-display text-4xl tracking-wide">Lei de Incentivo ao Esporte</p>
            <p className="mt-3 max-w-3xl text-muted-foreground">
              Empresas podem apoiar os projetos do clube por meio da Lei de Incentivo ao Esporte. Os projetos vinculados serão divulgados aqui.
            </p>
            <a href="#contato" className="mt-6 inline-block rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:opacity-90">
              Quero apoiar
            </a>
            <a href={portfolio.url} target="_blank" rel="noopener noreferrer" download="Portfolio_AAPV.pdf" className="ml-0 mt-3 inline-block rounded-md border border-border px-6 py-3 font-semibold transition hover:border-primary sm:ml-3">
              Baixar portfólio (PDF)
            </a>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
             <Bloco t="Apoiadores" d="Os apoiadores serão divulgados em breve." />
             <Bloco t="Patrocinadores" d="Os patrocinadores serão divulgados em breve." />
             <Bloco t="Instituições parceiras" d="As instituições parceiras serão divulgadas em breve." />
          </div>
        </div>
      </section>

      <section id="contato" className="border-t border-border py-24 text-center">
        <div className="mx-auto max-w-2xl px-6">
           <h2 className="font-display text-5xl tracking-wide md:text-6xl">Venha para o <span className="text-primary">time</span></h2>
          <p className="mt-4 text-muted-foreground">
            Quer jogar, torcer ou patrocinar? Fale com a gente.
          </p>
          <a
            href="mailto:aabrvphb@gmail.com"
            className="mt-8 inline-block rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:opacity-90"
          >
            aabrvphb@gmail.com
          </a>
          <a href="https://instagram.com/a.atleticaparnaibavolei" target="_blank" rel="noopener noreferrer" className="mt-4 block font-semibold text-primary hover:underline">
            Instagram: @a.atleticaparnaibavolei
          </a>
           <div className="mt-8 grid gap-4 text-left sm:grid-cols-4">
             {diretoria.map((d, index) => (
               <div key={d.nome} className={`rounded-lg border border-border bg-card p-5 sm:col-span-2 ${index === diretoria.length - 1 && diretoria.length % 2 !== 0 ? "sm:col-start-2" : ""}`}>
                <p className="text-sm font-semibold uppercase tracking-widest text-primary">{d.nome}</p>
                <p className="text-xs text-muted-foreground">{d.cargo}</p>
                <a href={`tel:+${d.tel}`} className="mt-2 block font-semibold transition hover:text-primary">{d.fmt}</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © 2026 Associação Atlética Parnaíba Vôlei · CNPJ 45.958.463/0001-07
      </footer>
    </div>
  );
}
