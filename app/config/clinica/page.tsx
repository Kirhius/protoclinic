'use client';

import { useState } from 'react';
import { useApp } from '@/components/Shell';
import { exemplos } from '@/lib/exemplos';
import { hoje } from '@/lib/regras';
import { CHAVE_COPIA, gravarVarios, supabase } from '@/lib/store';
import type { Dados } from '@/lib/tipos';

const temas = [['Petróleo', '#0F5E63'], ['Azul', '#1D4E9E'], ['Roxo', '#5B3FD1'], ['Verde', '#2F6B3A'], ['Vinho', '#8A1F44'], ['Grafite', '#2F3B45']];

/* Reduz a imagem para no maximo 256 px antes de guardar. */
async function reduzir(arquivo: File) {
  const img = await createImageBitmap(arquivo);
  const escala = Math.min(1, 256 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * escala);
  c.height = Math.round(img.height * escala);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

export default function Clinica() {
  const { dados, salvar, recarregar } = useApp();
  const [nome, setNome] = useState(dados.clinica.nome);
  const [aviso, setAviso] = useState('');
  const clinica = dados.clinica;

  const baixarCopia = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(dados)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `protoclinic-copia-${hoje()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    localStorage.setItem(CHAVE_COPIA, hoje());
    recarregar();
    setAviso('Cópia baixada. Guarde em um pendrive ou pasta segura.');
  };

  const restaurar = async (arquivo: File) => {
    try {
      const d = JSON.parse(await arquivo.text()) as Dados;
      const listas = [d.procedimentos, d.laboratorios, d.trabalhos];
      if (!d.clinica || !listas.every((l) => Array.isArray(l) && l.every((i) => typeof i.id === 'string'))) throw new Error('arquivo não reconhecido');
      if (!confirm('Restaurar a cópia? Registros com o mesmo código serão substituídos.')) return;
      await gravarVarios('procedimentos', d.procedimentos);
      await gravarVarios('laboratorios', d.laboratorios);
      await gravarVarios('trabalhos', d.trabalhos);
      await gravarVarios('clinica', [d.clinica]);
      await recarregar();
      setNome(d.clinica.nome);
      setAviso('Cópia restaurada.');
    } catch (e) {
      setAviso('Não foi possível restaurar: ' + (e as Error).message);
    }
  };

  return (
    <>
      <h1>Clínica</h1>
      <div className="cartao form">
        <label>Nome da clínica<input value={nome} onChange={(e) => setNome(e.target.value)} /></label>
        <div><button className="btn primario" onClick={async () => { if (await salvar('clinica', { ...clinica, nome: nome.trim() || 'Nome da Clínica' })) setAviso('Nome salvo.'); }}>Salvar nome</button></div>
        <label>Logo (PNG ou JPG)
          <input type="file" accept="image/png,image/jpeg" onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try { await salvar('clinica', { ...clinica, logo: await reduzir(f) }); }
            catch { setAviso('Não foi possível ler essa imagem.'); }
          }} />
        </label>
        {clinica.logo && <div><button className="btn" onClick={() => salvar('clinica', { ...clinica, logo: '' })}>Remover logo</button></div>}
        <h2>Cor do tema</h2>
        <div className="acoes">
          {temas.map(([rotulo, cor]) => (
            <button key={cor} className="btn" aria-pressed={clinica.cor === cor} style={{ borderColor: clinica.cor === cor ? cor : undefined, borderWidth: clinica.cor === cor ? 3 : 1 }} onClick={() => salvar('clinica', { ...clinica, cor })}>
              <span style={{ width: 16, height: 16, borderRadius: 8, background: cor }} />{rotulo}
            </button>
          ))}
          <label>Outra cor
            <input type="color" defaultValue={clinica.cor} onBlur={(e) => e.target.value !== clinica.cor && salvar('clinica', { ...clinica, cor: e.target.value })} />
          </label>
        </div>
        {aviso && <p>{aviso}</p>}
      </div>
      <div className="cartao form">
        <h2>Cópia de segurança</h2>
        <small>O arquivo contém nomes e CPF dos pacientes. Guarde em local protegido.</small>
        <div className="acoes">
          <button className="btn" onClick={baixarCopia}>Baixar cópia</button>
          <label>Restaurar cópia<input type="file" accept="application/json" onChange={(e) => e.target.files?.[0] && restaurar(e.target.files[0])} /></label>
        </div>
        {!supabase && !dados.trabalhos.length && (
          <div><button className="btn" onClick={async () => {
            const { lab, trabalhos } = exemplos(dados.procedimentos);
            if ((await salvar('laboratorios', lab)) && (await salvar('trabalhos', ...trabalhos))) setAviso('Exemplos carregados.');
          }}>Carregar pacientes de exemplo</button></div>
        )}
      </div>
    </>
  );
}
