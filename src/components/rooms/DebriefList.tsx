import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, CircleDashed, GraduationCap, Lightbulb, XCircle } from 'lucide-react';
import { CtfDebrief } from '../../types/ctf';
import type { MinhaSituacao } from '../../utils/meuDesempenho';

interface Props {
  data: CtfDebrief;
  /** rótulo de quem respondeu: "alunos" no CTF, "equipes" no NFC */
  quem: 'alunos' | 'equipes';
  accent?: 'emerald' | 'orange';
  /** visão do aluno: a situação dele em cada pergunta e as respostas erradas que ele digitou */
  meu?: { sit: (tag: string) => MinhaSituacao; erradas: (tag: string) => string[] };
}

const ORDEM: Record<MinhaSituacao, number> = { err: 0, nao: 1, ok: 2 };

/** Gabarito da sala, item a item: pergunta, resposta certa, explicação e quantos acertaram. */
export const DebriefList: React.FC<Props> = ({ data, quem, accent = 'emerald', meu }) => {
  const pendentes = meu ? data.itens.filter((i) => meu.sit(i.tag_id) !== 'ok') : [];
  const [soPend, setSoPend] = useState(true);
  /* o aluno começa vendo, já abertas, as perguntas que errou ou não fez */
  const [open, setOpen] = useState<Set<string>>(() => new Set(pendentes.map((i) => i.tag_id)));
  const itens = !meu ? data.itens : [...data.itens].sort((a, b) => ORDEM[meu.sit(a.tag_id)] - ORDEM[meu.sit(b.tag_id)] || a.fase - b.fase).filter((i) => !soPend || !pendentes.length || meu.sit(i.tag_id) !== 'ok');
  const total = Math.max(1, data.total_alunos);
  const allOpen = itens.length > 0 && itens.every((i) => open.has(i.tag_id));
  const toggle = (id: string) =>
    setOpen((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const bar = accent === 'orange' ? 'bg-orange-500' : 'bg-emerald-500';

  if (data.itens.length === 0) return <p className="text-sm text-slate-400">Esta sala não tem perguntas para mostrar.</p>;

  return (
    <div className="space-y-2">
      {meu && (
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm text-slate-300">
          {pendentes.length ? (
            <>
              <b className="text-slate-100">Revise primeiro o que você errou ou não fez</b>: {pendentes.filter((i) => meu.sit(i.tag_id) === 'err').length} errada(s) e{' '}
              {pendentes.filter((i) => meu.sit(i.tag_id) === 'nao').length} sem resposta. Leia o <b>Por quê</b> de cada uma.
            </>
          ) : (
            <b className="text-emerald-300">Você acertou todas as perguntas desta sala!</b>
          )}
        </div>
      )}
      <div className="flex justify-end gap-4">
        {meu && pendentes.length > 0 && (
          <button type="button" onClick={() => setSoPend(!soPend)} className="text-xs font-bold text-slate-300 underline-offset-2 hover:underline" aria-pressed={!soPend}>
            {soPend ? `Ver todas (${data.itens.length})` : 'Só o que eu errei ou não fiz'}
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpen(allOpen ? new Set() : new Set(itens.map((i) => i.tag_id)))}
          className="text-xs font-bold text-slate-300 underline-offset-2 hover:underline"
        >
          {allOpen ? 'Recolher todas' : 'Abrir todas'}
        </button>
      </div>
      {itens.map((it, idx) => {
        const aberto = open.has(it.tag_id);
        const sit = meu ? meu.sit(it.tag_id) : null;
        const erradas = meu && sit === 'err' ? meu.erradas(it.tag_id) : [];
        const pct = Math.round((it.acertos / total) * 100);
        return (
          <article key={it.tag_id} className={`rounded-xl border bg-slate-950/60 ${sit === 'err' ? 'border-rose-500/50' : sit === 'nao' ? 'border-amber-500/30' : 'border-slate-800'}`}>
            <button
              type="button"
              onClick={() => toggle(it.tag_id)}
              aria-expanded={aberto}
              className="flex w-full items-start gap-3 px-3 py-2.5 text-left"
            >
              <span className="mt-0.5 font-mono text-xs text-slate-500 w-6 shrink-0">{idx + 1}</span>
              <span className="flex-1 min-w-0">
                {sit && (
                  <span className={`mb-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-black uppercase tracking-wider ${sit === 'ok' ? 'bg-emerald-950 text-emerald-300' : sit === 'err' ? 'bg-rose-950 text-rose-300' : 'bg-amber-950 text-amber-300'}`}>
                    {sit === 'ok' ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : sit === 'err' ? <XCircle className="h-3.5 w-3.5" aria-hidden /> : <CircleDashed className="h-3.5 w-3.5" aria-hidden />}
                    {sit === 'ok' ? 'Você acertou' : sit === 'err' ? 'Você errou' : 'Você não respondeu'}
                  </span>
                )}
                <span className="block text-sm font-semibold text-slate-100">{it.pergunta}</span>
                <span className="mt-0.5 block text-[11px] text-slate-500">
                  {[it.pacote, it.categoria].filter(Boolean).join(' · ')} · {it.xp} XP
                </span>
                <span className="mt-1.5 flex items-center gap-2">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <span className={`block h-full ${bar}`} style={{ width: `${Math.min(100, pct)}%` }} />
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {it.acertos}/{data.total_alunos} {quem}
                  </span>
                </span>
              </span>
              <ChevronDown className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition ${aberto ? 'rotate-180' : ''}`} />
            </button>
            {aberto && (
              <div className="space-y-2 border-t border-slate-800 px-3 py-3 text-sm">
                {it.opcoes.length > 0 && (
                  <ul className="space-y-1">
                    {it.opcoes.map((o) => {
                      const certa = o.trim().toLowerCase() === it.resposta.trim().toLowerCase();
                      return (
                        <li key={o} className={`rounded-lg px-2.5 py-1.5 ${certa ? 'border border-emerald-500/40 bg-emerald-950/40 text-emerald-200' : 'text-slate-400'}`}>
                          {certa && <CheckCircle2 className="mr-1.5 inline h-4 w-4 text-emerald-400" aria-hidden />}
                          {o}
                        </li>
                      );
                    })}
                  </ul>
                )}
                {erradas.length > 0 && (
                  <div>
                    <div className="text-[11px] font-black uppercase tracking-wider text-rose-400">{erradas.length > 1 ? 'Suas respostas' : 'Sua resposta'}</div>
                    <div className="font-mono text-rose-200 break-words">{erradas.join(' · ')}</div>
                  </div>
                )}
                <div>
                  <div className="text-[11px] font-black uppercase tracking-wider text-emerald-400">{meu ? 'Resposta certa' : 'Resposta'}</div>
                  <div className="font-mono text-slate-100 break-words">{it.resposta}</div>
                  {it.alternativas.length > 0 && <div className="mt-0.5 text-[11px] text-slate-500">Também aceita: {it.alternativas.join(' · ')}</div>}
                </div>
                {it.explicacao && (
                  <div className="rounded-lg border border-amber-500/30 bg-amber-950/30 p-2.5 text-amber-100">
                    <div className="mb-0.5 flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-amber-300">
                      <Lightbulb className="h-3.5 w-3.5" /> Por quê
                    </div>
                    {it.explicacao}
                  </div>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
};

export const DebriefTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-slate-200">
    <GraduationCap className="h-4 w-4" /> {children}
  </h2>
);
