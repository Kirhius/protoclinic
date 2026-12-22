# Protoclinic

PWA (Next.js + Supabase) para acompanhar trabalhos protéticos: etapas, prazos, laboratórios, avisos e relatórios.

## Antes de começar
Instale: [Node.js LTS](https://nodejs.org) (20.9 ou mais novo), [VS Code](https://code.visualstudio.com) e [Git](https://git-scm.com).
Tenha contas no GitHub, Vercel e Supabase.

## 1. Abrir no VS Code
1. Extraia `protoclinic.zip` (botão direito > Extrair tudo).
2. No VS Code: Arquivo > Abrir Pasta > escolha a pasta `protoclinic` (a que tem o `package.json`).
3. Terminal > Novo Terminal.
4. Instale as dependências:

       npm install

Se o PowerShell disser que "a execução de scripts foi desabilitada", use `npm.cmd` no lugar de `npm`.

## 2. Testar em modo demonstração
    npm run dev

Abra http://localhost:3000. Sem banco, os dados ficam só no navegador.
Não cadastre pacientes reais neste modo. Para parar o servidor: Ctrl + C.

Roteiro de teste:
1. Configurações > Clínica > "Carregar pacientes de exemplo".
2. Confira os Avisos e a tela Acompanhar.
3. Configurações > Laboratórios: cadastre um laboratório com valor e prazo.
4. Cadastrar: use um CPF válido e marque as etapas até a entrega.
5. Buscar por nome e por CPF.
6. Configurações > Relatórios: baixe a planilha.

## 3. Criar o banco (Supabase)
1. Em supabase.com, New project, região South America (São Paulo).
2. No VS Code, abra `supabase/schema.sql` e copie tudo.
3. No Supabase, SQL Editor: cole, troque `seu-email@exemplo.com` pelo seu e-mail e clique em Run.
4. Authentication > Users > Add user > Create new user: mesmo e-mail, crie uma senha e marque "Auto Confirm User".
5. Authentication > Sign In / Providers: desligue "Allow new users to sign up".
6. Copie a Project URL e a chave pública (anon ou publishable), no botão Connect ou em Project Settings > API Keys.
   Nunca use a chave `service_role` ou `secret` neste app.

Para liberar outra pessoa: crie o usuário dela e rode no SQL Editor:

    insert into public.membros (email) values ('pessoa@exemplo.com');

## 4. Testar com o banco
1. Na raiz do projeto, crie o arquivo `.env.local`:

       NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
       NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-publica

2. Pare o servidor (Ctrl + C) e rode `npm run dev` de novo.
3. Entre com o e-mail e a senha. A faixa "Modo demonstração" deve sumir.
4. Cadastre um trabalho de teste, abra em outro navegador e confira se aparece.
5. Antes de publicar, confira se o projeto compila:

       npm run build

## 5. Enviar para o GitHub
Em github.com/new, crie o repositório `protoclinic`, **Private**, sem README.
No terminal do VS Code:

    git init
    git add .
    git status
    git commit -m "Primeira versao do Protoclinic"
    git branch -M main
    git remote add origin https://github.com/Kirhius/protoclinic.git
    git push -u origin main

No `git status`, o `.env.local` NÃO pode aparecer na lista.

## 6. Publicar na Vercel
1. vercel.com > Add New > Project > importe `Kirhius/protoclinic`.
2. Framework: Next.js (detectado sozinho).
3. Em Environment Variables, adicione as duas variáveis do `.env.local`.
4. Deploy.

Se adicionar ou mudar variáveis depois, faça Redeploy.

## 7. Depois de publicado
1. Abra o endereço da Vercel no Chrome ou Edge e entre.
2. Clique no ícone de instalar na barra de endereço.
3. Configurações > Clínica: nome, logo e cor.
4. Cadastre os laboratórios e confira as etapas e prazos dos procedimentos.

## Atualizar o app
    git add .
    git commit -m "Descricao sem acentos"
    git push

A Vercel publica sozinha.

## Cuidados
- Nome e CPF são dados pessoais (LGPD): dê acesso só a quem precisa e remova da tabela `membros` quem sair da equipe.
- Se duas pessoas alterarem o mesmo trabalho ao mesmo tempo, vale a última gravação.
- Prazos contam em semanas corridas, sem pular feriados. A previsão pode ser ajustada em cada envio.
