/**
 * Salas do RPGBox no aparelho: identificador do aparelho, sessão da equipe, link de convite e envio do progresso.
 */
import type { RpgProgresso } from '../types/rpg';
import { ctfCall } from './ctfApi';

const K_GID = 'rali_rpg_gid_v1';
const K_SESSAO = 'rali_rpg_sessao_v1';

function lerLS(k: string): string {
  try {
    return localStorage.getItem(k) || '';
  } catch {
    return '';
  }
}
function gravarLS(k: string, v: string) {
  try {
    if (v) localStorage.setItem(k, v);
    else localStorage.removeItem(k);
  } catch {
    /* modo privado */
  }
}

export function gidDoAparelho(): string {
  let g = lerLS(K_GID);
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(g)) {
    g = 'r' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    gravarLS(K_GID, g);
  }
  return g;
}

export interface RpgSessao {
  token: string;
  nome: string;
  integrantes: string;
}
export function lerSessaoRpg(): RpgSessao | null {
  try {
    const v = JSON.parse(lerLS(K_SESSAO) || 'null');
    return v && typeof v.token === 'string' && v.token ? v : null;
  } catch {
    return null;
  }
}
export const gravarSessaoRpg = (s: RpgSessao | null) => gravarLS(K_SESSAO, s ? JSON.stringify(s) : '');

/** Código da sala vindo do link do professor: #/rpgbox/ABC234 (ou #/rpgbox?t=ABC234). */
export function tokenDoLinkRpg(hash = typeof window === 'undefined' ? '' : window.location.hash): string {
  const m = hash.match(/#\/rpgbox\/([A-Za-z0-9]{4,8})/) || hash.match(/#\/rpgbox\?(?:.*&)?t=([A-Za-z0-9]{4,8})/);
  return (m?.[1] || '').toUpperCase();
}
export const linkAlunoRpg = (token: string) =>
  typeof window === 'undefined' ? `#/rpgbox/${token}` : `${window.location.origin}${window.location.pathname}#/rpgbox/${token}`;

/** Mensagem amigável, inclusive para quando a planilha ainda usa um script anterior à v40. */
export const msgErroRpg = (e: unknown) => {
  const m = e instanceof Error ? e.message : String(e);
  return /a[cç][aã]o desconhecida/i.test(m) ? 'As salas do RPGBox precisam do Apps Script v40. Peça ao professor para atualizar o script da planilha.' : m;
};

/**
 * Envia o progresso da equipe sem travar o jogo: junta as mudanças e manda no máximo uma a cada poucos segundos.
 * Se a chamada falhar (sem internet), a próxima mudança tenta de novo com o progresso mais recente.
 */
export function criarEnvioProgresso(token: string, gid: string, aoErro: (msg: string) => void, esperaMs = 2500) {
  let pendente: RpgProgresso | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let enviando = false;
  const enviar = async () => {
    timer = null;
    if (!pendente || enviando) return;
    const p = pendente;
    pendente = null;
    enviando = true;
    try {
      await ctfCall('rpgSalvar', { token, gid, progresso: p });
      aoErro('');
    } catch (e) {
      if (!pendente) pendente = p;
      aoErro(msgErroRpg(e));
    } finally {
      enviando = false;
      if (pendente && !timer) timer = setTimeout(() => void enviar(), esperaMs * 2);
    }
  };
  return {
    agendar(p: RpgProgresso, imediato = false) {
      pendente = p;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void enviar(), imediato ? 0 : esperaMs);
    },
    parar() {
      if (timer) clearTimeout(timer);
      timer = null;
    },
  };
}
