/**
 * O que este aluno (ou equipe) acertou e errou numa sala, guardado no próprio navegador.
 * Serve para o debriefing mostrar "Você errou / acertou / não respondeu" em cada pergunta,
 * sem mudar o servidor: as respostas erradas nunca saem deste aparelho.
 */
export interface MeuDesempenho {
  ok: Record<string, true>;
  /** respostas erradas digitadas, da mais antiga à mais recente (no máximo 3 por pergunta) */
  err: Record<string, string[]>;
}
export type MinhaSituacao = 'ok' | 'err' | 'nao';

const chave = (token: string, nome: string) => `rali_meu_${token}_${nome.trim().toLowerCase()}`;
const vazio = (): MeuDesempenho => ({ ok: {}, err: {} });

export function lerDesempenho(token: string, nome: string): MeuDesempenho {
  try {
    const v = JSON.parse(localStorage.getItem(chave(token, nome)) || 'null');
    return v && typeof v === 'object' ? { ok: v.ok || {}, err: v.err || {} } : vazio();
  } catch {
    return vazio();
  }
}

export function registrarResposta(token: string, nome: string, tag: string | undefined, correto: boolean, resposta: string) {
  if (!tag) return;
  const d = lerDesempenho(token, nome);
  if (correto) d.ok[tag] = true;
  else {
    const r = resposta.trim().slice(0, 120);
    const l = (d.err[tag] || []).filter((x) => x !== r);
    if (r) l.push(r);
    d.err[tag] = l.slice(-3);
  }
  try {
    localStorage.setItem(chave(token, nome), JSON.stringify(d));
  } catch {
    /* modo privado: o debriefing só não fica personalizado */
  }
}

/** Situação de uma pergunta: acertou (no aparelho ou segundo o servidor), errou, ou não respondeu. */
export function situacao(d: MeuDesempenho, tag: string, resolvidaNoServidor = false): MinhaSituacao {
  if (d.ok[tag] || resolvidaNoServidor) return 'ok';
  if (d.err[tag]?.length) return 'err';
  return 'nao';
}
