import { resumoPainel, minutosParado, PARADO_MIN } from '../../utils/painelAoVivo';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Clipboard, Database, Download, Flag, GraduationCap, HelpCircle, KeyRound, Link2, Loader2, Lock, MonitorPlay, Plus, Power, Puzzle, Radio, RefreshCw, Terminal, Trash2, Unlock, Users, Target } from 'lucide-react';
import { useMissions } from '../../utils/missionsStore';
import { RoomProjector } from './RoomProjector';
import { BackendSetup } from './BackendSetup';
import { CtfDebrief, CtfMissionPayload, CtfOrdem, CtfStoredRoom, CtfTeacherView, RoomTipo } from '../../types/ctf';
import { ScoringMode } from '../../types';
import { buildStudentLink, ctfCall, explainInvalidApiUrl, apiTail, getCtfApiUrl, getTeacherRooms, isValidApiUrl, saveTeacherRooms } from '../../utils/ctfApi';
import { BankQuestion } from '../../types/bank';
import { bankToCtfPayload, takeCtfPrefill } from '../../utils/bank';
import { QuestionPicker } from './QuestionPicker';
import { DebriefList } from './DebriefList';
import { getBancoKey, listBanco, pingBanco, saveBancoKey } from '../../utils/bankApi';
import { TimerControl } from '../common/TimerControl';
import { DurationInline } from '../common/DurationPicker';
import { TimerOp } from '../../utils/timer';
import { BackPill } from '../common/ModuleShell';
import { SeletorTurma } from '../turmas/SeletorTurma';
import { SeletorPapeis, type ModoPapeis } from '../turmas/Papeis';
import { liberarNome, useTurmasEstado } from '../../utils/turmasApi';
import { Btn, QrImage, StepTitle } from '../common/ui';
import { CruzBancoPanel } from './CruzBancoPanel';
import { SelecaoCruz, rotuloSelecao, selecaoParaEnvio, totalSelecionado, useCruzAssuntos, type Selecao } from '../cruz/SelecaoCruz';
import { Fogo, Selo } from '../common/Icones';
import { SelecaoQuem, SELECAO_QUEM_PADRAO, conceitosDaSelecao, montarRodadasQuem, type SelecaoQuemValor } from '../quem/SelecaoQuem';
import { gabaritoMissao } from '../../utils/missionsStore';

const POLL_MS = 10_000;

const COPY: Record<RoomTipo, { nome: string; tagline: string; plural: string; singular: string; unidade: string; entrada: string }> = {
  rali: {
    nome: 'Rali NFC',
    tagline: 'Equipes pelo laboratório: cada equipe lê as etiquetas e resolve as missões em qualquer ordem.',
    plural: 'equipes',
    singular: 'equipe',
    unidade: 'missões',
    entrada: 'com o token da sala e o nome da equipe',
  },
  ctf: {
    nome: 'CTF Online',
    tagline: 'Alunos individuais: cada um avança de fase resolvendo a fase atual.',
    plural: 'alunos',
    singular: 'aluno',
    unidade: 'fases',
    entrada: 'com o token da sala e o próprio nome',
  },
  cruz: {
    nome: 'Cruzada Online',
    tagline: 'Palavras cruzadas por assunto: o servidor monta a grade, confere as palavras e conta as dicas. Cada palavra certa soma no ranking.',
    plural: 'alunos',
    singular: 'aluno',
    unidade: 'palavras',
    entrada: 'com o token da sala e o próprio nome',
  },
  quem: {
    nome: 'Quem sou eu?',
    tagline: 'Conceitos das disciplinas em dicas: o aluno começa com uma e cada dica a mais tira 20% do XP. Fácil, média ou difícil, com XP fixo ou corrida.',
    plural: 'alunos',
    singular: 'aluno',
    unidade: 'rodadas',
    entrada: 'com o token da sala e o próprio nome',
  },
};

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied((c) => (c === key ? null : c)), 1800);
  };
  return { copied, copy };
}

interface RoomsPanelProps {
  tipo: RoomTipo;
  onBack: () => void;
  /** atalhos extras do ambiente (ex.: etiquetas NFC, modo local) */
  tools?: React.ReactNode;
}

/**
 * Painel do professor de UM ambiente (Rali NFC ou CTF Online), sempre no mesmo roteiro:
 * 1 Perguntas · 2 Turma · 3 Ao vivo · 4 Resultados. Os dois ambientes compartilham o banco de perguntas.
 */
