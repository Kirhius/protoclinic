'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { hoje, somaDias } from '@/lib/regras';
import { CHAVE_COPIA, apagar, carregar, gravarVarios, supabase, temAcesso } from '@/lib/store';
import type { Dados, Tabela } from '@/lib/tipos';

type Ctx = {
  dados: Dados;
  salvar: <T extends { id: string }>(tabela: Tabela, ...itens: T[]) => Promise<boolean>;
  excluir: (tabela: Exclude<Tabela, 'clinica'>, id: string) => Promise<boolean>;
  recarregar: () => Promise<void>;
};
const Contexto = createContext<Ctx | null>(null);
export const useApp = () => useContext(Contexto)!;

function corDoTexto(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#10262A' : '#FFFFFF';
}

/* Lembra da copia quando ha trabalhos e a ultima tem mais de 7 dias. */
function copiaAtrasada(d: Dados) {
  const ultima = localStorage.getItem(CHAVE_COPIA);
  return d.trabalhos.length > 0 && (!ultima || ultima < somaDias(hoje(), -7));
}

const mensagem = (e: unknown) => (e as { message?: string })?.message ?? String(e);

export default function Shell({ children }: { children: React.ReactNode }) {
  const caminho = usePathname();
  const [sessao, setSessao] = useState<string | null | undefined>(supabase ? undefined : 'demo');
  const [dados, setDados] = useState<Dados | null>(null);
  const [erro, setErro] = useState('');
  const [bloqueado, setBloqueado] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production')
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    if (!supabase) {
      /* Pede ao navegador para nao apagar os dados quando faltar espaco. */
      navigator.storage?.persist?.().catch(() => {});
      return;
    }
    supabase.auth.getSession().then(({ data }) => setSessao(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSessao(s?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  const recarregar = useCallback(async () => {
    try {
      if (!(await temAcesso())) return setBloqueado(true);
      setBloqueado(false);
      setDados(await carregar());
      setErro('');
    } catch (e) {
      setErro('Não foi possível carregar os dados: ' + mensagem(e));
    }
  }, []);

  useEffect(() => {
    if (!sessao) {
      setDados(null);
      return;
    }
    recarregar();
    const aoVoltar = () => document.visibilityState === 'visible' && recarregar();
    document.addEventListener('visibilitychange', aoVoltar);
    return () => document.removeEventListener('visibilitychange', aoVoltar);
  }, [sessao, recarregar]);

  const cor = dados?.clinica.cor;
  useEffect(() => {
    if (!cor) return;
    document.documentElement.style.setProperty('--acc', cor);
    document.documentElement.style.setProperty('--sobre-acc', corDoTexto(cor));
  }, [cor]);

  const executar = async (acao: () => Promise<void>) => {
    try {
      await acao();
      await recarregar();
      return true;
    } catch (e) {
      alert('Não foi possível salvar: ' + mensagem(e));
      return false;
    }
  };

  if (sessao === null) return <Login />;
  if (bloqueado)
    return (
      <main className="caixa-central">
        <h1>Sem acesso</h1>
        <p>Este e-mail ainda não está na lista da equipe (tabela membros).</p>
        <button className="btn" onClick={() => supabase?.auth.signOut()}>Sair</button>
      </main>
    );
  if (!dados)
    return (
      <main className="caixa-central">
        <p>{erro || 'Carregando…'}</p>
        {erro && <button className="btn" onClick={recarregar}>Tentar de novo</button>}
      </main>
    );

  const c = dados.clinica;
  return (
    <Contexto.Provider
      value={{
        dados,
        recarregar,
        salvar: <T extends { id: string }>(t: Tabela, ...itens: T[]) => executar(() => gravarVarios(t, itens)),
        excluir: (t, id) => executar(() => apagar(t, id)),
      }}
    >
      {!supabase && copiaAtrasada(dados) && (
        <div className="faixa nao-imprimir">
          Os dados ficam só neste computador. <Link href="/config/clinica"><u>Faça uma cópia de segurança.</u></Link>
        </div>
      )}
      {erro && <div className="faixa erro">{erro}</div>}
      <div className="pagina">
        <header className="topo">
          <Link href="/" className="marca">
            {c.logo ? <img src={c.logo} alt="" className="logo" /> : <span className="logo">LOGO</span>}
            <span>
              <strong>{c.nome}</strong>
              <small>{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</small>
            </span>
          </Link>
          {caminho !== '/' && <Link href="/" className="btn nao-imprimir">‹ Início</Link>}
        </header>
        {children}
        <footer className="rodape nao-imprimir">Protoclinic · controle de trabalhos protéticos</footer>
      </div>
    </Contexto.Provider>
  );
}

function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  return (
    <main className="caixa-central">
      <h1>Protoclinic</h1>
      <p>Controle de trabalhos protéticos</p>
      <form
        className="form cartao"
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await supabase!.auth.signInWithPassword({ email, password: senha });
          setErro(error ? 'E-mail ou senha incorretos.' : '');
        }}
      >
        <label>E-mail<input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Senha<input type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} /></label>
        {erro && <p className="texto-erro">{erro}</p>}
        <button className="btn primario">Entrar</button>
      </form>
    </main>
  );
}
