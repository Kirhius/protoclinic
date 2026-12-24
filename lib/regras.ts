import type { Etapa, Trabalho } from './tipos';

/* Datas sempre como texto AAAA-MM-DD no fuso do aparelho. */
export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const deIso = (s: string) => {
  const [a, m, d] = s.split('-').map(Number);
  return new Date(a, m - 1, d, 12);
};
export const hoje = () => iso(new Date());
export const somaDias = (s: string, n: number) => {
  const d = deIso(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const br = (s: string | null) => (s ? s.split('-').reverse().join('/') : '');
export const curta = (s: string) => br(s).slice(0, 5);
export const inicioSemana = (s: string) => somaDias(s, -((deIso(s).getDay() + 6) % 7));
export const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const soDigitos = (s: string) => s.replace(/\D/g, '');
export const mascaraCpf = (s: string) =>
  soDigitos(s)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
export function cpfValido(s: string) {
  const c = soDigitos(s);
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  return [9, 10].every((n) => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(c[i]) * (n + 1 - i);
    return ((soma * 10) % 11) % 10 === Number(c[n]);
  });
}
export const semAcento = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const denteECor = (t: Trabalho) => [t.detalhe, t.cor && `Cor ${t.cor}`].filter(Boolean).join(' · ');
export const moldagem = (t: Trabalho) => t.etapas[0]?.feitaEm ?? null;

/* Agrupa por CPF; sem CPF, junta pelo nome (ao paciente com CPF, se houver so um com esse nome). */
export function agruparPacientes(trabalhos: Trabalho[]) {
  const grupos = new Map<string, Trabalho[]>();
  const nome = (t: Trabalho) => semAcento(t.pacienteNome.trim());
  const juntar = (k: string, t: Trabalho) => grupos.set(k, [...(grupos.get(k) ?? []), t]);
  const cpfsPorNome = new Map<string, Set<string>>();
  for (const t of trabalhos)
    if (t.cpf) {
      juntar(t.cpf, t);
      cpfsPorNome.set(nome(t), (cpfsPorNome.get(nome(t)) ?? new Set()).add(t.cpf));
    }
  for (const t of trabalhos)
    if (!t.cpf) {
      const cpfs = cpfsPorNome.get(nome(t));
      juntar(cpfs?.size === 1 ? [...cpfs][0] : 'nome:' + nome(t), t);
    }
  return [...grupos.entries()];
}

export const proximaEtapa = (t: Trabalho) => t.etapas.findIndex((e) => !e.feitaEm);
export const entregue = (t: Trabalho) => t.etapas.some((e) => e.tipo === 'entrega' && e.feitaEm);

/* Envios ja feitos, com o retorno correspondente (se houver). */
export function remessas(t: Trabalho): { envio: Etapa; retorno: Etapa | null }[] {
  return t.etapas.flatMap((envio, i) => {
    if (envio.tipo !== 'envio' || !envio.feitaEm) return [];
    const retorno = t.etapas.slice(i + 1).find((e) => e.tipo === 'recebido') ?? null;
    return [{ envio, retorno }];
  });
}
export const pendente = (t: Trabalho) =>
  entregue(t) ? null : remessas(t).find((r) => !r.retorno?.feitaEm) ?? null;

export type Situacao = 'entregue' | 'lab' | 'atrasado' | 'clinica';
export function situacao(t: Trabalho): Situacao {
  if (entregue(t)) return 'entregue';
  const p = pendente(t);
  if (!p) return 'clinica';
  return p.envio.previsao && p.envio.previsao < hoje() ? 'atrasado' : 'lab';
}
export const rotulo: Record<Situacao, string> = {
  entregue: 'Entregue',
  lab: 'No laboratório',
  atrasado: 'Atrasado',
  clinica: 'Na clínica',
};

export type Evento = {
  data: string;
  cor: 'entregue' | 'lab' | 'atrasado' | 'clinica';
  texto: string;
  trabalho: Trabalho;
};

/* Verde: recebido ou entregue. Amarelo: no laboratorio. Vermelho: prazo vencido. */
export function eventos(trabalhos: Trabalho[]): Evento[] {
  const h = hoje();
  return trabalhos.flatMap((t) => {
    const entrega = t.etapas.find((e) => e.tipo === 'entrega' && e.feitaEm)?.feitaEm;
    const lista: Evento[] = [];
    const inicio = moldagem(t);
    if (inicio) lista.push({ data: inicio, cor: 'clinica', texto: t.etapas[0].nome, trabalho: t });
    for (const { envio, retorno } of remessas(t)) {
      if (retorno?.feitaEm) {
        if (retorno.feitaEm !== entrega)
          lista.push({ data: retorno.feitaEm, cor: 'entregue', texto: 'Recebido do laboratório', trabalho: t });
      } else if (!entrega && envio.previsao) {
        const atrasado = envio.previsao < h;
        lista.push({
          data: envio.previsao,
          cor: atrasado ? 'atrasado' : 'lab',
          texto: atrasado ? 'Atrasado' : 'No laboratório',
          trabalho: t,
        });
      }
    }
    if (entrega) lista.push({ data: entrega, cor: 'entregue', texto: 'Entregue ao paciente', trabalho: t });
    return lista;
  });
}

export type Aviso = { cor: 'lab' | 'atrasado' | 'clinica'; titulo: string; texto: string; id: string; ordem: string };
export function avisos(trabalhos: Trabalho[]): Aviso[] {
  const h = hoje();
  const lista: Aviso[] = [];
  for (const t of trabalhos) {
    if (entregue(t)) continue;
    const quem = `${t.procedimentoNome} de ${t.pacienteNome}`;
    const p = pendente(t);
    if (p) {
      const data = p.envio.previsao;
      if (!data) continue;
      if (data < h)
        lista.push({ cor: 'atrasado', titulo: 'Atrasado', texto: `${quem}: deveria ter chegado no dia ${br(data)}.`, id: t.id, ordem: '0' + data });
      else {
        const titulo = data === h ? 'Chega hoje' : data === somaDias(h, 1) ? 'Chega amanhã' : 'Em produção';
        lista.push({ cor: 'lab', titulo, texto: `${quem}: deverá chegar no dia ${br(data)}.`, id: t.id, ordem: '1' + data });
      }
      continue;
    }
    const i = proximaEtapa(t);
    if (i > 0 && t.etapas[i - 1].tipo === 'recebido')
      lista.push({ cor: 'clinica', titulo: 'Na clínica', texto: `${quem}: próxima etapa "${t.etapas[i].nome}".`, id: t.id, ordem: '2' });
  }
  return lista.sort((a, b) => a.ordem.localeCompare(b.ordem));
}
