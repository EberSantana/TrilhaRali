import test from 'node:test';
import assert from 'node:assert/strict';
import initSqlJs from 'sql.js';
import { BANCO_MASMORRA_SQL, CAMPANHAS, salaPorId } from './masmorra';
import { conferirResultado, conferirTexto, normalizarTexto, danoAposErro, ehSomenteLeitura, rolarD20, sortearPortas, xpDoDesafio, Tabela } from '../utils/masmorra';

const SQL = await initSqlJs();
function rodar(q: string): Tabela | null {
  const db = new SQL.Database();
  db.run(BANCO_MASMORRA_SQL);
  const r = db.exec(q);
  db.close();
  return r.length ? r[r.length - 1] : null;
}

test('cada andar aponta para salas que existem, e cada sala está em um andar só (todas as campanhas)', () => {
  const usadas = new Set<string>();
  for (const camp of CAMPANHAS) {
  assert.equal(camp.andares.length, 4, camp.id);
  assert.equal(camp.salas.filter((s) => s.tipo === 'chefe').length, 1, camp.id);
  for (const a of camp.andares) {
    for (const id of [...a.salas, a.guardiao]) {
      const s = salaPorId(id);
      assert.ok(s, id);
      assert.equal(s!.andar, a.n, id);
      assert.ok(!usadas.has(id), `repetida ${id}`);
      usadas.add(id);
    }
    assert.ok(a.salas.length >= 4, `andar ${a.n} precisa de salas para 2 escolhas`);
  }
  }
  assert.equal(usadas.size, CAMPANHAS.reduce((n, c) => n + c.salas.length, 0));
});

test('toda consulta-modelo roda no SQLite e devolve linhas; toda pergunta tem uma única opção certa', () => {
  for (const s of CAMPANHAS.flatMap((c) => c.salas))
    for (const d of s.desafios) {
      if (d.tipo === 'texto') {
        assert.ok(d.aceitas.length > 0, s.id);
        for (const a of d.aceitas) assert.ok(conferirTexto(a, d.aceitas).ok, `${s.id}: ${a}`);
        for (const c of d.comuns ?? []) {
          const r = conferirTexto(c.r, d.aceitas, d.comuns);
          assert.equal(r.ok, false, `${s.id}: erro comum aceito como certo: ${c.r}`);
          assert.equal(r.motivo, c.pq);
        }
      } else if (d.tipo === 'sql') {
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

test('resposta curta: tolera maiúsculas, espaços, acentos e "control"; explica erros comuns', () => {
  assert.equal(normalizarTexto(' Control + C '), 'ctrl+c');
  assert.equal(normalizarTexto('=Soma( A1 : A5 )'), '=soma(a1:a5)');
  assert.equal(normalizarTexto('Verificação em duas etapas.'), 'verificacaoemduasetapas');
  const soma = salaPorId('ib3-soma')!.desafios[0];
  if (soma.tipo !== 'texto') throw new Error('tipo');
  assert.ok(conferirTexto('=soma(a1:a5)', soma.aceitas).ok);
  assert.match(conferirTexto('=SOMA(A1;A5)', soma.aceitas, soma.comuns).motivo, /ponto e vírgula/);
  assert.match(conferirTexto('=MULT(A1:A5)', soma.aceitas, soma.comuns).motivo, /Releia o enunciado/);
  const salvar = salaPorId('ib3-ferreiro')!.desafios[0];
  if (salvar.tipo !== 'texto') throw new Error('tipo');
  assert.ok(conferirTexto('ctrl + b', salvar.aceitas).ok && conferirTexto('CTRL+S', salvar.aceitas).ok);
});

test('Redes e Segurança: respostas com variações comuns de escrita', () => {
  const t = (id: string, r: string, i = 0) => {
    const d = salaPorId(id)!.desafios[i];
    if (d.tipo !== 'texto') throw new Error(id);
    return conferirTexto(r, d.aceitas, d.comuns);
  };
  assert.ok(t('rd4-ipconfig', 'IPCONFIG /ALL').ok);
  assert.ok(t('rd-chefe-hidra', 'Gateway Padrão', 2).ok);
  assert.ok(t('rd1-distancia', '100 metros').ok);
  assert.match(t('rd3-hosts', '256').motivo, /broadcast/);
  assert.ok(t('sg1-guardiao', 'regra 3-2-1').ok);
  assert.ok(t('sg4-lgpd', 'Lei 13.709').ok && t('sg4-lgpd', '13709/2018').ok);
  assert.match(t('sg4-lgpd', '12.965').motivo, /Marco Civil/);
  assert.match(t('sg3-cesar', 'XYZ').motivo, /para trás/);
  assert.ok(t('sg-chefe-ransomware', 'anpd', 2).ok);
});

test('O Arquivo do Arquiteto: respostas SQL conferidas à mão, e as 8 campanhas com ids e textos curtos únicos', () => {
  const v = (id: string, i = 0) => {
    const d = salaPorId(id)!.desafios[i];
    return d.tipo === 'sql' ? rodar(d.ref)!.values : [];
  };
  assert.deepEqual(v('bd4-distinct').flat().sort(), ['Arqueiro', 'Clérigo', 'Guerreiro', 'Ladino', 'Mago']);
  assert.deepEqual(v('bd-chefe-quimera', 0).flat(), ['Bento', 'Elis', 'Gaia', 'Íris']);
  assert.deepEqual(v('bd-chefe-quimera', 1).flat(), ['Íris']);
  assert.deepEqual(CAMPANHAS.map((c) => c.id), ['sql', 'bd2', 'info', 'win', 'linux', 'redes', 'seg', 'sites']);
  assert.ok(CAMPANHAS.find((c) => c.id === 'bd2')!.tabelas?.length);
  assert.equal(new Set(CAMPANHAS.map((c) => c.titulo)).size, CAMPANHAS.length);
  // nenhuma resposta aceita vira texto vazio depois de normalizada (ex.: "..")
  for (const s of CAMPANHAS.flatMap((c) => c.salas))
    for (const d of s.desafios) if (d.tipo === 'texto') for (const a of [...d.aceitas, ...(d.comuns ?? []).map((c) => c.r)]) assert.ok(normalizarTexto(a), `${s.id}: ${a}`);
});
