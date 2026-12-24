import Link from 'next/link';

const secoes: [string, string, React.ReactNode][] = [
  ['visao', 'Como o Protoclinic funciona', <>
    <p>Cada trabalho protético é cadastrado para um paciente e um laboratório. Ele segue uma lista de etapas (moldagem, envio, retorno, provas e entrega). Ao marcar cada etapa, o sistema calcula os prazos, monta a agenda e mostra os avisos.</p>
    <p>Um trabalho sempre está em uma destas situações:</p>
    <ul>
      <li><span className="selo clinica">Na clínica</span> aguardando a próxima etapa sua.</li>
      <li><span className="selo lab">No laboratório</span> enviado, dentro do prazo.</li>
      <li><span className="selo atrasado">Atrasado</span> a data prevista de chegada já passou.</li>
      <li><span className="selo entregue">Entregue</span> finalizado e entregue ao paciente.</li>
    </ul>
  </>],
  ['primeiro', 'Primeiro acesso: o que configurar', <>
    <h3>1. Clínica</h3>
    <ol>
      <li>Em <b>Configurações &gt; Clínica</b>, digite o nome e clique em <b>Salvar nome</b>.</li>
      <li>Envie o logo em PNG ou JPG. Ele aparece no topo de todas as telas.</li>
      <li>Escolha a cor do tema (ou uma cor própria em <b>Outra cor</b>).</li>
    </ol>
    <h3>2. Laboratórios</h3>
    <ol>
      <li>Em <b>Configurações &gt; Laboratórios</b>, clique em <b>+ Novo laboratório</b>.</li>
      <li>Informe o nome e o contato (WhatsApp).</li>
      <li>Marque os procedimentos que ele faz. Use <b>Marcar todos</b> se fizer tudo.</li>
      <li>Para cada um, informe o valor cobrado e, se quiser, o prazo desse laboratório em semanas. Sem prazo próprio, vale o da etapa do procedimento.</li>
      <li>Clique em <b>Salvar</b>.</li>
    </ol>
    <p>Só aparecem no cadastro os laboratórios que fazem o procedimento escolhido.</p>
    <h3>3. Procedimentos</h3>
    <p>Os principais já vêm cadastrados (PPR, PPA, prótese total, coroas, implante, onlay, provisório, protocolos e outros). Em <b>Configurações &gt; Procedimentos</b> você pode:</p>
    <ul>
      <li>criar um novo, ou abrir um existente para mudar o nome;</li>
      <li>adicionar, renomear, reordenar (setas) ou remover etapas;</li>
      <li>usar <b>+ Envio e retorno</b> para incluir mais uma ida ao laboratório;</li>
      <li>definir o prazo de retorno de cada envio, em semanas;</li>
      <li>excluir o procedimento.</li>
    </ul>
    <p>Regras para salvar: todo envio precisa do seu retorno logo depois, e a entrega ao paciente é a última etapa. As mudanças valem para os próximos cadastros; trabalhos já abertos mantêm as etapas antigas.</p>
  </>],
  ['cadastrar', 'Cadastrar um trabalho', <>
    <ol>
      <li>Na tela inicial, clique em <b>Cadastrar</b>.</li>
      <li>Preencha o nome do paciente. O CPF é opcional; se for de alguém já cadastrado, o nome é preenchido sozinho.</li>
      <li>Escolha o procedimento e depois o laboratório.</li>
      <li>Preencha <b>Dente / arcada</b> (ex.: 26 ou superior) e <b>Cor</b> (ex.: A2). Os dois são opcionais.</li>
      <li>Confira a data da moldagem (vem preenchida com hoje) e clique em <b>Salvar trabalho</b>.</li>
    </ol>
    <h3>Mais de um trabalho para o mesmo paciente</h3>
    <p>Use <b>+ Adicionar trabalho</b> na tela Buscar, ou <b>+ Adicionar outro trabalho</b> dentro do trabalho. Cada um tem suas próprias etapas e prazos. Exemplo: coroa em um dente inferior e prótese total superior.</p>
  </>],
  ['etapas', 'Acompanhar as etapas de um trabalho', <>
    <p>Abra o trabalho clicando no nome do paciente (avisos, agenda ou busca).</p>
    <h3>Marcar uma etapa</h3>
    <ol>
      <li>Na etapa destacada, confira a data.</li>
      <li>Se for um envio, escolha o prazo do laboratório.</li>
      <li>Clique em <b>Marcar como feita</b>.</li>
    </ol>
    <h3>Corrigir datas</h3>
    <p>Altere a data de qualquer etapa já feita e clique fora do campo: é salva automaticamente. Se for um envio, a previsão de chegada acompanha a mudança. A <b>Previsão de chegada</b> também pode ser editada, por exemplo quando o laboratório pede mais prazo.</p>
    <h3>Outros botões</h3>
    <ul>
      <li><b>Desfazer</b>: desmarca a última etapa feita.</li>
      <li><b>Voltar ao laboratório (ajuste)</b>: acrescenta um novo envio e retorno, para repetições ou ajustes.</li>
      <li><b>Observações</b>: salvas ao sair do campo.</li>
      <li><b>Excluir trabalho</b>: apaga de vez, sem como desfazer.</li>
    </ul>
    <h3>Exemplo com uma PPR</h3>
    <p>Moldagem → envio ao laboratório → recebido → prova em cera → envio → recebido → prova dos dentes → envio → recebido → entregue ao paciente.</p>
  </>],
  ['inicio', 'Tela inicial: avisos e hoje', <>
    <ul>
      <li><b>Atrasado</b>: deveria ter chegado. Vale cobrar o laboratório.</li>
      <li><b>Chega hoje / Chega amanhã</b>: confira o recebimento e a consulta do paciente.</li>
      <li><b>Em produção</b>: está no laboratório, com a data prevista.</li>
      <li><b>Na clínica</b>: voltou do laboratório e mostra a próxima etapa.</li>
    </ul>
    <p>O quadro <b>Hoje</b> lista o que tem data no dia.</p>
  </>],
  ['agenda', 'Agenda (tela Acompanhar)', <>
    <ul>
      <li>Abre no modo <b>Mês</b>. Use o botão <b>Semana</b> para ver mais detalhes.</li>
      <li>As setas mudam de mês ou semana; <b>Hoje</b> volta para a data atual.</li>
      <li>No mês, clique no número do dia (ou em “+ mais”) para abrir a semana dele.</li>
      <li>Cores: azul é moldagem, verde é recebido ou entregue, amarelo está no laboratório e vermelho está atrasado.</li>
      <li>Atrasos de períodos anteriores aparecem em um quadro acima da agenda.</li>
      <li>No celular, o mês mostra só os dias que têm algo.</li>
    </ul>
  </>],
  ['buscar', 'Buscar e finalizados', <>
    <ul>
      <li>Em <b>Buscar</b>, digite o nome (com ou sem acento) ou o CPF.</li>
      <li>A lista mostra os trabalhos em andamento.</li>
      <li>Ao marcar “entregue ao paciente”, o trabalho vai sozinho para <b>Finalizados</b>.</li>
      <li>Em Finalizados, <b>Editar</b> abre o trabalho para corrigir datas e observações.</li>
      <li><b>Reabrir</b> desmarca a entrega e devolve o trabalho para os em andamento.</li>
    </ul>
  </>],
  ['relatorios', 'Relatórios', <>
    <p>Em <b>Configurações &gt; Relatórios</b>, escolha o período (pela data do cadastro). Você vê o total de trabalhos, o valor em laboratórios, a porcentagem de retornos no prazo, os procedimentos mais contratados e os valores por laboratório.</p>
    <p>Use <b>Baixar planilha (CSV)</b> para abrir no Excel, ou <b>Imprimir</b>. O valor de cada trabalho é o que estava na tabela do laboratório no dia do cadastro.</p>
  </>],
  ['dados', 'Cópia de segurança (importante)', <>
    <p>Os dados ficam salvos <b>somente neste navegador, neste computador</b>. Limpar os dados de navegação, trocar de navegador ou de computador faz eles não aparecerem. Não use janela anônima.</p>
    <h3>Exportar</h3>
    <ol>
      <li>Vá em <b>Configurações</b> e clique em <b>Exportar dados</b>.</li>
      <li>Guarde o arquivo em um pendrive ou pasta segura. Ele contém dados de pacientes.</li>
      <li>Faça isso com frequência, de preferência no fim do dia.</li>
    </ol>
    <h3>Importar</h3>
    <p>Clique em <b>Importar dados</b> e escolha o arquivo. Registros com o mesmo código são substituídos pelos do arquivo; os demais continuam.</p>
    <h3>Pacientes de demonstração</h3>
    <p>No rodapé de Configurações você exclui ou adiciona os pacientes fictícios. Exclua antes de usar os relatórios de verdade.</p>
  </>],
  ['instalar', 'Instalar como aplicativo', <>
    <ul>
      <li><b>Computador (Chrome ou Edge)</b>: clique no ícone de instalar na barra de endereço, ou no menu do navegador em “Instalar”.</li>
      <li><b>Android</b>: menu do Chrome &gt; Adicionar à tela inicial.</li>
      <li><b>iPhone</b>: no Safari, Compartilhar &gt; Adicionar à Tela de Início.</li>
    </ul>
    <p>Cada aparelho guarda os próprios dados. Um não vê o cadastro do outro.</p>
  </>],
];

export default function Tutorial() {
  return (
    <div className="texto-tutorial">
      <h1>Tutorial</h1>
      <nav className="cartao" aria-label="Índice">
        <h2>Índice</h2>
        <ol>{secoes.map(([id, titulo]) => <li key={id}><a href={`#${id}`}>{titulo}</a></li>)}</ol>
      </nav>
      {secoes.map(([id, titulo, texto], i) => (
        <section key={id} id={id} className="cartao">
          <h2>{i + 1}. {titulo}</h2>
          {texto}
        </section>
      ))}
      <div><Link href="/" className="btn primario">‹ Voltar ao início</Link></div>
    </div>
  );
}
