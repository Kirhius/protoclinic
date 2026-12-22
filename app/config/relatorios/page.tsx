'use client';

import { useState } from 'react';
import { useApp } from '@/components/Shell';
import { br, hoje, mascaraCpf, reais, remessas, rotulo, situacao } from '@/lib/regras';
import type { Trabalho } from '@/lib/tipos';

function agrupar(lista: Trabalho[], chave: (t: Trabalho) => string) {
  const m = new Map<string, { qtd: number; total: number }>();
  for (const t of lista) {
    const g = m.get(chave(t)) ?? { qtd: 0, total: 0 };
    m.set(chave(t), { qtd: g.qtd + 1, total: g.total + t.valor });
  }
  return [...m.entries()].sort((a, b) => b[1].qtd - a[1].qtd);
}

/* Evita que o Excel trate texto como formula. */
const celula = (v: string) => `"${(/^[=+\-@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;

export default function Relatorios() {
  const { dados } = useApp();
  const [de, setDe] = useState(hoje().slice(0, 4) + '-01-01');
  const [ate, setAte] = useState(hoje());
  const lista = dados.trabalhos.filter((t) => t.criadoEm >= de && t.criadoEm <= ate);
  const total = lista.reduce((s, t) => s + t.valor, 0);
  const retornos = lista.flatMap(remessas).filter((r) => r.retorno?.feitaEm && r.envio.previsao);
  const noPrazo = retornos.filter((r) => r.retorno!.feitaEm! <= r.envio.previsao!).length;

  const baixar = () => {
    const linhas = [
      ['Data', 'Paciente', 'CPF', 'Procedimento', 'Laboratório', 'Valor', 'Situação'],
      ...lista.map((t) => [br(t.criadoEm), t.pacienteNome, mascaraCpf(t.cpf), t.procedimentoNome, t.labNome, t.valor.toFixed(2).replace('.', ','), rotulo[situacao(t)]]),
    ];
    const url = URL.createObjectURL(new Blob(['\ufeff' + linhas.map((l) => l.map(celula).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `protoclinic-relatorio-${de}-a-${ate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const Tabela = ({ titulo, linhas }: { titulo: string; linhas: ReturnType<typeof agrupar> }) => (
    <section className="cartao tabela">
      <h2 style={{ marginBottom: 10 }}>{titulo}</h2>
      <table>
        <thead><tr><th>Nome</th><th>Trabalhos</th><th>Valor</th></tr></thead>
        <tbody>{linhas.map(([n, g]) => <tr key={n}><td>{n}</td><td>{g.qtd}</td><td>{reais(g.total)}</td></tr>)}</tbody>
      </table>
    </section>
  );

  return (
    <>
      <h1>Relatórios</h1>
      <div className="acoes nao-imprimir">
        <label>De<input type="date" value={de} onChange={(e) => setDe(e.target.value)} /></label>
        <label>Até<input type="date" value={ate} onChange={(e) => setAte(e.target.value)} /></label>
        <button className="btn" style={{ alignSelf: 'flex-end' }} disabled={!lista.length} onClick={baixar}>Baixar planilha (CSV)</button>
        <button className="btn" style={{ alignSelf: 'flex-end' }} onClick={() => window.print()}>Imprimir</button>
      </div>
      <div className="acoes">
        <div className="cartao"><h2>{lista.length}</h2>trabalhos</div>
        <div className="cartao"><h2>{reais(total)}</h2>em laboratórios</div>
        <div className="cartao"><h2>{retornos.length ? Math.round((100 * noPrazo) / retornos.length) + '%' : 'sem dados'}</h2>retornos no prazo</div>
      </div>
      <div className="colunas">
        <Tabela titulo="Mais contratados" linhas={agrupar(lista, (t) => t.procedimentoNome)} />
        <Tabela titulo="Por laboratório" linhas={agrupar(lista, (t) => t.labNome)} />
      </div>
    </>
  );
}