export const RoomsPanel: React.FC<RoomsPanelProps> = ({ tipo, onBack, tools }) => {
  const txt = COPY[tipo];
  const nfc = tipo === 'rali';
  const tone = nfc ? 'emerald' : 'orange';
  const { copied, copy } = useCopy();
  const [apiUrl, setApiUrl] = useState(getCtfApiUrl);
  const [showSetup, setShowSetup] = useState(() => !getCtfApiUrl());
  const [allRooms, setAllRooms] = useState<CtfStoredRoom[]>(getTeacherRooms);
  const rooms = useMemo(() => allRooms.filter((r) => (r.tipo ?? 'ctf') === tipo), [allRooms, tipo]);
  const [activeToken, setActiveToken] = useState<string | null>(() => getTeacherRooms().find((r) => (r.tipo ?? 'ctf') === tipo)?.token ?? null);
  const [view, setView] = useState<CtfTeacherView | null>(null);
  const [projecting, setProjecting] = useState(false);
  const [monitorError, setMonitorError] = useState('');
  const [timerBusy, setTimerBusy] = useState(false);
  const [timerError, setTimerError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Passo 1: perguntas
  const [nome, setNome] = useState('');
  const { turmas, erro: erroTurmas } = useTurmasEstado();
  const [turmaId, setTurmaId] = useState('');
  const [papeis, setPapeis] = useState<ModoPapeis>('');
  const [modo, setModo] = useState<ScoringMode>('ctf_dynamic');
  const [ordem, setOrdem] = useState<CtfOrdem>('livre');
  const [novaSelecao, setNovaSelecao] = useState<Selecao>({});
  const { mapa: mapaAssuntos, erro: erroAssuntos, tentarDeNovo: carregarAssuntosDeNovo } = useCruzAssuntos(apiUrl && isValidApiUrl(apiUrl) ? apiUrl : undefined);
  const [novaPalavras, setNovaPalavras] = useState(12);
  const [novaDicas, setNovaDicas] = useState(30);
  const [novaReveals, setNovaReveals] = useState(5);
  const cruzSala = tipo === 'cruz';
  const quemSala = tipo === 'quem';
  const [selQuem, setSelQuem] = useState<SelecaoQuemValor>(SELECAO_QUEM_PADRAO);
  const quemDisponiveis = conceitosDaSelecao(selQuem).length;
  const quemSemGabarito = quemSala && !gabaritoMissao('quem_bd_01');
  const [usarTimer, setUsarTimer] = useState(false);
  const [minutos, setMinutos] = useState(60);
  const catalog = useMissions();
  const pool = useMemo(
    () => catalog.map((m) => ({ package: m.package as string, packageName: m.packageName, m })),
    [catalog]
  );
  const packages = useMemo(() => {
    const map = new Map<string, { id: string; nome: string; count: number }>();
    pool.forEach((p) => {
      const cur = map.get(p.package) || { id: p.package, nome: p.packageName, count: 0 };
      cur.count++;
      map.set(p.package, cur);
    });
    return Array.from(map.values());
  }, [pool]);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    // começam marcadas só as missões publicadas do banco; os pacotes prontos você escolhe no menu de disciplinas
    setSelected(new Set(nfc ? packages.filter((p) => p.id === 'banco').map((p) => p.id) : []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipo, packages.length]);

  const [bank, setBank] = useState<BankQuestion[]>([]);
  const [bankMsg, setBankMsg] = useState('');
  const [bankSel, setBankSel] = useState<Set<string>>(new Set());
  const [bankTry, setBankTry] = useState(0);
  const [bankKeyInput, setBankKeyInput] = useState('');
  const [bankKeyBusy, setBankKeyBusy] = useState(false);
  const connectBank = async () => {
    const k = bankKeyInput.trim();
    if (!k) return;
    setBankKeyBusy(true);
    try {
      await pingBanco(k);
      saveBancoKey(k);
      setBankKeyInput('');
      setBankMsg('');
      setBankTry((n) => n + 1);
    } catch (e) {
      setBankMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setBankKeyBusy(false);
    }
  };
  useEffect(() => {
    if (!getBancoKey()) {
      setBankMsg('Digite a chave do banco de perguntas abaixo para usar as suas perguntas aqui.');
      return;
    }
    listBanco()
      .then((list) => {
        setBank(list);
        if (!nfc) {
          // Seleção vinda do Banco de perguntas ("CTF Online")
          const pre = new Set(takeCtfPrefill().filter((id) => list.some((q) => q.id === id)));
          if (pre.size) {
            setBankSel(pre);
            setSelected(new Set());
          }
        }
      })
      .catch((e) => setBankMsg(e instanceof Error ? e.message : String(e)));
  }, [nfc, bankTry]);
  // Pacotes prontos do catálogo (Linux, Banco de Dados, Informática Básica, Construção de Sites…) entram no mesmo menu de disciplinas do banco.
  // As missões publicadas a partir do banco ('banco') já aparecem como perguntas do banco.
  const catalogAsBank = useMemo<BankQuestion[]>(
    () =>
      pool
        .filter((p) => p.package !== 'banco' && p.m.resposta_curta)
        .map(({ m }) => ({
          id: `cat:${m.tag_id}`,
          // Linux entra em Fundamentos de Sistemas Operacionais (assunto "Linux");
          // todos os pacotes de SQL entram em Banco de Dados, cada pacote como um assunto.
          disciplina: String(m.package).startsWith('linux')
            ? 'Fundamentos de Sistemas Operacionais'
            : String(m.package).startsWith('info_')
              ? 'Informática Básica'
              : String(m.package).startsWith('web_')
                ? 'Construção de Sites 1'
                : 'Banco de Dados',
          assunto: String(m.package).startsWith('linux') ? 'Linux' : m.packageName,
          tipo: m.opcoes?.length ? ('multipla' as const) : ('exata' as const),
          pergunta: m.pergunta,
          resposta: m.resposta_curta,
          aceitas: m.alternatives || [],
          opcoes: m.opcoes || [],
          xp: m.xp_valor,
          explicacao: m.explanation || '',
          ativo: true,
        })),
    [pool]
  );
  const pickerQuestions = useMemo(() => [...bank, ...catalogAsBank], [bank, catalogAsBank]);
  const bankPool = useMemo(() => bank.filter((q) => bankSel.has(q.id)), [bank, bankSel]);
  const catalogPicked = useMemo(
    () => catalogAsBank.filter((q) => bankSel.has(q.id)).map((q) => pool.find((p) => `cat:${p.m.tag_id}` === q.id)!),
    [catalogAsBank, bankSel, pool]
  );
  const chosen = [...pool.filter((p) => selected.has(p.package)), ...catalogPicked];
  const total = chosen.length + bankPool.length;

  const activeRoom = rooms.find((r) => r.token === activeToken) || null;
  const emAndamento = rooms.filter((r) => r.status !== 'encerrada' || r.token === activeToken);
  const historico = rooms.filter((r) => r.status === 'encerrada' && r.token !== activeToken).sort((a, b) => (b.encerradaEm ?? b.criada) - (a.encerradaEm ?? a.criada));
  const persist = (next: CtfStoredRoom[]) => {
    setAllRooms(next);
    saveTeacherRooms(next);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiUrl || !isValidApiUrl(apiUrl)) {
      setError(apiUrl ? explainInvalidApiUrl(apiUrl) : 'Configure primeiro a URL do servidor (Google Apps Script).');
      setShowSetup(true);
      return;
    }
    if (total === 0 && !cruzSala && !quemSala) {
      setError('Selecione ao menos uma pergunta.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      if (cruzSala) {
        const nomeCruz = nome.trim() || `Cruzada · ${rotuloSelecao(mapaAssuntos, novaSelecao).slice(0, 60)}`;
        const r = await ctfCall<{ token: string; adminKey: string; tipo?: string; ordem?: string }>(
          'createRoom',
          { nome: nomeCruz, modo, tipo: 'cruz', ordem: 'cruzadinha', ...(turmaId ? { turma: turmaId } : {}), selecao: selecaoParaEnvio(mapaAssuntos, novaSelecao), palavras: novaPalavras, dicas: novaDicas, reveals: novaReveals, ...(usarTimer ? { minutos } : {}) },
          apiUrl,
        );
        if (r.tipo !== 'cruz') {
          throw new Error('O servidor está numa versão antiga e não tem a Cruzada Online. Atualize o script do Apps Script (versão 23) e publique uma nova versão.');
        }
        const st: CtfStoredRoom = { tipo, token: r.token, adminKey: r.adminKey, nome: nomeCruz, api: apiUrl, criada: Date.now() };
        persist([st, ...allRooms]);
        setActiveToken(st.token);
        setNome('');
        return;
      }
      if (quemSala) {
        if (!quemDisponiveis) throw new Error('Marque ao menos uma disciplina e uma dificuldade.');
        const missions = montarRodadasQuem(selQuem, gabaritoMissao);
        const nomeQuem = nome.trim() || selQuem.disciplinas.join(', ').slice(0, 80);
        const r = await ctfCall<{ token: string; adminKey: string; tipo?: string }>(
          'createRoom',
          { nome: nomeQuem, modo, tipo: 'quem', missions, ...(turmaId ? { turma: turmaId } : {}), ...(usarTimer ? { minutos } : {}) },
          apiUrl,
        );
        if (r.tipo !== 'quem') {
          throw new Error('O servidor está numa versão antiga e não tem o Quem sou eu?. Atualize o script do Apps Script (versão 37) e publique uma nova versão.');
        }
        const st: CtfStoredRoom = { tipo, token: r.token, adminKey: r.adminKey, nome: nomeQuem, api: apiUrl, criada: Date.now() };
        persist([st, ...allRooms]);
        setActiveToken(st.token);
        setNome('');
        return;
      }
      if (chosen.some(({ m }) => !m.resposta_curta)) {
        throw new Error('O gabarito das missões prontas está protegido. Conecte a chave do banco (no campo abaixo) para liberar as respostas neste aparelho e crie a sala de novo.');
      }
      const missions: CtfMissionPayload[] = chosen.map(({ m }) => ({
        tag_id: m.tag_id,
        categoria: 'category' in m ? m.category : '',
        pacote: m.packageName,
        pergunta: m.pergunta,
        resposta: m.resposta_curta,
        alternativas: m.alternatives || [],
        xp: m.xp_valor,
        explicacao: m.explanation || '',
        ...(nfc && m.opcoes?.length ? { opcoes: m.opcoes } : {}),
      }));
      missions.push(...bankPool.map(bankToCtfPayload));
      const nomeSala = nome.trim() || `${txt.nome} ${new Date().toLocaleDateString('pt-BR')}`;
      const res = await ctfCall<{ token: string; adminKey: string; tipo?: string; ordem?: string }>('createRoom', { nome: nomeSala, modo, missions, bancoLiberado: false, tipo, ...(turmaId ? { turma: turmaId } : {}), ...(papeis ? { papeis } : {}), ...(tipo === 'ctf' ? { ordem } : {}), ...(usarTimer ? { minutos } : {}) }, apiUrl);
      if (nfc && res.tipo !== 'rali') {
        throw new Error('O servidor está numa versão antiga e criou uma sala de CTF. Atualize o script do Apps Script (versão 6) e publique uma nova versão.');
      }
      if (!nfc && ordem === 'livre' && res.ordem !== 'livre') {
        throw new Error('O servidor está numa versão antiga e não tem o modo livre. O servidor em uso termina em …' + apiTail(apiUrl) + '. Confira em Servidor (Apps Script) se é o da versão 10, ou escolha “Em ordem”.');
      }
      const stored: CtfStoredRoom = { tipo, token: res.token, adminKey: res.adminKey, nome: nomeSala, api: apiUrl, criada: Date.now() };
      persist([stored, ...allRooms]);
      setActiveToken(stored.token);
      setNome('');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const loadView = useCallback(async () => {
    if (!activeRoom) return;
    try {
      const v = await ctfCall<CtfTeacherView>('teacherRoom', { token: activeRoom.token, adminKey: activeRoom.adminKey }, activeRoom.api);
      setView(v);
      setMonitorError('');
    } catch (err) {
      setMonitorError(err instanceof Error ? err.message : String(err));
    }
  }, [activeRoom]);

  useEffect(() => {
    setView(null);
    if (!activeRoom) return;
    loadView();
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') loadView();
    }, POLL_MS);
    return () => clearInterval(id);
  }, [activeRoom, loadView]);

  // Histórico guardado no servidor (Apps Script): traz salas de outros aparelhos e as estatísticas
  type SrvRoom = { token: string; nome: string; tipo: 'ctf' | 'rali'; adminKey: string; status: 'aberta' | 'encerrada'; criada: number; encerrada: number; total: number; participantes: number; taxa_acerto: number; xp_medio: number };
  const [srv, setSrv] = useState<Record<string, SrvRoom>>({});
  const [syncMsg, setSyncMsg] = useState('');
  const [syncBusy, setSyncBusy] = useState(false);
  const syncServidor = async (silencioso = false) => {
    const chave = getBancoKey();
    if (!apiUrl || !isValidApiUrl(apiUrl)) return;
    if (!chave) {
      if (!silencioso) setSyncMsg('Conecte o banco (chave) no passo 1 para sincronizar o histórico com o servidor.');
      return;
    }
    setSyncBusy(true);
    try {
      const r = await ctfCall<{ salas: SrvRoom[] }>('salasList', { chave }, apiUrl);
      const mapa: Record<string, SrvRoom> = {};
      r.salas.forEach((x) => (mapa[x.token] = x));
      setSrv(mapa);
      const locais = new Map(allRooms.map((x) => [x.token, x]));
      let novas = 0;
      const merged = [...allRooms.map((x) => {
        const sv = mapa[x.token];
        return sv ? { ...x, status: sv.status, encerradaEm: sv.encerrada || undefined } : x;
      })];
      r.salas.forEach((x) => {
        if (locais.has(x.token)) return;
        novas++;
        merged.push({ tipo: x.tipo, token: x.token, nome: x.nome, adminKey: x.adminKey, api: apiUrl, criada: x.criada, status: x.status, encerradaEm: x.encerrada || undefined });
      });
      merged.sort((a, b) => b.criada - a.criada);
      persist(merged);
      setSyncMsg(novas > 0 ? `${novas} sala(s) do servidor adicionada(s) ao histórico.` : 'Histórico já está em dia com o servidor.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!silencioso) setSyncMsg(/desconhecida/i.test(msg) ? 'O servidor ainda não tem o histórico. Atualize o script do Apps Script (versão 11) e publique uma nova versão.' : msg);
    } finally {
      setSyncBusy(false);
    }
  };
  useEffect(() => {
    void syncServidor(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiUrl]);

  const markStatus = (token: string, status: 'aberta' | 'encerrada') => {
    persist(
      allRooms.map((r) =>
        r.token !== token ? r : { ...r, status, encerradaEm: status === 'encerrada' ? r.encerradaEm ?? Date.now() : undefined }
      )
    );
  };
  // mantém o histórico em dia mesmo se a sala foi encerrada por outro aparelho
  useEffect(() => {
    if (!view || !activeRoom || view.sala.token !== activeRoom.token) return;
    if ((activeRoom.status ?? 'aberta') !== view.sala.status) markStatus(activeRoom.token, view.sala.status);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view?.sala.status, view?.sala.token]);

  const novaSala = () => {
    setActiveToken(null);
    setView(null);
    setTimeout(() => {
      const f = document.getElementById('passo-1');
      f?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      (f?.querySelector('input') as HTMLInputElement | null)?.focus();
    }, 50);
  };

  const toggleStatus = async () => {
    if (!activeRoom || !view) return;
    const next = view.sala.status === 'aberta' ? 'encerrada' : 'aberta';
    if (next === 'encerrada' && !window.confirm(`Encerrar a sala? ${nfc ? 'As equipes' : 'Os alunos'} não poderão mais enviar respostas e o resultado final será exibido.`)) return;
    try {
      await ctfCall('setStatus', { token: activeRoom.token, adminKey: activeRoom.adminKey, status: next }, activeRoom.api);
      markStatus(activeRoom.token, next);
      loadView();
    } catch (err) {
      setMonitorError(err instanceof Error ? err.message : String(err));
    }
  };

  const skewMs = useMemo(() => (view?.sala.agora ? Date.now() - view.sala.agora : 0), [view]);
  const handleTimer = async (op: TimerOp, minutos?: number) => {
    if (!activeRoom) return;
    if (op === 'off' && !window.confirm('Desligar o cronômetro? A sala fica sem limite de tempo.')) return;
    setTimerBusy(true);
    setTimerError('');
    try {
      const r = await ctfCall<Pick<CtfTeacherView, 'sala'>>('setTimer', { token: activeRoom.token, adminKey: activeRoom.adminKey, op, minutos }, activeRoom.api);
      setView((v) => (v ? { ...v, sala: r.sala } : v));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setTimerError(/desconhecida/i.test(msg) ? 'O servidor desta sala é de uma versão anterior. Atualize o código do Apps Script e publique uma nova versão.' : msg);
    } finally {
      setTimerBusy(false);
    }
  };

  const toggleBanco = async () => {
    if (!activeRoom || !view) return;
    try {
      await ctfCall('setBanco', { token: activeRoom.token, adminKey: activeRoom.adminKey, liberado: !view.sala.banco }, activeRoom.api);
      loadView();
    } catch (err) {
      setMonitorError(err instanceof Error ? err.message : String(err));
    }
  };

  const toggleTerminal = async () => {
    if (!activeRoom || !view) return;
    try {
      await ctfCall('setTerminal', { token: activeRoom.token, adminKey: activeRoom.adminKey, liberado: !view.sala.terminal }, activeRoom.api);
      loadView();
    } catch (err) {
      setMonitorError(err instanceof Error ? err.message : String(err));
    }
  };

  const [dicasCruz, setDicasCruz] = useState(30);
  const [revealsCruz, setRevealsCruz] = useState(5);
  const [palavrasCruz, setPalavrasCruz] = useState(12);
  const [bancoCruzAberto, setBancoCruzAberto] = useState(false);
  const cruzBancoCall = useCallback(
    <T,>(acao: string, dados: Record<string, unknown> = {}) =>
      activeRoom ? ctfCall<T>(acao, { token: activeRoom.token, adminKey: activeRoom.adminKey, ...dados }, activeRoom.api) : Promise.reject(new Error('Abra uma sala primeiro.')),
    [activeRoom],
  );
  // O servidor monta a grade a partir da aba CruzBanco da planilha e guarda as respostas; nova = gerar outra grade
  const setCruzadinha = async (dicas: number | null, palavras = palavrasCruz, nova = false, reveals = revealsCruz) => {
    if (!activeRoom) return;
    try {
      await ctfCall('setCruzadinha', { token: activeRoom.token, adminKey: activeRoom.adminKey, dicas, palavras, nova, reveals }, activeRoom.api);
      loadView();
    } catch (err) {
      setMonitorError(err instanceof Error ? err.message : String(err));
    }
  };
  useEffect(() => {
    const d = view?.sala.cruzadinha;
    if (typeof d === 'number') setDicasCruz(d);
    if (view?.sala.cruzadinha_palavras) setPalavrasCruz(view.sala.cruzadinha_palavras);
    if (typeof view?.sala.cruzadinha_reveals === 'number') setRevealsCruz(view.sala.cruzadinha_reveals);
  }, [view?.sala.cruzadinha, view?.sala.cruzadinha_palavras, view?.sala.cruzadinha_reveals]);

  const [debrief, setDebrief] = useState<CtfDebrief | null>(null);
  const [debriefErr, setDebriefErr] = useState('');
  const [debriefBusy, setDebriefBusy] = useState(false);
  const loadDebrief = useCallback(async () => {
    if (!activeRoom) return;
    setDebriefBusy(true);
    try {
      const d = await ctfCall<CtfDebrief>('debriefTeacher', { token: activeRoom.token, adminKey: activeRoom.adminKey }, activeRoom.api);
      setDebrief(d);
      setDebriefErr('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setDebriefErr(/desconhecida/i.test(msg) ? 'O servidor ainda não tem o debriefing. Atualize o script do Apps Script (versão 10) e publique uma nova versão.' : msg);
    } finally {
      setDebriefBusy(false);
    }
  }, [activeRoom]);
  useEffect(() => {
    setDebrief(null);
    setDebriefErr('');
  }, [activeRoom?.token]);

  const toggleDebriefing = async () => {
    if (!activeRoom || !view) return;
    try {
      await ctfCall('setDebriefing', { token: activeRoom.token, adminKey: activeRoom.adminKey, liberado: !view.sala.debriefing }, activeRoom.api);
      loadView();
    } catch (err) {
      setDebriefErr(/desconhecida/i.test(err instanceof Error ? err.message : '') ? 'O servidor ainda não tem o debriefing. Atualize o script do Apps Script (versão 10) e publique uma nova versão.' : err instanceof Error ? err.message : String(err));
    }
  };

  const forgetRoom = (token: string) => {
    if (!window.confirm('Remover esta sala da lista deste navegador? (Os dados continuam na planilha.)')) return;
    persist(allRooms.filter((r) => r.token !== token));
    if (activeToken === token) setActiveToken(rooms.find((r) => r.token !== token)?.token ?? null);
  };

  // Apaga de vez: remove a sala e os resultados da planilha (só salas encerradas) e tira do histórico daqui.
  const apagarSala = async (r: CtfStoredRoom) => {
    if (!window.confirm(`Apagar “${r.nome}” de vez?\n\nA sala é encerrada e ela e todos os resultados somem da planilha. Não dá para desfazer.`)) return;
    try {
      await ctfCall('deleteRoom', { token: r.token, adminKey: r.adminKey, encerrar: true }, r.api || apiUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/desconhecida/i.test(msg)) {
        setSyncMsg('O servidor ainda não sabe apagar salas. Atualize o script do Apps Script (versão 21) e publique uma nova versão.');
        return;
      }
      // sala que já não existe no servidor: basta tirar da lista
      if (!/n[aã]o encontrad/i.test(msg)) {
        setSyncMsg(msg);
        return;
      }
    }
    persist(allRooms.filter((x) => x.token !== r.token));
    setSrv((m) => {
      const n = { ...m };
      delete n[r.token];
      return n;
    });
    setSyncMsg(`Sala “${r.nome}” apagada de vez.`);
  };

  const liberar = async (nomeAluno: string) => {
    if (!activeRoom) return;
    if (!window.confirm(`Liberar "${nomeAluno}" para entrar em outro celular? O progresso continua; o aparelho antigo deixa de valer.`)) return;
    try {
      await liberarNome(activeRoom.token, activeRoom.adminKey, nomeAluno);
      window.alert(`${nomeAluno} liberado: agora é só entrar no celular novo.`);
    } catch (e) {
      window.alert(e instanceof Error ? e.message : String(e));
    }
  };

  const downloadCsv = () => {
    if (!view || !activeRoom) return;
    // Planilhas executam células que começam com = + - @ : o apóstrofo as mantém como texto
    const esc = (v: string | number) => `"${String(v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
    const head = [txt.singular, ...(nfc ? ['integrantes'] : []), 'posicao', 'xp', nfc ? 'missoes_resolvidas' : livre ? 'desafios_resolvidos' : 'fases_concluidas', 'erros', 'fogos'];
    const lines = view.alunos.map((a, i) =>
      [a.nome, ...(nfc ? [(a.integrantes || []).join('; ')] : []), i + 1, a.xp, porAcertos ? a.acertos : Math.min(a.fase_atual - 1, view.sala.total), a.erros, a.fogos].map(esc).join(',')
    );
    const blob = new Blob(['﻿' + [head.map(esc).join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `resultado-${tipo}-${activeRoom.token}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const salaCruz = !nfc && view?.sala.ordem === 'cruzadinha';
  const livre = !nfc && view?.sala.ordem === 'livre';
  const porAcertos = nfc || livre || salaCruz;
  const unidade = salaCruz ? 'palavras' : livre ? 'desafios' : txt.unidade;
  const inviteLink = activeRoom ? buildStudentLink(activeRoom.token, activeRoom.api, tipo) : '';
  const siteLink = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}#/${tipo === 'cruz' ? 'cruzada' : tipo === 'quem' ? 'quem-sou-eu' : tipo}` : '';
  const Icon = nfc ? Radio : cruzSala ? Puzzle : quemSala ? HelpCircle : Flag;
  const accentText = nfc ? 'text-emerald-300' : 'text-orange-300';
  const input = `w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:ring-2 ${nfc ? 'focus:ring-emerald-500' : 'focus:ring-orange-500'}`;
  const accentCheck = nfc ? 'accent-emerald-600' : 'accent-orange-500';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <header className="space-y-3">
        <BackPill onClick={onBack}>Painel do professor</BackPill>
        <div className="hub-faixa flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${nfc ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-orange-500/10 border-orange-500/30 text-orange-300'}`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-black italic leading-none tracking-tight text-white">{txt.nome} · painel do professor</h1>
              <p className="text-sm text-slate-400 max-w-2xl">{txt.tagline}</p>
            </div>
          </div>
          {tools && <div className="flex flex-wrap items-center gap-2">{tools}</div>}
        </div>
        <ol className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs" aria-label="Roteiro da aula">
          {[cruzSala ? 'Assunto' : quemSala ? 'Conceitos' : 'Perguntas', 'Turma', 'Ao vivo', 'Resultados', 'Debriefing'].map((l, i) => {
            const disabled = i > 0 && !activeRoom;
            return (
              <li key={l}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => document.getElementById(`passo-${i + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  title={disabled ? 'Crie ou abra uma sala para usar esta etapa' : `Ir para: ${l}`}
                  className="w-full flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-left font-bold text-slate-300 transition hover:border-slate-600 hover:text-white disabled:opacity-50 disabled:hover:border-slate-800 disabled:hover:text-slate-300 disabled:cursor-not-allowed"
                >
                  <span className={`w-5 h-5 rounded-full text-[11px] font-black text-white flex items-center justify-center ${nfc ? 'bg-emerald-600' : 'bg-orange-600'}`}>{i + 1}</span>
                  {l}
                </button>
              </li>
            );
          })}
        </ol>
      </header>

      <BackendSetup apiUrl={apiUrl} onApiUrl={setApiUrl} open={showSetup} onToggle={() => setShowSetup((v) => !v)} onError={setError} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1 · Perguntas e nova sala */}
        <form id="passo-1" onSubmit={handleCreate} className="min-w-0 scroll-mt-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 h-fit">
          <StepTitle n={1} title={cruzSala ? 'Assunto e nova sala' : quemSala ? 'Conceitos e nova sala' : 'Perguntas e nova sala'} hint={cruzSala ? 'Escolha o assunto e gere o token.' : 'Escolha o conteúdo e gere o token.'} tone={tone} />
          <label className="block space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Nome da sala</span>
            <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Turma 2026.1 · Banco de Dados" className={input} />
          </label>
          <SeletorTurma erro={erroTurmas} turmas={turmas} value={turmaId} onChange={setTurmaId} className={input} />
          {!cruzSala && !quemSala && <SeletorPapeis value={papeis} onChange={setPapeis} quem={nfc ? 'equipe' : 'dupla'} />}

          <div className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pontuação</span>
            <div className="grid grid-cols-2 gap-1 bg-slate-950 border border-slate-800 rounded-xl p-1" role="radiogroup" aria-label="Pontuação">
              {(['ctf_dynamic', 'fixed'] as ScoringMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={modo === m}
                  onClick={() => setModo(m)}
                  className={`px-2 py-2 rounded-lg text-xs font-bold transition ${modo === m ? (nfc ? 'bg-emerald-600 text-white' : 'bg-orange-600 text-white') : 'text-slate-400 hover:text-white'}`}
                >
                  {m === 'ctf_dynamic' ? <><Fogo /> {quemSala ? 'Corrida' : 'CTF Dinâmico'}</> : 'XP fixo'}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              {quemSala
                ? modo === 'ctf_dynamic'
                  ? 'Corrida: quem descobre o conceito primeiro ganha o XP cheio; cada aluno seguinte ganha 10% a menos (mínimo 40%). As dicas descontam por cima.'
                  : 'Cada conceito vale o XP do nível (fácil 10, média 20, difícil 30), menos 20% por dica a mais.'
                : modo === 'ctf_dynamic' ? 'Quanto mais participantes resolvem a mesma missão, menos ela vale (mínimo 40%). Quem resolve primeiro ganha o selo de primeira captura.' : 'Cada missão vale sempre o XP original.'}
            </p>
          </div>

          {!nfc && !cruzSala && !quemSala && (
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Como os alunos avançam</span>
              <div className="grid grid-cols-2 gap-1 bg-slate-950 border border-slate-800 rounded-xl p-1" role="radiogroup" aria-label="Como os alunos avançam">
                {([['livre', 'Livre'], ['sequencial', 'Em ordem']] as [CtfOrdem, string][]).map(([o, label]) => (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={ordem === o}
                    onClick={() => setOrdem(o)}
                    className={`px-2 py-2 rounded-lg text-xs font-bold transition ${ordem === o ? 'bg-orange-600 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">
                {ordem === 'livre'
                  ? 'Painel de desafios: cada aluno escolhe a ordem e o ranking é por pontos.'
                  : 'Fase a fase: o aluno só libera a próxima fase ao acertar a atual.'}
              </p>
            </div>
          )}

          <div className="space-y-2">
            <label className="flex items-start gap-2 text-sm text-slate-200 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 cursor-pointer">
              <input type="checkbox" checked={usarTimer} onChange={(e) => setUsarTimer(e.target.checked)} className={`${accentCheck} mt-1`} />
              <span>
                Usar cronômetro
                <span className="block text-[11px] text-slate-500">Ao zerar, a sala trava as respostas sozinha. Você inicia, pausa e ajusta o tempo no passo 3.</span>
              </span>
            </label>
            {usarTimer && (
              <div className="flex items-center gap-3">
                <DurationInline id="sala-duracao" value={minutos} onChange={setMinutos} />
                <span className="text-xs text-slate-400">de 5 a 120 min</span>
              </div>
            )}
          </div>

          {quemSala ? (
            <>
              <SelecaoQuem valor={selQuem} onChange={setSelQuem} input={input} />
              {quemSemGabarito && (
                <div className="space-y-2 rounded-lg border border-amber-500/40 bg-amber-950/40 p-2.5">
                  <p className="text-[11px] text-amber-200">As respostas ficam no gabarito protegido. Digite a chave do banco para liberá-las neste aparelho.</p>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="password"
                      value={bankKeyInput}
                      onChange={(e) => setBankKeyInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void connectBank();
                        }
                      }}
                      placeholder="Chave do banco"
                      aria-label="Chave do banco"
                      autoComplete="off"
                      className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-900 px-2.5 py-2 text-sm text-slate-100"
                    />
                    <button type="button" onClick={() => void connectBank()} disabled={bankKeyBusy || !bankKeyInput.trim()} className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-bold text-slate-950 disabled:opacity-50">
                      {bankKeyBusy ? 'Conectando…' : 'Liberar'}
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : cruzSala ? (
            <fieldset className="min-w-0 space-y-3 rounded-2xl border-2 border-emerald-500/50 bg-emerald-500/5 p-3">
              <legend className="flex items-center gap-2 px-2 text-sm font-black uppercase tracking-wider text-emerald-300">
                <Puzzle className="w-4 h-4" /> Cruzadinha da sala
              </legend>
              <p className="text-[11px] text-slate-400">
                O servidor monta a grade com as palavras da disciplina e dos assuntos que você marcar, de qualquer disciplina do Banco (vindas das perguntas do Banco e da aba CruzBanco), e o aluno entra direto nela. O ranking conta as palavras acertadas.
              </p>
              {erroAssuntos ? (
                <div role="alert" className="space-y-1.5 text-xs text-rose-300">
                  <p>Não consegui carregar as disciplinas do servidor. Confira a conexão e tente de novo. Se o erro continuar, o Apps Script pode estar desatualizado: a Cruzada precisa da versão 23 ou mais nova.</p>
                  <button type="button" onClick={carregarAssuntosDeNovo} className="font-bold underline underline-offset-2">Tentar de novo</button>
                </div>
              ) : (
                <SelecaoCruz mapa={mapaAssuntos} valor={novaSelecao} onChange={setNovaSelecao} cor="emerald" />
              )}
              <div className="space-y-2">
                <label className="flex items-center justify-between gap-3">
                  <span className="text-[10px] leading-tight font-bold uppercase tracking-normal text-slate-400">Palavras (6 a 25)</span>
                  <input type="number" min={6} max={25} value={novaPalavras} onChange={(e) => setNovaPalavras(Math.max(6, Math.min(25, Math.floor(Number(e.target.value)) || 6)))} className={`${input} !w-24 text-center`} />
                </label>
                <label className="flex items-center justify-between gap-3">
                  <span className="text-[10px] leading-tight font-bold uppercase tracking-normal text-slate-400">Dicas de letra (0 a 30)</span>
                  <input type="number" min={0} max={30} value={novaDicas} onChange={(e) => setNovaDicas(Math.max(0, Math.min(30, Math.floor(Number(e.target.value)) || 0)))} className={`${input} !w-24 text-center`} />
                </label>
                <label className="flex items-center justify-between gap-3">
                  <span className="text-[10px] leading-tight font-bold uppercase tracking-normal text-slate-400">Revelar palavra (0 a 10)</span>
                  <input type="number" min={0} max={10} value={novaReveals} onChange={(e) => setNovaReveals(Math.max(0, Math.min(10, Math.floor(Number(e.target.value)) || 0)))} className={`${input} !w-24 text-center`} />
                </label>
              </div>
              <p className="text-[11px] text-slate-500">Para trocar ou incluir palavras, use “Banco de palavras” no passo 2 de qualquer sala; perguntas novas do Banco de perguntas entram sozinhas, pelo assunto.</p>
            </fieldset>
          ) : (
          <fieldset className={`min-w-0 space-y-3 rounded-2xl border-2 p-3 ${nfc ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-orange-500/50 bg-orange-500/5'}`}>
            <legend className={`flex items-center gap-2 px-2 text-sm font-black uppercase tracking-wider ${accentText}`}>
              <Selo tom="laranja" tamanho="sm" className="mr-2 align-middle"><Target /></Selo>Perguntas da sala
              <span className={`rounded-full px-2 py-0.5 text-xs font-black text-white ${nfc ? 'bg-emerald-600' : 'bg-orange-500'}`}>{total}</span>
            </legend>
            <p className="text-[11px] text-slate-400">
              Abra uma disciplina, depois um assunto, e marque o que quiser: a disciplina inteira, um assunto inteiro ou perguntas avulsas. Tudo que você marcar entra na sala.
            </p>

            {nfc && packages.filter((p) => p.id === 'banco').map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm text-slate-200 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selected.has(p.id)}
                  onChange={(e) => {
                    const next = new Set(selected);
                    if (e.target.checked) next.add(p.id);
                    else next.delete(p.id);
                    setSelected(next);
                  }}
                  className={accentCheck}
                />
                <span className="flex-1 min-w-0">
                  <span className="block truncate">Perguntas que você publicou no Rali NFC</span>
                  <span className="block text-[11px] text-slate-500">{p.nome}</span>
                </span>
                <span className="text-xs font-mono text-slate-500">{p.count}</span>
              </label>
            ))}

            {bank.length === 0 && bankMsg && (
              <p className="rounded-lg border border-amber-500/40 bg-amber-950/40 p-2 text-[11px] text-amber-200">
                Suas perguntas do banco não carregaram: {bankMsg}
              </p>
            )}
            {bank.length === 0 && (
              <div className="flex flex-wrap gap-2">
                <input
                  type="password"
                  value={bankKeyInput}
                  onChange={(e) => setBankKeyInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void connectBank();
                    }
                  }}
                  placeholder="Chave do seu banco de perguntas"
                  aria-label="Chave do banco de perguntas"
                  autoComplete="off"
                  className="min-w-0 flex-1 rounded-lg border border-slate-600 bg-slate-900 px-2.5 py-2 text-sm text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => void connectBank()}
                  disabled={bankKeyBusy || !bankKeyInput.trim()}
                  className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-bold text-slate-950 disabled:opacity-50"
                >
                  {bankKeyBusy ? 'Conectando…' : 'Conectar banco'}
                </button>
              </div>
            )}
            {bank.length > 0 && (
              <p className="text-[11px] text-emerald-300"><Check className="inline h-3 w-3" aria-hidden /> Seu banco está conectado: {bank.length} perguntas somadas aos pacotes prontos.</p>
            )}

            {pickerQuestions.length > 0 ? (
              <QuestionPicker questions={pickerQuestions} selected={bankSel} onChange={setBankSel} accent={nfc ? 'emerald' : 'orange'} />
            ) : (
              <p className="text-[11px] text-slate-500">{bankMsg || 'Nenhuma pergunta disponível.'}</p>
            )}
          </fieldset>
          )}

          {error && <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-lg p-2.5">{error}</p>}

          <Btn type="submit" size="lg" variant={nfc ? 'primary' : 'orange'} disabled={busy || (cruzSala && !erroAssuntos && totalSelecionado(mapaAssuntos, novaSelecao) < 6) || (quemSala && (!quemDisponiveis || quemSemGabarito))} className="w-full" icon={busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}>
            Criar sala e gerar token
          </Btn>
        </form>

        {/* 2 · Turma · 3 · Ao vivo · 4 · Resultados */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Salas em andamento">
            {emAndamento.map((r) => (
              <button
                key={r.token}
                role="tab"
                aria-selected={r.token === activeToken}
                onClick={() => setActiveToken(r.token)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  r.token === activeToken
                    ? nfc ? 'bg-emerald-600/15 border-emerald-500 text-emerald-200' : 'bg-orange-600/15 border-orange-500 text-orange-200'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span className="font-mono">{r.token}</span> · {r.nome}
              </button>
            ))}
            <Btn size="sm" variant={nfc ? 'primary' : 'orange'} onClick={novaSala} icon={<Plus className="w-4 h-4" />} title="Começar uma nova sala (a atual continua salva)">
              Nova sala
            </Btn>
          </div>

          {!activeRoom ? (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 p-10 text-center text-sm text-slate-400">
              {historico.length > 0 ? 'Nenhuma sala em andamento. Crie uma nova no passo 1 ou abra uma do histórico abaixo.' : 'Crie uma sala para gerar o token.'} O cronômetro, o telão e o ranking aparecem aqui depois. {nfc ? 'As equipes' : 'Os alunos'} abrem <span className="font-mono text-slate-300">{siteLink || `…/#/${tipo}`}</span>, digitam o token e {nfc ? 'o nome da equipe' : 'o nome'} e começam.
            </div>
          ) : (
            <>
              <div
                className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                  view?.sala.status === 'encerrada' ? 'border-red-500/40 bg-red-500/10' : 'border-slate-800 bg-slate-900'
                }`}
                role="status"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${view?.sala.status === 'encerrada' ? 'bg-red-500/20 text-red-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                    {view?.sala.status === 'encerrada' ? <Lock className="w-5 h-5" /> : <Power className="w-5 h-5" />}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-white truncate">{activeRoom.nome}</div>
                    <div className="text-xs text-slate-400">
                      {view?.sala.status === 'encerrada'
                        ? 'Sala encerrada e salva no histórico. Os resultados e o debriefing continuam disponíveis.'
                        : 'Sala em andamento. Ao encerrar, ela fica salva no histórico e você pode criar outra.'}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {view?.sala.status === 'encerrada' ? (
                    <>
                      <Btn size="sm" variant="ghost" disabled={!view} onClick={toggleStatus} icon={<Unlock className="w-4 h-4" />}>Reabrir</Btn>
                      <Btn size="sm" variant={nfc ? 'primary' : 'orange'} onClick={novaSala} icon={<Plus className="w-4 h-4" />}>Criar nova sala</Btn>
                    </>
                  ) : (
                    <Btn size="sm" variant="danger" disabled={!view} onClick={toggleStatus} icon={<Lock className="w-4 h-4" />}>Encerrar sala</Btn>
                  )}
                </div>
              </div>

              <section id="passo-2" className="scroll-mt-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4" aria-label="Turma">
                <StepTitle n={2} title="Turma" hint={`Passe o token, o link ou o QR code para ${nfc ? 'as equipes' : 'os alunos'}.`} tone={tone} />
                <div className="flex flex-wrap items-center justify-between gap-5">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Token · {activeRoom.nome}</div>
                    <div className={`text-5xl font-mono font-black tracking-[0.25em] select-all ${accentText}`}>{activeRoom.token}</div>
                    <p className="mt-2 text-xs text-slate-400">
                      Entrar em <span className="font-mono text-slate-200">{siteLink}</span> {txt.entrada}.
                      {view && (
                        <span className={`ml-2 inline-flex items-center gap-1 font-bold ${view.sala.status === 'aberta' ? 'text-emerald-400' : 'text-red-400'}`}>
                          <Power className="w-3 h-3" /> {view.sala.status === 'aberta' ? 'sala aberta' : 'sala encerrada'}
                        </span>
                      )}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Btn size="sm" onClick={() => copy('token', activeRoom.token)} icon={copied === 'token' ? <Check className="w-4 h-4 text-emerald-500" /> : <Clipboard className="w-4 h-4" />}>Copiar token</Btn>
                      <Btn size="sm" onClick={() => copy('link', inviteLink)} icon={copied === 'link' ? <Check className="w-4 h-4 text-emerald-500" /> : <Link2 className="w-4 h-4" />}>Copiar link de convite</Btn>
                      {!nfc && !cruzSala && (
                        <Btn size="sm" disabled={!view} onClick={toggleBanco} icon={<Database className="w-4 h-4" />} title="Mostra ou esconde o console SQLite e o download do banco para os alunos">
                          Console SQL: {view?.sala.banco ? 'liberado' : 'oculto'}
                        </Btn>
                      )}
                      {!cruzSala && <Btn size="sm" disabled={!view} onClick={toggleTerminal} icon={<Terminal className="w-4 h-4" />} title="Mostra ou esconde o terminal Linux simulado para os alunos">
                        Terminal Linux: {view?.sala.terminal ? 'liberado' : 'oculto'}
                      </Btn>}
                      {cruzSala && (
                        <>
                          <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500" title="Quantas dicas de letra cada aluno pode usar na Cruzadinha (0 = sem dicas)">
                            Dicas de letra
                            <input
                              type="number"
                              min={0}
                              max={30}
                              value={dicasCruz}
                              onChange={(e) => setDicasCruz(Math.max(0, Math.min(30, Math.floor(Number(e.target.value)) || 0)))}
                              onBlur={() => view?.sala.cruzadinha != null && dicasCruz !== view.sala.cruzadinha && setCruzadinha(dicasCruz)}
                              className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm font-black text-slate-800"
                            />
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500" title="Quantas vezes cada aluno pode usar Revelar palavra (0 a 10; vale 0 pontos)">
                            Revelar palavra
                            <input
                              type="number"
                              min={0}
                              max={10}
                              value={revealsCruz}
                              onChange={(e) => setRevealsCruz(Math.max(0, Math.min(10, Math.floor(Number(e.target.value)) || 0)))}
                              onBlur={() => view?.sala.cruzadinha != null && revealsCruz !== (view.sala.cruzadinha_reveals ?? 5) && setCruzadinha(dicasCruz, palavrasCruz, false, revealsCruz)}
                              className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm font-black text-slate-800"
                            />
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500" title="Quantas palavras tem a grade (6 a 25). Defina antes de liberar: mudar com a sala em andamento refaz a grade.">
                            Palavras
                            <input
                              type="number"
                              min={6}
                              max={25}
                              value={palavrasCruz}
                              onChange={(e) => setPalavrasCruz(Math.max(6, Math.min(25, Math.floor(Number(e.target.value)) || 6)))}
                              onBlur={() => view?.sala.cruzadinha != null && palavrasCruz !== (view.sala.cruzadinha_palavras ?? 12) && setCruzadinha(dicasCruz, palavrasCruz)}
                              className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm font-black text-slate-800"
                            />
                          </label>
                          {!!view?.sala.cruzadinha_assuntos?.length && (
                            <span className="text-xs font-bold text-slate-500" title="Assuntos escolhidos ao criar a sala">Assuntos: {view.sala.cruzadinha_assuntos.join(', ')}</span>
                          )}
                          {view?.sala.cruzadinha != null && (
                            <Btn size="sm" variant="ghost" onClick={() => window.confirm('Gerar uma grade nova? O que os alunos digitaram na grade atual se perde (o XP já ganho continua).') && setCruzadinha(dicasCruz, palavrasCruz, true)} title="Sorteia outra grade com as palavras da aba CruzBanco">
                              Nova grade
                            </Btn>
                          )}
                          <Btn size="sm" variant="ghost" onClick={() => setBancoCruzAberto((v) => !v)} title="Importar e conferir o banco de palavras da Cruzadinha (fica só na sua planilha)">
                            Banco de palavras
                          </Btn>
                        </>
                      )}
                      <Btn size="sm" variant="ghost" onClick={() => void apagarSala(activeRoom)} icon={<Trash2 className="w-4 h-4" />} title="Encerra e apaga a sala e os resultados da planilha, de vez">Apagar de vez</Btn>
                    </div>
                    {cruzSala && bancoCruzAberto && <CruzBancoPanel call={cruzBancoCall} />}
                  </div>
                  <QrImage text={inviteLink} size={132} label="QR code do convite" />
                </div>
              </section>

              <section id="passo-3" className="scroll-mt-4 space-y-3" aria-label="Ao vivo">
                <StepTitle n={3} title="Ao vivo" hint="Cronômetro, telão e controle da sala." tone={tone} />
                <TimerControl timer={view?.sala.timer} skewMs={skewMs} busy={timerBusy || !view} error={timerError} onOp={handleTimer} />
                <div className="flex flex-wrap items-center gap-2">
                  <Btn size="lg" variant={nfc ? 'primary' : 'orange'} onClick={() => setProjecting(true)} icon={<MonitorPlay className="w-5 h-5" />} title="Ranking e cronômetro em tela cheia">
                    Abrir telão
                  </Btn>
                  <Btn
                    size="lg"
                    variant={view?.sala.status === 'encerrada' ? 'primary' : 'danger'}
                    disabled={!view}
                    onClick={toggleStatus}
                    icon={view?.sala.status === 'encerrada' ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                  >
                    {view?.sala.status === 'encerrada' ? 'Reabrir sala' : 'Encerrar sala'}
                  </Btn>
                  <Btn size="lg" onClick={loadView} icon={<RefreshCw className="w-5 h-5" />} aria-label="Atualizar agora">Atualizar</Btn>
                </div>
              </section>

              <section id="passo-4" className="scroll-mt-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4" aria-label="Resultados">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <StepTitle n={4} title="Resultados" hint="Ranking e andamento, atualizados sozinhos." tone={tone} />
                  <Btn size="sm" disabled={!view || view.alunos.length === 0} onClick={downloadCsv} icon={<Download className="w-4 h-4" />}>Baixar CSV</Btn>
                </div>
                {monitorError && <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-lg p-2.5">{monitorError}</p>}
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Users className={`w-4 h-4 ${nfc ? 'text-emerald-400' : 'text-orange-400'}`} /> {view ? view.alunos.length : '…'} {view?.alunos.length === 1 ? txt.singular : txt.plural} · {view?.sala.total ?? '…'} {unidade}
                </div>
                {view && (() => {
                  const r = resumoPainel(view);
                  if (!r.disponivel || view.alunos.length === 0) return null;
                  return (
                    <div className="grid gap-2 sm:grid-cols-3 text-xs" aria-label="Painel ao vivo">
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
                        <p className="font-black uppercase tracking-wider text-emerald-300">● Ativos agora</p>
                        <p className="mt-0.5 text-lg font-black text-white">{r.ativos} <span className="text-xs font-normal text-slate-400">de {view.alunos.length}</span></p>
                      </div>
                      <div className={`rounded-xl border p-2.5 ${r.parados.length ? 'border-amber-500/40 bg-amber-500/10' : 'border-slate-800 bg-slate-950'}`}>
                        <p className="font-black uppercase tracking-wider text-amber-300">⏸ Parados há {PARADO_MIN}+ min</p>
                        <p className="mt-0.5 text-slate-200">{r.parados.length ? r.parados.slice(0, 4).map((p) => `${p.nome} (${p.minutos} min)`).join(' · ') + (r.parados.length > 4 ? ` · +${r.parados.length - 4}` : '') : 'Ninguém parado'}</p>
                      </div>
                      <div className={`rounded-xl border p-2.5 ${r.maisErros.length ? 'border-rose-500/30 bg-rose-500/10' : 'border-slate-800 bg-slate-950'}`}>
                        <p className="font-black uppercase tracking-wider text-rose-300">✖ Mais erros</p>
                        <p className="mt-0.5 text-slate-200">{r.maisErros.length ? r.maisErros.map((e) => `${e.nome} (${e.erros})`).join(' · ') : 'Sem erros ainda'}</p>
                      </div>
                    </div>
                  );
                })()}
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-950 text-[11px] uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="text-left px-3 py-2">#</th>
                        <th className="text-left px-3 py-2">{nfc ? 'Equipe' : 'Aluno'}</th>
                        <th className="text-left px-3 py-2 min-w-[140px]">Progresso</th>
                        <th className="text-right px-3 py-2">XP</th>
                        <th className="text-right px-3 py-2" title="Primeiras capturas"><Fogo /></th>
                        <th className="text-right px-3 py-2">Erros</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {(view?.alunos ?? []).map((a, i) => {
                        const tot = Math.max(1, view!.sala.total);
                        const done = porAcertos ? Math.min(a.acertos, tot) : Math.min(a.fase_atual - 1, tot);
                        return (
                          <tr key={`${a.nome}-${i}`} className="hover:bg-slate-950/50">
                            <td className="px-3 py-2 font-mono text-slate-500">{i + 1}</td>
                            <td className="px-3 py-2">
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-slate-100">{a.nome}</span>
                                {(() => { const m = minutosParado(a, view!.agora || Date.now()); return m !== null && m >= PARADO_MIN ? <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300" title="Sem atividade">⏸ {m} min</span> : null; })()}
                                <button
                                  type="button"
                                  onClick={() => void liberar(a.nome)}
                                  className="rounded p-1 text-slate-600 hover:bg-slate-800 hover:text-amber-300"
                                  title="Trocou de celular? Libera este nome para entrar em outro aparelho"
                                  aria-label={`Liberar ${a.nome} para outro celular`}
                                >
                                  <KeyRound className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              {nfc && a.integrantes && a.integrantes.length > 0 && <div className="text-[11px] text-slate-400">{a.integrantes.join(', ')}</div>}
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                                  <div className="h-full bg-emerald-500" style={{ width: `${(done / tot) * 100}%` }} />
                                </div>
                                <span className="font-mono text-xs text-slate-400 w-12 text-right">{done}/{tot}</span>
                              </div>
                            </td>
                            <td className="px-3 py-2 text-right font-mono font-bold text-emerald-300">{a.xp}</td>
                            <td className="px-3 py-2 text-right font-mono text-orange-300">{a.fogos || ''}</td>
                            <td className="px-3 py-2 text-right font-mono text-rose-300">{a.erros}</td>
                          </tr>
                        );
                      })}
                      {view && view.alunos.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                            Aguardando {nfc ? 'as equipes' : 'os alunos'} entrarem com o token…
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-slate-500">Atualiza sozinho a cada 10 segundos. A chave de administração desta sala fica salva só neste navegador.</p>
              </section>

              <section id="passo-5" className="scroll-mt-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4" aria-label="Debriefing">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <StepTitle n={5} title="Debriefing" hint={`Gabarito com explicações. Só ${nfc ? 'as equipes' : 'os alunos'} veem depois que você liberar.`} tone={tone} />
                  <div className="flex flex-wrap items-center gap-2">
                    <Btn size="sm" onClick={loadDebrief} disabled={debriefBusy} icon={<RefreshCw className="w-4 h-4" />}>
                      {debrief ? 'Atualizar gabarito' : 'Ver gabarito'}
                    </Btn>
                    <Btn
                      size="sm"
                      variant={view?.sala.debriefing ? 'warn' : nfc ? 'primary' : 'orange'}
                      disabled={!view}
                      onClick={toggleDebriefing}
                      icon={<GraduationCap className="w-4 h-4" />}
                      title={`Mostra ou esconde o gabarito para ${nfc ? 'as equipes' : 'os alunos'}`}
                    >
                      {view?.sala.debriefing ? `Esconder dos ${nfc ? 'equipes' : 'alunos'}` : `Liberar para ${nfc ? 'as equipes' : 'os alunos'}`}
                    </Btn>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  Gabarito para {nfc ? 'as equipes' : 'os alunos'}: <strong className={view?.sala.debriefing ? 'text-emerald-300' : 'text-slate-200'}>{view?.sala.debriefing ? 'liberado' : 'oculto'}</strong>
                </p>
                {debriefErr && <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-lg p-2.5">{debriefErr}</p>}
                {debrief && <DebriefList data={debrief} quem={nfc ? 'equipes' : 'alunos'} accent={nfc ? 'emerald' : 'orange'} />}
              </section>
            </>
          )}

          {(historico.length > 0 || Boolean(getBancoKey())) && (
            <section id="historico" className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3" aria-label="Histórico de salas">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-black text-white">Histórico · salas encerradas ({historico.length})</h2>
                <Btn size="sm" variant="ghost" disabled={syncBusy} onClick={() => void syncServidor()} icon={syncBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}>Sincronizar com o servidor</Btn>
              </div>
              {syncMsg && <p className="text-xs text-slate-400" role="status">{syncMsg}</p>}
              {historico.length === 0 && <p className="text-xs text-slate-500">Nenhuma sala encerrada ainda. Ao encerrar, ela fica aqui e o servidor guarda o resumo para análise.</p>}
              <ul className="divide-y divide-slate-800">
                {historico.map((r) => (
                  <li key={r.token} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-100 truncate">{r.nome}</div>
                      <div className="text-xs text-slate-400">
                        <span className="font-mono">{r.token}</span> · criada em {new Date(r.criada).toLocaleDateString('pt-BR')}
                        {srv[r.token] ? ` · ${srv[r.token].participantes} ${nfc ? 'equipe(s)' : 'aluno(s)'} · ${srv[r.token].taxa_acerto}% de acerto · ${srv[r.token].xp_medio} XP médio` : ''}
                        {r.encerradaEm ? ` · encerrada em ${new Date(r.encerradaEm).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Btn size="sm" onClick={() => { setActiveToken(r.token); setTimeout(() => document.getElementById('passo-4')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300); }}>Ver resultados</Btn>
                      <Btn size="sm" variant="ghost" onClick={() => void apagarSala(r)} icon={<Trash2 className="w-4 h-4" />} title="Apaga a sala e os resultados da planilha, de vez">Apagar de vez</Btn>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-slate-500">Cada sala fica registrada no servidor: as abas CtfLog (eventos), CtfResumo (uma linha por sala) e CtfAnalise (acertos por pergunta) servem para análise. “Apagar de vez” encerra a sala e tira tudo dela da planilha.</p>
            </section>
          )}
        </div>
      </div>
      {projecting && activeRoom && <RoomProjector room={activeRoom} tipo={tipo} inviteLink={inviteLink} onClose={() => setProjecting(false)} />}
    </div>
  );
};
