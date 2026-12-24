import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Smartphone, Square, Vote } from 'lucide-react';
import type { RpgEstadoProf, RpgVotacao } from '../../types/rpg';
import { ctfCall } from '../../utils/ctfApi';
import { msgErroRpg } from '../../utils/rpgSala';

/**
 * Votação pelos celulares, no telão do professor (sala do RPGBox no modo turma).
 * O professor abre a votação, a contagem aparece ao vivo e, ao encerrar, a opção mais votada é escolhida no jogo.
 * O professor também pode clicar direto numa opção do jogo, como sempre.
 */
export const VotacaoRemota: React.FC<{
  token: string;
  adminKey: string;
  pergunta: string;
  opcoes: string[];
  onEscolher: (i: number) => void;
}> = ({ token, adminKey, pergunta, opcoes, onEscolher }) => {
  const [v, setV] = useState<RpgVotacao | null>(null);
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const aberta = !!v?.aberta;
  const abertaRef = useRef(false);
  abertaRef.current = aberta;

  // contagem ao vivo enquanto a votação está aberta
  useEffect(() => {
    if (!aberta) return;
    const t = window.setInterval(async () => {
      try {
        const r = await ctfCall<RpgEstadoProf>('rpgRanking', { token });
        if (r.votacao && r.votacao.chave === v?.chave) setV(r.votacao);
      } catch {
        /* tenta de novo no próximo ciclo */
      }
    }, 2000);
    return () => window.clearInterval(t);
  }, [aberta, token, v?.chave]);

  // se o jogo seguir (o professor clicou direto numa opção), a votação aberta é encerrada
  useEffect(
    () => () => {
      if (abertaRef.current) void ctfCall('rpgProf', { token, adminKey, op: 'fecharVoto' }).catch(() => undefined);
    },
    [token, adminKey]
  );

  const abrir = async () => {
    setBusy(true);
    setErro('');
    setAviso('');
    try {
      const r = await ctfCall<RpgEstadoProf>('rpgProf', { token, adminKey, op: 'abrirVoto', pergunta, opcoes });
      setV(r.votacao);
    } catch (e) {
      setErro(msgErroRpg(e));
    } finally {
      setBusy(false);
    }
  };
  const encerrar = async () => {
    setBusy(true);
    setErro('');
    try {
      const r = await ctfCall<RpgEstadoProf>('rpgProf', { token, adminKey, op: 'fecharVoto' });
      setV(r.votacao);
      abertaRef.current = false;
      if (r.vencedor === null || r.vencedor === undefined) setAviso('Ninguém votou. Abra de novo ou clique na opção que a turma escolher.');
      else onEscolher(r.vencedor);
    } catch (e) {
      setErro(msgErroRpg(e));
    } finally {
      setBusy(false);
    }
  };

  const total = v?.total ?? 0;
  return (
    <div className="space-y-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4" aria-live="polite">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-2 text-base font-black text-amber-200">
          <Smartphone className="h-5 w-5" /> {aberta ? `Votação aberta nos celulares · ${total} voto${total === 1 ? '' : 's'}` : 'Votação pelos celulares'}
        </span>
        <span className="ml-auto flex gap-2">
          {!aberta ? (
            <button type="button" onClick={() => void abrir()} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-sm font-black text-white hover:bg-amber-500 disabled:opacity-50">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Vote className="h-4 w-4" />} {v ? 'Votar de novo' : 'Abrir votação'}
            </button>
          ) : (
            <button type="button" onClick={() => void encerrar()} disabled={busy} className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-sm font-black text-white hover:bg-rose-500 disabled:opacity-50">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Square className="h-4 w-4" />} Encerrar e seguir a maioria
            </button>
          )}
        </span>
      </div>
      {v && (
        <ul className="space-y-1.5">
          {opcoes.map((o, i) => {
            const n = v.contagem[i] ?? 0;
            const pct = total ? Math.round((n * 100) / total) : 0;
            return (
              <li key={i} className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950/70">
                <span className="absolute inset-y-0 left-0 bg-amber-500/30 transition-all" style={{ width: `${pct}%` }} aria-hidden />
                <span className="relative flex items-center gap-3 px-3 py-2 text-sm">
                  <span className="min-w-0 flex-1 truncate text-slate-100">{o}</span>
                  <span className="font-black text-amber-200">{n} · {pct}%</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {!v && <p className="text-sm text-slate-300">Os alunos entram com o código da sala no celular. Abra a votação e a contagem aparece aqui ao vivo.</p>}
      {aviso && <p className="text-sm font-bold text-amber-200">{aviso}</p>}
      {erro && <p className="text-sm text-rose-200">{erro}</p>}
    </div>
  );
};
