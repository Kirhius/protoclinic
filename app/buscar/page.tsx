'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useApp } from '@/components/Shell';
import { agruparPacientes, br, denteECor, entregue, mascaraCpf, moldagem, rotulo, semAcento, situacao, soDigitos } from '@/lib/regras';
import type { Trabalho } from '@/lib/tipos';

export default function Buscar() {
  const { dados, salvar } = useApp();
  /* A aba fica no endereco, para "voltar" retornar ao mesmo lugar. */
  const [finalizados, setFinalizados] = useState(() => window.location.search.includes('finalizados'));
  const [busca, setBusca] = useState('');

  const termo = semAcento(busca.trim());
  const numeros = /^[\d.\- ]+$/.test(busca) ? soDigitos(busca) : '';
  const concluidos = dados.trabalhos.filter(entregue);
  const lista = agruparPacientes(dados.trabalhos.filter((t) => entregue(t) === finalizados))
    .filter(([, ts]) =>
      !termo || (numeros ? ts.some((t) => t.cpf.includes(numeros)) : ts.some((t) => semAcento(t.pacienteNome).includes(termo))))
    .sort((a, b) => a[1][0].pacienteNome.localeCompare(b[1][0].pacienteNome));

  const trocar = (v: boolean) => {
    setFinalizados(v);
    window.history.replaceState(null, '', v ? '/buscar?finalizados' : '/buscar');
  };

  /* Desmarca a entrega: o trabalho volta para a lista de pacientes em andamento. */
  const reabrir = (t: Trabalho) => {
    if (!confirm(`Reabrir o trabalho de ${t.pacienteNome}? A entrega será desmarcada.`)) return;
    salvar('trabalhos', { ...t, etapas: t.etapas.map((e) => (e.tipo === 'entrega' ? { ...e, feitaEm: null, previsao: null } : e)) });
  };

  return (
    <div className="compacto">
      <div className="acoes">
        <h1>Buscar paciente</h1>
        <button className="btn" aria-pressed={finalizados} onClick={() => trocar(!finalizados)}>
          Finalizados ({concluidos.length})
        </button>
      </div>
      {finalizados && <small>Trabalhos entregues ao paciente. <button className="btn" onClick={() => trocar(false)}>‹ Em andamento</button></small>}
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
          {[...ts].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm)).map((t) => {
            const linha = (
              <Link key={t.id} href={`/trabalho/${t.id}`} className="linha-item">
                <span>
                  <strong>{t.procedimentoNome}</strong>
                  <small>{[denteECor(t), t.labNome, moldagem(t) && `Moldagem ${br(moldagem(t))}`,
                    finalizados && `Entregue ${br(t.etapas.find((e) => e.tipo === 'entrega')!.feitaEm)}`].filter(Boolean).join(' · ')}</small>
                </span>
                <span className={`selo ${situacao(t)}`}>{rotulo[situacao(t)]}</span>
              </Link>
            );
            return finalizados ? (
              <div key={t.id} className="linha-finalizada">
                {linha}
                <Link className="btn" href={`/trabalho/${t.id}`}>Editar</Link>
                <button className="btn" onClick={() => reabrir(t)}>Reabrir</button>
              </div>
            ) : linha;
          })}
        </section>
        );
      })}
      {!lista.length && (
        <p className="vazio">
          {termo && concluidos.length && !finalizados
            ? 'Nenhum trabalho em andamento com essa busca. Confira em "Finalizados".'
            : finalizados && !termo ? 'Nenhum trabalho finalizado ainda.' : 'Nenhum paciente encontrado.'}
        </p>
      )}
    </div>
  );
}
