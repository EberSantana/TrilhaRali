import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { CTF_APPS_SCRIPT, REVISAO_SCRIPT, VERSAO_SCRIPT } from '../data/ctfAppsScript';
import { situacao } from './servidorVersao';

test('o script publicado devolve a mesma revisão que o site espera', () => {
  assert.match(REVISAO_SCRIPT, /^[0-9a-f]{8}$/);
  assert.ok(!CTF_APPS_SCRIPT.includes('__REVISAO__'));
  const ctx: Record<string, unknown> = { ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t: string) => ({ setMimeType: () => ({ t }) }) } };
  vm.createContext(ctx);
  vm.runInContext(CTF_APPS_SCRIPT, ctx);
  const r = (ctx.doGet as () => { t: string })();
  assert.deepEqual(JSON.parse(r.t), { ok: true, servico: 'Trilha Rali', versao: VERSAO_SCRIPT, revisao: REVISAO_SCRIPT });
});

test('situação: igual = ok; revisão diferente ou ausente = desatualizado; sem resposta', () => {
  assert.equal(situacao({ versao: VERSAO_SCRIPT, revisao: REVISAO_SCRIPT }), 'ok');
  assert.equal(situacao({ versao: VERSAO_SCRIPT, revisao: '00000000' }), 'desatualizado');
  assert.equal(situacao({ versao: VERSAO_SCRIPT }), 'desatualizado');
  assert.equal(situacao({ versao: 30, revisao: REVISAO_SCRIPT }), 'desatualizado');
  assert.equal(situacao(null), 'sem-resposta');
});

test('v38: a mesma gravação repetida com o mesmo rid só roda uma vez', () => {
  const guardado: Record<string, string> = {};
  let travas = 0;
  const ctx: Record<string, unknown> = {
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t: string) => ({ setMimeType: () => ({ t }) }) },
    CacheService: { getScriptCache: () => ({ get: (k: string) => guardado[k] ?? null, put: (k: string, v: string) => { guardado[k] = v; } }) },
    LockService: { getScriptLock: () => ({ waitLock: () => { travas++; }, releaseLock: () => {} }) },
  };
  vm.createContext(ctx);
  vm.runInContext(CTF_APPS_SCRIPT, ctx);
  let execucoes = 0;
  vm.runInContext('route = function (req) { return { n: ++__n, acao: req.action, rid: req.rid }; }; var __n = 0;', ctx);
  const post = (b: object) => JSON.parse((ctx.doPost as (e: unknown) => { t: string })({ postData: { contents: JSON.stringify(b) } }).t);
  const a = post({ action: 'submit', rid: 'abc12345xyz' });
  const b = post({ action: 'submit', rid: 'abc12345xyz' });
  const c = post({ action: 'submit', rid: 'outro123456' });
  execucoes = c.n;
  assert.deepEqual(a, b, 'a repetição devolve a resposta guardada');
  assert.equal(a.rid, undefined, 'o rid não chega às ações');
  assert.equal(execucoes, 2, 'só duas execuções reais para três chamadas');
  assert.equal(travas, 3);
});
