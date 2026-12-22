import { hoje, somaDias } from './regras';
import type { Laboratorio, Procedimento, Trabalho } from './tipos';

export const LAB_DEMO = 'lab-exemplo';
export const ehDemo = (t: Trabalho) => t.id.startsWith('demo-') || t.observacoes === 'Exemplo fictício';

/* Dados ficticios, para testar o app sem banco. */
export function exemplos(procedimentos: Procedimento[]) {
  const lab: Laboratorio = {
    id: LAB_DEMO,
    nome: 'Laboratório Exemplo',
    contato: '',
    servicos: Object.fromEntries(procedimentos.map((p) => [p.id, { valor: 250, prazoSemanas: null }])),
  };
  const h = hoje();
  const caso = (id: string, paciente: string, procId: string, datas: [number, number?][]): Trabalho | null => {
    const p = procedimentos.find((x) => x.id === procId);
    if (!p) return null;
    return {
      id,
      pacienteNome: paciente,
      cpf: '',
      procedimentoId: p.id,
      procedimentoNome: p.nome,
      labId: lab.id,
      labNome: lab.nome,
      detalhe: '',
      observacoes: 'Exemplo fictício',
      valor: 250,
      criadoEm: somaDias(h, datas[0]?.[0] ?? 0),
      etapas: p.etapas.map((e, i) => ({
        ...e,
        feitaEm: datas[i] ? somaDias(h, datas[i][0]) : null,
        previsao: datas[i]?.[1] !== undefined ? somaDias(h, datas[i][1]!) : null,
      })),
    };
  };
  const trabalhos = [
    caso('demo-1', 'Ana Exemplo', 'pt', [[-9], [-9, -1]]),
    caso('demo-2', 'Carlos Exemplo', 'coroa-implante', [[-13], [-13, 1]]),
    caso('demo-3', 'João Exemplo', 'ppr', [[-12], [-12, -5], [-5], [-4], [-4, 7]]),
    caso('demo-4', 'Maria Exemplo', 'coroa-porcelana', [[-8], [-8, -1], [-1], [0]]),
  ].filter(Boolean) as Trabalho[];
  return { lab, trabalhos };
}
