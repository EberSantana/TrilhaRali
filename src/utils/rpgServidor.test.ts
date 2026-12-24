import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { CTF_APPS_SCRIPT } from '../data/ctfAppsScript';

// Executa o código real das salas do RPGBox (Apps Script) num simulador mínimo da planilha
const trecho = (de: string, ate: string) => CTF_APPS_SCRIPT.slice(CTF_APPS_SCRIPT.indexOf(de), CTF_APPS_SCRIPT.indexOf(ate));
type Row = Record<string, unknown> & { _row: number };

function servidor() {
  const sheets: Record<string, Row[]> = { RpgSalas: [], RpgEquipes: [], RpgVotos: [], DesvSalas: [], CtfSalas: [], Turmas: [], CtfAlunos: [], CtfCapturas: [], CtfErros: [], CtfMissoes: [], DesvDuplas: [], DesvRanking: [] };
  let n = 0;
  let t = 0;
  const ctx: Record<string, unknown> = {
    readRows: (nome: string) => sheets[nome].map((r) => ({ ...r })),
    appendObj: (nome: string, o: Record<string, unknown>) => sheets[nome].push({ ...o, _row: sheets[nome].length + 2 }),
    updateRow: (nome: string, row: number, o: Record<string, unknown>) => Object.assign(sheets[nome].find((r) => r._row === row)!, o),
    getSheet: (nome: string) => ({ deleteRow: (row: number) => { sheets[nome] = sheets[nome].filter((r) => r._row !== row); } }),
    memoLimpa: () => undefined,
    safeText: (v: string) => v,
    genToken: () => `R${String(++n).padStart(5, 'A')}`,
    randomFrom: () => `k${++t}`,
    TOKEN_CHARS: 'ABC',
    fail: (m: string) => { throw new Error(m); },
    tipoOut: () => 'ctf',
    isCruz: () => false,
    parseList: (v: unknown) => String(v || '').split(',').map((x) => x.trim()).filter(Boolean),
    requireBancoKey: (req: { chave?: string }) => { if (req.chave !== 'chave-banco') throw new Error('Chave do banco inválida.'); },
  };
  vm.createContext(ctx);
  vm.runInContext(trecho('function norm(s)', 'function randomFrom'), ctx);
  vm.runInContext(trecho('// ---------- RPGBox', '// ---------- Grande ranking da Cruzada'), ctx);
  const call = (fn: string, req: Record<string, unknown>) => JSON.parse(JSON.stringify((ctx[fn] as (r: unknown) => unknown)(req)));
  return { sheets, call };
}

const A = 'aparelho_equipe_a1';
const B = 'aparelho_equipe_b2';
const progresso = (o: Record<string, unknown> = {}) => ({ classe: 'batedor', andar: 2, vida: 7, vidaMax: 10, xp: 80, salas: 4, fase: 'portas', log: [], ...o });

test('cria a sala com aventura e modo; recusa aventura inexistente', () => {
  const s = servidor();
  const r = s.call('createRpgRoom', { nome: '2º A · Banco', campanha: 'sql', modo: 'equipes' });
  assert.equal(r.campanha, 'sql');
  assert.equal(r.modo, 'equipes');
  assert.ok(r.token && r.adminKey);
  assert.equal(s.call('rpgRanking', { token: r.token.toLowerCase() }).sala.nome, '2º A · Banco');
  assert.throws(() => s.call('createRpgRoom', { campanha: 'xadrez' }), /aventura/);
  assert.equal(s.call('createRpgRoom', { campanha: 'seg', modo: 'qualquer' }).modo, 'equipes');
});

