import test from 'node:test';
import assert from 'node:assert/strict';

const mem: Record<string, string> = {};
import { lerDesempenho, registrarResposta, situacao } from './meuDesempenho';
(globalThis as unknown as { localStorage: unknown }).localStorage = { getItem: (k: string) => mem[k] ?? null, setItem: (k: string, v: string) => { mem[k] = v; } };

test('registra erros e acertos por aluno e sala', () => {
  registrarResposta('T1', 'Ana', 'sql_1', false, 'SELECT');
  registrarResposta('T1', 'Ana', 'sql_1', false, 'select * ');
  registrarResposta('T1', 'Ana', 'sql_2', true, 'x');
  const d = lerDesempenho('T1', ' ana ');
  assert.deepEqual(d.err.sql_1, ['SELECT', 'select *']);
  assert.equal(situacao(d, 'sql_1'), 'err');
  assert.equal(situacao(d, 'sql_2'), 'ok');
  assert.equal(situacao(d, 'sql_3'), 'nao');
  assert.equal(situacao(d, 'sql_3', true), 'ok');
  assert.equal(situacao(lerDesempenho('T1', 'Bia'), 'sql_1'), 'nao');
});

test('guarda no máximo 3 respostas erradas, sem repetir', () => {
  ['a', 'b', 'a', 'c', 'd'].forEach((r) => registrarResposta('T2', 'Caio', 'q', false, r));
  assert.deepEqual(lerDesempenho('T2', 'Caio').err.q, ['a', 'c', 'd']);
});

test('ignora pergunta sem tag', () => {
  registrarResposta('T3', 'Davi', undefined, false, 'x');
  assert.deepEqual(lerDesempenho('T3', 'Davi'), { ok: {}, err: {} });
});
