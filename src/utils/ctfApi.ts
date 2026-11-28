import { DEFAULT_CTF_API_URL } from '../config';
import { CtfStoredRoom, RoomTipo } from '../types/ctf';

const KEY_API = 'rali_ctf_api_url_v1';
const KEY_STUDENT = 'rali_ctf_student_v1';
const KEY_RALI_STUDENT = 'rali_nfc_student_v1';
const KEY_ROOMS = 'rali_ctf_teacher_rooms_v1';

// --- Parâmetros do link de convite: #/ctf?t=TOKEN&api=URL ---

export interface CtfLinkParams {
  token?: string;
  api?: string;
}

export function parseCtfHash(hash: string = typeof window !== 'undefined' ? window.location.hash : ''): CtfLinkParams {
  const queryStart = hash.indexOf('?');
  if (queryStart < 0) return {};
  const params = new URLSearchParams(hash.slice(queryStart + 1));
  const token = (params.get('t') || params.get('token') || '').trim().toUpperCase();
  const api = (params.get('api') || '').trim();
  return { token: token || undefined, api: isValidApiUrl(api) ? api : undefined };
}

/** Só aceita a URL do Web App publicado (…/macros/s/ID/exec), não a do editor nem a da planilha. */
export function isValidApiUrl(url: string): boolean {
  return /^https:\/\/script\.google\.com\/(a\/macros\/[^/]+|macros)\/s\/[\w-]+\/exec\/?$/i.test(url.trim());
}

/** Explica por que uma URL colada não serve, para o professor corrigir sozinho. */
export function explainInvalidApiUrl(url: string): string {
  const u = url.trim();
  if (/docs\.google\.com\/spreadsheets/i.test(u)) {
    return 'Este é o link da planilha. Cole a URL do Web App do Apps Script (termina em /exec).';
  }
  if (/script\.google\.com\/.*\/(edit|home)/i.test(u) || /script\.google\.com\/home/i.test(u)) {
    return 'Este é o link do editor do Apps Script. Em Implantar > Nova implantação > Aplicativo da Web, copie a "URL do app da Web" (termina em /exec).';
  }
  return 'Cole a URL do Web App (começa com https://script.google.com/macros/s/ e termina em /exec).';
}

export function buildStudentLink(token: string, api: string, tipo: RoomTipo = 'ctf'): string {
  const base = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';
  const params = new URLSearchParams({ t: token });
  if (!DEFAULT_CTF_API_URL || DEFAULT_CTF_API_URL !== api) params.set('api', api);
  return `${base}#/${tipo === 'rali' ? 'rali' : tipo === 'cruz' ? 'cruzada' : tipo === 'quem' ? 'quem-sou-eu' : 'ctf'}?${params.toString()}`;
}

// --- URL do backend (Apps Script) ---

export function getCtfApiUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_CTF_API_URL;
  return parseCtfHash().api || localStorage.getItem(KEY_API) || DEFAULT_CTF_API_URL;
}

/** Final da URL, para mostrar ao professor qual servidor está em uso. */
export const apiTail = (u: string) => (u.match(/\/s\/([\w-]+)\/exec/)?.[1] || '').slice(-6);

export function saveCtfApiUrl(url: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY_API, url.trim());
}

/** Erros em que o servidor nem chegou a executar a ação (fila do Apps Script cheia): vale tentar de novo. */
export const ehServidorOcupado = (msg: string) =>
  /lock|bloqueio|tempo limite|timed? ?out|too many|muitas vezes|temporariamente|servidor ocupado|try again|tente novamente em instantes/i.test(msg);


const ESPERAS_MS = [1200, 2500, 5000, 8000];

/**
 * Às vezes o Apps Script "engole" uma requisição e ela fica pendurada por minutos. Depois deste prazo a chamada é
 * cancelada e repetida. As gravações levam um id (rid): o servidor v38+ guarda a resposta pelo id e, se a mesma
 * gravação chegar de novo, devolve a resposta guardada em vez de gravar duas vezes.
 */
let PRAZO_MS = 15000;
const PRAZO_LONGO_MS = 40000;
const LONGAS = /^(createRoom|createDesvRoom|bancoImport|cruzBancoImport|turmaAnalise|turmaNotas)$/;
/** Só para testes: troca o prazo de espera de cada tentativa. */
export function _setPrazoCtf(ms: number) { PRAZO_MS = ms; }
const novoRid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
let esperaTeste = (ms: number) => new Promise<void>((r) => setTimeout(r, ms + Math.random() * 600));
/** Só para testes: troca a espera entre tentativas. */
export function _setEsperaCtf(fn: (ms: number) => Promise<void>) { esperaTeste = fn; }

