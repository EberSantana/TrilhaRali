import React, { useEffect, useState } from 'react';
import { Award, BookOpen, Home, Lock, Menu, ShieldCheck, X } from 'lucide-react';
import { useTheme } from '../../utils/theme';
import { usePerfilHub } from './PerfilHub';
import { URL_ESTUDOS } from './HubBar';
import logoClaro from '../../assets/logo-hub.png';
import logoEscuro from '../../assets/logo-hub-escuro.png';
import ifsMark from '../../assets/ifs-mark.png';

export interface ItemJogo {
  id: string;
  titulo: string;
  cor: string;
  icone: React.ReactNode;
  abrir: () => void;
}

interface Props {
  jogos: ItemJogo[];
  isTeacher: boolean;
  onOpenTeacher: () => void;
  children: React.ReactNode;
}

/**
 * Página inicial dos Jogos com o mesmo esqueleto do Ambiente de Estudos (Lei de Jakob): menu lateral no
 * computador, botão ☰ no celular, saudação no topo e Área do professor à direita. O logo leva ao início do HUB.
 */
export const HubSide: React.FC<Props> = ({ jogos, isTeacher, onOpenTeacher, children }) => {
  const claro = useTheme() === 'claro';
  const perfil = usePerfilHub();
  const [aberto, setAberto] = useState(false);
  const c = claro
    ? { painel: 'var(--panel,#FFFFFF)', borda: 'var(--line,#D5DBE3)', tinta: 'var(--ink,#0F172A)', tinta2: 'var(--ink-2,#475467)', sep: 'var(--muted,#64748B)' }
    : { painel: 'var(--panel,#0F1E36)', borda: 'var(--line,#22324D)', tinta: 'var(--ink,#F1F5F9)', tinta2: 'var(--ink-2,#B8C4D6)', sep: 'var(--muted,#94A3B8)' };

  useEffect(() => {
    if (!aberto) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [aberto]);

  const item = 'flex min-h-[44px] w-full items-center gap-3 rounded-xl px-4 text-left text-[17px] font-semibold transition outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent,#00A844)]';
  const menu = (
    <>
      <a href={URL_ESTUDOS} aria-label="Trilha Rali HUB, página inicial" className="mb-6 block px-2">
        <img src={claro ? logoClaro : logoEscuro} alt="Trilha Rali HUB" className="h-16 w-auto" />
      </a>
      <nav aria-label="Seções dos jogos" className="flex flex-col gap-1">
        <a href="#/" aria-current="page" onClick={() => setAberto(false)} className={`${item} text-[var(--accent-ink,#FFFFFF)]`} style={{ background: 'linear-gradient(90deg,var(--accent,#00A844),color-mix(in srgb,var(--accent,#22C55E) 78%,#fff))', boxShadow: '0 6px 14px color-mix(in srgb,var(--accent,#00A844) 28%,transparent)' }}>
          <Home className="h-5 w-5" /> Início dos jogos
        </a>
        {jogos.map((j) => (
          <button key={j.id} type="button" onClick={() => { setAberto(false); j.abrir(); }} className={`${item} hover:bg-[rgba(100,116,139,.12)]`} style={{ color: c.tinta }}>
            <span className="grid h-5 w-5 place-items-center" style={{ color: j.cor }}>{j.icone}</span> {j.titulo}
          </button>
        ))}
        <p className="mb-1 mt-5 px-4 text-xs font-bold uppercase tracking-[.12em]" style={{ color: c.sep }}>Outros ambientes</p>
        <a href={URL_ESTUDOS} className={`${item} hover:bg-[rgba(100,116,139,.12)]`} style={{ color: c.tinta }}>
          <BookOpen className="h-5 w-5" /> Estudos
        </a>
        {perfil && (
          <a href={`${URL_ESTUDOS}#conquistas`} className={`${item} hover:bg-[rgba(100,116,139,.12)]`} style={{ color: c.tinta }}>
            <Award className="h-5 w-5" /> Conquistas e ranking
          </a>
        )}
      </nav>
      <div className="mt-6 flex items-center gap-3 border-t px-2 pt-5" style={{ borderColor: c.borda, color: c.tinta }}>
        <img src={ifsMark} alt="Logotipo do Instituto Federal" className="h-14 w-auto" />
        <span className="text-sm leading-tight"><b className="block">INSTITUTO FEDERAL</b>Sergipe<br />Campus Tobias Barreto</span>
      </div>
    </>
  );

  return (
    <div className="flex w-full">
      <aside className="sticky top-0 hidden h-screen w-[290px] shrink-0 overflow-y-auto px-4 py-6 lg:block" style={{ background: c.painel, borderRight: `1px solid ${c.borda}` }} aria-label="Menu principal">
        {menu}
      </aside>
      {aberto && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Fechar menu" className="absolute inset-0 bg-[rgba(2,6,23,.45)]" onClick={() => setAberto(false)} />
          <aside className="absolute inset-y-0 left-0 w-[290px] max-w-[85vw] overflow-y-auto px-4 py-6" style={{ background: c.painel }}>
            <button type="button" onClick={() => setAberto(false)} aria-label="Fechar menu" className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-xl" style={{ color: c.tinta }}>
              <X className="h-5 w-5" />
            </button>
            {menu}
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 pt-4 sm:px-8 sm:pt-5">
          <button type="button" onClick={() => setAberto(true)} aria-label="Abrir menu" aria-expanded={aberto} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl lg:hidden" style={{ background: c.painel, border: `1px solid ${c.borda}`, color: c.tinta }}>
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 leading-tight">
            <b className="block truncate text-lg font-extrabold sm:text-2xl" style={{ color: c.tinta }}>Olá, {perfil ? perfil.apelido : 'estudante'}! 👋</b>
            <span className="block truncate text-sm" style={{ color: c.tinta2 }}>Jogos · Trilha Rali HUB</span>
          </div>
          <button
            type="button"
            onClick={onOpenTeacher}
            className="ml-auto inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-[var(--accent-ink,#FFFFFF)] transition hover:brightness-110"
            style={{ background: 'linear-gradient(90deg,color-mix(in srgb,var(--accent,#008A3A) 88%,#000),var(--accent,#00A844))' }}
          >
            {isTeacher ? <ShieldCheck className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
            <span className="hidden sm:inline">Área do professor</span>
            <span className="sm:hidden">Professor</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
