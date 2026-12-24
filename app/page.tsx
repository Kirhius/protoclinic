'use client';

import Link from 'next/link';
import { useApp } from '@/components/Shell';
import { avisos, eventos, hoje } from '@/lib/regras';

const Icone = ({ d }: { d: string }) => (
  <svg aria-hidden width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

export default function Inicio() {
  const { dados } = useApp();
  const lista = avisos(dados.trabalhos);
  const doDia = eventos(dados.trabalhos).filter((e) => e.data === hoje());
  return (
    <>
      <nav className="menu">
        <Link href="/cadastrar"><Icone d="M12 5v14M5 12h14" />Cadastrar</Link>
        <Link href="/buscar"><Icone d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" />Buscar</Link>
        <Link href="/acompanhar"><Icone d="M4 6h16v15H4zM4 10h16M8 3v4M16 3v4" />Acompanhar</Link>
        <Link href="/config"><Icone d="M4 7h16M4 17h16M9 4.5v5M15 14.5v5" />Configurações</Link>
      </nav>
      <div className="colunas">
        <section className="lista">
          <h2>Avisos</h2>
          {lista.map((a) => (
            <Link key={a.id} href={`/trabalho/${a.id}`} className={`aviso ${a.cor}`}>
              <b>{a.titulo}</b>
              {a.texto}
            </Link>
          ))}
          {!lista.length && <p className="vazio">Nenhum aviso no momento.</p>}
        </section>
        <section className="cartao lista">
          <h2>Hoje</h2>
          {doDia.map((e, i) => (
            <Link key={i} href={`/trabalho/${e.trabalho.id}`} className="linha-item">
              <span>
                <strong>{e.trabalho.pacienteNome}</strong>
                <small>{e.trabalho.procedimentoNome}</small>
              </span>
              <span className={`selo ${e.cor}`}>{e.texto}</span>
            </Link>
          ))}
          {!doDia.length && <p className="vazio">Nada previsto para hoje.</p>}
        </section>
      </div>
      <div className="botao-tutorial">
        <Link href="/tutorial" className="btn">? Tutorial: como usar o Protoclinic</Link>
      </div>
    </>
  );
}
