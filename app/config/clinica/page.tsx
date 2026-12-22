'use client';

import { useState } from 'react';
import { useApp } from '@/components/Shell';
import { exemplos } from '@/lib/exemplos';
import { supabase } from '@/lib/store';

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
  const { dados, salvar } = useApp();
  const [nome, setNome] = useState(dados.clinica.nome);
  const [aviso, setAviso] = useState('');
  const clinica = dados.clinica;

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
      {!supabase && !dados.trabalhos.length && (
        <div><button className="btn" onClick={async () => {
          const { lab, trabalhos } = exemplos(dados.procedimentos);
          if ((await salvar('laboratorios', lab)) && (await salvar('trabalhos', ...trabalhos))) setAviso('Exemplos carregados.');
        }}>Carregar pacientes de exemplo</button></div>
      )}
    </>
  );
}
