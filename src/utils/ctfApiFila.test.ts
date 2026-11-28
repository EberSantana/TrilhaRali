import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ctfCall, _setEsperaCtf, _setPrazoCtf } from './ctfApi';

const resp = (o: unknown) => ({ json: async () => o }) as Response;

test('repete quando o servidor está ocupado e depois entra', async () => {
  _setEsperaCtf(async () => {});
  let n = 0;
  (globalThis as any).fetch = async () => resp(++n < 3 ? { error: 'Erro no servidor: Exception: Could not obtain lock after 25 seconds.' } : { ok: true });
  assert.deepEqual(await ctfCall('submit', {}, 'https://x/exec'), { ok: true });
  assert.equal(n, 3);
});

test('não repete erro de regra (ex.: sala encerrada)', async () => {
  _setEsperaCtf(async () => {});
  let n = 0;
  (globalThis as any).fetch = async () => { n++; return resp({ error: 'Sala encerrada.' }); };
  await assert.rejects(() => ctfCall('join', {}, 'https://x/exec'), /Sala encerrada/);
  assert.equal(n, 1);
});

test('queda de rede repete também as gravações, sempre com o mesmo rid', async () => {
  _setEsperaCtf(async () => {});
  const rids: string[] = [];
  let n = 0;
  (globalThis as any).fetch = async (_u: string, o: RequestInit) => {
    rids.push(JSON.parse(String(o.body)).rid);
    if (++n < 3) throw new Error('off');
    return resp({ ok: true });
  };
  assert.deepEqual(await ctfCall('submit', {}, 'https://x/exec'), { ok: true });
  assert.equal(n, 3);
  assert.ok(rids[0] && rids.every((r) => r === rids[0]), 'o rid não muda entre as tentativas');
  n = 0;
  (globalThis as any).fetch = async () => { n++; throw new Error('off'); };
  await assert.rejects(() => ctfCall('state', {}, 'https://x/exec'), /Sem conexão/);
  assert.equal(n, 5);
});

test('chamada pendurada é cancelada no prazo e repetida', async () => {
  _setEsperaCtf(async () => {});
  _setPrazoCtf(30);
  let n = 0;
  (globalThis as any).fetch = (_u: string, o: RequestInit) => {
    n++;
    if (n === 1) return new Promise((_r, rej) => o.signal!.addEventListener('abort', () => rej(new Error('abort'))));
    return Promise.resolve(resp({ ok: true }));
  };
  assert.deepEqual(await ctfCall('quemDica', {}, 'https://x/exec'), { ok: true });
  assert.equal(n, 2);
  n = 0;
  (globalThis as any).fetch = (_u: string, o: RequestInit) => { n++; return new Promise((_r, rej) => o.signal!.addEventListener('abort', () => rej(new Error('abort')))); };
  await assert.rejects(() => ctfCall('state', {}, 'https://x/exec'), /demorou demais/);
  assert.equal(n, 5);
  _setPrazoCtf(15000);
});

test('desiste depois de várias tentativas com mensagem amigável', async () => {
  _setEsperaCtf(async () => {});
  (globalThis as any).fetch = async () => resp({ error: 'Erro no servidor: Exception: Lock timeout' });
  await assert.rejects(() => ctfCall('submit', {}, 'https://x/exec'), /servidor está cheio/);
});

test('reconhece a mensagem de bloqueio em português do Apps Script', async () => {
  _setEsperaCtf(async () => {});
  let n = 0;
  (globalThis as any).fetch = async () => resp(++n < 2 ? { error: 'Erro no servidor: Exception: Tempo limite do bloqueio: outro processo manteve o bloqueio por muito tempo.' } : { ok: true });
  assert.deepEqual(await ctfCall('join', {}, 'https://x/exec'), { ok: true });
  assert.equal(n, 2);
});