test('equipes entram, salvam o progresso e aparecem no ranking por XP', () => {
  const s = servidor();
  const { token, adminKey } = s.call('createRpgRoom', { nome: 'Sala', campanha: 'redes', modo: 'equipes' });
  const e = s.call('rpgEntrar', { token, gid: A, nome: 'Os Roteadores', integrantes: 'Ana, Bia' });
  assert.equal(e.equipe.nome, 'Os Roteadores');
  assert.equal(e.sala.campanha, 'redes');
  s.call('rpgEntrar', { token, gid: B, nome: 'Pacotes' });
  assert.throws(() => s.call('rpgEntrar', { token, gid: 'aparelho_outro_c3', nome: 'os roteadores' }), /Já existe "Os Roteadores"/);
  s.call('rpgSalvar', { token, gid: A, progresso: progresso({ xp: 50 }) });
  s.call('rpgSalvar', { token, gid: B, progresso: progresso({ xp: 120, andar: 3 }) });
  const r = s.call('rpgRanking', { token }).ranking;
  assert.deepEqual(r.map((x: { nome: string }) => x.nome), ['Pacotes', 'Os Roteadores']);
  assert.equal(r[0].andar, 3);
  // vitória vem antes de XP
  s.call('rpgSalvar', { token, gid: A, progresso: progresso({ xp: 90, fase: 'fim', vitoria: true, fim: true }) });
  assert.equal(s.call('rpgRanking', { token }).ranking[0].nome, 'Os Roteadores');
  // o mesmo aparelho entrando de novo só atualiza o nome
  s.call('rpgEntrar', { token, gid: A, nome: 'Os Roteadores 2' });
  assert.equal(s.call('rpgProf', { token, adminKey }).equipes.length, 2);
});

test('limita os valores enviados e guarda os erros para o professor', () => {
  const s = servidor();
  const { token, adminKey } = s.call('createRpgRoom', { campanha: 'info' });
  s.call('rpgEntrar', { token, gid: A, nome: 'Equipe' });
  const log = [{ nome: 'Gremlin', enunciado: 'Quantos bits?', tipo: 'texto', erros: 2, errei: ['4', '2'], certo: '8', explica: '1 byte = 8 bits' }];
  s.call('rpgSalvar', { token, gid: A, progresso: progresso({ xp: 999999, vida: 50, vidaMax: 99, andar: 9, fase: 'hack', classe: 'deus', log }) });
  const r = s.call('rpgRanking', { token }).ranking[0];
  assert.deepEqual([r.xp, r.vidaMax, r.vida, r.andar, r.fase, r.erros], [5000, 20, 20, 4, 'andar', 2]);
  const p = s.call('rpgProf', { token, adminKey });
  assert.equal(p.equipes[0].log[0].certo, '8');
  assert.deepEqual(p.equipes[0].log[0].errei, ['4', '2']);
  assert.throws(() => s.call('rpgSalvar', { token, gid: B, progresso: progresso() }), /Entre na sala/);
  assert.throws(() => s.call('rpgProf', { token, adminKey: 'errada' }), /Chave de professor/);
});

test('votação da turma: abre, cada celular vota uma vez (pode trocar), fecha com a mais votada', () => {
  const s = servidor();
  const { token, adminKey } = s.call('createRpgRoom', { campanha: 'sql', modo: 'turma' });
  ['aparelho_aluno_1x', 'aparelho_aluno_2x', 'aparelho_aluno_3x'].forEach((g, i) => s.call('rpgEntrar', { token, gid: g, nome: `Aluno ${i + 1}` }));
  assert.equal(s.call('rpgEstado', { token, gid: 'aparelho_aluno_1x' }).votacao, null);
  assert.throws(() => s.call('rpgProf', { token, adminKey, op: 'abrirVoto', opcoes: ['só uma'] }), /2 opções/);
  const v = s.call('rpgProf', { token, adminKey, op: 'abrirVoto', pergunta: 'Qual porta?', opcoes: ['Porta A', 'Porta B'] }).votacao;
  assert.equal(v.aberta, true);
  s.call('rpgVotar', { token, gid: 'aparelho_aluno_1x', chave: v.chave, opcao: 0 });
  s.call('rpgVotar', { token, gid: 'aparelho_aluno_2x', chave: v.chave, opcao: 1 });
  s.call('rpgVotar', { token, gid: 'aparelho_aluno_3x', chave: v.chave, opcao: 1 });
  s.call('rpgVotar', { token, gid: 'aparelho_aluno_1x', chave: v.chave, opcao: 1 }); // trocou de ideia
  const est = s.call('rpgEstado', { token, gid: 'aparelho_aluno_1x' }).votacao;
  assert.deepEqual([est.contagem, est.total, est.meuVoto], [[0, 3], 3, 1]);
  assert.throws(() => s.call('rpgVotar', { token, gid: 'aparelho_aluno_1x', chave: v.chave, opcao: 5 }), /Opção inválida/);
  const f = s.call('rpgProf', { token, adminKey, op: 'fecharVoto' });
  assert.equal(f.vencedor, 1);
  assert.equal(f.votacao.aberta, false);
  assert.throws(() => s.call('rpgVotar', { token, gid: 'aparelho_aluno_2x', chave: v.chave, opcao: 0 }), /encerrada/);
  // nova votação começa zerada
  const v2 = s.call('rpgProf', { token, adminKey, op: 'abrirVoto', opcoes: ['A', 'B', 'C'] }).votacao;
  assert.notEqual(v2.chave, v.chave);
  assert.deepEqual(v2.contagem, [0, 0, 0]);
  assert.equal(s.call('rpgProf', { token, adminKey, op: 'fecharVoto' }).vencedor, null);
});

