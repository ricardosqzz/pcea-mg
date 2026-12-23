# Painel de acompanhamento do PCEA-MG

[Consulta pública](https://ricardosqzz.github.io/pcea-mg/) · [Administração](https://ricardosqzz.github.io/pcea-mg/admin.html)

## Publicação do painel

O GitHub Actions valida as planilhas da pasta `ciclos/`, gera a base de dados dos novos ciclos e publica o site no GitHub Pages quando a branch `main` recebe alterações. O navegador monta os gráficos em SVG a partir dos dados publicados. Acompanhe cada implantação na aba **Actions**.

## Consultar

Escolha o ciclo e um dos oito municípios na coluna esquerda. O símbolo do PCEA abre o consolidado geral. Na faixa horizontal, ∑ reúne as dez ações. Ao abrir uma ação, as subações e as atividades diretamente vinculadas aparecem por município. Clique numa subação para ver suas atividades. Cada atividade mostra seu executor antes da descrição. Clique no nome para consultar as datas. No terceiro ciclo, a rosca da ação conta as atividades diretas e as de suas subações no município. Ao abrir uma subação, o gráfico passa a contar apenas suas atividades. Cada fatia representa uma atividade, com tonalidades por situação. O ícone de documento abre o extrato da aba da planilha municipal, as apurações correspondentes e os produtos públicos identificados. As planilhas integrais e documentos de trabalho ficam na pasta institucional.

O seletor do gráfico alterna entre rosca e barras. Confira a unidade selecionada, ações e subações ou atividades, ao interpretar o denominador. Na aba Indicadores, escolha a ação e o indicador para consultar sua unidade, período e situação de apuração. A primeira apuração é semestral. No Calendário, filtre por município, ação, mês e tipo de registro. Um prazo com dia definido aparece na data prevista. Um término datado com situação concluída aparece na data de conclusão. Términos com situação divergente ficam em “Término a conferir”. Os marcos oficiais gerais acompanham a seleção. Use “Abrir registro” para acessar a ficha de origem. O controle no cabeçalho alterna entre claro e escuro e guarda a preferência no navegador.

## Plano atualizado

O 3º ciclo abre no fechamento de 30 de setembro de 2026. Na aba **Plano**, o botão **Plano atualizado** inclui as entregas posteriores à apuração trimestral. O botão **Fechamento do 3º ciclo** recupera a posição usada no relatório. A escolha acompanha a navegação entre Plano, Indicadores e Calendário. Relatório e Comparativo usam a base consolidada do ciclo.

A Semad elaborou 5 dos 14 capítulos do manual até setembro, 9 até outubro e 14 até novembro. A elaboração é uma entrega estadual da Ação 3, registrada nos oito municípios. A contagem por município passa de 19 para 27 itens concluídos e de 115 para 107 em andamento. Os 134 itens com avanço permanecem os mesmos.

Na Ação 5, os inventários concluídos são os de Belo Horizonte, Contagem, Conceição do Mato Dentro e Ipatinga. O plano acompanha separadamente a atualização de dados, a entrega de ferramentas e a publicação na IDE-Sisema. A elaboração de um inventário não encerra a ação contínua.

As entregas e os vínculos com as atividades das planilhas municipais ficam em EntregasPCEA no arquivo revisoes.js. As alterações administrativas têm precedência. O acompanhamento atualizado não cria outro ciclo. As planilhas dos próximos ciclos mantêm suas próprias apurações.

## Terceiro ciclo

A base M81 de 03/12/2026 reúne 195 itens (80 ações municipais e 115 subações) e 821 atividades nas oito planilhas. Há 19 itens concluídos, 115 em andamento, 58 não iniciados e três em definição. Dos 195, 134 apresentam avanço (68,7%). As atualizações são consolidadas a partir das informações recebidas dos atores responsáveis por cada ação.

O 3º ciclo considera os resultados até 30/09/2026. Dos 80 registros aplicáveis, 38 foram apurados no trimestre, 28 mantiveram a referência anterior e 14 ficaram pendentes. Os 56 registros municipais incluem 36 novas apurações, seis referências anteriores e 14 pendências.

As Figuras 8 e 10 distinguem o fechamento de setembro da informação complementar de novembro. Em setembro, Belo Horizonte e Contagem somavam 2 de 8 municípios (25%) e 1 de 3 entregas de 2026 (33,3%). Em novembro, com Conceição do Mato Dentro e Ipatinga, os resultados passaram para 4 de 8 (50%) e 3 de 3 (100%). As duas posições correspondem a um único registro entre os 80 do trimestre.

A Figura 5 classifica a execução. As Figuras 6 e 7 tratam dos prazos. A Ação 2 de Belo Horizonte e a Subação 6.1 de São José da Lapa integram os 115 itens em andamento e estão atrasadas na Figura 7 e nos Anexos I e VIII. O consolidado do Plano detalha as diferenças em relação ao 2º ciclo.

A Ação 9 apresenta as séries de 2023 a 2025 nas estações de referência. O quadro compara a média dos valores disponíveis com o PI-2 e identifica o padrão final usado nas metas. As lacunas permanecem sem valor. A comparação do ozônio é indicativa. O CSV da Figura 16 inclui as concentrações e os padrões.

Na Figura 1, os vínculos da Fundação de Parques Municipais e Zoobotânica de Belo Horizonte integram a categoria Município. A Prefeitura de Belo Horizonte responde pelas subações 8.2, 8.3 e 8.4 na contagem. As 11 atividades desses três blocos são detalhadas à parte.

Na Ação 3, foram elaborados cinco dos 14 capítulos. Na Ação 4, a FEAM tem 12 de 28 alvos prioritários com vistoria concluída e cópia do auto disponível. A meta anual está em validação. A Figura 11 mostra os dados do relatório. As Figuras 11A e 11B detalham o acumulado por órgão e as metas por ano.

## Atualizar um ciclo por planilha

1. Baixe [o modelo do 4º ciclo](https://ricardosqzz.github.io/pcea-mg/modelo-ciclo.xlsx?v=4.3). A aba **Ciclo** identifica o período de 01/10 a 31/12/2026 e a meta anual da Ação 5. Confira as [instruções de preenchimento](./ciclos).
2. Na [pasta ciclos](./ciclos), use **Add file → Upload files**. Envie o arquivo `.xlsx`, por exemplo `ciclo-04.xlsx`. Para corrigir uma planilha anterior, use o mesmo nome.
3. Para revisar antes da publicação, envie para uma nova branch, abra um pull request e aguarde **Validar planilhas e montar painel** na aba **Checks**. Incorpore o pull request na `main` após a validação. A aba **Actions** acompanha a publicação. Se houver erro, consulte o arquivo, a aba e a linha informados no registro do workflow.
4. Escolha o novo ciclo no seletor do painel para consultar as ações, os indicadores e o calendário. Valores históricos mantidos aparecem como **Sem nova apuração**.

As planilhas e seu histórico ficam visíveis no repositório público. Envie somente dados autorizados para divulgação.

## Corrigir um registro

- **Pelo formulário**. Abra [Administração](https://ricardosqzz.github.io/pcea-mg/admin.html). Use um token da sua própria conta do GitHub. A conta proprietária pode usar um token refinado, restrito a este repositório, com **Contents → Read and write**. Colaboradores de um repositório de conta pessoal usam um token clássico com **public_repo** para este repositório público. Selecione o ciclo e o registro, edite o campo e use **Publicar alteração**. O token fica na memória da aba e a alteração vira um commit. A Administração também oferece cadastro manual de ciclos, calendário e vínculo com Power BI.
- **Pelo GitHub**. Abra [edicoes.json](./edicoes.json), clique no lápis e grave um commit. Em `ajustes`, o terceiro ciclo usa `item|<identificador>` para ação ou subação e `atividade|<identificador>` para atividade. Nos ciclos importados, use `registro|<identificador>`. O botão de documento do painel informa o identificador. Grave só os campos alterados. Use `nome` para ações e subações e `atividade` para a descrição da atividade. Se já houver outros ajustes, acrescente os campos ao objeto existente.
- Neste exemplo, `4|BETIM|1|1.1` aponta para a Subação 1.1 de Betim, e `4|BETIM|1|1.1|atv-2` aponta para sua Atividade 2.

```json
{
  "registro|4|BETIM|1|1.1": { "nome": "Descrição atualizada da subação" },
  "registro|4|BETIM|1|1.1|atv-2": { "atividade": "Descrição atualizada da atividade" }
}
```

As correções pontuais de planilhas ficam registradas em `edicoes.json` e continuam valendo quando a mesma planilha é reenviada. Se a revisão da planilha passar a substituir uma correção anterior, retire a chave ou campo correspondente em `ajustes`.

## Gerenciar acesso

O proprietário gerencia o acesso em **Settings → Collaborators → Add people**. Em um repositório de conta pessoal, a conta proprietária administra as configurações e os colaboradores convidados recebem acesso de escrita. Assim, a edição pelo GitHub e por Administração depende da permissão de escrita confirmada pelo GitHub. Para administrar o mesmo repositório com múltiplas contas e papéis separados de **Write** e **Admin**, o GitHub oferece essas funções em repositórios de organizações.

A sincronização para o Power BI está disponível na pasta institucional em `Sincronizar_GitHub.cmd`. Em seguida, use **Atualizar** no Desktop.

## Comparação e exportação

A aba **Comparativo** exibe até quatro ciclos lado a lado. Escolha um ciclo anterior no seletor para consultar o recorte histórico. Em **Figuras do relatório**, o pacote ZIP acompanha o ciclo selecionado e reúne 17 figuras, dois gráficos complementares da Ação 4 e 11 anexos. A exportação inclui PNG, SVG, CSV e um manifesto com as datas de referência. Os gráficos dos ciclos importados usam os dados das planilhas. O 3º ciclo conserva as figuras e as listas nominais do relatório consolidado.

Os **Anexos I a VIII** mostram a situação das ações e subações por ano previsto de conclusão em cada município. Na Figura 8, o total distingue os registros apurados no ciclo, os que mantiveram resultado anterior e os pendentes. A soma dos dois primeiros grupos corresponde aos registros com resultado.

A relação de empreendimentos fica em **Indicadores → Ação 4**, com download próprio em CSV. A data ou o número do auto identifica a fiscalização da prefeitura ou da FEAM. O símbolo `--` indica que não houve comprovação individual até 30/09/2026. A lista do 3º ciclo permanece separada das figuras e dos anexos do relatório.
