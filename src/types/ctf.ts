import { ScoringMode } from './index';
import type { TimerInfo } from '../utils/timer';
import type { Theme } from '../utils/theme';

/** ctf = CTF Online (individual, fase a fase) · rali = Rali NFC (equipes, missões por etiqueta) */
export type RoomTipo = 'ctf' | 'rali' | 'cruz' | 'quem';

/** livre = painel de desafios · sequencial = fase a fase */
/** livre = painel de desafios; sequencial = fase a fase; cruzadinha = sala só com a Cruzadinha (script v19+) */
export type CtfOrdem = 'livre' | 'sequencial' | 'cruzadinha';

export interface CtfRoomInfo {
  token: string;
  /** Papéis da dupla/equipe ('' = sem papéis). */
  papeis?: '' | 'rodizio' | 'fixos' | 'dupla';
  /** ausente em backends anteriores à versão 6 (sempre CTF) */
  tipo?: RoomTipo;
  /** CTF: 'livre' = painel de desafios (o aluno escolhe a ordem); 'sequencial' = fase a fase. Ausente em salas antigas (sequencial). */
  ordem?: CtfOrdem;
  nome: string;
  status: 'aberta' | 'encerrada';
  modo: ScoringMode;
  total: number;
  terminal?: boolean; // professor liberou o terminal Linux simulado
  /** dicas por aluno na Cruzadinha (0 = sem dicas); null/ausente = ambiente oculto (script v12+) */
  cruzadinha?: number | null;
  /** palavras da grade da Cruzadinha, de 6 a 25 (ausente = 12) */
  cruzadinha_palavras?: number;
  /** limite de "Revelar palavra" por aluno (script v25+) */
  cruzadinha_reveals?: number;
  /** assuntos escolhidos para a grade da Cruzada (vazio/ausente = todos); script v22+ */
  cruzadinha_assuntos?: string[];
  /** identificador da grade atual (muda quando o professor gera outra); script v17+ */
  cruzadinha_versao?: number;
  debriefing?: boolean; // professor liberou o gabarito (debriefing) para os alunos
  banco: boolean; // professor liberou o download do banco de dados para os alunos
  /** cronômetro da sala (null = sala sem tempo); ausente em backends antigos */
  timer?: TimerInfo | null;
  /** tema escolhido pelo professor ('' = não definido) */
  tema?: Theme | '';
  /** relógio do servidor no momento da resposta (ms) */
  agora?: number;
}

export interface CtfPlayer {
  nome: string;
  fase: number;
  xp: number;
  acertos: number;
  erros: number;
  fogos: number;
  posicao: number;
  concluido: boolean;
  /** CTF em dupla: copiloto e engenheiro (o piloto é o nome). */
  integrantes?: string[];
  /** capacete escolhido na entrada */
  avatar?: string;
}

export interface CtfMission {
  fase: number;
  tag_id: string;
  categoria: string;
  pacote: string;
  pergunta: string;
  xp_base: number;
  xp_atual: number;
  capturas_anteriores: number;
  opcoes?: string[]; // Múltipla escolha: alternativas (o gabarito nunca vem junto)
  /** Quem sou eu? (script v37+): dicas já abertas nesta rodada, total de dicas e XP se abrir a próxima */
  dicas?: string[];
  dicas_total?: number;
  xp_proxima?: number | null;
  /** Quem sou eu? (script v39+): todas as dicas e os resumos SHA-256 das respostas aceitas, para conferir na hora */
  dicas_todas?: string[];
  conferir?: string[];
}

export interface CtfRankingRow {
  nome: string;
  fase: number;
  xp: number;
  fogos: number;
  avatar?: string;
}

export interface CtfAward {
  xp: number;
  posicao: number;
  isFogo: boolean;
  modo: ScoringMode;
}

export interface CtfState {
  sala: CtfRoomInfo;
  aluno: CtfPlayer;
  missao: CtfMission | null;
  ranking: CtfRankingRow[];
  total_alunos: number;
  /** CTF livre: todos os desafios da sala (sem pergunta nem gabarito) */
  missoes?: RaliMissionRef[];
  correto?: boolean;
  premio?: CtfAward & { tag_id?: string; dicas?: number };
  /** Quem sou eu?: resposta mostrada depois de acertar ou pular a rodada */
  revelada?: { resposta: string; explicacao: string };
  pulou?: boolean;
}

