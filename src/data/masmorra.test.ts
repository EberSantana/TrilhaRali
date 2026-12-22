import test from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { ANDARES, BANCO_MASMORRA_SQL, SALAS, salaPorId } from './masmorra';
import { conferirResultado, danoAposErro, ehSomenteLeitura, rolarD20, sortearPortas, xpDoDesafio, Tabela } from '../utils/masmorra';

const SQL = await initSqlJs();
function rodar(q: string): Tabela | null {
  const db = new SQL.Database();
  db.run(BANCO_MASMORRA_SQL);
  const r = db.exec(q);
  db.close();
  return r.length ? r[r.length - 1] : null;
}

test('cada andar aponta para salas que existem, e cada sala está em um andar só', () => {
  const usadas = new Set<string>();
  for (const a of ANDARES) {
    for (const id of [...a.salas, a.guardiao]) {
      const s = salaPorId(id);
      assert.ok(s, id);
      assert.equal(s!.andar, a.n, id);
      assert.ok(!usadas.has(id), `repetida ${id}`);
      usadas.add(id);
    }
    assert.ok(a.salas.length >= 4, `andar ${a.n} precisa de salas para 2 escolhas`);
  }
  assert.equal(usadas.size, SALAS.length);
});

test('toda consulta-modelo roda no SQLite e devolve linhas; toda pergunta tem uma única opção certa', () => {
  for (const s of SALAS)
    for (const d of s.desafios) {
      if (d.tipo === 'sql') {
        const r = rodar(d.ref);
        assert.ok(r && r.values.length > 0, `${s.id} sem resultado`);
        assert.ok(ehSomenteLeitura(d.ref), s.id);
        assert.equal(conferirResultado(r, r!, d.ordem).ok, true);
      } else {
        assert.equal(d.opcoes.filter((o) => o.ok).length, 1, s.id);
        assert.ok(d.opcoes.every((o) => o.pq.length > 10), s.id);
      }
    }
});

test('respostas esperadas da campanha (conferidas à mão)', () => {
  const v = (id: string, i = 0) => {
    const d = salaPorId(id)!.desafios[i];
    return d.tipo === 'sql' ? rodar(d.ref)!.values : [];
  };
  assert.deepEqual(v('g1-esqueleto').flat(), ['Bento', 'Elis']);
  assert.deepEqual(v('c2-ogro'), [[1620]]);
  assert.deepEqual(v('c5-bau'), [['Guerreiro', 3]]);
  assert.deepEqual(v('b3-zumbi').flat(), ['Poção de Vida', 'Pergaminho do JOIN', 'Corda Élfica']);
  assert.deepEqual(v('chefe-dragao', 0), [['Dragão do Esquema']]);
  assert.deepEqual(v('chefe-dragao', 1), [['Círculo Arcano', 850], ['Sombras do Vale', 305], ['Ordem da Aurora', 150], ['Guarda de Pedra', 135]]);
  assert.equal(v('d3-lich').length, 10);
  assert.equal(v('d1-basilisco').length, 9);
});

test('aceita outras consultas corretas (apelidos, NOT IN, ordem de linhas diferente)', () => {
  const dr = salaPorId('chefe-dragao')!.desafios[0];
  assert.equal(dr.tipo, 'sql');
  if (dr.tipo !== 'sql') return;
  const ref = rodar(dr.ref)!;
  assert.ok(conferirResultado(rodar('SELECT nome AS proibido FROM monstros WHERE id NOT IN (SELECT monstro_id FROM missoes);'), ref).ok);
  const g1 = salaPorId('g1-esqueleto')!.desafios[0];
  if (g1.tipo !== 'sql') return;
  assert.ok(conferirResultado(rodar("SELECT nome FROM herois WHERE classe='Mago' ORDER BY nome DESC;"), rodar(g1.ref)!).ok);
});

test('explica o erro sem entregar a resposta', () => {
  const esp = rodar("SELECT nome, nivel FROM monstros WHERE andar = 1;")!;
  assert.match(conferirResultado(rodar('SELECT nome FROM monstros WHERE andar = 1;'), esp).motivo, /1 coluna, mas a resposta tem 2/);
  assert.match(conferirResultado(rodar('SELECT nome, nivel FROM monstros;'), esp).motivo, /12 linhas.*Sobrou/);
  assert.match(conferirResultado(rodar('SELECT nivel, nome FROM monstros WHERE andar = 1;'), esp).motivo, /outra ordem/);
  assert.match(conferirResultado(rodar('SELECT nome, vida FROM monstros WHERE andar = 1;'), esp).motivo, /alguns valores não/);
  const ord = rodar('SELECT nome, ouro FROM herois ORDER BY ouro DESC;')!;
  assert.match(conferirResultado(rodar('SELECT nome, ouro FROM herois ORDER BY ouro;'), ord, true).motivo, /ordem não/);
  assert.match(conferirResultado(null, esp).motivo, /nenhuma tabela/);
});

test('dado, portas, dano e XP', () => {
  assert.equal(rolarD20(() => 0), 1);
  assert.equal(rolarD20(() => 0.999), 20);
  assert.equal(danoAposErro(2, 14), 2);
  assert.equal(danoAposErro(2, 15), 0);
  const p = sortearPortas(['a', 'b', 'c'], ['b'], () => 0.5);
  assert.equal(p.length, 2);
  assert.ok(!p.includes('b'));
  assert.deepEqual(sortearPortas(['a', 'b'], ['a']), ['b']);
  assert.deepEqual([xpDoDesafio(20, 0), xpDoDesafio(20, 1), xpDoDesafio(20, 3)], [20, 10, 5]);
  assert.equal(ehSomenteLeitura("SELECT 'drop' FROM herois"), true);
  assert.equal(ehSomenteLeitura('DELETE FROM herois'), false);
});
