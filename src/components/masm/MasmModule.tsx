import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RpgProgresso } from '../../types/rpg';
import { criarEnvioProgresso } from '../../utils/rpgSala';
import { registrarXpJogo } from '../../utils/xpHub';
import { VotacaoRemota } from './VotacaoRemota';
import {
  Castle, Crown, Database, Dices, DoorClosed, DoorOpen, FlaskConical, Gem, Heart, Lightbulb, Monitor, Play,
  RotateCcw, Skull, Smartphone, Swords, Timer, Trophy, Volume2, VolumeX,
} from 'lucide-react';
import type { SqlJsStatic } from 'sql.js';
import { loadSqlJs } from '../ctf/SqlConsole';
import {
  Andar, BANCO_MASMORRA_SQL, CAMPANHAS, CLASSES, Campanha, Classe, Desafio, RECOMPENSAS_BAU, Sala, TipoSala, campanhaPorId, salaPorId,
} from '../../data/masmorra';
import { Tabela, conferirResultado, conferirTexto, danoAposErro, ehSomenteLeitura, rolarD20, sortearPortas, xpDoDesafio, ESQUIVA } from '../../utils/masmorra';

/* ------------------------------------------------------------------ estado salvo */
type Modo = 'aparelho' | 'telao';
type Fase = 'inicio' | 'andar' | 'portas' | 'sala' | 'vitoriaSala' | 'fim';

interface Registro {
  sala: string;
  nome: string;
  enunciado: string;
  tipo: 'sql' | 'mc' | 'texto';
  erros: number;
  /** últimas respostas erradas (consulta ou opção) */
  errei: string[];
  certo: string;
  explica: string;
  revelado?: boolean;
}

interface Estado {
  v: 1;
  /** campanha em jogo (salvamentos antigos, sem este campo, são da campanha SQL) */
  campanha?: Campanha['id'];
  equipe: string;
  classe: Classe['id'];
  modo: Modo;
  vida: number;
  vidaMax: number;
  dicas: number;
  pocoes: number;
  xp: number;
  andar: number; // índice em ANDARES
  passos: number; // escolhas feitas no andar (2 = hora do guardião)
  visitadas: string[];
  portas: string[];
  sala: string | null;
  desafio: number;
  erros: number; // ataques errados no desafio atual
  errei: string[];
  dicaVista: boolean;
  fase: Fase;
  log: Registro[];
  premio: string;
  inicio: number;
  fim: number | null;
  vitoria: boolean;
  salasVencidas: number;
}

const CHAVE = 'rali_masmorra_v1';
const XP_BASE: Record<TipoSala, number> = { monstro: 10, armadilha: 8, bau: 8, guardiao: 20, chefe: 30 };

function novoEstado(campanha: Campanha['id'], equipe: string, classe: Classe['id'], modo: Modo): Estado {
  const vidaMax = classe === 'guardiao' ? 13 : 10;
  return {
    v: 1, campanha, equipe: equipe.trim() || 'Equipe sem nome', classe, modo, vida: vidaMax, vidaMax, dicas: classe === 'arcanista' ? 5 : 3, pocoes: 1, xp: 0,
    andar: 0, passos: 0, visitadas: [], portas: [], sala: null, desafio: 0, erros: 0, errei: [], dicaVista: false, fase: 'andar', log: [],
    premio: '', inicio: Date.now(), fim: null, vitoria: false, salasVencidas: 0,
  };
}
function lerSalvo(chave = CHAVE): Estado | null {
  try {
    const e = JSON.parse(localStorage.getItem(chave) || 'null');
    return e && e.v === 1 && e.fase ? (e as Estado) : null;
  } catch {
    return null;
  }
}
function salvar(e: Estado | null, chave = CHAVE) {
  try {
    if (e) localStorage.setItem(chave, JSON.stringify(e));
    else localStorage.removeItem(chave);
  } catch {
    /* modo privado */
  }
}

/* ------------------------------------------------------------------ narração por voz */
function falar(texto: string, ligado: boolean) {
  if (!ligado || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto.replace(/\*\*/g, ''));
    u.lang = 'pt-BR';
    u.rate = 1.02;
    const voz = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('pt'));
    if (voz) u.voice = voz;
    window.speechSynthesis.speak(u);
  } catch {
    /* sem voz no aparelho */
  }
}

/* ------------------------------------------------------------------ pequenos componentes */
const Negrito: React.FC<{ t: string }> = ({ t }) => (
  <>{t.split(/(\*\*[^*]+\*\*)/).map((p, i) => (p.startsWith('**') ? <strong key={i} className="text-white">{p.slice(2, -2)}</strong> : <React.Fragment key={i}>{p}</React.Fragment>))}</>
);

const ICONE_SALA: Record<TipoSala, React.ReactNode> = {
  monstro: <Skull className="h-full w-full" />,
  armadilha: <Swords className="h-full w-full" />,
  bau: <Gem className="h-full w-full" />,
  guardiao: <Castle className="h-full w-full" />,
  chefe: <Crown className="h-full w-full" />,
};
const COR_SALA: Record<TipoSala, string> = { monstro: '#E11D48', armadilha: '#EA580C', bau: '#CA8A04', guardiao: '#7C3AED', chefe: '#B91C1C' };
const NOME_TIPO: Record<TipoSala, string> = { monstro: 'Monstro', armadilha: 'Armadilha', bau: 'Baú', guardiao: 'Guardião do andar', chefe: 'Chefe final' };

const Coracoes: React.FC<{ vida: number; max: number }> = ({ vida, max }) => (
  <span className="flex flex-wrap items-center gap-0.5" aria-label={`${vida} de ${max} corações`}>
    {Array.from({ length: max }, (_, i) => (
      <Heart key={i} className={`h-4 w-4 sm:h-5 sm:w-5 ${i < vida ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}`} aria-hidden />
    ))}
  </span>
);

