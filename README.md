# Painel de acompanhamento do PCEA-MG

[Consulta pública](https://ricardosqzz.github.io/pcea-mg/) · [Administração](https://ricardosqzz.github.io/pcea-mg/admin.html)

## Publicação do painel

O GitHub Pages publica automaticamente a raiz da branch `main` quando ela recebe novas alterações. Acompanhe cada implantação na aba Actions.

## Consultar

Escolha o ciclo e um dos oito municípios na coluna esquerda. O símbolo do PCEA abre o consolidado geral. Na faixa horizontal, ∑ reúne as dez ações. Ao abrir uma ação, as subações e as atividades diretamente vinculadas aparecem por município. Clique numa subação para ver suas atividades. Cada atividade mostra seu executor antes da descrição. Clique no nome para consultar as datas. No terceiro ciclo, a rosca da ação conta as atividades diretas e as de suas subações no município. Ao abrir uma subação, o gráfico passa a contar apenas suas atividades. Cada fatia representa uma atividade, com tonalidades por situação. O ícone de documento abre o extrato da aba da planilha municipal, as apurações correspondentes e os produtos públicos identificados. As planilhas integrais e documentos de trabalho ficam na pasta institucional.

O seletor do gráfico alterna entre rosca e barras. Confira a unidade selecionada, ações e subações ou atividades, ao interpretar o denominador. Na aba Indicadores, escolha a ação e o indicador para consultar sua unidade, período e situação de apuração. A primeira apuração é semestral. No Calendário, filtre por município, ação, mês e tipo de registro. Um prazo com dia definido aparece na data prevista. Um término datado com situação concluída aparece na data de conclusão. Términos com situação divergente ficam em “Término a conferir”. Os marcos oficiais gerais acompanham a seleção. Use “Abrir registro” para acessar a ficha de origem. O controle no cabeçalho alterna entre claro e escuro e guarda a preferência no navegador.

## Terceiro ciclo

A base M81 de 03/12/2026 reúne 195 itens (80 ações municipais e 115 subações) e 821 atividades nas oito planilhas. Há 19 itens concluídos, 115 em andamento, 58 não iniciados e três em definição. Dos 195, 134 apresentam avanço (68,7%). As atualizações são consolidadas a partir das informações recebidas dos atores responsáveis por cada ação.

Os indicadores municipais dispõem de 34 resultados em 56 combinações, incluindo seis preliminares. Belo Horizonte, Ipatinga e Timóteo têm acompanhamento estrutural atualizado e indicadores municipais sem resposta. Os gráficos municipais mostram a apuração completa de cada ciclo, com os valores corrigidos incorporados ao período de origem. A Ação 4 reúne os resultados municipais e a avaliação da cobertura documental da FEAM.

## Editar e abrir um ciclo

1. Abra Administração e conecte sua credencial individual do GitHub. Para um token refinado, selecione o repositório `ricardosqzz/pcea-mg` e dê a permissão **Contents → Read and write**. Cole o token no campo de credencial. Ele permanece na memória da aba até desconectar ou fechar a página.
2. Para corrigir o terceiro ciclo, selecione o tipo de registro, o município, a ação e o registro. Atualize o texto, a situação ou o valor, revise a referência e clique em **Publicar alteração**. O GitHub guarda cada revisão em um commit. O painel de consulta carrega a revisão pública ao reabrir a página.
3. Em **Cadastrar novo ciclo**, informe número, período e datas. Cadastre o bloco de ação ou subação de cada município antes de lançar suas atividades. A situação do bloco tem formulário próprio. Indicadores e calendário também possuem cadastros específicos. Deixe o valor numérico vazio se a apuração estiver pendente. Informe zero quando esse for o resultado apurado.
4. Em **Vínculo com Power BI**, cole o endereço do relatório no serviço institucional. O visualizador passa a mostrar **Abrir no Power BI** e o serviço utiliza suas próprias permissões de acesso.

A sincronização para o Power BI está disponível na pasta institucional em `Sincronizar_GitHub.cmd`. Em seguida, use **Atualizar** no Desktop.

## Comparação e exportação

Na aba **Comparativo**, escolha a dimensão para ver os ciclos 1, 2 e 3 lado a lado. As opções incluem sete figuras gerais e o cronograma de cada um dos oito municípios. As composições admitem rosca e barras. Use PNG, SVG ou CSV para exportar a seleção. Em **Figuras do relatório**, o botão de download reúne as 17 figuras e os 11 anexos. O manifesto do ZIP registra o recorte, as fontes e os critérios de cada figura. O painel de novos ciclos gera os gráficos dos recortes cadastrados. O Comparativo geral e a galeria do relatório têm recortes definidos para os ciclos 1 a 3.
