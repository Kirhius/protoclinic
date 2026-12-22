'use client';

import { useState } from 'react';
import { useApp } from '@/components/Shell';
import { novoId } from '@/lib/regras';
import type { EtapaModelo, Procedimento, TipoEtapa } from '@/lib/tipos';

const tipos: [TipoEtapa, string][] = [
  ['clinica', 'Na clínica'],
  ['envio', 'Envio ao laboratório'],
  ['recebido', 'Retorno do laboratório'],
  ['entrega', 'Entrega ao paciente'],
];

const nova = (nome: string, tipo: TipoEtapa): EtapaModelo => ({
  id: novoId(), nome, tipo, ...(tipo === 'envio' ? { prazoSemanas: 1 } : {}),
});

/* Cada envio precisa do seu retorno, e a entrega e a ultima etapa. */
function problema(p: Procedimento) {
  if (!p.nome.trim()) return 'Informe o nome do procedimento.';
  if (p.etapas.some((e) => !e.nome.trim())) return 'Há etapa sem nome.';
  let fora = false;
  for (const e of p.etapas) {
    if (e.tipo === 'envio') {
      if (fora) return 'Há dois envios seguidos sem retorno entre eles.';
      fora = true;
    } else if (e.tipo === 'recebido') {
      if (!fora) return 'Há um retorno sem envio antes dele.';
      fora = false;
    } else if (fora) return `"${e.nome}" está entre um envio e o retorno.`;
  }
  if (fora) return 'O último envio não tem retorno.';
  const entregas = p.etapas.filter((e) => e.tipo === 'entrega').length;
  if (entregas !== 1 || p.etapas.at(-1)?.tipo !== 'entrega') return 'A última etapa deve ser a entrega (apenas uma).';
  return '';
}

export default function Procedimentos() {
  const { dados, salvar, excluir } = useApp();
  const [edit, setEdit] = useState<Procedimento | null>(null);
  const [erro, setErro] = useState('');

  const abrir = (p: Procedimento) => { setErro(''); setEdit(structuredClone(p)); };
  const mudar = (i: number, parte: Partial<EtapaModelo>) =>
    setEdit({ ...edit!, etapas: edit!.etapas.map((e, n) => (n === i ? { ...e, ...parte } : e)) });
  const mover = (i: number, d: number) => {
    const etapas = [...edit!.etapas];
    [etapas[i], etapas[i + d]] = [etapas[i + d], etapas[i]];
    setEdit({ ...edit!, etapas });
  };

  if (edit)
    return (
      <>
        <h1>Editar procedimento</h1>
        <div className="cartao form">
          <label>Nome<input value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} /></label>
          {edit.etapas.map((e, i) => (
            <div key={e.id} className="etapa">
              <span className="bola">{i + 1}</span>
              <div className="corpo">
                <div className="grade">
                  <label>Etapa<input value={e.nome} onChange={(ev) => mudar(i, { nome: ev.target.value })} /></label>
                  <label>
                    Tipo
                    <select value={e.tipo} onChange={(ev) => mudar(i, { tipo: ev.target.value as TipoEtapa })}>
                      {tipos.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
                    </select>
                  </label>
                  {e.tipo === 'envio' && (
                    <label>Prazo do retorno (semanas)
                      <input type="number" min="1" max="52" value={e.prazoSemanas ?? 1}
                        onChange={(ev) => mudar(i, { prazoSemanas: Math.max(1, Number(ev.target.value)) })} />
                    </label>
                  )}
                </div>
                <div className="acoes">
                  <button className="btn" aria-label="Subir" disabled={i === 0} onClick={() => mover(i, -1)}>↑</button>
                  <button className="btn" aria-label="Descer" disabled={i === edit.etapas.length - 1} onClick={() => mover(i, 1)}>↓</button>
                  <button className="btn perigo" onClick={() => setEdit({ ...edit, etapas: edit.etapas.filter((_, n) => n !== i) })}>Remover</button>
                </div>
              </div>
            </div>
          ))}
          <div className="acoes">
            <button className="btn" onClick={() => setEdit({ ...edit, etapas: [...edit.etapas, nova('', 'clinica')] })}>+ Etapa</button>
            <button className="btn" onClick={() => setEdit({ ...edit, etapas: [...edit.etapas, nova('Envio para o laboratório', 'envio'), nova('Recebido do laboratório', 'recebido')] })}>+ Envio e retorno</button>
          </div>
          {erro && <p className="texto-erro">{erro}</p>}
          <small>As mudanças valem para os próximos cadastros. Trabalhos já abertos mantêm as etapas que tinham.</small>
          <div className="acoes">
            <button className="btn primario" onClick={async () => {
              const p = problema(edit);
              if (p) return setErro(p);
              if (await salvar('procedimentos', edit)) setEdit(null);
            }}>Salvar</button>
            <button className="btn" onClick={() => setEdit(null)}>Cancelar</button>
            {dados.procedimentos.some((p) => p.id === edit.id) && (
              <button className="btn perigo" onClick={async () => {
                if (confirm(`Excluir o procedimento "${edit.nome}"?`) && (await excluir('procedimentos', edit.id))) setEdit(null);
              }}>Excluir procedimento</button>
            )}
          </div>
        </div>
      </>
    );

  return (
    <>
      <div className="acoes" style={{ justifyContent: 'space-between' }}>
        <h1>Procedimentos</h1>
        <button className="btn primario" onClick={() => abrir({ id: novoId(), nome: '', etapas: [nova('Moldagem', 'clinica'), nova('Envio para o laboratório', 'envio'), nova('Recebido do laboratório', 'recebido'), nova('Entregue ao paciente', 'entrega')] })}>+ Novo procedimento</button>
      </div>
      <div className="colunas">
        {[...dados.procedimentos].sort((a, b) => a.nome.localeCompare(b.nome)).map((p) => (
          <button key={p.id} className="linha-item" onClick={() => abrir(p)}>
            <span><strong>{p.nome}</strong><small>{p.etapas.length} etapas</small></span>
            <span aria-hidden>›</span>
          </button>
        ))}
      </div>
    </>
  );
}