export async function ctfCall<T>(action: string, payload: Record<string, unknown> = {}, apiUrl: string = getCtfApiUrl()): Promise<T> {
  if (!apiUrl) {
    throw new Error('O backend do CTF ainda não foi configurado. Peça o link de convite ao professor.');
  }
  let ultimo: Error = new Error('Falha ao falar com o servidor.');
  const rid = novoRid();
  const prazo = LONGAS.test(action) ? Math.max(PRAZO_MS, PRAZO_LONGO_MS) : PRAZO_MS;
  for (let tentativa = 0; tentativa <= ESPERAS_MS.length; tentativa++) {
    if (tentativa > 0) await esperaTeste(ESPERAS_MS[tentativa - 1]);
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let estourou = false;
    const relogio = setTimeout(() => { estourou = true; ctl?.abort(); }, prazo);
    let data: any;
    try {
      let res: Response;
      try {
        // text/plain evita o preflight CORS, que o Apps Script não responde
        res = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action, ...payload, rid }),
          redirect: 'follow',
          signal: ctl?.signal,
        });
      } catch {
        ultimo = estourou
          ? new Error('O servidor demorou demais para responder. Tente de novo em instantes.')
          : new Error('Sem conexão com o servidor do CTF. Verifique a internet e tente de novo.');
        // com o rid, repetir uma gravação é seguro (o servidor não grava duas vezes)
        continue;
      }
      try {
        data = await res.json();
      } catch {
        if (estourou) {
          ultimo = new Error('O servidor demorou demais para responder. Tente de novo em instantes.');
          continue;
        }
        throw new Error('Resposta inesperada do servidor. Confira se o Web App está publicado para "Qualquer pessoa".');
      }
    } finally {
      clearTimeout(relogio);
    }
    if (data && data.error) {
      const msg = String(data.error);
      if (ehServidorOcupado(msg)) {
        ultimo = new Error('O servidor está cheio no momento. Tente de novo em alguns segundos.');
        continue;
      }
      throw new Error(acentua(msg));
    }
    return data as T;
  }
  throw ultimo;
}

/** Corrige acentos das mensagens do servidor (o Apps Script publicado manda sem acento). */
export function acentua(msg: string): string {
  return msg
    .replace(/\bnao\b/g, 'não').replace(/\bNao\b/g, 'Não')
    .replace(/\besta encerrada/g, 'está encerrada')
    .replace(/\bestá encerrada\b/g, 'está encerrada')
    .replace(/\bmissoes\b/g, 'missões')
    .replace(/\bainda nao\b/g, 'ainda não')
    .replace(/\betiqueta nao faz\b/g, 'etiqueta não faz');
}

// --- Sessão do aluno (retomar após recarregar a página) ---

export interface CtfStudentSession {
  token: string;
  nome: string;
}

export function getStudentSession(): CtfStudentSession | null {
  try {
    const raw = localStorage.getItem(KEY_STUDENT);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s && s.token && s.nome ? s : null;
  } catch {
    return null;
  }
}

export function saveStudentSession(s: CtfStudentSession) {
  try {
    localStorage.setItem(KEY_STUDENT, JSON.stringify(s));
  } catch {
    // ignore
  }
}

export function clearStudentSession() {
  try {
    localStorage.removeItem(KEY_STUDENT);
  } catch {
    // ignore
  }
}

// --- Chave do aparelho: impede que outra pessoa entre com o nome de um colega ---

const KEY_CHAVES = 'trilha_rali_chaves';
const chaveId = (token: string, nome: string) => `${token.trim().toUpperCase()}|${nome.trim().toLowerCase()}`;

export function getChave(token: string, nome: string): string {
  try {
    return (JSON.parse(localStorage.getItem(KEY_CHAVES) || '{}') as Record<string, string>)[chaveId(token, nome)] || '';
  } catch {
    return '';
  }
}

export function saveChave(token: string, nome: string, chave?: string) {
  if (!chave) return;
  try {
    const m = JSON.parse(localStorage.getItem(KEY_CHAVES) || '{}') as Record<string, string>;
    m[chaveId(token, nome)] = chave;
    localStorage.setItem(KEY_CHAVES, JSON.stringify(m));
  } catch {
    // ignore
  }
}

// --- Sessão da equipe no Rali NFC ---

export function getRaliSession(): CtfStudentSession | null {
  try {
    const raw = localStorage.getItem(KEY_RALI_STUDENT);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s && s.token && s.nome ? s : null;
  } catch {
    return null;
  }
}

export function saveRaliSession(s: CtfStudentSession) {
  try {
    localStorage.setItem(KEY_RALI_STUDENT, JSON.stringify(s));
  } catch {
    // ignore
  }
}

export function clearRaliSession() {
  try {
    localStorage.removeItem(KEY_RALI_STUDENT);
  } catch {
    // ignore
  }
}

// --- Salas criadas pelo professor neste navegador (guarda a chave de administração) ---

export function getTeacherRooms(): CtfStoredRoom[] {
  try {
    const raw = localStorage.getItem(KEY_ROOMS);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveTeacherRooms(rooms: CtfStoredRoom[]) {
  try {
    localStorage.setItem(KEY_ROOMS, JSON.stringify(rooms));
  } catch {
    // ignore
  }
}

/**
 * Consulta o servidor de tempos em tempos, com variação por aparelho: 40 celulares não batem juntos no Apps Script.
 * Pausa com a aba em segundo plano e atualiza na hora quando ela volta. Devolve a função que para.
 */
export function startPolling(fn: () => void, baseMs = 12_000, jitterMs = 6_000): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  const schedule = () => {
    timer = setTimeout(() => {
      if (stopped) return;
      if (document.visibilityState === 'visible') fn();
      schedule();
    }, baseMs + Math.random() * jitterMs);
  };
  const onVisible = () => {
    if (document.visibilityState === 'visible') fn();
  };
  document.addEventListener('visibilitychange', onVisible);
  schedule();
  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
    document.removeEventListener('visibilitychange', onVisible);
  };
}
