'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/components/Shell';
import { agruparPacientes, br, mascaraCpf, moldagem, rotulo, semAcento, situacao, soDigitos } from '@/lib/regras';

export default function Buscar() {
  const { dados } = useApp();
  const [busca, setBusca] = useState('');

  const termo = semAcento(busca.trim());
  const numeros = /^[\d.\- ]+$/.test(busca) ? soDigitos(busca) : '';
  const lista = agruparPacientes(dados.trabalhos)
    .filter(([, ts]) =>
      !termo || (numeros ? ts.some((t) => t.cpf.includes(numeros)) : ts.some((t) => semAcento(t.pacienteNome).includes(termo))))
    .sort((a, b) => a[1][0].pacienteNome.localeCompare(b[1][0].pacienteNome));

  return (
    <>
      <h1>Buscar paciente</h1>
      <input aria-label="Nome ou CPF" placeholder="Nome ou CPF" value={busca} onChange={(e) => setBusca(e.target.value)} />
      {lista.map(([chave, ts]) => {
        const cpf = ts.find((t) => t.cpf)?.cpf;
        return (
        <section key={chave} className="cartao lista">
          <div className="acoes" style={{ justifyContent: 'space-between' }}>
            <div>
              <h2>{ts[0].pacienteNome}</h2>
              <small>{cpf ? `CPF ${mascaraCpf(cpf)}` : 'Sem CPF'}</small>
            </div>
            <Link className="btn" href={`/cadastrar?paciente=${(ts.find((t) => t.cpf) ?? ts[0]).id}`}>+ Adicionar trabalho</Link>
          </div>
          {[...ts].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm)).map((t) => (
            <Link key={t.id} href={`/trabalho/${t.id}`} className="linha-item">
              <span>
                <strong>{t.procedimentoNome}</strong>
                <small>{[t.detalhe, t.labNome, moldagem(t) && `Moldagem ${br(moldagem(t))}`].filter(Boolean).join(' · ')}</small>
              </span>
              <span className={`selo ${situacao(t)}`}>{rotulo[situacao(t)]}</span>
            </Link>
          ))}
        </section>
        );
      })}
      {!lista.length && <p className="vazio">Nenhum paciente encontrado.</p>}
    </>
  );
}
