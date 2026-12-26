/** Salas do RPGBox (servidor v40+). */
export type RpgCampanha = 'sql' | 'info' | 'redes' | 'seg' | 'win' | 'linux' | 'sites' | 'bd2';
export type RpgModo = 'equipes' | 'turma';

export interface RpgSala {
  token: string;
  nome: string;
  status: 'aberta' | 'encerrada';
  campanha: RpgCampanha;
  modo: RpgModo;
  /** Sala ligada a uma turma cadastrada (servidor v41+). */
  turma?: boolean;
}
/** Lista da turma na entrada (rpgRanking, servidor v41+). */
export interface RpgTurmaInfo {
  nome: string;
  alunos: string[];
  ocupados: string[];
}
export interface RpgRankingItem {
  pos: number;
  nome: string;
  integrantes: string;
  andar: number;
  vida: number;
  vidaMax: number;
  xp: number;
  salas: number;
  fase: string;
  vitoria: boolean;
  caiu: boolean;
  erros: number;
  atualizado: string;
}
export interface RpgVotacao {
  chave: string;
  pergunta: string;
  opcoes: string[];
  aberta: boolean;
  contagem: number[];
  total: number;
  meuVoto: number | null;
}
export interface RpgEstado {
  sala: RpgSala;
  ranking: RpgRankingItem[];
  votacao: RpgVotacao | null;
  equipe?: { nome: string; integrantes: string; xp: number; andar: number };
  turma?: RpgTurmaInfo | null;
}
export interface RpgRegistro {
  nome: string;
  enunciado: string;
  tipo: 'sql' | 'mc' | 'texto';
  erros: number;
  errei: string[];
  certo: string;
  explica: string;
  revelado?: boolean;
}
export interface RpgEstadoProf extends Omit<RpgEstado, 'equipe'> {
  equipes: { nome: string; integrantes: string; log: RpgRegistro[] }[];
  vencedor: number | null;
}
/** Progresso que o navegador da equipe envia ao servidor. */
export interface RpgProgresso {
  classe: string;
  andar: number;
  vida: number;
  vidaMax: number;
  xp: number;
  salas: number;
  fase: string;
  vitoria: boolean;
  fim: boolean;
  log: RpgRegistro[];
}
