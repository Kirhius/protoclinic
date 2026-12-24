'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/components/Shell';
import { curta, deIso, eventos, hoje, inicioSemana, iso, moldagem, somaDias } from '@/lib/regras';

export default function Acompanhar() {
  const { dados } = useApp();
  const [modo, setModo] = useState<'mes' | 'semana'>('mes');
  const [base, setBase] = useState(hoje());
  const todos = eventos(dados.trabalhos);
  const mensal = modo === 'mes';

  const mes = base.slice(0, 7);
  const ref = deIso(base);
  const ultimoDia = iso(new Date(ref.getFullYear(), ref.getMonth() + 1, 0, 12));
  const inicio = inicioSemana(mensal ? `${mes}-01` : base);
  const domingo = somaDias(inicio, 6);
  /* Mes: semanas completas, de segunda a domingo. Semana: domingo so aparece se tiver algo. */
  const total = mensal
    ? Math.round((deIso(somaDias(inicioSemana(ultimoDia), 7)).getTime() - deIso(inicio).getTime()) / 86400000)
    : todos.some((e) => e.data === domingo) ? 7 : 6;
  const dias = Array.from({ length: total }, (_, i) => somaDias(inicio, i));
  const antigos = todos.filter((e) => e.cor === 'atrasado' && e.data < (mensal ? `${mes}-01` : inicio));

  const mover = (n: number) => {
    if (!mensal) return setBase(somaDias(base, 7 * n));
    const d = iso(new Date(ref.getFullYear(), ref.getMonth() + n, 1, 12));
    /* No mes atual fica em hoje, para "Semana" abrir a semana corrente. */
    setBase(hoje().startsWith(d.slice(0, 7)) ? hoje() : d);
  };
  const verSemana = (d: string) => { setBase(d); setModo('semana'); };
  const nomeMes = ref.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const diaCurto = (d: string) => deIso(d).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');

  return (
    <>
      <div className="acoes" style={{ justifyContent: 'space-between' }}>
        <h1>Acompanhar</h1>
        <div className="grupo">
          <button className="btn" aria-pressed={mensal} onClick={() => setModo('mes')}>Mês</button>
          <button className="btn" aria-pressed={!mensal} onClick={() => setModo('semana')}>Semana</button>
        </div>
      </div>
      <div className="acoes" style={{ justifyContent: 'space-between' }}>
        <div className="acoes">
          <button className="btn" aria-label={mensal ? 'Mês anterior' : 'Semana anterior'} onClick={() => mover(-1)}>‹</button>
          <strong>{mensal ? nomeMes[0].toUpperCase() + nomeMes.slice(1) : `${curta(inicio)} a ${curta(domingo)}/${domingo.slice(0, 4)}`}</strong>
          <button className="btn" aria-label={mensal ? 'Próximo mês' : 'Próxima semana'} onClick={() => mover(1)}>›</button>
          <button className="btn" onClick={() => setBase(hoje())}>Hoje</button>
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
          <h2>Atrasados de {mensal ? 'meses' : 'semanas'} anteriores</h2>
          {antigos.map((e, i) => (
            <Link key={i} href={`/trabalho/${e.trabalho.id}`} className="aviso atrasado">
              {e.trabalho.pacienteNome} · {e.trabalho.procedimentoNome} · previsto para {curta(e.data)}
            </Link>
          ))}
        </section>
      )}
      {mensal ? (
        <>
          <div className="mes">
            {dias.slice(0, 7).map((d) => <div key={d} className="mes-semana">{diaCurto(d)}</div>)}
            {dias.map((d) => {
              const doDia = todos.filter((e) => e.data === d);
              const fora = !d.startsWith(mes);
              return (
                <div key={d} className={`cel ${fora ? 'fora' : ''} ${d === hoje() ? 'hoje' : ''} ${doDia.length ? '' : 'sem-evento'}`}>
                  <button className="cel-dia" aria-label={`Ver a semana do dia ${curta(d)}`} onClick={() => verSemana(d)}>
                    {Number(d.slice(8))}<span>/{d.slice(5, 7)} · {diaCurto(d)}</span>
                  </button>
                  {doDia.map((e, i) => (
                    <Link key={i} href={`/trabalho/${e.trabalho.id}`} className={e.cor} title={`${e.trabalho.pacienteNome} · ${e.trabalho.procedimentoNome} · ${e.texto}`}>
                      {e.trabalho.pacienteNome}
                    </Link>
                  ))}
                  {doDia.length > 3 && <button className="mais" onClick={() => verSemana(d)}>+{doDia.length - 3} mais</button>}
                </div>
              );
            })}
          </div>
          {!todos.some((e) => e.data.startsWith(mes)) && <p className="vazio so-celular">Sem prazos neste mês.</p>}
        </>
      ) : (
        <div className="semana" style={{ '--dias': dias.length } as React.CSSProperties}>
          {dias.map((d) => {
            const doDia = todos.filter((e) => e.data === d);
            return (
              <div key={d} className="dia">
                <div className={`dia-topo ${d === hoje() ? 'hoje' : ''}`}>
                  <span>{diaCurto(d)}</span>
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
      )}
    </>
  );
}
