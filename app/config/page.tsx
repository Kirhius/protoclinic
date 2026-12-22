'use client';

import Link from 'next/link';
import { supabase } from '@/lib/store';

const itens = [
  ['/config/procedimentos', 'Procedimentos', 'Etapas e prazos de cada trabalho'],
  ['/config/laboratorios', 'Laboratórios', 'O que cada um faz, valores e prazos'],
  ['/config/relatorios', 'Relatórios', 'Trabalhos mais contratados e valores pagos'],
  ['/config/clinica', 'Clínica', 'Nome, logo, cores e cópia de segurança'],
];

export default function Config() {
  return (
    <>
      <h1>Configurações</h1>
      <div className="colunas">
        {itens.map(([href, titulo, texto]) => (
          <Link key={href} href={href} className="linha-item">
            <span><strong>{titulo}</strong><small>{texto}</small></span>
            <span aria-hidden>›</span>
          </Link>
        ))}
      </div>
      {supabase && <div><button className="btn" onClick={() => supabase!.auth.signOut()}>Sair da conta</button></div>}
    </>
  );
}
