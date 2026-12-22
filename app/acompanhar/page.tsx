'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/components/Shell';
import { curta, deIso, eventos, hoje, inicioSemana, moldagem, somaDias } from '@/lib/regras';

export default function Acompanhar() {
  const { dados } = useApp();
  const [inicio, setInicio] = useState(inicioSemana(hoje()));
  const todos = eventos(dados.trabalhos);
  const domingo = somaDias(inicio, 6);
  const dias = Array.from({ length: todos.some((e) => e.data === domingo) ? 7 : 6 }, (_, i) => somaDias(inicio, i));
  const antigos = todos.filter((e) => e.cor === 'atrasado' && e.data < inicio);

  return (
    <>
      <h1>Acompanhar</h1>
      <div className="acoes" style={{ justifyContent: 'space-between' }}>
        <div className="acoes">
          <button className="btn" aria-label="Semana anterior" onClick={() => setInicio(somaDias(inicio, -7))}>‹</button>
          <strong>{curta(inicio)} a {curta(domingo)}/{domingo.slice(0, 4)}</strong>
          <button className="btn" aria-label="Próxima semana" onClick={() => setInicio(somaDias(inicio, 7))}>›</button>
          <button className="btn" onClick={() => setInicio(inicioSemana(hoje()))}>Hoje</button>
        </div>
        <div className="legenda">
          <span className="selo clinica">Moldagem</span>
          <span className="selo entregue">Recebido / entregue</span>
          <span className="selo lab">No laboratório</span>
          <span className="selo atrasado">Atrasado</span>
        </div>
      </div>
      {antigos.length > 0 && (
        <section className="lista">
          <h2>Atrasados de semanas anteriores</h2>
          {antigos.map((e, i) => (
            <Link key={i} href={`/trabalho/${e.trabalho.id}`} className="aviso atrasado">
              {e.trabalho.pacienteNome} · {e.trabalho.procedimentoNome} · previsto para {curta(e.data)}
            </Link>
          ))}
        </section>
      )}
      <div className="semana" style={{ '--dias': dias.length } as React.CSSProperties}>
        {dias.map((d) => {
          const doDia = todos.filter((e) => e.data === d);
          return (
            <div key={d} className="dia">
              <div className={`dia-topo ${d === hoje() ? 'hoje' : ''}`}>
                <span>{deIso(d).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</span>
                <strong>{d.slice(8)}</strong>
              </div>
              {doDia.map((e, i) => (
                <Link key={i} href={`/trabalho/${e.trabalho.id}`} className={`evento ${e.cor}`}>
                  <strong>{e.trabalho.pacienteNome}</strong>
                  <span>{e.trabalho.procedimentoNome}</span>
                  {e.cor !== 'clinica' && moldagem(e.trabalho) && <span>Moldagem: {curta(moldagem(e.trabalho)!)}</span>}
                  <b>{e.texto}</b>
                </Link>
              ))}
              {!doDia.length && <p className="vazio">Sem prazos</p>}
            </div>
          );
        })}
      </div>
    </>
  );
}