test('sala de equipes não tem votação; sala encerrada não recebe ninguém', () => {
  const s = servidor();
  const { token, adminKey } = s.call('createRpgRoom', { campanha: 'seg' });
  s.call('rpgEntrar', { token, gid: A, nome: 'Equipe' });
  assert.throws(() => s.call('rpgVotar', { token, gid: A, chave: 'x', opcao: 0 }), /não tem votação/);
  s.call('rpgProf', { token, adminKey, op: 'status', status: 'encerrada' });
  assert.throws(() => s.call('rpgEntrar', { token, gid: B, nome: 'Nova' }), /encerrada/);
  assert.throws(() => s.call('rpgSalvar', { token, gid: A, progresso: progresso() }), /encerrada/);
  assert.equal(s.call('rpgRanking', { token }).sala.status, 'encerrada');
  assert.throws(() => s.call('rpgEstado', { token: 'ZZZZZZ' }), /Sala não encontrada/);
});

test('lista as salas com a chave do banco e apaga de vez', () => {
  const s = servidor();
  const a = s.call('createRpgRoom', { nome: 'Sala 1', campanha: 'sql' });
  s.call('createRpgRoom', { nome: 'Sala 2', campanha: 'info', modo: 'turma' });
  s.call('rpgEntrar', { token: a.token, gid: A, nome: 'Equipe' });
  assert.throws(() => s.call('rpgSalasList', { chave: 'errada' }), /Chave do banco/);
  const l = s.call('rpgSalasList', { chave: 'chave-banco' }).salas;
  assert.deepEqual(l.map((x: { nome: string }) => x.nome), ['Sala 2', 'Sala 1']);
  assert.equal(l[1].equipes, 1);
  assert.equal(l[0].modo, 'turma');
  s.call('rpgApagar', { token: a.token, adminKey: a.adminKey });
  assert.equal(s.sheets.RpgEquipes.length, 0);
  assert.equal(s.call('rpgSalasList', { chave: 'chave-banco' }).salas.length, 1);
});

const turmaComAlunos = (s: ReturnType<typeof servidor>) => {
  s.sheets.Turmas.push({ id: 'T1', nome: '2º A', alunos: JSON.stringify([{ m: '1', n: 'Ana Souza' }, { m: '2', n: 'Bruno Lima' }, { m: '3', n: 'Caio Reis' }, { m: '4', n: 'Duda Melo' }]), _row: 2 });
};

