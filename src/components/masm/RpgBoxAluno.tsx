import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, KeyRound, Loader2, LogOut, Monitor, Trophy, Users, Vote } from 'lucide-react';
import type { RpgEstado } from '../../types/rpg';
import { ListaBusca, NomeDestaque } from '../turmas/BuscaNome';
import { EscolhaIntegrantes } from '../turmas/EscolhaIntegrantes';
import { ctfCall, getCtfApiUrl } from '../../utils/ctfApi';
import { RpgSessao, gidDoAparelho, gravarSessaoRpg, lerSessaoRpg, msgErroRpg, tokenDoLinkRpg } from '../../utils/rpgSala';
import { campanhaPorId } from '../../data/masmorra';
import { MasmModule } from './MasmModule';

/**
 * RPGBox do aluno. Sem sala: o jogo livre neste aparelho. Com o código da sala do professor:
 * no modo "equipes", a equipe joga e o progresso vai para o painel e o ranking; no modo "turma", o celular vira o
 * controle de votação do telão.
 */
export const RpgBoxAluno: React.FC = () => {
  const gid = useMemo(gidDoAparelho, []);
  const [sessao, setSessao] = useState<RpgSessao | null>(() => {
    const s = lerSessaoRpg();
    const doLink = tokenDoLinkRpg();
    return s && (!doLink || doLink === s.token) ? s : null;
  });
  const [estado, setEstado] = useState<RpgEstado | null>(null);
  const [erro, setErro] = useState('');
  const [entrando, setEntrando] = useState(() => !!tokenDoLinkRpg());

  const atualizar = useCallback(async () => {
    if (!sessao) return;
    try {
      setEstado(await ctfCall<RpgEstado>('rpgEstado', { token: sessao.token, gid }));
      setErro('');
    } catch (e) {
      const m = msgErroRpg(e);
      if (/Entre na sala|não encontrada/i.test(m)) {
        gravarSessaoRpg(null);
        setSessao(null);
        setEntrando(true);
      }
      setErro(m);
    }
  }, [sessao, gid]);

  useEffect(() => {
    void atualizar();
  }, [atualizar]);

  const sair = () => {
    if (!window.confirm('Sair da sala neste aparelho? O progresso da equipe continua salvo com o professor.')) return;
    gravarSessaoRpg(null);
    setSessao(null);
    setEstado(null);
  };

  if (!sessao && entrando)
    return (
      <EntradaSala
        gid={gid}
        erroInicial={erro}
        onCancelar={() => setEntrando(false)}
        onEntrou={(s, est) => {
          gravarSessaoRpg(s);
          setSessao(s);
          setEstado(est);
          setEntrando(false);
          setErro('');
        }}
      />
    );

  if (!sessao)
    return (
      <div className="space-y-4">
        {getCtfApiUrl() && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3">
            <KeyRound className="h-5 w-5 text-amber-300" />
            <p className="min-w-0 flex-1 text-sm text-slate-200"><b>O professor criou uma sala?</b> Entre com o código para jogar valendo o ranking da turma.</p>
            <button type="button" onClick={() => setEntrando(true)} className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-black text-white hover:bg-amber-500">Entrar com código</button>
          </div>
        )}
        <MasmModule />
      </div>
    );

  if (!estado)
    return (
      <div className="flex items-center gap-2 py-10 text-slate-300">
        {erro ? <p className="text-sm text-rose-200">{erro}</p> : <><Loader2 className="h-5 w-5 animate-spin" /> Abrindo a sala…</>}
      </div>
    );

  const barra = (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm">
      <span className="font-mono font-black tracking-widest text-amber-300">{estado.sala.token}</span>
      <span className="min-w-0 truncate font-bold text-white">{estado.sala.nome}</span>
      <span className="text-slate-400">· {estado.equipe?.nome ?? sessao.nome}</span>
      {estado.sala.status === 'encerrada' && <span className="rounded-full bg-rose-950 px-2 py-0.5 text-xs font-black text-rose-300">sala encerrada</span>}
      <button type="button" onClick={sair} className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-slate-300 hover:bg-slate-800">
        <LogOut className="h-3.5 w-3.5" /> Sair da sala
      </button>
    </div>
  );

  if (estado.sala.modo === 'turma')
    return (
      <div className="space-y-4">
        {barra}
        <VotoCelular token={estado.sala.token} gid={gid} inicial={estado} />
      </div>
    );

  return (
    <div className="space-y-4">
      {barra}
      <MasmModule
        key={estado.sala.token}
        sala={{ token: estado.sala.token, gid, nome: estado.sala.nome, campanha: estado.sala.campanha, equipe: estado.equipe?.nome ?? sessao.nome }}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ entrada na sala */
const EntradaSala: React.FC<{ gid: string; erroInicial: string; onCancelar: () => void; onEntrou: (s: RpgSessao, e: RpgEstado) => void }> = ({ gid, erroInicial, onCancelar, onEntrou }) => {
  const [token, setToken] = useState(tokenDoLinkRpg);
  const [nome, setNome] = useState('');
  const [integrantes, setIntegrantes] = useState('');
  const [previa, setPrevia] = useState<RpgEstado | null>(null);
  const [erro, setErro] = useState(erroInicial);
  const [busy, setBusy] = useState(false);

  // mostra a sala (nome, aventura e modo) assim que o código fica completo
  useEffect(() => {
    setPrevia(null);
    const t = token.trim().toUpperCase();
    if (t.length < 6) return;
    let vivo = true;
    const h = window.setTimeout(async () => {
      try {
        const r = await ctfCall<RpgEstado>('rpgRanking', { token: t, gid });
        if (vivo) {
          setPrevia(r);
          setErro('');
        }
      } catch (e) {
        if (vivo) setErro(msgErroRpg(e));
      }
    }, 400);
    return () => {
      vivo = false;
      window.clearTimeout(h);
    };
  }, [token, gid]);

  const turma = previa?.sala.modo === 'turma';
  const lista = previa?.turma ?? null;
  const entrar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setBusy(true);
    setErro('');
    try {
      const s = { token: token.trim().toUpperCase(), nome: nome.trim(), integrantes: turma ? '' : integrantes.trim() };
      const est = await ctfCall<RpgEstado>('rpgEntrar', { ...s, gid });
      onEntrou({ ...s, token: est.sala.token }, est);
    } catch (e) {
      setErro(msgErroRpg(e));
    } finally {
      setBusy(false);
    }
  };
  const input = 'w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-amber-500';
  const C = previa ? campanhaPorId(previa.sala.campanha) : null;
  return (
    <div className="mx-auto max-w-md py-2">
      <form onSubmit={entrar} className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-8">
        <div className="space-y-1 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10">
            <Users className="h-7 w-7 text-amber-300" />
          </div>
          <h2 className="text-2xl font-black text-white">Entrar na sala do RPGBox</h2>
          <p className="text-sm text-slate-400">Use o código que o professor mostrou no telão.</p>
        </div>
        <label className="block space-y-1.5">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300"><KeyRound className="h-3.5 w-3.5 text-amber-300" /> Código da sala</span>
          <input value={token} onChange={(e) => setToken(e.target.value.toUpperCase())} maxLength={8} autoCapitalize="characters" autoComplete="off" placeholder="ABC234" className={`${input} text-center font-mono text-xl font-black tracking-[0.3em] text-amber-200`} />
        </label>
        {previa && C && (
          <div className="rounded-2xl border border-slate-700 bg-slate-950/60 p-3 text-sm">
            <p className="font-black text-white">{previa.sala.nome}</p>
            <p className="text-slate-300">{C.titulo} · {C.disciplina}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
              {turma ? <><Monitor className="h-3.5 w-3.5" /> Aventura no telão: você vota pelo celular</> : <><Users className="h-3.5 w-3.5" /> Cada equipe joga a sua aventura</>}
            </p>
            {previa.sala.status === 'encerrada' && <p className="mt-1 text-xs font-bold text-rose-300">Esta sala já foi encerrada.</p>}
          </div>
        )}
        {turma && lista ? (
          <div className="space-y-1.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-300">Seu nome <span className="font-normal normal-case text-slate-500">({lista.nome})</span></span>
            {nome ? (
              <p className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2.5 text-sm">
                <NomeDestaque nome={nome} />
                <button type="button" onClick={() => setNome('')} className="text-xs font-bold text-slate-300 hover:underline">Trocar</button>
              </p>
            ) : (
              <ListaBusca alunos={lista.alunos} ocupados={lista.ocupados} onEscolher={setNome} foco="focus:ring-amber-500" />
            )}
          </div>
        ) : (
          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">{turma ? 'Seu nome' : 'Nome da equipe'}</span>
            <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={30} autoComplete="off" placeholder={turma ? 'Ana Souza' : 'Os Normalizadores'} className={input} />
          </label>
        )}
        {!turma && lista && (
          <div className="space-y-1.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-300">Integrantes <span className="font-normal normal-case text-slate-500">(toque no nome de cada um · {lista.nome})</span></span>
            <EscolhaIntegrantes alunos={lista.alunos} ocupados={lista.ocupados} value={integrantes} onChange={setIntegrantes} max={6} />
          </div>
        )}
        {!turma && !lista && (
          <label className="block space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Integrantes <span className="font-normal normal-case text-slate-500">(para o professor saber quem é quem)</span></span>
            <input value={integrantes} onChange={(e) => setIntegrantes(e.target.value)} maxLength={160} autoComplete="off" placeholder="Ana Souza, Bruno Lima, Caio Reis" className={input} />
          </label>
        )}
        {erro && <p className="rounded-xl border border-rose-500/40 bg-rose-950/50 p-3 text-sm text-rose-200">{erro}</p>}
        <button type="submit" disabled={busy || token.trim().length < 4 || nome.trim().length < 2 || (!turma && !!lista && !integrantes.trim())} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-3 text-base font-black text-white transition hover:bg-amber-500 disabled:opacity-50">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <KeyRound className="h-5 w-5" />} Entrar na sala
        </button>
        <button type="button" onClick={onCancelar} className="w-full text-center text-xs font-semibold text-slate-400 hover:underline">Jogar sem sala, só neste aparelho</button>
      </form>
    </div>
  );
};

