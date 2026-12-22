# Protoclinic

PWA para acompanhar trabalhos protéticos: etapas, prazos, laboratórios, avisos e relatórios.
Nesta fase **não usa banco de dados**: tudo fica salvo no navegador deste computador.

## Antes de começar
Instale: [Node.js LTS](https://nodejs.org) (20.9 ou mais novo), [VS Code](https://code.visualstudio.com) e [Git](https://git-scm.com).
Tenha contas no GitHub e na Vercel.

## 1. Abrir no VS Code
1. Extraia `protoclinic.zip` (botão direito > Extrair tudo).
2. VS Code: Arquivo > Abrir Pasta > pasta `protoclinic` (a que tem o `package.json`).
3. Terminal > Novo Terminal:

       npm install

Se o PowerShell disser que a execução de scripts está desabilitada, use `npm.cmd` no lugar de `npm`.

## 2. Testar
    npm run dev

Abra http://localhost:3000. Para parar: Ctrl + C.

1. Os 4 pacientes de demonstração já vêm carregados (excluir ou adicionar: rodapé de Configurações).
2. Confira os Avisos e a tela Acompanhar.
3. Configurações > Laboratórios: cadastre um laboratório com valor e prazo.
4. Cadastrar: use um CPF válido e marque as etapas até a entrega.
5. Buscar por nome e por CPF.
6. Configurações > Relatórios: baixe a planilha.

Os dados de teste ficam só no endereço localhost e não aparecem no site publicado.

Antes de publicar:

    npm run build

## 3. Enviar para o GitHub
Em github.com/new, crie o repositório `protoclinic`, Private, sem README.

    git init
    git add .
    git commit -m "Primeira versao do Protoclinic"
    git branch -M main
    git remote add origin https://github.com/Kirhius/protoclinic.git
    git push -u origin main

## 4. Publicar na Vercel
1. vercel.com > Add New > Project > importe `Kirhius/protoclinic`.
2. Não adicione nenhuma variável de ambiente.
3. Deploy.

## 5. Usar no computador da clínica
1. Abra o endereço de produção da Vercel no Chrome ou Edge.
2. Clique no ícone de instalar na barra de endereço.
3. Configurações > Clínica: nome, logo e cor.
4. Cadastre os laboratórios e confira etapas e prazos.

## Onde os dados ficam
- No perfil do navegador, neste computador, ligados ao endereço do site.
- Use sempre o mesmo computador, navegador, perfil e endereço.
- Outro computador ou celular abre o app vazio.
- "Limpar dados de navegação" (cookies e dados de sites) ou formatar o PC apaga tudo.
- Não use janela anônima.
- Não há senha: quem usar este perfil do Windows vê os pacientes. Bloqueie a tela ao sair.

## Cópia de segurança
Configurações > Exportar dados (no rodapé). Faça toda semana e guarde em pendrive ou pasta protegida
(o arquivo contém nomes e CPF). Para recuperar: Importar dados.

## Atualizar o app
    git add .
    git commit -m "Descricao sem acentos"
    git push

A Vercel publica sozinha e os dados do computador continuam.

## No futuro: banco de dados
O app já está preparado para o Supabase (`supabase/schema.sql` e `.env.example`).
Na hora de migrar, exporte os dados e importe depois de entrar com o login.
