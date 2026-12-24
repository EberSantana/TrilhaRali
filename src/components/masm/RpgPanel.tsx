import React, { useCallback, useEffect, useState } from 'react';
import { Castle, ChevronDown, ChevronRight, Copy, Crown, Heart, Loader2, Lock, Monitor, Plus, RefreshCw, Skull, Trash2, Trophy, Unlock, Users } from 'lucide-react';
import type { RpgCampanha, RpgEstado, RpgEstadoProf, RpgModo, RpgRankingItem } from '../../types/rpg';
import { CAMPANHAS, campanhaPorId } from '../../data/masmorra';
import { ctfCall, getCtfApiUrl } from '../../utils/ctfApi';
import { getBancoKey } from '../../utils/bankApi';
import { linkAlunoRpg, msgErroRpg } from '../../utils/rpgSala';
import { BackPill } from '../common/ModuleShell';
import { Btn, QrImage, StepTitle } from '../common/ui';
import { MasmModule } from './MasmModule';
import { SeletorTurma } from '../turmas/SeletorTurma';
import { useTurmasEstado } from '../../utils/turmasApi';

const K_SALAS = 'rali_rpg_salas_prof_v1';
interface SalaGuardada {
  token: string;
  adminKey: string;
  nome: string;
  criada: number;
  campanha: RpgCampanha;
  modo: RpgModo;
  turmaNome?: string;
}
const lerSalas = (): SalaGuardada[] => {
  try {
    return JSON.parse(localStorage.getItem(K_SALAS) || '[]');
  } catch {
    return [];
  }
};
const gravarSalas = (v: SalaGuardada[]) => {
  try {
    localStorage.setItem(K_SALAS, JSON.stringify(v));
  } catch {
    /* modo privado */
  }
};