test('sala ligada à turma: nomes da lista, sem repetir aluno em duas equipes, XP nas notas e na análise', () => {
  const s = servidor();
  turmaComAlunos(s);
  assert.throws(() => s.call('createRpgRoom', { campanha: 'sql', turma: 'T9' }), /Turma não encontrada/);
  const { token, turma } = s.call('createRpgRoom', { nome: 'Banco', campanha: 'sql', modo: 'equipes', turma: 'T1' });
  assert.equal(turma, 'T1');
  const previa = s.call('rpgRanking', { token });
  assert.equal(previa.sala.turma, true);
  assert.deepEqual(previa.turma.alunos, ['Ana Souza', 'Bruno Lima', 'Caio Reis', 'Duda Melo']);
  assert.throws(() => s.call('rpgEntrar', { token, gid: A, nome: 'Equipe 1', integrantes: 'Fulano' }), /nome na lista/);
  assert.throws(() => s.call('rpgEntrar', { token, gid: A, nome: 'Equipe 1', integrantes: '' }), /integrantes/);
  const e = s.call('rpgEntrar', { token, gid: A, nome: 'Equipe 1', integrantes: 'ana souza, BRUNO LIMA' });
  assert.equal(e.equipe.integrantes, 'Ana Souza, Bruno Lima');
  assert.throws(() => s.call('rpgEntrar', { token, gid: B, nome: 'Equipe 2', integrantes: 'Caio Reis, Ana Souza' }), /Ana Souza já está na equipe Equipe 1/);
  s.call('rpgEntrar', { token, gid: B, nome: 'Equipe 2', integrantes: ['Caio Reis'] });
  assert.deepEqual(s.call('rpgRanking', { token, gid: B }).turma.ocupados, ['Ana Souza', 'Bruno Lima']);
  s.call('rpgSalvar', { token, gid: A, progresso: progresso({ xp: 90, salas: 5, log: [{ nome: 'x', enunciado: 'y', tipo: 'sql', erros: 2, errei: [], certo: '', explica: '' }] }) });
  s.call('rpgSalvar', { token, gid: B, progresso: progresso({ xp: 40, salas: 2 }) });

  const notas = s.call('turmaNotas', { id: 'T1', chave: 'chave-banco' });
  const de = (n: string) => notas.alunos.find((a: { n: string }) => a.n === n);
  assert.equal(notas.salas, 1);
  assert.equal(de('Ana Souza').rpg, 90);
  assert.equal(de('Bruno Lima').total, 90);
  assert.equal(de('Caio Reis').rpg, 40);
  assert.equal(de('Duda Melo').total, 0);

  const an = s.call('turmaAnalise', { id: 'T1', chave: 'chave-banco' });
  assert.deepEqual(an.salas.map((x: { tipo: string; participantes: number }) => [x.tipo, x.participantes]), [['rpg', 2]]);
  const ana = an.alunos.find((a: { n: string }) => a.n === 'Ana Souza');
  assert.equal(ana.rpg, 90);
  assert.equal(ana.acertos, 5);
  assert.equal(ana.salas, 1);
});

test('turma no telão: aluno entra pelo nome da lista e recebe o XP do telão', () => {
  const s = servidor();
  turmaComAlunos(s);
  const { token } = s.call('createRpgRoom', { nome: 'Telão', campanha: 'info', modo: 'turma', turma: 'T1' });
  const telao = `telao_${token}`;
  s.call('rpgEntrar', { token, gid: telao, nome: 'Telão da turma' });
  const e = s.call('rpgEntrar', { token, gid: A, nome: 'duda melo' });
  assert.equal(e.equipe.nome, 'Duda Melo');
  assert.throws(() => s.call('rpgEntrar', { token, gid: B, nome: 'Duda Melo' }), /outro celular/);
  s.call('rpgEntrar', { token, gid: B, nome: 'Caio Reis' });
  s.call('rpgSalvar', { token, gid: telao, progresso: progresso({ xp: 150, salas: 6 }) });
  const notas = s.call('turmaNotas', { id: 'T1', chave: 'chave-banco' });
  const de = (n: string) => notas.alunos.find((a: { n: string }) => a.n === n);
  assert.equal(de('Duda Melo').rpg, 150);
  assert.equal(de('Caio Reis').rpg, 150);
  assert.equal(de('Ana Souza').rpg, 0);
  assert.equal(s.call('turmaAnalise', { id: 'T1', chave: 'chave-banco' }).salas[0].participantes, 2);
});
