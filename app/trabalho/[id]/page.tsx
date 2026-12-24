'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { useApp } from '@/components/Shell';
import { agruparPacientes, br, deIso, denteECor, hoje, mascaraCpf, novoId, proximaEtapa, reais, rotulo, situacao, somaDias } from '@/lib/regras';
import type { Etapa, Trabalho } from '@/lib/tipos';

export default function Detalhe() {
  const { id } = useParams<{ id: string }>();
  const { dados, salvar, excluir } = useApp();
  const router = useRouter();
  const [data, setData] = useState(hoje());
  const [semanas, setSemanas] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const t = dados.trabalhos.find((x) => x.id === id);
  /* Versao mais recente, para duas gravacoes seguidas nao se sobrescreverem. */
  const recente = useRef(t);
  recente.current = t;
  if (!t) return <p className="vazio">Trabalho não encontrado.</p>;

  const atual = proximaEtapa(t);
  const lab = dados.laboratorios.find((l) => l.id === t.labId);
  const prazoPadrao = (e: Etapa) => lab?.servicos[t.procedimentoId]?.prazoSemanas ?? e.prazoSemanas ?? 1;

  const gravar = async (etapas: Etapa[], extra: Partial<Trabalho> = {}) => {
    setOcupado(true);
    const novo = { ...recente.current!, ...extra, etapas };
    recente.current = novo;
    await salvar('trabalhos', novo);
    setOcupado(false);
    setSemanas('');
    setData(hoje());
  };

  /* Corrige a data de uma etapa ja feita; num envio, a previsao acompanha. */
  const mudarData = (i: number, campo: HTMLInputElement) => {
    const etapas = recente.current!.etapas;
    const e = etapas[i];
    const v = campo.value;
    if (!v || v > hoje() || v < '2000-01-01') {
      campo.value = e.feitaEm ?? '';
      return;
    }
    if (v === e.feitaEm) return;
    const dias = Math.round((deIso(v).getTime() - deIso(e.feitaEm!).getTime()) / 86400000);
    gravar(etapas.map((x, n) => (n === i ? { ...x, feitaEm: v, previsao: x.previsao && somaDias(x.previsao, dias) } : x)));
  };

  const marcar = () => {
    const e = t.etapas[atual];
    const anterior = t.etapas[atual - 1]?.feitaEm;
    if (!data) return alert('Informe a data.');
    if (data > hoje()) return alert('A data não pode ser no futuro.');
    if (anterior && data < anterior) return alert(`A data não pode ser antes da etapa anterior (${br(anterior)}).`);
    const previsao = e.tipo === 'envio' ? somaDias(data, 7 * Number(semanas || prazoPadrao(e))) : null;
    gravar(t.etapas.map((x, i) => (i === atual ? { ...x, feitaEm: data, previsao } : x)));
  };

  const desfazer = (i: number) => {
    if (confirm(`Desfazer a etapa "${t.etapas[i].nome}"?`))
      gravar(t.etapas.map((x, n) => (n === i ? { ...x, feitaEm: null, previsao: null } : x)));
  };

  /* Ajuste ou repeticao: insere um novo envio e retorno antes da proxima etapa. */
  const retornar = () => {
    const par: Etapa[] = [
      { id: novoId(), nome: 'Envio para ajuste no laboratório', tipo: 'envio', prazoSemanas: 1, feitaEm: null, previsao: null },
      { id: novoId(), nome: 'Recebido do ajuste', tipo: 'recebido', feitaEm: null, previsao: null },
    ];
    gravar([...t.etapas.slice(0, atual), ...par, ...t.etapas.slice(atual)]);
  };

  const ultimaFeita = atual < 0 ? t.etapas.length - 1 : atual - 1;
  const s = situacao(t);
  const outros = (agruparPacientes(dados.trabalhos).find(([, ts]) => ts.some((x) => x.id === t.id))?.[1] ?? [])
    .filter((x) => x.id !== t.id);

  return (
    <>
      <div className="acoes" style={{ justifyContent: 'space-between' }}>
        <div>
          <h1>{t.pacienteNome}</h1>
          <div>{t.procedimentoNome}{denteECor(t) && ` · ${denteECor(t)}`}</div>
        </div>
        <span className={`selo ${s}`}>{rotulo[s]}</span>
      </div>
      <div className="colunas">
        <section className="cartao">
          <h2 style={{ marginBottom: 12 }}>Etapas</h2>
          {t.etapas.map((e, i) => {
            const retornoFeito = t.etapas.slice(i + 1).find((x) => x.tipo === 'recebido')?.feitaEm;
            return (
              <div key={e.id} className={`etapa ${e.feitaEm ? 'feita' : i === atual ? 'atual' : ''}`}>
                <span className="bola">{e.feitaEm ? '✓' : i + 1}</span>
                <div className="corpo">
                  <strong>{e.nome}</strong>
                  {e.feitaEm && (
                    <label>
                      Data
                      <input type="date" key={e.feitaEm} defaultValue={e.feitaEm} max={hoje()}
                        onBlur={(ev) => mudarData(i, ev.target)} />
                    </label>
                  )}
                  {e.feitaEm && t.etapas.slice(0, i).some((x) => x.feitaEm && x.feitaEm > e.feitaEm!) && (
                    <small className="texto-erro">Esta data está antes de uma etapa anterior. Confira.</small>
                  )}
                  {e.tipo === 'envio' && e.feitaEm && !retornoFeito && (
                    <label>
                      Previsão de chegada
                      <input type="date" key={e.previsao} defaultValue={e.previsao ?? ''} min={e.feitaEm} disabled={ocupado}
                        onBlur={(ev) => {
                          /* So grava ao sair do campo, para nao salvar uma data pela metade. */
                          const v = ev.target.value;
                          if (v && v >= e.feitaEm! && v !== e.previsao) gravar(t.etapas.map((x, n) => (n === i ? { ...x, previsao: v } : x)));
                          else ev.target.value = e.previsao ?? '';
                        }} />
                    </label>
                  )}
                  {e.tipo === 'envio' && e.feitaEm && retornoFeito && <small>Previsto para {br(e.previsao)}, chegou em {br(retornoFeito)}</small>}
                  {i === atual && (
                    <div className="acoes">
                      <label>Data<input type="date" value={data} max={hoje()} onChange={(ev) => setData(ev.target.value)} /></label>
                      {e.tipo === 'envio' && (
                        <label>
                          Prazo do laboratório
                          <select value={semanas || String(prazoPadrao(e))} onChange={(ev) => setSemanas(ev.target.value)}>
                            {[1, 2, 3, 4, 5, 6, 8].map((n) => <option key={n} value={n}>{n} {n > 1 ? 'semanas' : 'semana'}</option>)}
                          </select>
                        </label>
                      )}
                      <button className="btn primario" style={{ alignSelf: 'flex-end' }} disabled={ocupado} onClick={marcar}>Marcar como feita</button>
                    </div>
                  )}
                  {i === ultimaFeita && (
                    <div><button className="btn" disabled={ocupado} onClick={() => desfazer(i)}>Desfazer</button></div>
                  )}
                </div>
              </div>
            );
          })}
        </section>
        <section className="cartao form">
          <h2>Dados do trabalho</h2>
          {t.cpf && <div>CPF: {mascaraCpf(t.cpf)}</div>}
          <div>Laboratório: {t.labNome}{lab?.contato && ` (${lab.contato})`}</div>
          <div>Valor: {reais(t.valor)}</div>
          <div>Cadastrado em {br(t.criadoEm)}</div>
          <label>
            Observações
            <textarea key={t.observacoes} rows={3} defaultValue={t.observacoes}
              onBlur={(e) => e.target.value !== t.observacoes && gravar(t.etapas, { observacoes: e.target.value })} />
          </label>
          {outros.length > 0 && (
            <div className="lista">
              <h2>Outros trabalhos do paciente</h2>
              {outros.map((o) => (
                <Link key={o.id} href={`/trabalho/${o.id}`} className="linha-item">
                  <span><strong>{o.procedimentoNome}</strong><small>{denteECor(o)}</small></span>
                  <span className={`selo ${situacao(o)}`}>{rotulo[situacao(o)]}</span>
                </Link>
              ))}
            </div>
          )}
          <div className="acoes">
            <Link className="btn primario" href={`/cadastrar?paciente=${t.id}`}>+ Adicionar outro trabalho</Link>
            {atual >= 0 && t.etapas[atual].tipo !== 'recebido' && atual > 0 && (
              <button className="btn" disabled={ocupado} onClick={retornar}>Voltar ao laboratório (ajuste)</button>
            )}
            <button className="btn perigo" onClick={async () => {
              if (confirm('Excluir este trabalho? Não é possível desfazer.') && (await excluir('trabalhos', t.id))) router.push('/buscar');
            }}>Excluir trabalho</button>
          </div>
        </section>
      </div>
    </>
  );
}
