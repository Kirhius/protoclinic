'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { useApp } from '@/components/Shell';
import { LAB_DEMO, ehDemo, exemplos } from '@/lib/exemplos';
import { br, hoje } from '@/lib/regras';
import { CHAVE_COPIA, gravarVarios, supabase } from '@/lib/store';
import type { Dados } from '@/lib/tipos';

const itens = [
  ['/config/procedimentos', 'Procedimentos', 'Etapas e prazos de cada trabalho', '#0F5E63'],
  ['/config/laboratorios', 'Laboratórios', 'O que cada um faz, valores e prazos', '#1D4E9E'],
  ['/config/relatorios', 'Relatórios', 'Trabalhos mais contratados e valores pagos', '#B98900'],
  ['/config/clinica', 'Clínica', 'Nome, logo e cores', '#5B3FD1'],
];

export default function Config() {
  const { dados, recarregar, salvar, excluir } = useApp();
  const arquivo = useRef<HTMLInputElement>(null);
  const [aviso, setAviso] = useState('');
  const [ultima, setUltima] = useState(() => localStorage.getItem(CHAVE_COPIA));

  const exportar = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(dados)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `protoclinic-dados-${hoje()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    localStorage.setItem(CHAVE_COPIA, hoje());
    setUltima(hoje());
    setAviso('Arquivo exportado. Guarde em um pendrive ou pasta segura.');
  };

  const importar = async (f: File) => {
    try {
      const d = JSON.parse(await f.text()) as Dados;
      const listas = [d.procedimentos, d.laboratorios, d.trabalhos];
      if (!d.clinica || !listas.every((l) => Array.isArray(l) && l.every((i) => typeof i.id === 'string')))
        throw new Error('arquivo não reconhecido');
      if (!confirm(`Importar ${d.trabalhos.length} trabalhos? Registros com o mesmo código serão substituídos.`)) return;
      await gravarVarios('procedimentos', d.procedimentos);
      await gravarVarios('laboratorios', d.laboratorios);
      await gravarVarios('trabalhos', d.trabalhos);
      await gravarVarios('clinica', [d.clinica]);
      await recarregar();
      setAviso('Dados importados.');
    } catch (e) {
      setAviso('Não foi possível importar: ' + (e as Error).message);
    }
  };

  const demos = dados.trabalhos.filter(ehDemo);

  const adicionarDemo = async () => {
    const { lab, trabalhos } = exemplos(dados.procedimentos);
    if ((await salvar('laboratorios', lab)) && (await salvar('trabalhos', ...trabalhos)))
      setAviso('Pacientes de demonstração adicionados.');
  };

  const excluirDemo = async () => {
    if (!confirm(`Excluir os ${demos.length} trabalhos de demonstração? Os seus cadastros não são afetados.`)) return;
    for (const t of demos) if (!(await excluir('trabalhos', t.id))) return;
    /* O laboratorio ficticio so sai se nenhum cadastro real o usa. */
    if (!dados.trabalhos.some((t) => !ehDemo(t) && t.labId === LAB_DEMO)) await excluir('laboratorios', LAB_DEMO);
    setAviso('Demonstração excluída.');
  };

  return (
    <>
      <h1 className="titulo-centro">Configurações</h1>
      <div className="pilha">
        {itens.map(([href, titulo, texto, cor]) => (
          <Link key={href} href={href} className="linha-item" style={{ '--barra': cor } as React.CSSProperties}>
            <span><strong>{titulo}</strong><small>{texto}</small></span>
            <span aria-hidden>›</span>
          </Link>
        ))}
      </div>
      <div className="rodape-config">
        <div className="acoes">
          <button className="btn" onClick={exportar}>Exportar dados</button>
          <button className="btn" onClick={() => arquivo.current?.click()}>Importar dados</button>
          <input ref={arquivo} type="file" accept="application/json,.json" hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) importar(f);
            }} />
        </div>
        <small>
          {ultima ? `Última exportação: ${br(ultima)}.` : 'Nenhuma exportação feita neste computador.'} O arquivo contém dados de pacientes.
        </small>
        <div className="acoes">
          {demos.length ? (
            <button className="btn perigo" onClick={excluirDemo}>Excluir pacientes de demonstração</button>
          ) : (
            !supabase && <button className="btn" onClick={adicionarDemo}>Adicionar pacientes de demonstração</button>
          )}
        </div>
        {aviso && <small><b>{aviso}</b></small>}
        {supabase && <div><button className="btn" onClick={() => supabase!.auth.signOut()}>Sair da conta</button></div>}
      </div>
    </>
  );
}
