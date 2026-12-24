export type TipoEtapa = 'clinica' | 'envio' | 'recebido' | 'entrega';

export type EtapaModelo = { id: string; nome: string; tipo: TipoEtapa; prazoSemanas?: number };

export type Procedimento = { id: string; nome: string; etapas: EtapaModelo[] };

export type Servico = { valor: number; prazoSemanas: number | null };

export type Laboratorio = {
  id: string;
  nome: string;
  contato: string;
  servicos: Record<string, Servico>;
};

export type Etapa = EtapaModelo & { feitaEm: string | null; previsao: string | null };

export type Trabalho = {
  id: string;
  pacienteNome: string;
  cpf: string;
  procedimentoId: string;
  procedimentoNome: string;
  labId: string;
  labNome: string;
  detalhe: string;
  /* Opcional: cadastros antigos tinham a cor junto do detalhe. */
  cor?: string;
  observacoes: string;
  valor: number;
  criadoEm: string;
  etapas: Etapa[];
};

export type Clinica = { id: 'clinica'; nome: string; logo: string; cor: string };

export type Dados = {
  clinica: Clinica;
  procedimentos: Procedimento[];
  laboratorios: Laboratorio[];
  trabalhos: Trabalho[];
};

export type Tabela = 'clinica' | 'procedimentos' | 'laboratorios' | 'trabalhos';
