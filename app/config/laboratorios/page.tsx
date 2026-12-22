'use client';

import { useState } from 'react';
import { useApp } from '@/components/Shell';
import { novoId } from '@/lib/regras';
import type { Laboratorio, Servico } from '@/lib/tipos';

export default function Laboratorios() {
  const { dados, salvar, excluir } = useApp();
  const [edit, setEdit] = useState<Laboratorio | null>(null);
  const [erro, setErro] = useState('');
  const procedimentos = [...dados.procedimentos].sort((a, b) => a.nome.localeCompare(b.nome));
  const abrir = (l: Laboratorio) => { setErro(''); setEdit(structuredClone(l)); };

  const servico = (id: string, s: Servico | null) => {
    const servicos = { ...edit!.servicos };
    if (s) servicos[id] = s;
    else delete servicos[id];
    setEdit({ ...edit!, servicos });
  };

  if (edit)
    return (
      <>
        <h1>Laboratório</h1>
        <div className="cartao form">
          <div className="grade">
            <label>Nome<input value={edit.nome} onChange={(e) => setEdit({ ...edit, nome: e.target.value })} /></label>
            <label>Contato / WhatsApp<input value={edit.contato} onChange={(e) => setEdit({ ...edit, contato: e.target.value })} /></label>
          </div>
          <div className="acoes">
            <h2>Procedimentos que faz</h2>
            <button className="btn" onClick={() => setEdit({ ...edit, servicos: Object.fromEntries(procedimentos.map((p) => [p.id, edit.servicos[p.id] ?? { valor: 0, prazoSemanas: null }])) })}>Marcar todos</button>
          </div>
          <div className="tabela">
            <table>
              <thead><tr><th>Procedimento</th><th>Valor cobrado (R$)</th><th>Prazo deste laboratório</th></tr></thead>
              <tbody>
                {procedimentos.map((p) => {
                  const s = edit.servicos[p.id];
                  return (
                    <tr key={p.id}>
                      <td>
                        <label style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <input type="checkbox" checked={!!s} onChange={(e) => servico(p.id, e.target.checked ? { valor: 0, prazoSemanas: null } : null)} />
                          {p.nome}
                        </label>
                      </td>
                      <td>{s && <input aria-label={`Valor de ${p.nome}`} type="number" min="0" step="0.01" value={s.valor || ''} onChange={(e) => servico(p.id, { ...s, valor: Number(e.target.value) })} />}</td>
                      <td>{s && (
                        <select aria-label={`Prazo de ${p.nome}`} value={s.prazoSemanas ?? ''} onChange={(e) => servico(p.id, { ...s, prazoSemanas: e.target.value ? Number(e.target.value) : null })}>
                          <option value="">Usar o da etapa</option>
                          {[1, 2, 3, 4, 5, 6, 8].map((n) => <option key={n} value={n}>{n} {n > 1 ? 'semanas' : 'semana'}</option>)}
                        </select>
                      )}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {erro && <p className="texto-erro">{erro}</p>}
          <div className="acoes">
            <button className="btn primario" onClick={async () => {
              if (!edit.nome.trim()) return setErro('Informe o nome do laboratório.');
              if (await salvar('laboratorios', edit)) setEdit(null);
            }}>Salvar</button>
            <button className="btn" onClick={() => setEdit(null)}>Cancelar</button>
            {dados.laboratorios.some((l) => l.id === edit.id) && (
              <button className="btn perigo" onClick={async () => {
                if (confirm(`Excluir o laboratório "${edit.nome}"? Os trabalhos já cadastrados continuam no histórico.`) && (await excluir('laboratorios', edit.id))) setEdit(null);
              }}>Excluir laboratório</button>
            )}
          </div>
        </div>
      </>
    );

  return (
    <>
      <div className="acoes" style={{ justifyContent: 'space-between' }}>
        <h1>Laboratórios</h1>
        <button className="btn primario" onClick={() => abrir({ id: novoId(), nome: '', contato: '', servicos: {} })}>+ Novo laboratório</button>
      </div>
      <div className="colunas">
        {dados.laboratorios.map((l) => (
          <button key={l.id} className="linha-item" onClick={() => abrir(l)}>
            <span><strong>{l.nome}</strong><small>{Object.keys(l.servicos).length} procedimentos{l.contato && ` · ${l.contato}`}</small></span>
            <span aria-hidden>›</span>
          </button>
        ))}
      </div>
      {!dados.laboratorios.length && <p className="vazio">Cadastre o primeiro laboratório para começar a registrar trabalhos.</p>}
    </>
  );
}