export interface CtfTeacherStudent {
  nome: string;
  fase_atual: number;
  xp: number;
  acertos: number;
  erros: number;
  fogos: number;
  ultimo_acerto: number | '';
  /** Painel ao vivo (servidor v35+) */
  ultimo_erro?: number | '';
  entrou_em?: number | '';
  /** Rali NFC: nomes dos integrantes da equipe (opcional) */
  integrantes?: string[];
}

export interface CtfTeacherView {
  sala: CtfRoomInfo;
  alunos: CtfTeacherStudent[];
  /** Hora do servidor (v35+), para medir inatividade sem depender do relógio do professor */
  agora?: number;
}

export interface CtfMissionPayload {
  tag_id: string;
  categoria: string;
  pacote: string;
  pergunta: string;
  resposta: string;
  alternativas: string[];
  xp: number;
  opcoes?: string[];
  explicacao?: string;
  /** Quem sou eu?: as dicas do conceito, da mais vaga à mais clara */
  dicas?: string[];
}

export interface CtfStoredRoom {
  /** salas antigas não têm este campo: são do CTF */
  tipo?: RoomTipo;
  token: string;
  nome: string;
  adminKey: string;
  api: string;
  criada: number;
  /** guardado neste navegador para montar o histórico; a fonte da verdade é a planilha */
  status?: 'aberta' | 'encerrada';
  encerradaEm?: number;
}

// ---------- Rali NFC online (salas com equipes) ----------

export interface RaliTeam {
  nome: string;
  integrantes: string[];
  xp: number;
  acertos: number;
  erros: number;
  fogos: number;
  posicao: number;
}

/** Missão da sala vista pela equipe: sem pergunta nem gabarito (a pergunta só vem ao ler a etiqueta). */
export interface RaliMissionRef {
  tag_id: string;
  categoria: string;
  pacote: string;
  xp_base: number;
  /** quanto vale agora (cai conforme mais gente resolve) */
  xp_atual?: number;
  capturas: number;
  concluida: boolean;
}

export interface RaliMission {
  tag_id: string;
  categoria: string;
  pacote: string;
  pergunta: string;
  opcoes: string[];
  xp_base: number;
  xp_atual: number;
  capturas_anteriores: number;
}

export interface RaliState {
  sala: CtfRoomInfo;
  equipe: RaliTeam;
  missoes: RaliMissionRef[];
  ranking: CtfRankingRow[];
  total_equipes: number;
  correto?: boolean;
  premio?: CtfAward & { tag_id?: string };
}

export interface RaliTagInfo {
  sala: CtfRoomInfo;
  ja_resolvida: boolean;
  missao: RaliMission;
}

/** Item do debriefing da sala: pergunta, gabarito, explicação e quantos acertaram */
export interface CtfDebriefItem {
  fase: number;
  tag_id: string;
  categoria: string;
  pacote: string;
  pergunta: string;
  resposta: string;
  alternativas: string[];
  opcoes: string[];
  xp: number;
  explicacao: string;
  acertos: number;
}

export interface CtfDebrief {
  sala: CtfRoomInfo;
  itens: CtfDebriefItem[];
  total_alunos: number;
}

/** Cruzadinha vista pelo aluno (script v17+): a grade vem sem as letras. */
export interface CruzPalavra { id: number; n: number; dir: 'A' | 'D'; r: number; c: number; tam: number; dica: string }
export interface CruzEstado {
  grade: { id: number; h: number; w: number; palavras: CruzPalavra[] };
  /** dicas de letra: total e usadas */
  limite: number;
  usadas: number;
  /** "Revelar palavra": total e usadas (script v25+; ausente = mesmo limite das letras) */
  limite_palavra?: number;
  usadas_palavra?: number;
  /** casas reveladas por dica: [linha, coluna, letra] */
  reveladas: [number, number, string][];
  resolvidas: { id: number; palavra: string; posicao: number; xp: number }[];
  /** XP desta grade (já somado ao ranking) */
  xp: number;
  correta?: boolean;
  id?: number;
  nova?: { palavra: string; posicao: number; xp: number; ajuda?: boolean };
}