/* ------------------------------------------------------------------ celular como controle de votação */
const VotoCelular: React.FC<{ token: string; gid: string; inicial: RpgEstado }> = ({ token, gid, inicial }) => {
  const [est, setEst] = useState<RpgEstado>(inicial);
  const [busy, setBusy] = useState<number | null>(null);
  const [erro, setErro] = useState('');
  const atualizar = useCallback(async () => {
    try {
      setEst(await ctfCall<RpgEstado>('rpgEstado', { token, gid }));
      setErro('');
    } catch (e) {
      setErro(msgErroRpg(e));
    }
  }, [token, gid]);
  useEffect(() => {
    const t = window.setInterval(() => document.visibilityState === 'visible' && void atualizar(), 2500);
    return () => window.clearInterval(t);
  }, [atualizar]);

  const votar = async (i: number) => {
    if (!est.votacao) return;
    setBusy(i);
    try {
      await ctfCall('rpgVotar', { token, gid, chave: est.votacao.chave, opcao: i });
      setEst((x) => (x.votacao ? { ...x, votacao: { ...x.votacao, meuVoto: i } } : x));
      setErro('');
    } catch (e) {
      setErro(msgErroRpg(e));
      void atualizar();
    } finally {
      setBusy(null);
    }
  };

  const v = est.votacao;
  const C = campanhaPorId(est.sala.campanha);
  return (
    <section className="space-y-4">
      <div className="rounded-3xl border border-slate-800 bg-slate-900 p-5">
        <p className="text-xs font-black uppercase tracking-widest text-amber-400">{C.titulo}</p>
        <p className="mt-1 flex items-center gap-2 text-sm text-slate-300"><Monitor className="h-4 w-4" /> A aventura acontece no telão. Quando o professor abrir uma votação, as opções aparecem aqui.</p>
      </div>
      {v && v.aberta ? (
        <div className="space-y-3 rounded-3xl border-2 border-amber-500 bg-amber-500/10 p-5" aria-live="polite">
          <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-amber-300"><Vote className="h-5 w-5" /> Votação aberta</p>
          {v.pergunta && <p className="text-lg font-bold leading-snug text-white">{v.pergunta}</p>}
          <div className="grid gap-2">
            {v.opcoes.map((o, i) => (
              <button
                key={i}
                type="button"
                onClick={() => void votar(i)}
                disabled={busy !== null}
                className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left text-base transition ${v.meuVoto === i ? 'border-emerald-500 bg-emerald-950/50 text-white' : 'border-slate-700 bg-slate-950/60 text-slate-100 hover:border-amber-500'}`}
              >
                {busy === i ? <Loader2 className="h-5 w-5 shrink-0 animate-spin" /> : v.meuVoto === i ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" /> : <span className="h-5 w-5 shrink-0 rounded-full border-2 border-slate-500" />}
                <span>{o}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-300">{v.meuVoto !== null ? 'Voto registrado. Você pode trocar até o professor encerrar.' : 'Toque na opção da sua escolha.'}</p>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-amber-400" />
          <p className="mt-3 font-bold text-white">Aguardando a próxima votação…</p>
          {v && !v.aberta && v.total > 0 && (
            <p className="mt-2 text-sm text-slate-300">
              Última votação: venceu <b className="text-amber-200">{v.opcoes[v.contagem.indexOf(Math.max(...v.contagem))]}</b> ({v.total} voto{v.total === 1 ? '' : 's'}).
            </p>
          )}
        </div>
      )}
      {est.sala.status === 'encerrada' && <p className="rounded-xl bg-rose-950/50 p-3 text-sm text-rose-200">O professor encerrou esta sala.</p>}
      {erro && <p className="rounded-xl bg-rose-950/50 p-3 text-sm text-rose-200">{erro}</p>}
      {(() => {
        const n = est.ranking.filter((r) => r.nome !== 'Telão da turma').length;
        return n > 1 ? <p className="flex items-center gap-1.5 text-xs text-slate-400"><Trophy className="h-3.5 w-3.5" /> {n} alunos na sala.</p> : null;
      })()}
    </section>
  );
};