/** Painel do professor do RPGBox: cria a sala (aventura e modo), mostra o código e acompanha as equipes e os erros. */
export const RpgPanel: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [salas, setSalas] = useState<SalaGuardada[]>(lerSalas);
  const [ativa, setAtiva] = useState<string>(() => lerSalas()[0]?.token || '');
  const [nome, setNome] = useState('');
  const [campanha, setCampanha] = useState<RpgCampanha>('sql');
  const [modo, setModo] = useState<RpgModo>('equipes');
  const { turmas, erro: erroTurmas } = useTurmasEstado();
  const [turmaId, setTurmaId] = useState('');
  const [estado, setEstado] = useState<RpgEstadoProf | null>(null);
  const [erro, setErro] = useState('');
  const [busy, setBusy] = useState(false);
  const [sync, setSync] = useState('');
  const [syncBusy, setSyncBusy] = useState(false);
  const [telao, setTelao] = useState(false);
  const sala = salas.find((s) => s.token === ativa) || null;

  const sincronizar = useCallback(async (silencioso = false) => {
    const chave = getBancoKey();
    if (!chave) {
      if (!silencioso) setSync('Conecte a chave do banco (Professor → Banco de perguntas) para trazer as salas criadas em outros aparelhos.');
      return;
    }
    setSyncBusy(true);
    try {
      const r = await ctfCall<{ salas: SalaGuardada[] }>('rpgSalasList', { chave });
      setSalas((atuais) => {
        const tem = new Set(atuais.map((x) => x.token));
        const novas = r.salas.filter((x) => !tem.has(x.token)).map((x) => ({ token: x.token, adminKey: x.adminKey, nome: x.nome, criada: x.criada, campanha: x.campanha, modo: x.modo, turmaNome: x.turmaNome || '' }));
        const lista = [...atuais, ...novas].sort((a, b) => b.criada - a.criada);
        gravarSalas(lista);
        if (!silencioso) setSync(novas.length ? `${novas.length} sala(s) trazida(s) do servidor.` : 'Suas salas já estão em dia com o servidor.');
        return lista;
      });
      setAtiva((a) => a || r.salas[0]?.token || '');
    } catch (e) {
      if (!silencioso) setSync(msgErroRpg(e));
    } finally {
      setSyncBusy(false);
    }
  }, []);
  useEffect(() => {
    void sincronizar(true);
  }, [sincronizar]);

  const prof = useCallback(
    async (extra: Record<string, unknown> = {}) => {
      if (!sala) return;
      try {
        setEstado(await ctfCall<RpgEstadoProf>('rpgProf', { token: sala.token, adminKey: sala.adminKey, ...extra }));
        setErro('');
      } catch (e) {
        setErro(msgErroRpg(e));
      }
    },
    [sala]
  );
  useEffect(() => {
    setEstado(null);
    if (telao) return;
    void prof();
    const t = window.setInterval(() => document.visibilityState === 'visible' && void prof(), 8000);
    return () => window.clearInterval(t);
  }, [prof, telao]);

  const criar = async () => {
    setBusy(true);
    setErro('');
    const n = nome.trim() || `${campanhaPorId(campanha).titulo} · ${new Date().toLocaleDateString('pt-BR')}`;
    try {
      const r = await ctfCall<{ token: string; adminKey: string; turma?: string }>('createRpgRoom', { nome: n, campanha, modo, ...(turmaId ? { turma: turmaId } : {}) });
      if (turmaId && r.turma === undefined) throw new Error('Para ligar a sala a uma turma, atualize o Apps Script da planilha para a v41 (Professor → Servidor).');
      const turmaNome = turmas.find((t) => t.id === turmaId)?.nome ?? '';
      const nova: SalaGuardada = { token: r.token, adminKey: r.adminKey, nome: n, criada: Date.now(), campanha, modo, turmaNome };
      const lista = [nova, ...salas];
      gravarSalas(lista);
      setSalas(lista);
      setAtiva(nova.token);
      setNome('');
    } catch (e) {
      setErro(msgErroRpg(e));
    } finally {
      setBusy(false);
    }
  };

  const apagarDeVez = async (s: SalaGuardada) => {
    if (!window.confirm(`Apagar “${s.nome}” de vez?\n\nA sala, as equipes e os votos somem da planilha. Não dá para desfazer.`)) return;
    try {
      await ctfCall('rpgApagar', { token: s.token, adminKey: s.adminKey });
    } catch (e) {
      const m = msgErroRpg(e);
      if (!/n[aã]o encontrad/i.test(m)) return setErro(m);
    }
    const lista = salas.filter((x) => x.token !== s.token);
    gravarSalas(lista);
    setSalas(lista);
    if (ativa === s.token) setAtiva(lista[0]?.token || '');
  };

  if (telao && sala) return <TelaoRpg sala={sala} onSair={() => setTelao(false)} />;

  const C = campanhaPorId(estado?.sala.campanha ?? sala?.campanha);
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-10 pt-6 sm:px-6">
      <header className="space-y-3">
        <BackPill onClick={onBack}>Painel do professor</BackPill>
        <div className="hub-faixa flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-300">
            <Castle className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-black italic leading-none tracking-tight text-white sm:text-4xl">RPGBox · painel do professor</h1>
            <p className="max-w-2xl text-sm text-slate-400">Crie a sala, escolha a aventura e o modo. As equipes entram com o código e você acompanha andar, vida, XP e os erros de cada uma.</p>
          </div>
        </div>
      </header>

      {!getCtfApiUrl() && <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-200">Configure o servidor (Apps Script) no painel do professor antes de criar salas.</p>}
      {erro && <p className="rounded-xl border border-rose-500/40 bg-rose-950/50 p-3 text-sm text-rose-200">{erro}</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <StepTitle n={1} title="Nova sala" hint="Uma por turma e por aventura." />
          <label className="block space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Nome da sala</span>
            <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} placeholder="Ex.: 1º A · Informática Básica" className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-amber-500" />
          </label>
          <SeletorTurma erro={erroTurmas} turmas={turmas} value={turmaId} onChange={setTurmaId} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-amber-500" />
          {turmaId && <p className="-mt-2 text-xs text-slate-400">Os alunos escolhem o próprio nome na lista e o XP do RPGBox entra em Turmas e notas e na análise da turma.</p>}
          <fieldset className="space-y-1.5">
            <legend className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-300">Aventura</legend>
            {CAMPANHAS.map((c) => (
              <label key={c.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2 text-sm ${campanha === c.id ? 'border-amber-500/60 bg-amber-500/10' : 'border-slate-800 bg-slate-950/50 hover:border-slate-600'}`}>
                <input type="radio" name="campanha" checked={campanha === c.id} onChange={() => setCampanha(c.id)} className="mt-1 h-4 w-4 accent-amber-500" />
                <span><span className="block font-semibold text-white">{c.titulo}</span><span className="text-xs text-slate-400">{c.disciplina}</span></span>
              </label>
            ))}
          </fieldset>
          <fieldset className="space-y-1.5">
            <legend className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-300">Modo</legend>
            {([
              ['equipes', 'Equipes', 'Cada equipe joga a sua aventura (celular ou PC). O telão mostra o ranking ao vivo.'],
              ['turma', 'Turma no telão', 'Uma aventura só, no projetor. Cada aluno vota pelo celular e a contagem aparece no telão.'],
            ] as const).map(([id, t, d]) => (
              <label key={id} className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2 text-sm ${modo === id ? 'border-amber-500/60 bg-amber-500/10' : 'border-slate-800 bg-slate-950/50 hover:border-slate-600'}`}>
                <input type="radio" name="modo" checked={modo === id} onChange={() => setModo(id)} className="mt-1 h-4 w-4 accent-amber-500" />
                <span><span className="block font-semibold text-white">{t}</span><span className="text-xs text-slate-400">{d}</span></span>
              </label>
            ))}
          </fieldset>
          <Btn variant="primary" className="w-full !border-amber-600 !bg-amber-600 hover:!bg-amber-500" disabled={busy} onClick={() => void criar()} icon={busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}>
            Criar sala
          </Btn>
          <div className="space-y-2 border-t border-slate-800 pt-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Minhas salas</p>
              <Btn size="sm" variant="ghost" disabled={syncBusy} onClick={() => void sincronizar()} icon={syncBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}>
                Trazer do servidor
              </Btn>
            </div>
            {sync && <p className="text-xs text-slate-400">{sync}</p>}
            {salas.length === 0 && <p className="text-xs text-slate-500">Nenhuma sala ainda.</p>}
            {salas.map((s) => (
              <div key={s.token} className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${s.token === ativa ? 'border-amber-500/60 bg-amber-500/10' : 'border-slate-800 bg-slate-950/50'}`}>
                <button type="button" onClick={() => setAtiva(s.token)} className="min-w-0 flex-1 text-left">
                  <p className="truncate text-sm font-bold text-white">{s.nome}</p>
                  <p className="text-xs text-slate-400"><span className="font-mono">{s.token}</span> · {campanhaPorId(s.campanha).titulo} · {s.modo === 'turma' ? 'telão' : 'equipes'}{s.turmaNome ? ` · ${s.turmaNome}` : ''}</p>
                </button>
                <button type="button" onClick={() => void apagarDeVez(s)} aria-label={`Apagar ${s.nome} de vez`} title="Apagar de vez" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-800 hover:text-rose-300">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-5" aria-label="Sala ao vivo">
          {!sala ? (
            <p className="text-sm text-slate-400">Crie uma sala para começar.</p>
          ) : !estado ? (
            <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
          ) : (
            <>
              <StepTitle n={2} title={estado.sala.nome} hint={`${C.titulo} · ${estado.sala.modo === 'turma' ? 'turma no telão (votação pelo celular)' : 'equipes'} · ${estado.sala.status === 'aberta' ? 'sala aberta' : 'sala encerrada'}`} />
              <div className="flex flex-wrap items-center gap-4">
                <QrImage text={linkAlunoRpg(estado.sala.token)} size={120} label={`QR da sala ${estado.sala.token}`} />
                <div className="space-y-2">
                  <p className="font-mono text-4xl font-black tracking-[0.25em] text-amber-200">{estado.sala.token}</p>
                  <div className="flex flex-wrap gap-2">
                    <Btn size="sm" variant="primary" icon={<Monitor className="h-3.5 w-3.5" />} onClick={() => setTelao(true)}>
                      {estado.sala.modo === 'turma' ? 'Abrir a aventura no telão' : 'Abrir o ranking no telão'}
                    </Btn>
                    <Btn size="sm" icon={<Copy className="h-3.5 w-3.5" />} onClick={() => void navigator.clipboard?.writeText(linkAlunoRpg(estado.sala.token))}>Copiar link</Btn>
                    {estado.sala.status === 'aberta' ? (
                      <Btn size="sm" variant="danger" icon={<Lock className="h-3.5 w-3.5" />} onClick={() => void prof({ op: 'status', status: 'encerrada' })}>Encerrar sala</Btn>
                    ) : (
                      <Btn size="sm" icon={<Unlock className="h-3.5 w-3.5" />} onClick={() => void prof({ op: 'status', status: 'aberta' })}>Reabrir sala</Btn>
                    )}
                  </div>
                </div>
              </div>
              <div>
                <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <Users className="h-3.5 w-3.5" /> {estado.sala.modo === 'turma' ? 'Na sala' : 'Equipes'} ({estado.ranking.length}) · atualiza a cada 8 s
                </p>
                <TabelaEquipes ranking={estado.ranking} equipes={estado.equipes} />
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ equipes, com os erros de cada uma */
const TabelaEquipes: React.FC<{ ranking: RpgRankingItem[]; equipes: RpgEstadoProf['equipes'] }> = ({ ranking, equipes }) => {
  const [aberta, setAberta] = useState<string | null>(null);
  if (!ranking.length) return <p className="text-sm text-slate-500">Ninguém entrou ainda. Mostre o código ou o QR para a turma.</p>;
  return (
    <ul className="space-y-1.5">
      {ranking.map((r) => {
        const log = equipes.find((q) => q.nome === r.nome)?.log ?? [];
        const ab = aberta === r.nome;
        return (
          <li key={r.nome} className="rounded-xl border border-slate-800 bg-slate-950/60">
            <button type="button" onClick={() => setAberta(ab ? null : r.nome)} aria-expanded={ab} className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm">
              <span className="w-5 text-right font-black text-slate-400">{r.pos}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-white">{r.nome}</span>
                {r.integrantes && <span className="block truncate text-xs text-slate-400">{r.integrantes}</span>}
              </span>
              <Situacao r={r} />
              <span className="w-14 text-right font-black text-amber-300">{r.xp} XP</span>
              {ab ? <ChevronDown className="h-4 w-4 text-slate-400" /> : <ChevronRight className="h-4 w-4 text-slate-400" />}
            </button>
            {ab && (
              <div className="space-y-2 border-t border-slate-800 px-3 py-3 text-sm">
                {!log.length && <p className="text-slate-400">Nenhum erro registrado até agora.</p>}
                {log.map((x, i) => (
                  <div key={i} className="rounded-lg bg-slate-900 p-2.5">
                    <p className="text-xs font-black uppercase tracking-wider text-slate-400">{x.nome} · {x.revelado ? 'solução revelada' : `${x.erros} erro${x.erros === 1 ? '' : 's'}`}</p>
                    <p className="mt-0.5 text-slate-100">{x.enunciado.replace(/\*\*/g, '')}</p>
                    {x.errei.length > 0 && <p className="mt-1 text-rose-300"><b>Tentaram:</b> <span className={x.tipo === 'mc' ? '' : 'font-mono'}>{x.errei.join(' · ')}</span></p>}
                    <p className="text-emerald-300"><b>Certo:</b> <span className={x.tipo === 'mc' ? '' : 'font-mono'}>{x.certo}</span></p>
                  </div>
                ))}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
};

const Situacao: React.FC<{ r: RpgRankingItem }> = ({ r }) =>
  r.vitoria ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-950 px-2 py-0.5 text-xs font-black text-amber-300"><Crown className="h-3.5 w-3.5" /> venceu</span>
  ) : r.caiu ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-950 px-2 py-0.5 text-xs font-black text-rose-300"><Skull className="h-3.5 w-3.5" /> caiu no andar {r.andar}</span>
  ) : r.fase === 'inicio' ? (
    <span className="text-xs text-slate-400">escolhendo a classe</span>
  ) : (
    <span className="inline-flex items-center gap-2 text-xs text-slate-300">
      andar {r.andar}/4
      {r.vidaMax > 0 && <span className="inline-flex items-center gap-0.5"><Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />{r.vida}</span>}
    </span>
  );

/* ------------------------------------------------------------------ telão */
const TelaoRpg: React.FC<{ sala: SalaGuardada; onSair: () => void }> = ({ sala, onSair }) => {
  const gid = `telao_${sala.token}`;
  const [pronto, setPronto] = useState(sala.modo !== 'turma');
  const [erro, setErro] = useState('');
  useEffect(() => {
    if (sala.modo !== 'turma') return;
    ctfCall('rpgEntrar', { token: sala.token, gid, nome: 'Telão da turma' })
      .then(() => setPronto(true))
      .catch((e) => setErro(msgErroRpg(e)));
  }, [sala, gid]);
  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 pb-10 pt-6 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <BackPill onClick={onSair}>Voltar ao painel</BackPill>
        <span className="ml-auto rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-center">
          <span className="block text-xs font-bold uppercase tracking-widest text-amber-300">Entre com o código</span>
          <span className="font-mono text-3xl font-black tracking-[0.25em] text-white">{sala.token}</span>
        </span>
        <QrImage text={linkAlunoRpg(sala.token)} size={84} label={`QR da sala ${sala.token}`} />
      </div>
      {erro && <p className="rounded-xl border border-rose-500/40 bg-rose-950/50 p-3 text-sm text-rose-200">{erro}</p>}
      {sala.modo === 'turma' ? (
        pronto ? (
          <MasmModule sala={{ token: sala.token, gid, nome: sala.nome, campanha: sala.campanha, equipe: sala.nome, telao: { adminKey: sala.adminKey } }} />
        ) : (
          !erro && <Loader2 className="h-6 w-6 animate-spin text-amber-400" />
        )
      ) : (
        <RankingTelao token={sala.token} />
      )}
    </div>
  );
};

const RankingTelao: React.FC<{ token: string }> = ({ token }) => {
  const [est, setEst] = useState<RpgEstado | null>(null);
  const [erro, setErro] = useState('');
  useEffect(() => {
    let vivo = true;
    const ler = async () => {
      try {
        const r = await ctfCall<RpgEstado>('rpgRanking', { token });
        if (vivo) {
          setEst(r);
          setErro('');
        }
      } catch (e) {
        if (vivo) setErro(msgErroRpg(e));
      }
    };
    void ler();
    const t = window.setInterval(() => void ler(), 4000);
    return () => {
      vivo = false;
      window.clearInterval(t);
    };
  }, [token]);
  if (!est) return erro ? <p className="text-sm text-rose-200">{erro}</p> : <Loader2 className="h-6 w-6 animate-spin text-amber-400" />;
  const C = campanhaPorId(est.sala.campanha);
  return (
    <section className="space-y-4">
      <div>
        <p className="text-sm font-black uppercase tracking-widest text-amber-400">{C.titulo}</p>
        <h2 className="flex items-center gap-3 text-4xl font-black text-white"><Trophy className="h-9 w-9 text-amber-400" /> {est.sala.nome}</h2>
      </div>
      {!est.ranking.length && <p className="text-xl text-slate-300">Aguardando as equipes entrarem…</p>}
      <ol className="space-y-2">
        {est.ranking.map((r) => (
          <li key={r.nome} className={`flex items-center gap-4 rounded-2xl border px-5 py-3 ${r.pos === 1 ? 'border-amber-500 bg-amber-500/10' : 'border-slate-800 bg-slate-900'}`}>
            <span className="w-10 text-right text-3xl font-black text-slate-400">{r.pos}</span>
            <span className="min-w-0 flex-1 truncate text-2xl font-black text-white">{r.nome}</span>
            <span className="hidden text-lg text-slate-300 sm:inline">
              {r.vitoria ? '👑 venceu' : r.caiu ? `caiu no andar ${r.andar}` : `andar ${r.andar}/4`}
            </span>
            <span className="w-28 text-right text-3xl font-black text-amber-300">{r.xp}</span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-slate-500">Atualiza a cada 4 segundos.</p>
    </section>
  );
};
