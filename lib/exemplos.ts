import { hoje, novoId, somaDias } from './regras';
import type { Laboratorio, Procedimento, Trabalho } from './tipos';

/* Dados ficticios, usados apenas no modo demonstracao. */
export function exemplos(procedimentos: Procedimento[]) {
  const lab: Laboratorio = {
    id: 'lab-exemplo',
    nome: 'Laboratório Exemplo',
    contato: '',
    servicos: Object.fromEntries(procedimentos.map((p) => [p.id, { valor: 250, prazoSemanas: null }])),
  };
  const h = hoje();
  const caso = (paciente: string, cpf: string, procId: string, datas: [number, number?][]): Trabalho | null => {
    const p = procedimentos.find((x) => x.id === procId);
    if (!p) return null;
    return {
      id: novoId(),
      pacienteNome: paciente,
      cpf,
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
    caso('Ana Exemplo', '11111111111', 'pt', [[-9], [-9, -1]]),
    caso('Carlos Exemplo', '22222222222', 'coroa-implante', [[-13], [-13, 1]]),
    caso('João Exemplo', '33333333333', 'ppr', [[-12], [-12, -5], [-5], [-4], [-4, 7]]),
    caso('Maria Exemplo', '44444444444', 'coroa-porcelana', [[-8], [-8, -1], [-1], [0]]),
  ].filter(Boolean) as Trabalho[];
  return { lab, trabalhos };
}