/** Dado de 20 lados que "rola" por um instante antes de mostrar o número. */
const D20: React.FC<{ valor: number; legenda: string; alvo?: number }> = ({ valor, legenda, alvo }) => {
  const [mostra, setMostra] = useState<number | null>(null);
  useEffect(() => {
    let n = 0;
    setMostra(null);
    const t = setInterval(() => {
      n++;
      if (n >= 10) {
        clearInterval(t);
        setMostra(valor);
      } else setMostra(1 + Math.floor(Math.random() * 20));
    }, 70);
    return () => clearInterval(t);
  }, [valor]);
  const fim = mostra === valor;
  const bom = alvo == null ? valor >= 12 : valor >= alvo;
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-950/70 px-4 py-3" role="status" aria-live="polite">
      <span
        className={`grid h-14 w-14 shrink-0 place-items-center text-2xl font-black text-white transition ${fim ? (bom ? 'bg-emerald-600' : 'bg-rose-600') : 'bg-slate-700'}`}
        style={{ clipPath: 'polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%)' }}
        aria-hidden
      >
        {mostra ?? '?'}
      </span>
      <span className="text-sm leading-snug text-slate-300">
        <span className="flex items-center gap-1 font-bold text-white"><Dices className="h-4 w-4" aria-hidden /> d20: {fim ? valor : '…'}</span>
        {fim ? legenda : 'Rolando o dado...'}
      </span>
    </div>
  );
};

