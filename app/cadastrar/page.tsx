'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useApp } from '@/components/Shell';
import { cpfValido, hoje, mascaraCpf, novoId, soDigitos, somaDias } from '@/lib/regras';
import type { Trabalho } from '@/lib/tipos';

export default function Cadastrar() {
  return (
    <Suspense>
      <Formulario />
    </Suspense>
  );
}

function Formulario() {
  const { dados, salvar } = useApp();
  const router = useRouter();
  /* Vindo de "Adicionar trabalho": repete os dados do paciente. */
  const de = useSearchParams().get('paciente');
  const paciente = dados.trabalhos.find((t) => t.id === de);
  const [nome, setNome] = useState(paciente?.pacienteNome ?? '');
  const [cpf, setCpf] = useState(mascaraCpf(paciente?.cpf ?? ''));
  const [procId, setProcId] = useState('');
  const [labId, setLabId] = useState('');
  const [detalhe, setDetalhe] = useState('');
  const [cor, setCor] = useState('');
  const [obs, setObs] = useState('');
  const [dataMoldagem, setDataMoldagem] = useState(hoje());
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const procedimentos = [...dados.procedimentos].sort((a, b) => a.nome.localeCompare(b.nome));
  const labs = dados.laboratorios.filter((l) => l.servicos[procId]);

  const mudarCpf = (v: string) => {
    setCpf(mascaraCpf(v));
    const numeros = soDigitos(v);
    const conhecido = numeros.length === 11 && dados.trabalhos.find((t) => t.cpf === numeros);
    if (conhecido && !nome) setNome(conhecido.pacienteNome);
  };

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return setErro('Informe o nome do paciente.');
    if (cpf && !cpfValido(cpf)) return setErro('CPF inválido. Confira os números.');
    const proc = dados.procedimentos.find((p) => p.id === procId);
    const lab = dados.laboratorios.find((l) => l.id === labId);
    if (!proc) return setErro('Escolha o procedimento.');
    if (!lab) return setErro('Escolha o laboratório.');
    if (!dataMoldagem) return setErro('Informe a data da moldagem.');
    if (dataMoldagem > hoje()) return setErro('A data da moldagem não pode ser no futuro.');
    const trabalho: Trabalho = {
      id: novoId(),
      pacienteNome: nome.trim(),
      cpf: soDigitos(cpf),
      procedimentoId: proc.id,
      procedimentoNome: proc.nome,
      labId: lab.id,
      labNome: lab.nome,
      detalhe: detalhe.trim(),
      cor: cor.trim(),
      observacoes: obs.trim(),
      valor: lab.servicos[proc.id]?.valor ?? 0,
      criadoEm: hoje(),
      etapas: proc.etapas.map((et, i) => ({
        ...et,
        feitaEm: i === 0 ? dataMoldagem : null,
        previsao: null,
      })),
    };
    /* Se a primeira etapa ja for um envio, calcula a previsao. */
    const primeira = trabalho.etapas[0];
    if (primeira?.tipo === 'envio' && primeira.feitaEm)
      primeira.previsao = somaDias(primeira.feitaEm, 7 * (lab.servicos[proc.id]?.prazoSemanas ?? primeira.prazoSemanas ?? 1));
    setSalvando(true);
    if (await salvar('trabalhos', trabalho)) router.push(`/trabalho/${trabalho.id}`);
    else setSalvando(false);
  }

  return (
    <>
      <h1>{paciente ? `Novo trabalho de ${paciente.pacienteNome}` : 'Cadastrar trabalho'}</h1>
      <form className="form cartao" onSubmit={enviar}>
        <div className="grade">
          <label>CPF (opcional)<input inputMode="numeric" value={cpf} onChange={(e) => mudarCpf(e.target.value)} placeholder="000.000.000-00" /></label>
          <label>Nome do paciente<input value={nome} onChange={(e) => setNome(e.target.value)} /></label>
          <label>
            Procedimento
            <select value={procId} onChange={(e) => { setProcId(e.target.value); setLabId(''); }}>
              <option value="">Selecione</option>
              {procedimentos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </label>
          <label>
            Laboratório
            <select value={labId} disabled={!procId} onChange={(e) => setLabId(e.target.value)}>
              <option value="">Selecione</option>
              {labs.map((l) => <option key={l.id} value={l.id}>{l.nome}</option>)}
            </select>
          </label>
          <label>Dente / arcada<input value={detalhe} onChange={(e) => setDetalhe(e.target.value)} placeholder="Ex.: 26 ou superior" /></label>
          <label>Cor<input value={cor} onChange={(e) => setCor(e.target.value)} placeholder="Ex.: A2" /></label>
          <label>Data da moldagem<input type="date" required value={dataMoldagem} max={hoje()} onChange={(e) => setDataMoldagem(e.target.value)} /></label>
          <label>Observações<input value={obs} onChange={(e) => setObs(e.target.value)} /></label>
        </div>
        {procId && !labs.length && (
          <p className="texto-erro">Nenhum laboratório faz este procedimento. Cadastre em Configurações &gt; Laboratórios.</p>
        )}
        {erro && <p className="texto-erro">{erro}</p>}
        <div className="acoes"><button className="btn primario" disabled={salvando}>Salvar trabalho</button></div>
      </form>
    </>
  );
}
