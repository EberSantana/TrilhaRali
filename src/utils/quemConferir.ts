/** Quem sou eu?: contas que o site faz igual ao servidor, para responder sem esperar a rede. */

/** Mesma conta do servidor (quemXp): cada dica além da primeira tira 20%, até sobrar 20%. */
export const xpComDicas = (cheio: number, usadas: number) => Math.max(1, Math.round(cheio * Math.max(0.2, 1 - (Math.max(1, usadas) - 1) * 0.2)));

/** Mesma normalização do servidor (norm no Apps Script). */
export const normQuem = (s: string) =>
  String(s ?? '')
    .toLowerCase()
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/;+$/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Resumo SHA-256 em hexadecimal de token|tag|resposta normalizada, igual ao quemResumo do servidor v39. */
export async function resumoQuem(token: string, tag: string, texto: string): Promise<string> {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${token}|${tag}|${normQuem(texto)}`));
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
}
