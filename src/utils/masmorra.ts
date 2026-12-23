/**
 * Regras da Masmorra dos Dados que não dependem da tela: conferir a consulta do aluno contra a consulta-modelo,
 * explicar a diferença sem entregar a resposta, rolar o dado e sortear as portas de cada andar.
 */

export interface Tabela {
  columns: string[];
  values: unknown[][];
}

export function normalizarValor(v: unknown): string {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100);
  if (v instanceof Uint8Array) return `[blob ${v.length}]`;
  return String(v).trim();
}

const linha = (r: unknown[]) => JSON.stringify(r.map(normalizarValor));

export interface Conferencia {
  ok: boolean;
  /** explicação do que está diferente, sem mostrar o resultado esperado */
  motivo: string;
}

/**
 * Compara o resultado da última instrução do aluno com o da consulta-modelo.
 * Os nomes das colunas não importam (o aluno pode usar apelidos); a ordem das linhas só importa se `ordem` for true.
 */
export function conferirResultado(aluno: Tabela | null, esperado: Tabela, ordem = false): Conferencia {
  if (!aluno) return { ok: false, motivo: 'A consulta não devolveu nenhuma tabela. Comece com SELECT e termine com ponto e vírgula.' };
  const nc = aluno.columns.length, ec = esperado.columns.length;
  const nl = aluno.values.length, el = esperado.values.length;
  if (nc !== ec)
    return { ok: false, motivo: `Você trouxe ${nc} coluna${nc === 1 ? '' : 's'}, mas a resposta tem ${ec}. Releia quais informações o enunciado pede no SELECT.` };
  if (nl !== el) {
    const mais = nl > el;
    return {
      ok: false,
      motivo: `Você trouxe ${nl} linha${nl === 1 ? '' : 's'}, mas a resposta tem ${el}. ${mais ? 'Sobrou gente: falta filtrar (WHERE, HAVING ou LIMIT), ou a junção está duplicando linhas.' : 'Faltou gente: o filtro está apertado demais ou a junção está deixando linhas de fora.'}`,
    };
  }
  const a = aluno.values.map(linha), e = esperado.values.map(linha);
  const as = [...a].sort(), es = [...e].sort();
  const mesmos = as.every((x, i) => x === es[i]);
  if (!mesmos) {
    // talvez as colunas estejam na ordem trocada
    const troca = (rows: unknown[][]) => rows.map((r) => JSON.stringify([...r.map(normalizarValor)].sort())).sort();
    if (JSON.stringify(troca(aluno.values)) === JSON.stringify(troca(esperado.values)))
      return { ok: false, motivo: 'Os valores estão certos, mas as colunas estão em outra ordem. Siga a ordem pedida no enunciado.' };
    return { ok: false, motivo: 'A quantidade de linhas e colunas está certa, mas alguns valores não. Confira a condição do filtro, a coluna usada e o cálculo.' };
  }
  if (ordem && a.some((x, i) => x !== e[i]))
    return { ok: false, motivo: 'Os dados estão certos, mas a ordem não. Confira o ORDER BY (crescente ASC ou decrescente DESC).' };
  return { ok: true, motivo: '' };
}

/** Gerador aleatório que pode ser fixado nos testes. */
export type Rng = () => number;
export const rolarD20 = (rng: Rng = Math.random) => 1 + Math.floor(rng() * 20);

/** Duas portas ainda não visitadas do andar (ou uma, se só sobrar uma). */
export function sortearPortas(salas: string[], visitadas: string[], rng: Rng = Math.random): string[] {
  const livres = salas.filter((s) => !visitadas.includes(s));
  const emb = [...livres];
  for (let i = emb.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [emb[i], emb[j]] = [emb[j], emb[i]];
  }
  return emb.slice(0, 2);
}

/** Rolagem para escapar do golpe depois de um erro: 15 ou mais no d20 evita o dano. */
export const ESQUIVA = 15;
export const danoAposErro = (dano: number, d20: number) => (d20 >= ESQUIVA ? 0 : dano);

/** XP de um desafio: valor cheio no 1º ataque, metade no 2º, um quarto depois disso. */
export function xpDoDesafio(base: number, ataquesErrados: number): number {
  if (ataquesErrados <= 0) return base;
  if (ataquesErrados === 1) return Math.round(base / 2);
  return Math.round(base / 4);
}

/** Instrução que mexe nos dados: o console de batalha só aceita consultas (o banco é recriado a cada execução mesmo assim). */
export const ehSomenteLeitura = (sql: string) => !/\b(insert|update|delete|drop|alter|create|replace|attach|pragma\s+\w+\s*=)\b/i.test(sql.replace(/'[^']*'/g, "''"));

/** Normaliza uma resposta curta: sem acentos, maiúsculas, espaços ou aspas tipográficas; "control" vira "ctrl". */
export function normalizarTexto(r: string): string {
  return r
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[“”«»]/g, '"')
    .replace(/\bcontrol\b|\bctl\b/g, 'ctrl')
    .replace(/\s+/g, '')
    .replace(/[.!]+$/, '');
}

/**
 * Confere uma resposta curta. Se ela bater com um erro comum, devolve a explicação específica desse erro;
 * se não, um motivo geral que não entrega a resposta.
 */
export function conferirTexto(resposta: string, aceitas: string[], comuns: { r: string; pq: string }[] = []): Conferencia {
  const r = normalizarTexto(resposta);
  if (!r) return { ok: false, motivo: 'A resposta está vazia.' };
  if (aceitas.some((a) => normalizarTexto(a) === r)) return { ok: true, motivo: '' };
  const c = comuns.find((x) => normalizarTexto(x.r) === r);
  if (c) return { ok: false, motivo: c.pq };
  return { ok: false, motivo: 'Essa não é a resposta. Releia o enunciado com calma; se travar, use uma dica.' };
}
