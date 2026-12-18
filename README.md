# Painel de acompanhamento do PCEA-MG

[Consulta pública](https://ricardosqzz.github.io/pcea-mg/) · [Administração](https://ricardosqzz.github.io/pcea-mg/admin.html)

## Publicação do painel

O GitHub Actions valida as planilhas da pasta `ciclos/`, gera a base de dados dos novos ciclos e publica o site no GitHub Pages quando a branch `main` recebe alterações. O navegador monta os gráficos em SVG a partir dos dados publicados. Acompanhe cada implantação na aba **Actions**.

## Consultar

Escolha o ciclo e um dos oito municípios na coluna esquerda. O símbolo do PCEA abre o consolidado geral. Na faixa horizontal, ∑ reúne as dez ações. Ao abrir uma ação, as subações e as atividades diretamente vinculadas aparecem por município. Clique numa subação para ver suas atividades. Cada atividade mostra seu executor antes da descrição. Clique no nome para consultar as datas. No terceiro ciclo, a rosca da ação conta as atividades diretas e as de suas subações no município. Ao abrir uma subação, o gráfico passa a contar apenas suas atividades. Cada fatia representa uma atividade, com tonalidades por situação. O ícone de documento abre o extrato da aba da planilha municipal, as apurações correspondentes e os produtos públicos identificados. As planilhas integrais e documentos de trabalho ficam na pasta institucional.

O seletor do gráfico alterna entre rosca e barras. Confira a unidade selecionada, ações e subações ou atividades, ao interpretar o denominador. Na aba Indicadores, escolha a ação e o indicador para consultar sua unidade, período e situação de apuração. A primeira apuração é semestral. No Calendário, filtre por município, ação, mês e tipo de registro. Um prazo com dia definido aparece na data prevista. Um término datado com situação concluída aparece na data de conclusão. Términos com situação divergente ficam em “Término a conferir”. Os marcos oficiais gerais acompanham a seleção. Use “Abrir registro” para acessar a ficha de origem. O controle no cabeçalho alterna entre claro e escuro e guarda a preferência no navegador.

## Terceiro ciclo

A base M81 de 03/12/2026 reúne 195 itens (80 ações municipais e 115 subações) e 821 atividades nas oito planilhas. Há 19 itens concluídos, 115 em andamento, 58 não iniciados e três em definição. Dos 195, 134 apresentam avanço (68,7%). As atualizações são consolidadas a partir das informações recebidas dos atores responsáveis por cada ação.

O 3º ciclo considera os resultados até 30/09/2026. Dos 80 registros aplicáveis, 38 foram apurados no trimestre, 28 mantiveram a referência anterior e 14 ficaram pendentes. Os 56 registros municipais incluem 36 novas apurações, seis referências anteriores e 14 pendências.

Na Ação 3, foram elaborados cinco dos 14 capítulos. Na Ação 5, dois dos oito municípios têm inventário veicular concluído e uma das três entregas anuais foi realizada. Na Ação 4, a FEAM tem 12 de 28 alvos prioritários com vistoria concluída e cópia do auto disponível. A meta anual está em validação. A Figura 11 mostra os dados do relatório. As Figuras 11A e 11B detalham o acumulado por órgão e as metas por ano.

## Atualizar um ciclo por planilha

1. Baixe [o modelo Excel](https://ricardosqzz.github.io/pcea-mg/modelo-ciclo.xlsx) e preencha **Ciclo**, **Execução** e **Indicadores**. Use uma planilha por ciclo a partir do 4º. Preencha apenas os registros daquele ciclo e mantenha cada município, ação, subação e número de atividade estável ao reenviar a planilha.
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

Na aba **Comparativo**, escolha a dimensão para ver os ciclos 1, 2 e 3 lado a lado. As opções incluem sete figuras gerais e o cronograma de cada um dos oito municípios. As composições admitem rosca e barras. Use PNG, SVG ou CSV para exportar a seleção. Em **Figuras do relatório**, o botão de download reúne as 17 figuras e os 11 anexos. O manifesto do ZIP registra o recorte, as fontes e os critérios de cada figura. O painel de novos ciclos gera os gráficos dos recortes cadastrados. O Comparativo geral e a galeria do relatório têm recortes definidos para os ciclos 1 a 3.
