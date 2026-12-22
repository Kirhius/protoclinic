'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/components/Shell';
import { mascaraCpf, rotulo, semAcento, situacao, soDigitos } from '@/lib/regras';
import type { Trabalho } from '@/lib/tipos';

export default function Buscar() {
  const { dados } = useApp();
  const [busca, setBusca] = useState('');

  const pacientes = new Map<string, Trabalho[]>();
  for (const t of dados.trabalhos) pacientes.set(t.cpf, [...(pacientes.get(t.cpf) ?? []), t]);
  const termo = semAcento(busca.trim());
  const numeros = /^[\d.\- ]+$/.test(busca) ? soDigitos(busca) : '';
  const lista = [...pacientes.entries()]
    .filter(([cpf, ts]) =>
      !termo || (numeros ? cpf.includes(numeros) : ts.some((t) => semAcento(t.pacienteNome).includes(termo))))
    .sort((a, b) => a[1][0].pacienteNome.localeCompare(b[1][0].pacienteNome));

  return (
    <>
      <h1>Buscar paciente</h1>
      <input aria-label="Nome ou CPF" placeholder="Nome ou CPF" value={busca} onChange={(e) => setBusca(e.target.value)} />
      {lista.map(([cpf, ts]) => (
        <section key={cpf} className="cartao lista">
          <h2>{ts[0].pacienteNome}</h2>
          <small>CPF {mascaraCpf(cpf)}</small>
          {[...ts].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm)).map((t) => (
            <Link key={t.id} href={`/trabalho/${t.id}`} className="linha-item">
              <span>
                <strong>{t.procedimentoNome}</strong>
                <small>{[t.detalhe, t.labNome].filter(Boolean).join(' · ')}</small>
              </span>
              <span className={`selo ${situacao(t)}`}>{rotulo[situacao(t)]}</span>
            </Link>
          ))}
        </section>
      ))}
      {!lista.length && <p className="vazio">Nenhum paciente encontrado.</p>}
    </>
  );
}
