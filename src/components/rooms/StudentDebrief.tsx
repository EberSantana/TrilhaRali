import React, { useEffect, useState } from 'react';
import { CtfDebrief } from '../../types/ctf';
import { ctfCall } from '../../utils/ctfApi';
import { DebriefList, DebriefTitle } from './DebriefList';
import { lerDesempenho, situacao } from '../../utils/meuDesempenho';

interface Props {
  token: string;
  /** só mostra quando o professor liberou o debriefing */
  liberado: boolean;
  quem: 'alunos' | 'equipes';
  accent?: 'emerald' | 'orange';
  /** aluno ou equipe: liga a visão pessoal (o que você errou, acertou ou não fez) */
  nome?: string;
  /** tags que o servidor já marcou como resolvidas por este aluno/equipe */
  resolvidas?: string[];
  /** CTF em sequência: as fases abaixo desta já foram vencidas */
  faseAtual?: number;
}

/** Debriefing visto pelo aluno/equipe: aparece quando o professor libera o gabarito. */
export const StudentDebrief: React.FC<Props> = ({ token, liberado, quem, accent, nome, resolvidas, faseAtual }) => {
  const [data, setData] = useState<CtfDebrief | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!liberado) {
      setData(null);
      return;
    }
    let vivo = true;
    ctfCall<CtfDebrief>('debriefStudent', { token })
      .then((d) => vivo && (setData(d), setError('')))
      .catch((e) => vivo && setError(e instanceof Error ? e.message : String(e)));
    return () => {
      vivo = false;
    };
  }, [liberado, token]);

  if (!liberado) return null;
  function meu(d: CtfDebrief) {
    if (!nome) return undefined;
    const reg = lerDesempenho(token, nome);
    const res = new Set(resolvidas ?? []);
    const faseDe = new Map(d.itens.map((i) => [i.tag_id, i.fase]));
    return {
      sit: (tag: string) => situacao(reg, tag, res.has(tag) || (faseAtual != null && (faseDe.get(tag) ?? Infinity) < faseAtual)),
      erradas: (tag: string) => reg.err[tag] ?? [],
    };
  }
  return (
    <section className="rounded-2xl border border-amber-500/40 bg-slate-900 p-4 space-y-3" aria-label="Debriefing">
      <DebriefTitle>Debriefing · gabarito da sala</DebriefTitle>
      {error && <p className="text-xs text-rose-300">{error}</p>}
      {!data && !error && <p className="text-sm text-slate-400">Carregando o gabarito…</p>}
      {data && <DebriefList data={data} quem={quem} accent={accent} meu={meu(data)} />}
    </section>
  );
};
