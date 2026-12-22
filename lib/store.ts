import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { ehDemo, exemplos } from './exemplos';
import { clinicaPadrao, procedimentosPadrao } from './padrao';
import type { Dados, Tabela } from './tipos';

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabase: SupabaseClient | null = URL && KEY ? createClient(URL, KEY) : null;

const CHAVE = 'protoclinic-dados';
export const CHAVE_COPIA = 'protoclinic-ultima-copia';
const inicial = (): Dados => ({
  clinica: { ...clinicaPadrao },
  procedimentos: procedimentosPadrao(),
  laboratorios: [],
  trabalhos: [],
});

function lerDemo(): Dados {
  let txt = localStorage.getItem(CHAVE);
  if (!txt) {
    /* A primeira versao publicada gravava em outra chave: traz o que ja foi cadastrado. */
    txt = localStorage.getItem('protoclinic-demo');
    if (txt) localStorage.setItem(CHAVE, txt);
  }
  if (txt) return JSON.parse(txt) as Dados;
  const d = inicial();
  localStorage.setItem(CHAVE, JSON.stringify(d));
  return d;
}

async function tudo(tabela: Tabela): Promise<any[]> {
  const linhas: any[] = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await supabase!.from(tabela).select('data').order('id').range(de, de + 999);
    if (error) throw error;
    linhas.push(...data.map((l) => l.data));
    if (data.length < 1000) return linhas;
  }
}

/* Sem banco: inclui os pacientes de demonstracao uma unica vez. Excluidos, nao voltam sozinhos. */
function carregarLocal(): Dados {
  const d = lerDemo();
  if (localStorage.getItem('protoclinic-demo-incluida')) return d;
  if (!d.trabalhos.some(ehDemo)) {
    const { lab, trabalhos } = exemplos(d.procedimentos);
    if (!d.laboratorios.some((l) => l.id === lab.id)) d.laboratorios.push(lab);
    d.trabalhos.push(...trabalhos);
    localStorage.setItem(CHAVE, JSON.stringify(d));
  }
  localStorage.setItem('protoclinic-demo-incluida', '1');
  return d;
}

export async function carregar(): Promise<Dados> {
  if (!supabase) return carregarLocal();
  const [clinica, procedimentos, laboratorios, trabalhos] = await Promise.all(
    (['clinica', 'procedimentos', 'laboratorios', 'trabalhos'] as Tabela[]).map(tudo),
  );
  if (!clinica.length) {
    /* Primeiro acesso: grava os procedimentos padrao. */
    const d = inicial();
    await gravarVarios('procedimentos', d.procedimentos);
    await gravarVarios('clinica', [d.clinica]);
    return { ...d, laboratorios, trabalhos };
  }
  return { clinica: clinica[0], procedimentos, laboratorios, trabalhos };
}

export async function gravarVarios(tabela: Tabela, itens: { id: string }[]) {
  if (!itens.length) return;
  if (supabase) {
    const agora = new Date().toISOString();
    const { error } = await supabase
      .from(tabela)
      .upsert(itens.map((i) => ({ id: i.id, data: i, updated_at: agora })));
    if (error) throw error;
    return;
  }
  const d = lerDemo() as any;
  for (const item of itens) {
    if (tabela === 'clinica') d.clinica = item;
    else {
      const n = d[tabela].findIndex((x: any) => x.id === item.id);
      if (n < 0) d[tabela].push(item);
      else d[tabela][n] = item;
    }
  }
  localStorage.setItem(CHAVE, JSON.stringify(d));
}

export async function apagar(tabela: Exclude<Tabela, 'clinica'>, id: string) {
  if (supabase) {
    const { error } = await supabase.from(tabela).delete().eq('id', id);
    if (error) throw error;
    return;
  }
  const d = lerDemo() as any;
  d[tabela] = d[tabela].filter((x: any) => x.id !== id);
  localStorage.setItem(CHAVE, JSON.stringify(d));
}

export async function temAcesso(): Promise<boolean> {
  if (!supabase) return true;
  const { data, error } = await supabase.from('membros').select('email').limit(1);
  if (error) throw error;
  return data.length > 0;
}