/** Contagem regressiva da votação no telão (o professor clica na opção mais votada). */
const Votacao: React.FC<{ segundos?: number; chave: string }> = ({ segundos = 20, chave }) => {
  const [s, setS] = useState(segundos);
  useEffect(() => {
    setS(segundos);
    const t = setInterval(() => setS((x) => (x > 0 ? x - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [chave, segundos]);
  return (
    <div className="flex items-center justify-center gap-2 rounded-xl bg-amber-500/15 px-3 py-2 text-base font-black text-amber-300" role="timer">
      <Timer className="h-5 w-5" aria-hidden />
      {s > 0 ? `Turma, votem! ${s}s` : 'Tempo! Professor, clique na opção mais votada.'}
    </div>
  );
};

/* ------------------------------------------------------------------ console de batalha (SQL) */
const ConsoleBatalha: React.FC<{
  sqlJs: SqlJsStatic | null;
  falhou: boolean;
  onAtacar: (consulta: string, resultado: Tabela | null) => void;
  telao: boolean;
  bloqueado: boolean;
}> = ({ sqlJs, falhou, onAtacar, telao, bloqueado }) => {
  const [q, setQ] = useState('');
  const [res, setRes] = useState<Tabela | null>(null);
  const [erro, setErro] = useState('');
  const executar = (): Tabela | null | 'erro' => {
    if (!sqlJs) return 'erro';
    if (!ehSomenteLeitura(q)) {
      setErro('No console de batalha só valem consultas (SELECT). Comandos que alteram o banco não contam aqui.');
      setRes(null);
      return 'erro';
    }
    const db = new sqlJs.Database();
    try {
      db.run(BANCO_MASMORRA_SQL);
      const r = db.exec(q);
      const t = r.length ? { columns: r[r.length - 1].columns, values: r[r.length - 1].values } : null;
      setErro('');
      setRes(t);
      return t;
    } catch (e) {
      setErro(`O SQLite respondeu: ${(e as Error).message}`);
      setRes(null);
      return 'erro';
    } finally {
      db.close();
    }
  };
  const testar = () => void executar();
  const atacar = () => {
    const t = executar();
    if (t === 'erro') return;
    onAtacar(q, t);
  };
  if (falhou) return <p className="rounded-xl bg-rose-950/60 p-3 text-sm text-rose-200">Não foi possível carregar o SQLite neste navegador. Recarregue a página.</p>;
  return (
    <div className="space-y-3">
      <label className="block">
        <span className="mb-1 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-400"><Database className="h-3.5 w-3.5" /> Console de batalha (SQLite)</span>
        <textarea
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); testar(); }
          }}
          rows={telao ? 4 : 3}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder="SELECT ... FROM ... ;"
          className={`w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-emerald-200 outline-none focus:border-emerald-500 ${telao ? 'text-xl' : 'text-[15px]'}`}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={testar} disabled={!sqlJs || !q.trim()} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-100 hover:bg-slate-700 disabled:opacity-40">
          <Play className="h-4 w-4" /> Testar (sem custo)
        </button>
        <button type="button" onClick={atacar} disabled={!sqlJs || !q.trim() || bloqueado} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-black text-white hover:bg-rose-500 disabled:opacity-40 sm:flex-none">
          <Swords className="h-4 w-4" /> Atacar
        </button>
        {!sqlJs && <span className="self-center text-xs text-slate-400">Carregando o SQLite…</span>}
      </div>
      {erro && <p className="rounded-xl bg-rose-950/60 p-3 font-mono text-sm text-rose-200">{erro}</p>}
      {res && (
        <div className="max-h-64 overflow-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-slate-900 text-xs uppercase text-slate-400">
              <tr>{res.columns.map((c, i) => <th key={i} className="px-3 py-2">{c}</th>)}</tr>
            </thead>
            <tbody>
              {res.values.slice(0, 50).map((r, i) => (
                <tr key={i} className="border-t border-slate-800">
                  {r.map((v, j) => <td key={j} className="px-3 py-1.5 font-mono text-slate-200">{v === null ? <i className="text-slate-500">NULL</i> : String(v)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="bg-slate-900 px-3 py-1 text-xs text-slate-400">{res.values.length} linha(s)</p>
        </div>
      )}
      {res === null && !erro && q.trim() && <p className="text-xs text-slate-500">Dica: “Testar” mostra o resultado sem gastar vida. Só o “Atacar” vale contra o monstro.</p>}
    </div>
  );
};

/* ------------------------------------------------------------------ módulo */
/** Jogo ligado a uma sala do professor: a aventura vem da sala e o progresso vai para o painel e o ranking. */
export interface SalaRpgJogo {
  token: string;
  gid: string;
  /** nome da sala (aparece no HUB) */
  nome: string;
  campanha: Campanha['id'];
  equipe: string;
  /** telão do professor no modo turma: abre e fecha as votações dos celulares */
  telao?: { adminKey: string };
}

/** Progresso resumido que vai para o servidor (o mesmo que o professor vê no painel). */
function progressoDe(e: Estado): RpgProgresso {
  return {
    classe: e.classe, andar: e.andar + 1, vida: e.vida, vidaMax: e.vidaMax, xp: e.xp, salas: e.salasVencidas, fase: e.fase,
    vitoria: e.fase === 'fim' && e.vitoria, fim: e.fase === 'fim',
    log: e.log.map((r) => ({ nome: r.nome, enunciado: r.enunciado, tipo: r.tipo, erros: r.erros, errei: r.errei, certo: r.certo, explica: r.explica, revelado: r.revelado })),
  };
}

export const MasmModule: React.FC<{ sala?: SalaRpgJogo }> = ({ sala: salaRpg }) => {
  const chaveSalvo = salaRpg ? `${CHAVE}:${salaRpg.token}` : CHAVE;
  const [e, setE] = useState<Estado | null>(() => {
    const x = lerSalvo(chaveSalvo);
    return x && salaRpg && campanhaPorId(x.campanha).id !== salaRpg.campanha ? null : x;
  });
  const [erroSala, setErroSala] = useState('');
  const envio = useMemo(() => (salaRpg ? criarEnvioProgresso(salaRpg.token, salaRpg.gid, setErroSala) : null), [salaRpg]);
  useEffect(() => () => envio?.parar(), [envio]);
  useEffect(() => {
    if (!envio || !e) return;
    envio.agendar(progressoDe(e), e.fase === 'fim');
    if (e.fase === 'fim' && salaRpg) registrarXpJogo(salaRpg.token, { tipo: 'rpg', sala: salaRpg.nome, xp: e.xp, acertos: e.salasVencidas });
  }, [e, envio, salaRpg]);
  const [narrar, setNarrar] = useState(false);
  const [sqlJs, setSqlJs] = useState<SqlJsStatic | null>(null);
  const [sqlFalhou, setSqlFalhou] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; texto: string; d20?: number; dano?: number } | null>(null);
  const [mcEscolha, setMcEscolha] = useState<number | null>(null);
  const [verBanco, setVerBanco] = useState(false);
  const [solucao, setSolucao] = useState(false);
  const topo = useRef<HTMLDivElement>(null);

  useEffect(() => salvar(e, chaveSalvo), [e, chaveSalvo]);
  useEffect(() => {
    loadSqlJs().then(setSqlJs).catch(() => setSqlFalhou(true));
  }, []);

  const sala: Sala | undefined = e?.sala ? salaPorId(e.sala) : undefined;
  const desafio: Desafio | undefined = sala?.desafios[e?.desafio ?? 0];
  const C = campanhaPorId(e?.campanha);
  const andar: Andar | undefined = e ? C.andares[e.andar] : undefined;
  const telao = e?.modo === 'telao';

  const mudar = useCallback((f: (x: Estado) => Estado) => setE((x) => (x ? f(x) : x)), []);
  const rolarTopo = () => topo.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // narração ao entrar em cada momento
  const ultimaFala = useRef('');
  useEffect(() => {
    if (!e) return;
    let t = '';
    if (e.fase === 'andar' && andar) t = `Andar ${andar.n}: ${andar.nome}. ${andar.intro}`;
    if (e.fase === 'sala' && sala && e.desafio === 0 && e.erros === 0) t = `${sala.nome}. ${sala.intro}`;
    if (e.fase === 'vitoriaSala' && sala) t = `${sala.vitoria} ${e.premio}`;
    if (e.fase === 'fim') t = e.vitoria ? C.vitoria : 'A equipe caiu. Mas todo herói pode tentar de novo.';
    if (t && t !== ultimaFala.current) {
      ultimaFala.current = t;
      falar(t, narrar);
    }
  }, [e, andar, sala, narrar, C]);

  /* ---------- ações ---------- */
  const irParaPortas = () => {
    mudar((x) => {
      const a = campanhaPorId(x.campanha).andares[x.andar];
      if (x.passos >= 2) return { ...x, fase: 'portas', portas: [a.guardiao] };
      return { ...x, fase: 'portas', portas: sortearPortas(a.salas, x.visitadas) };
    });
    rolarTopo();
  };
  const entrar = (id: string) => {
    setFeedback(null);
    setMcEscolha(null);
    setSolucao(false);
    mudar((x) => ({ ...x, sala: id, desafio: 0, erros: 0, errei: [], dicaVista: false, fase: 'sala', visitadas: [...x.visitadas, id] }));
    rolarTopo();
  };

  const registrar = (x: Estado, s: Sala, d: Desafio, revelado = false): Registro[] => {
    if (x.erros === 0 && !revelado) return x.log;
    const certo = d.tipo === 'sql' ? d.ref : d.tipo === 'texto' ? d.aceitas[0] : d.opcoes.find((o) => o.ok)!.t;
    return [...x.log, { sala: s.id, nome: s.nome, enunciado: d.enunciado, tipo: d.tipo, erros: x.erros, errei: x.errei.slice(-3), certo, explica: d.explica, revelado }];
  };

  /** desafio vencido (ou revelado): passa para o próximo desafio da sala ou para a vitória da sala */
  const vencerDesafio = (revelado = false, semXp = revelado) => {
    if (!e || !sala || !desafio) return;
    const ganho = semXp ? 0 : xpDoDesafio(XP_BASE[sala.tipo], e.erros);
    const log = registrar(e, sala, desafio, revelado);
    const prox = e.desafio + 1;
    if (prox < sala.desafios.length) {
      setE({ ...e, xp: e.xp + ganho, log, desafio: prox, erros: 0, errei: [], dicaVista: false });
      setFeedback({ ok: true, texto: semXp ? `Vocês aprenderam com o erro. O ${sala.nome} ainda resiste: próxima prova!` : `Golpe certeiro! +${ganho} XP. O ${sala.nome} ainda resiste: próxima prova!` });
      setMcEscolha(null);
      return;
    }
    // sala vencida: dado do tesouro
    const d20 = rolarD20();
    let { pocoes, dicas, vida } = e;
    let xp = e.xp + ganho;
    let premio = '';
    if (sala.tipo === 'bau') {
      const r = [...RECOMPENSAS_BAU].reverse().find((p) => d20 >= p.min)!;
      premio = `No baú: ${r.t}.`;
      if (r.efeito === 'xp') xp += r.v;
      if (r.efeito === 'pocao') pocoes += 1;
      if (r.efeito === 'dica') dicas += 1;
      if (r.efeito === 'lendario') { pocoes += 1; dicas += 1; }
    } else if (d20 === 20) {
      pocoes += 1;
      premio = 'Acerto crítico! O monstro deixou cair uma Poção de Vida.';
    } else if (d20 >= 12) {
      xp += 5;
      premio = 'Vocês encontram algumas moedas: +5 XP.';
    } else premio = 'Nada de tesouro desta vez.';
    if ((sala.tipo === 'guardiao' || sala.tipo === 'chefe') && e.classe === 'curandeiro') {
      vida = Math.min(e.vidaMax, vida + 2);
      premio += ' O Curandeiro recupera 2 corações.';
    }
    setE({ ...e, xp, pocoes, dicas, vida, log, fase: 'vitoriaSala', premio: `${premio}|${d20}`, salasVencidas: e.salasVencidas + 1, erros: 0, errei: [] });
    setFeedback(null);
    rolarTopo();
  };

  const errar = (resposta: string, motivo: string) => {
    if (!e || !sala) return;
    const d20 = rolarD20();
    const dano = danoAposErro(sala.dano, d20);
    const vida = Math.max(0, e.vida - dano);
    const errei = resposta ? [...e.errei.filter((r) => r !== resposta), resposta] : e.errei;
    const prox = { ...e, vida, erros: e.erros + 1, errei };
    setFeedback({ ok: false, texto: motivo, d20, dano });
    if (vida <= 0) {
      const log = desafio ? registrar(prox, sala, desafio) : prox.log;
      setE({ ...prox, log, fase: 'fim', vitoria: false, fim: Date.now() });
      rolarTopo();
    } else setE(prox);
  };

  const atacarSql = (consulta: string, res: Tabela | null) => {
    if (!desafio || desafio.tipo !== 'sql' || !sqlJs) return;
    const db = new sqlJs.Database();
    let esp: Tabela | null = null;
    try {
      db.run(BANCO_MASMORRA_SQL);
      const r = db.exec(desafio.ref);
      esp = r.length ? r[r.length - 1] : null;
    } finally {
      db.close();
    }
    const c = conferirResultado(res, esp!, desafio.ordem);
    if (c.ok) vencerDesafio();
    else errar(consulta.trim().replace(/\s+/g, ' '), c.motivo);
  };

  const responderTexto = (r: string) => {
    if (!desafio || desafio.tipo !== 'texto') return;
    const c = conferirTexto(r, desafio.aceitas, desafio.comuns);
    if (c.ok) vencerDesafio();
    else errar(r.trim(), c.motivo);
  };

  const responderMc = (i: number) => {
    if (!desafio || desafio.tipo !== 'mc' || mcEscolha !== null) return;
    setMcEscolha(i);
    const o = desafio.opcoes[i];
    if (o.ok) {
      setFeedback({ ok: true, texto: o.pq });
    } else errar(o.t, `${o.pq}`);
  };

  const usarDica = () => mudar((x) => (x.dicas > 0 && !x.dicaVista ? { ...x, dicas: x.dicas - 1, dicaVista: true } : x));
  const usarPocao = () => mudar((x) => (x.pocoes > 0 && x.vida < x.vidaMax ? { ...x, pocoes: x.pocoes - 1, vida: Math.min(x.vidaMax, x.vida + 3) } : x));

  const continuarAposSala = () => {
    if (!e || !sala) return;
    const ehFimAndar = sala.tipo === 'guardiao' || sala.tipo === 'chefe';
    if (ehFimAndar && e.andar === C.andares.length - 1) {
      setE({ ...e, fase: 'fim', vitoria: true, fim: Date.now(), sala: null });
    } else if (ehFimAndar) {
      setE({ ...e, andar: e.andar + 1, passos: 0, fase: 'andar', sala: null, portas: [] });
    } else {
      // vai direto para a escolha das próximas portas (ou para a porta do guardião), num passo só
      const passos = e.passos + 1;
      const a = C.andares[e.andar];
      setE({ ...e, passos, sala: null, fase: 'portas', portas: passos >= 2 ? [a.guardiao] : sortearPortas(a.salas, e.visitadas) });
    }
    rolarTopo();
  };

  const recomecarAndar = () => {
    mudar((x) => ({ ...x, vida: x.vidaMax, passos: 0, sala: null, fase: 'andar', vitoria: false, fim: null, visitadas: x.visitadas.filter((id) => salaPorId(id)?.andar !== x.andar + 1), xp: Math.round(x.xp * 0.8) }));
    setFeedback(null);
  };

  /* ---------- telas ---------- */
  if (!e)
    return (
      <TelaInicio
        fixa={salaRpg ? { campanha: salaRpg.campanha, equipe: salaRpg.equipe, modo: salaRpg.telao ? 'telao' : 'aparelho' } : undefined}
        onComecar={(ca, eq, cl, m) => setE(novoEstado(ca, eq, cl, m))}
      />
    );

  const classe = CLASSES.find((c) => c.id === e.classe)!;
  const nomeClasse = C.nomesClasses[e.classe];
  const T = telao ? 'text-lg sm:text-xl' : 'text-base';

  return (
    <div ref={topo} className={`scroll-mt-4 space-y-4 ${telao ? 'mx-auto max-w-6xl' : ''}`}>
      {/* barra da equipe */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3">
        <span className="min-w-0">
          <span className="block truncate text-sm font-black text-white">{e.equipe}</span>
          <span className="block text-xs font-bold" style={{ color: classe.cor }}>{nomeClasse} · {C.titulo}</span>
        </span>
        <Coracoes vida={e.vida} max={e.vidaMax} />
        <span className="flex items-center gap-3 text-sm font-bold text-slate-200">
          <span className="inline-flex items-center gap-1" title="XP"><Trophy className="h-4 w-4 text-amber-400" />{e.xp}</span>
          <button type="button" onClick={usarPocao} disabled={!e.pocoes || e.vida >= e.vidaMax || e.fase === 'fim'} title="Usar Poção de Vida (+3 corações)" className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 hover:bg-slate-800 disabled:opacity-50">
            <FlaskConical className="h-4 w-4 text-rose-400" />{e.pocoes}<span className="sr-only"> poções. Usar poção</span>
          </button>
          <span className="inline-flex items-center gap-1" title="Dicas"><Lightbulb className="h-4 w-4 text-yellow-400" />{e.dicas}</span>
        </span>
        <span className="ml-auto flex items-center gap-2">
          <span className="hidden text-xs font-bold text-slate-400 sm:inline">Andar {e.andar + 1}/4</span>
          <button type="button" onClick={() => { setNarrar(!narrar); if (narrar) window.speechSynthesis?.cancel(); }} aria-pressed={narrar} title={narrar ? 'Desligar narração' : 'Ligar narração por voz'} className="rounded-lg border border-slate-700 p-2 text-slate-200 hover:bg-slate-800">
            {narrar ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          {C.tabelas && (
            <button type="button" onClick={() => setVerBanco(!verBanco)} aria-expanded={verBanco} className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800">
              <Database className="mr-1 inline h-3.5 w-3.5" />Tabelas
            </button>
          )}
        </span>
      </div>

      {erroSala && <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">O progresso não chegou ao professor: {erroSala}</p>}

      {verBanco && C.tabelas && (
        <div className="grid gap-2 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:grid-cols-2">
          {C.tabelas.map((t) => (
            <div key={t.nome} className="rounded-xl bg-slate-950/60 p-3">
              <p className="font-mono text-sm font-black text-emerald-300">{t.nome}</p>
              <p className="font-mono text-xs text-slate-300">{t.colunas}</p>
              <p className="mt-1 text-xs text-slate-400">{t.sobre}</p>
            </div>
          ))}
        </div>
      )}

      <Mapa e={e} andares={C.andares} />

      {e.fase === 'andar' && andar && (
        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-5 sm:p-7">
          <p className="text-xs font-black uppercase tracking-widest text-amber-400">Andar {andar.n} · {andar.assunto}</p>
          <h2 className={`mt-1 font-black text-white ${telao ? 'text-3xl sm:text-4xl' : 'text-2xl'}`}>{andar.nome}</h2>
          <p className={`mt-3 leading-relaxed text-slate-300 ${T}`}>{andar.intro}</p>
          <button type="button" onClick={irParaPortas} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-3 text-base font-black text-white hover:bg-amber-500">
            <DoorOpen className="h-5 w-5" /> Explorar o andar
          </button>
        </section>
      )}

      {e.fase === 'portas' && andar && (
        <section className="space-y-3">
          <h2 className={`font-black text-white ${telao ? 'text-3xl' : 'text-xl'}`}>
            {e.passos >= 2 ? 'A porta do guardião' : 'Qual porta a equipe abre?'}
          </h2>
          {telao && e.portas.length > 1 && (salaRpg?.telao ? (
            <VotacaoRemota
              key={e.portas.join()}
              token={salaRpg.token}
              adminKey={salaRpg.telao.adminKey}
              pergunta="Qual porta a equipe abre?"
              opcoes={e.portas.map((id, i) => `${String.fromCharCode(65 + i)}: ${salaPorId(id)!.porta}`)}
              onEscolher={(i) => entrar(e.portas[i])}
            />
          ) : <Votacao chave={e.portas.join()} />)}
          <div className={`grid gap-3 ${e.portas.length > 1 ? 'sm:grid-cols-2' : ''}`}>
            {e.portas.map((id, i) => {
              const s = salaPorId(id)!;
              const ve = e.classe === 'batedor' || s.tipo === 'guardiao' || s.tipo === 'chefe';
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => entrar(id)}
                  className="group flex items-start gap-4 rounded-3xl border-2 border-slate-700 bg-slate-900 p-5 text-left transition hover:-translate-y-0.5 hover:border-amber-500"
                >
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-slate-800 text-amber-300 group-hover:bg-amber-600 group-hover:text-white">
                    {e.portas.length > 1 ? <span className="text-2xl font-black">{String.fromCharCode(65 + i)}</span> : <DoorClosed className="h-7 w-7" />}
                  </span>
                  <span>
                    <span className={`block leading-snug text-slate-200 ${T}`}>{s.porta}</span>
                    {ve && (
                      <span className="mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-black text-white" style={{ background: COR_SALA[s.tipo] }}>
                        {NOME_TIPO[s.tipo]}{e.classe === 'batedor' && s.tipo !== 'guardiao' && s.tipo !== 'chefe' ? ` · ${s.nome}` : ''}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          {e.classe !== 'batedor' && e.portas.length > 1 && <p className="text-xs text-slate-400">Só o {C.nomesClasses.batedor} vê o que há atrás das portas. Escolham pelo que percebem.</p>}
        </section>
      )}

      {e.fase === 'sala' && sala && desafio && (
        <section className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
          <div className="flex items-start gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl p-3 text-white sm:h-20 sm:w-20" style={{ background: COR_SALA[sala.tipo] }} aria-hidden>
              {ICONE_SALA[sala.tipo]}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-black uppercase tracking-widest" style={{ color: COR_SALA[sala.tipo] }}>{NOME_TIPO[sala.tipo]}</p>
              <h2 className={`font-black text-white ${telao ? 'text-3xl sm:text-4xl' : 'text-2xl'}`}>{sala.nome}</h2>
              {sala.desafios.length > 1 && (
                <div className="mt-2 flex items-center gap-2" aria-label={`Prova ${e.desafio + 1} de ${sala.desafios.length}`}>
                  {sala.desafios.map((_, i) => <span key={i} className={`h-2.5 flex-1 rounded-full ${i < e.desafio ? 'bg-slate-700' : 'bg-rose-600'}`} />)}
                </div>
              )}
            </div>
          </div>
          {e.desafio === 0 && <p className={`leading-relaxed text-slate-300 ${T}`}>{sala.intro}</p>}
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
            <p className={`leading-relaxed text-amber-100 ${telao ? 'text-xl sm:text-2xl' : 'text-[17px]'}`}><Negrito t={desafio.enunciado} /></p>
          </div>

          {desafio.tipo === 'texto' ? (
            <RespostaCurta key={`${sala.id}-${e.desafio}`} placeholder={desafio.placeholder} telao={telao} onResponder={responderTexto} />
          ) : desafio.tipo === 'sql' ? (
            <ConsoleBatalha key={`${sala.id}-${e.desafio}`} sqlJs={sqlJs} falhou={sqlFalhou} onAtacar={atacarSql} telao={telao} bloqueado={false} />
          ) : (
            <div className="space-y-2">
              {telao && mcEscolha === null && (salaRpg?.telao ? (
                <VotacaoRemota
                  key={`${sala.id}-${e.desafio}`}
                  token={salaRpg.token}
                  adminKey={salaRpg.telao.adminKey}
                  pergunta={desafio.enunciado.replace(/\*\*/g, '')}
                  opcoes={desafio.opcoes.map((o, i) => `${String.fromCharCode(65 + i)}) ${o.t}`)}
                  onEscolher={(i) => responderMc(i)}
                />
              ) : <Votacao chave={`${sala.id}-${e.desafio}`} />)}
              <div className="grid gap-2 sm:grid-cols-2">
                {desafio.opcoes.map((o, i) => {
                  const escolhida = mcEscolha === i;
                  const mostrar = mcEscolha !== null && (escolhida || o.ok);
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => responderMc(i)}
                      disabled={mcEscolha !== null}
                      className={`flex items-start gap-3 rounded-2xl border-2 p-3 text-left transition ${mostrar ? (o.ok ? 'border-emerald-500 bg-emerald-950/50' : 'border-rose-500 bg-rose-950/50') : 'border-slate-700 bg-slate-950/50 hover:border-amber-500'} disabled:cursor-default`}
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-800 font-black text-amber-300">{String.fromCharCode(65 + i)}</span>
                      <span className={`text-slate-100 ${telao ? 'text-lg' : 'text-[15px]'}`}>
                        {o.t}
                        {mostrar && <span className="mt-1 block text-sm text-slate-300">{o.pq}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {feedback && (
            <div className={`space-y-3 rounded-2xl p-4 ${feedback.ok ? 'bg-emerald-950/60' : 'bg-rose-950/50'}`} role="status">
              <p className={`text-[15px] leading-relaxed ${feedback.ok ? 'text-emerald-200' : 'text-rose-200'}`}>
                <b>{feedback.ok ? 'Acertou! ' : 'O ataque falhou. '}</b>
                {feedback.ok ? '' : <b>Por quê? </b>}
                {feedback.texto}
              </p>
              {feedback.d20 != null && (
                <D20
                  valor={feedback.d20}
                  alvo={ESQUIVA}
                  legenda={feedback.dano ? `Precisava de ${ESQUIVA} ou mais para esquivar. O ${sala.nome} acerta: −${feedback.dano} ${feedback.dano > 1 ? 'corações' : 'coração'}.` : 'Esquiva perfeita! Vocês não perderam vida.'}
                />
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {desafio.tipo === 'mc' && mcEscolha !== null && (
              <button type="button" onClick={() => vencerDesafio(false, !desafio.opcoes[mcEscolha].ok)} className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-black text-white hover:bg-amber-500">
                Continuar
              </button>
            )}
            {!e.dicaVista ? (
              <button type="button" onClick={usarDica} disabled={!e.dicas || !desafio.dica} className="inline-flex items-center gap-1.5 rounded-xl border border-yellow-500/40 px-3 py-2 text-sm font-bold text-yellow-400 hover:bg-yellow-500/10 disabled:opacity-40">
                <Lightbulb className="h-4 w-4" /> Usar dica ({e.dicas})
              </button>
            ) : (
              <p className="w-full rounded-xl bg-yellow-500/10 p-3 text-sm text-amber-200"><b>Dica:</b> {desafio.dica}</p>
            )}
            {desafio.tipo !== 'mc' && e.erros >= 3 && !solucao && (
              <button type="button" onClick={() => setSolucao(true)} className="rounded-xl border border-slate-600 px-3 py-2 text-sm font-bold text-slate-200 hover:bg-slate-800">
                Ver a solução (esta prova fica sem XP)
              </button>
            )}
            {desafio.tipo !== 'mc' && solucao && (
              <div className="w-full space-y-2 rounded-2xl border border-emerald-700/50 bg-emerald-950/40 p-4">
                <p className="text-sm font-black text-emerald-300">{desafio.tipo === 'sql' ? 'Consulta-modelo' : 'Resposta'}</p>
                <pre className="whitespace-pre-wrap break-words rounded-xl bg-slate-950 p-3 font-mono text-sm text-emerald-200">{desafio.tipo === 'sql' ? desafio.ref : desafio.aceitas.join('  ou  ')}</pre>
                <p className="text-sm text-slate-200"><b>Por quê?</b> {desafio.explica}</p>
                <button type="button" onClick={() => { setSolucao(false); setFeedback(null); vencerDesafio(true); }} className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-black text-white hover:bg-amber-500">
                  Entendi, seguir
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {e.fase === 'vitoriaSala' && sala && (
        <section className="space-y-4 rounded-3xl border border-emerald-700/50 bg-slate-900 p-5 sm:p-7">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-400">{NOME_TIPO[sala.tipo]} vencido</p>
          <h2 className={`font-black text-white ${telao ? 'text-3xl' : 'text-2xl'}`}>{sala.nome}</h2>
          <p className={`leading-relaxed text-slate-300 ${T}`}>{sala.vitoria}</p>
          <D20 valor={Number(e.premio.split('|')[1]) || 1} legenda={e.premio.split('|')[0]} />
          <button type="button" onClick={continuarAposSala} className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-3 text-base font-black text-white hover:bg-amber-500">
            <DoorOpen className="h-5 w-5" />
            {sala.tipo === 'chefe' ? 'Ver o fim da aventura' : sala.tipo === 'guardiao' ? 'Descer para o próximo andar' : 'Seguir em frente'}
          </button>
        </section>
      )}

 {e.fase === 'fim' && <TelaFim e={e} titulo={C.vitoria} onDeNovo={() => { setE(null); setFeedback(null); }} onRecomecarAndar={recomecarAndar} />}

      {e.fase !== 'fim' && (
        <p className="text-center">
          <button
            type="button"
            onClick={() => { if (window.confirm('Abandonar esta aventura e começar outra?')) { setE(null); setFeedback(null); } }}
            className="text-xs font-semibold text-slate-500 underline-offset-2 hover:underline"
          >
            Abandonar e começar de novo
          </button>
        </p>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ mapa do progresso */
const Mapa: React.FC<{ e: Estado; andares: Andar[] }> = ({ e, andares }) => (
  <ol className="grid grid-cols-4 gap-1.5" aria-label="Progresso na masmorra">
    {andares.map((a, i) => {
      const feito = i < e.andar || (e.fase === 'fim' && e.vitoria);
      const atual = i === e.andar && !(e.fase === 'fim' && e.vitoria);
      const passos = atual ? Math.min(e.passos, 2) + (e.fase === 'sala' || e.fase === 'vitoriaSala' ? 1 : 0) : feito ? 3 : 0;
      return (
        <li key={a.n} className={`rounded-xl border px-2 py-2 ${atual ? 'border-amber-500 bg-amber-500/10' : feito ? 'border-emerald-700 bg-emerald-950/40' : 'border-slate-800 bg-slate-900'}`}>
          <p className="truncate text-[11px] font-black text-slate-300 sm:text-xs">{a.n}. {a.nome.replace(/^(Os|As|A|O) /, '')}</p>
          <div className="mt-1 flex gap-1" aria-hidden>
            {[0, 1, 2].map((k) => <span key={k} className={`h-1.5 flex-1 rounded-full ${k < passos ? (feito ? 'bg-emerald-500' : 'bg-amber-400') : 'bg-slate-700'}`} />)}
          </div>
        </li>
      );
    })}
  </ol>
);

/* ------------------------------------------------------------------ início */
const TelaInicio: React.FC<{
  onComecar: (campanha: Campanha['id'], equipe: string, classe: Classe['id'], modo: Modo) => void;
  /** jogo de uma sala: aventura, equipe e modo já vêm definidos; a equipe só escolhe a classe */
  fixa?: { campanha: Campanha['id']; equipe: string; modo: Modo };
}> = ({ onComecar, fixa }) => {
  const [campanha, setCampanha] = useState<Campanha['id']>(fixa?.campanha ?? 'sql');
  const [equipe, setEquipe] = useState(fixa?.equipe ?? '');
  const [classe, setClasse] = useState<Classe['id']>('guardiao');
  const [modo, setModo] = useState<Modo>(fixa?.modo ?? 'aparelho');
  if (fixa) {
    const Cf = campanhaPorId(fixa.campanha);
    return (
      <div className="space-y-5">
        <section className="rounded-3xl border border-amber-500/40 bg-amber-500/10 p-5">
          <p className="text-xs font-black uppercase tracking-widest text-amber-400">{Cf.disciplina}</p>
          <h2 className="mt-1 text-2xl font-black text-white">{Cf.titulo}</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-300">{Cf.resumo}</p>
          <p className="mt-2 text-sm font-bold text-slate-200">{fixa.modo === 'telao' ? 'Telão da turma: abra a votação e a turma vota pelo celular.' : `Equipe: ${fixa.equipe}`}</p>
        </section>
        <fieldset>
          <legend className="mb-2 text-sm font-black text-white">Escolha a classe da equipe</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {CLASSES.map((c) => (
              <label key={c.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 ${classe === c.id ? 'bg-slate-800' : 'border-slate-700 bg-slate-900'}`} style={classe === c.id ? { borderColor: c.cor } : undefined}>
                <input type="radio" name="classe" className="sr-only" checked={classe === c.id} onChange={() => setClasse(c.id)} />
                <span className="mt-1 h-4 w-4 shrink-0 rounded-full" style={{ background: c.cor }} />
                <span><span className="block font-black text-white">{Cf.nomesClasses[c.id]}</span><span className="block text-sm text-slate-300">{c.poder}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        <button type="button" onClick={() => onComecar(fixa.campanha, fixa.equipe, classe, fixa.modo)} className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-600 px-6 py-4 text-lg font-black text-white hover:bg-amber-500 sm:w-auto">
          <Castle className="h-6 w-6" /> Começar a aventura
        </button>
      </div>
    );
  }
  const C = campanhaPorId(campanha);
  return (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-black text-white">1. Escolha a aventura</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {CAMPANHAS.map((c) => (
            <label key={c.id} className={`flex cursor-pointer flex-col rounded-3xl border-2 p-5 ${campanha === c.id ? 'border-amber-500 bg-amber-500/10' : 'border-slate-700 bg-slate-900'}`}>
              <input type="radio" name="campanha" className="sr-only" checked={campanha === c.id} onChange={() => setCampanha(c.id)} />
              <span className="text-xs font-black uppercase tracking-widest text-amber-400">{c.disciplina}</span>
              <span className="mt-1 text-xl font-black text-white">{c.titulo}</span>
              <span className="mt-1 text-sm leading-relaxed text-slate-300">{c.resumo}</span>
              <span className="mt-2 text-xs text-slate-400">{c.andares.map((a) => a.nome).join(' · ')}</span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-400">Cada erro custa corações, mas o dado pode salvar vocês. No fim, a equipe revê cada erro com o porquê.</p>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-black text-white">2. Como vão jogar?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {([
            ['aparelho', <Smartphone key="i" className="h-6 w-6" />, 'Neste aparelho', 'Sozinho ou com a equipe em volta, no celular ou no PC.'],
            ['telao', <Monitor key="i" className="h-6 w-6" />, 'Telão da turma', 'Projete a aventura. A turma vota em voz alta e o professor clica.'],
          ] as const).map(([id, ic, t, d]) => (
            <label key={id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 ${modo === id ? 'border-amber-500 bg-amber-500/10' : 'border-slate-700 bg-slate-900'}`}>
              <input type="radio" name="modo" className="sr-only" checked={modo === id} onChange={() => setModo(id)} />
              <span className="text-amber-300">{ic}</span>
              <span><span className="block font-black text-white">{t}</span><span className="block text-sm text-slate-300">{d}</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="mb-2 block text-sm font-black text-white">3. Nome da equipe (ou o seu)</span>
        <input value={equipe} onChange={(ev) => setEquipe(ev.target.value)} maxLength={40} placeholder="Ex.: Os Normalizadores" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white outline-none focus:border-amber-500" />
      </label>

      <fieldset>
        <legend className="mb-2 text-sm font-black text-white">4. Classe da equipe</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {CLASSES.map((c) => (
            <label key={c.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 ${classe === c.id ? 'bg-slate-800' : 'border-slate-700 bg-slate-900'}`} style={classe === c.id ? { borderColor: c.cor } : undefined}>
              <input type="radio" name="classe" className="sr-only" checked={classe === c.id} onChange={() => setClasse(c.id)} />
              <span className="mt-1 h-4 w-4 shrink-0 rounded-full" style={{ background: c.cor }} />
              <span><span className="block font-black text-white">{C.nomesClasses[c.id]}</span><span className="block text-sm text-slate-300">{c.poder}</span></span>
            </label>
          ))}
        </div>
      </fieldset>

      <button type="button" onClick={() => onComecar(campanha, equipe, classe, modo)} className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-600 px-6 py-4 text-lg font-black text-white hover:bg-amber-500 sm:w-auto">
        <Castle className="h-6 w-6" /> Começar: {C.titulo}
      </button>
    </div>
  );
};

/* ------------------------------------------------------------------ resposta curta (número, atalho, fórmula, comando) */
const RespostaCurta: React.FC<{ placeholder?: string; telao: boolean; onResponder: (r: string) => void }> = ({ placeholder, telao, onResponder }) => {
  const [r, setR] = useState('');
  return (
    <form
      className="flex flex-col gap-2 sm:flex-row"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (r.trim()) onResponder(r);
      }}
    >
      <label className="flex-1">
        <span className="sr-only">Sua resposta</span>
        <input
          value={r}
          onChange={(ev) => setR(ev.target.value)}
          placeholder={placeholder || 'Sua resposta'}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className={`w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 font-mono text-emerald-200 outline-none focus:border-emerald-500 ${telao ? 'text-2xl' : 'text-lg'}`}
        />
      </label>
      <button type="submit" disabled={!r.trim()} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-5 py-3 text-base font-black text-white hover:bg-rose-500 disabled:opacity-40">
        <Swords className="h-5 w-5" /> Atacar
      </button>
    </form>
  );
};

/* ------------------------------------------------------------------ fim + revisão dos erros */
const TelaFim: React.FC<{ e: Estado; titulo: string; onDeNovo: () => void; onRecomecarAndar: () => void }> = ({ e, titulo, onDeNovo, onRecomecarAndar }) => {
  const min = Math.max(1, Math.round(((e.fim ?? Date.now()) - e.inicio) / 60000));
  const porSala = e.log;
  return (
    <section className="space-y-4">
      <div className={`rounded-3xl border p-5 text-center sm:p-8 ${e.vitoria ? 'border-amber-500/60 bg-amber-500/10' : 'border-rose-700/60 bg-rose-950/40'}`}>
        <span className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl ${e.vitoria ? 'bg-amber-600 text-white' : 'bg-rose-600 text-white'}`}>
          {e.vitoria ? <Crown className="h-9 w-9" /> : <Skull className="h-9 w-9" />}
        </span>
        <h2 className="mt-3 text-3xl font-black text-white">{e.vitoria ? titulo : 'A equipe caiu'}</h2>
        <p className="mt-2 text-slate-300">
          {e.equipe} · {e.xp} XP · {e.salasVencidas} sala{e.salasVencidas === 1 ? '' : 's'} vencida{e.salasVencidas === 1 ? '' : 's'} · {min} min
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {!e.vitoria && (
            <button type="button" onClick={onRecomecarAndar} className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-3 font-black text-white hover:bg-amber-500">
              <RotateCcw className="h-5 w-5" /> Recomeçar o andar {e.andar + 1} (vida cheia, −20% de XP)
            </button>
          )}
          <button type="button" onClick={onDeNovo} className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-5 py-3 font-bold text-slate-100 hover:bg-slate-800">
            <Castle className="h-5 w-5" /> Nova aventura
          </button>
        </div>
      </div>

      <div className={`rounded-3xl border bg-slate-900 p-5 ${porSala.length ? 'border-rose-700/50' : 'border-emerald-700/50'}`}>
        <h3 className="text-lg font-black text-white">{porSala.length ? 'Revise seus erros' : 'Nenhum erro na aventura!'}</h3>
        {porSala.length > 0 && <p className="mb-3 text-sm text-slate-400">Para cada desafio em que a equipe errou: o que vocês tentaram, a resposta certa e o porquê.</p>}
        <ol className="space-y-3">
          {porSala.map((r, i) => (
            <li key={i} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs font-black uppercase tracking-wider text-slate-400">{r.nome} · {r.revelado ? 'solução revelada' : `${r.erros} erro${r.erros === 1 ? '' : 's'}`}</p>
              <p className="mt-1 text-[15px] font-semibold text-slate-100"><Negrito t={r.enunciado} /></p>
              {r.errei.length > 0 && (
                <p className="mt-2 text-sm text-rose-300"><b>Vocês tentaram:</b> <span className={r.tipo === 'mc' ? '' : 'font-mono break-words'}>{r.errei.join(' · ')}</span></p>
              )}
              <p className="mt-1 text-sm text-emerald-300"><b>Certo:</b> <span className={r.tipo === 'mc' ? '' : 'font-mono break-words'}>{r.certo}</span></p>
              <p className="mt-2 rounded-xl bg-emerald-500/10 p-2.5 text-sm text-slate-200"><b>Por quê?</b> {r.explica}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
