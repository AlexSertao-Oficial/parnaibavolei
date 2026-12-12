export type Atleta = { n: number; nome: string; pos: string; foto?: string };

export const elencoFem: Atleta[] = [
  { n: 2, nome: "Ana Souza", pos: "Levantadora" },
  { n: 5, nome: "Juliana Ferreira", pos: "Ponteira" },
  { n: 8, nome: "Camila Rocha", pos: "Oposta" },
  { n: 10, nome: "Beatriz Lima", pos: "Central" },
  { n: 11, nome: "Larissa Mendes", pos: "Central" },
  { n: 15, nome: "Fernanda Alves", pos: "Ponteira" },
  { n: 4, nome: "Gabriela Nunes", pos: "Líbero" },
  { n: 17, nome: "Mariana Costa", pos: "Oposta" },
];
export const elenco: Atleta[] = [
  { n: 1, nome: "Bruno Costa", pos: "Levantador" },
  { n: 7, nome: "Rafael Lima", pos: "Ponteiro" },
  { n: 9, nome: "Diego Alves", pos: "Oposto" },
  { n: 12, nome: "Lucas Rocha", pos: "Central" },
  { n: 14, nome: "Mateus Silva", pos: "Central" },
  { n: 18, nome: "Pedro Nunes", pos: "Ponteiro" },
  { n: 3, nome: "Thiago Melo", pos: "Líbero" },
  { n: 21, nome: "Caio Ramos", pos: "Oposto" },
];
export const elencoSub18: Atleta[] = [
  { n: 1, nome: "Enzo Barros", pos: "Levantador" },
  { n: 4, nome: "Davi Ferreira", pos: "Líbero" },
  { n: 6, nome: "João Pedro Nunes", pos: "Ponteiro" },
  { n: 9, nome: "Miguel Rocha", pos: "Oposto" },
  { n: 11, nome: "Pedro Henrique Lima", pos: "Central" },
  { n: 13, nome: "Lucas Almeida", pos: "Central" },
  { n: 16, nome: "Arthur Mendes", pos: "Ponteiro" },
  { n: 20, nome: "Gustavo Ramos", pos: "Oposto" },
];

const porElenco: Record<string, Atleta[]> = { Feminino: elencoFem, Masculino: elenco, "Sub-18 masculino": elencoSub18 };

/** Escolhe a atleta mostrada no cartão de um jogo: a ordem do jogo dentro do elenco percorre a lista
 * (sem repetir até passar por todas), com um ponto de partida que muda a cada dia. Prefere quem tem foto. */
export function atletaDoJogo(squad: string, ordem: number, dia = Math.floor(Date.now() / 86400000)): Atleta | undefined {
  const lista = porElenco[squad] ?? [];
  const comFoto = lista.filter(a => a.foto);
  const base = comFoto.length ? comFoto : lista;
  if (!base.length) return undefined;
  return base[(ordem + dia) % base.length];
}
