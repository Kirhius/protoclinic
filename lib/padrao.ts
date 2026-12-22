import type { Clinica, EtapaModelo, Procedimento, TipoEtapa } from './tipos';

const etapas = (lista: [string, TipoEtapa, number?][]): EtapaModelo[] =>
  lista.map(([nome, tipo, prazo], i) => ({
    id: 'e' + i,
    nome,
    tipo,
    ...(tipo === 'envio' ? { prazoSemanas: prazo ?? 1 } : {}),
  }));

const ENVIO = 'Envio para o laboratório';
const RECEBIDO = 'Recebido do laboratório';

const protese = () =>
  etapas([
    ['Moldagem', 'clinica'], [ENVIO, 'envio'], [RECEBIDO, 'recebido'],
    ['Prova em cera', 'clinica'], [ENVIO, 'envio'], [RECEBIDO, 'recebido'],
    ['Prova dos dentes', 'clinica'], [ENVIO, 'envio', 2], [RECEBIDO, 'recebido'],
    ['Entregue ao paciente', 'entrega'],
  ]);

const peca = () =>
  etapas([
    ['Moldagem', 'clinica'], [ENVIO, 'envio'], [RECEBIDO, 'recebido'],
    ['Entregue ao paciente', 'entrega'],
  ]);

const coroaImplante = () =>
  etapas([
    ['Moldagem', 'clinica'], [ENVIO, 'envio', 2], [RECEBIDO, 'recebido'],
    ['Prova de metal / seleção de componentes', 'clinica'], [ENVIO, 'envio', 2], [RECEBIDO, 'recebido'],
    ['Entregue ao paciente', 'entrega'],
  ]);

/* Passos digitais trazidos do OdontoPlan, com os retornos do laboratorio. */
const protocoloResina = () =>
  etapas([
    ['Escaneamento inicial', 'clinica'], ['Envio do arquivo STL ao laboratório', 'envio', 2],
    ['Recebido a prova do laboratório', 'recebido'], ['Prova com o paciente', 'clinica'],
    ['Envio para finalização', 'envio', 2], [RECEBIDO, 'recebido'],
    ['Prova pós-processamento', 'clinica'], ['Entrega definitiva', 'entrega'],
  ]);

const protocoloEstrutura = (estrutura: string) =>
  etapas([
    ['Escaneamento inicial', 'clinica'], ['Envio do arquivo STL ao laboratório', 'envio', 2],
    ['Recebida a estrutura do laboratório', 'recebido'], [estrutura, 'clinica'],
    [ENVIO, 'envio', 1], ['Recebida a prova do laboratório', 'recebido'],
    ['Prova com o paciente', 'clinica'], ['Envio para finalização', 'envio', 2],
    [RECEBIDO, 'recebido'], ['Instalação definitiva', 'entrega'],
  ]);

export const procedimentosPadrao = (): Procedimento[] => [
  { id: 'ppa', nome: 'PPA (Prótese Parcial Acrílica)', etapas: protese() },
  { id: 'ppr', nome: 'PPR (Prótese Parcial Removível)', etapas: protese() },
  { id: 'pt', nome: 'Prótese Total', etapas: protese() },
  { id: 'coroa-resina', nome: 'Coroa em Resina', etapas: peca() },
  { id: 'coroa-porcelana', nome: 'Coroa em Porcelana', etapas: peca() },
  { id: 'coroa-implante', nome: 'Coroa sobre Implante', etapas: coroaImplante() },
  { id: 'onlay', nome: 'Onlay / Overlay', etapas: peca() },
  { id: 'provisorio', nome: 'Provisório', etapas: peca() },
  { id: 'prot-resina', nome: 'Prótese Protocolo em Resina', etapas: protocoloResina() },
  { id: 'prot-hibrida', nome: 'Prótese Protocolo Híbrida', etapas: protocoloEstrutura('Prova da estrutura') },
  { id: 'prot-zirconia', nome: 'Prótese Protocolo em Zircônia', etapas: protocoloEstrutura('Prova da estrutura fresada') },
  { id: 'aparelho', nome: 'Aparelho Ortodôntico / Ortopédico', etapas: peca() },
];

export const clinicaPadrao: Clinica = { id: 'clinica', nome: 'Nome da Clínica', logo: '', cor: '#0F5E63' };
