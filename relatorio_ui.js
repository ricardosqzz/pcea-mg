const leis={
 ar:['Lei 14.850/2024','https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14850.htm'],
 cooperacao:['LC 140/2011, arts. 9º e 17','https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp140.htm'],
 mobilidade:['Lei 12.587/2012, arts. 5º a 7º','https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12587.htm'],
 transito:['CTB, art. 24, XX','https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm'],
 fogo:['Lei 14.944/2024','https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14944.htm'],
 padroes:['Resolução CONAMA 506/2024','https://conama.mma.gov.br/index.php?id=756&option=com_sisconama&view=atonormativo'],
 pronar:['Resolução CONAMA 513/2026','https://conama.mma.gov.br/index.php?id=779&option=com_sisconama&view=atonormativo']
};
const objetivos=[null,
 ['Quantificar as emissões por fonte e poluente para atualizar o diagnóstico municipal.','ar','pronar'],
 ['Identificar as fontes industriais que mais contribuem para as emissões e orientar as prioridades de controle.','ar'],
 ['Elaborar o manual de tecnologias e práticas de controle das emissões atmosféricas.','ar'],
 ['Verificar as fontes prioritárias em campo e acompanhar seus sistemas de controle, conforme a competência de cada órgão.','cooperacao','pronar'],
 ['Estimar as emissões do tráfego com dados de frota, circulação e vias urbanas.','ar','mobilidade'],
 ['Comparar cenários de mobilidade e estimar o efeito de medidas de transporte sobre as emissões.','mobilidade'],
 ['Intensificar a fiscalização das emissões dos veículos em circulação.','transito','ar'],
 ['Prevenir queimadas e desenvolver ações de educação ambiental nos municípios do plano.','fogo','pronar'],
 ['Acompanhar a qualidade do ar por estação e a evolução das metas de redução de MP10, MP2,5 e O3.','padroes'],
 ['Avaliar o impacto cumulativo das fontes e capacitar equipes para analisar estudos de dispersão atmosférica.','ar']
];
function baseDoPlano(){
 const origem='https://sintse.tse.jus.br/documentos/2018/Nov/21/para-conhecimento-geral/resolucao-no-491-de-19-de-novembro-de-2018-dispoe-sobre-padroes-de-qualidade-do-ar';
 const link=(url,titulo)=>'<a target="_blank" rel="noopener" href="'+E(url)+'">'+E(titulo)+'</a>';
 return '<details class="base-plano"><summary>Base normativa do plano</summary><p>A '+link(origem,'Resolução CONAMA 491/2018, art. 5º')+' exigiu dos estados a elaboração do Plano de Controle de Emissões Atmosféricas. A '+link(leis.padroes[1],'Resolução CONAMA 506/2024')+' revogou esse dispositivo. A '+link(leis.ar[1],'Lei 14.850/2024, arts. 13 e 16')+' prevê os planos de gestão da qualidade do ar e estabelece o conteúdo mínimo do plano estadual.</p></details>'
}
const artigosPorAcao={
 1:{ar:'arts. 11 e 12 · fontes, poluentes e metodologia do inventário',pronar:'art. 3º, IX · inventários de emissões'},
 2:{ar:'art. 12, I e III · fontes e distribuição geográfica das emissões'},
 3:{ar:'art. 10, I e II · tecnologias disponíveis e viabilidade de aplicação'},
 4:{cooperacao:'competência municipal e fiscalização pelo órgão licenciador',pronar:'art. 3º, I e XIII · limites de emissão e licenciamento'},
 5:{ar:'art. 11, parágrafo único · dados municipais de circulação',mobilidade:'princípios e objetivos da mobilidade urbana'},
 6:{mobilidade:'desenvolvimento sustentável e redução dos custos ambientais dos deslocamentos'},
 7:{transito:'fiscalização municipal de emissões de veículos',ar:'art. 7º, § 2º, I · inspeção e manutenção de veículos em uso'},
 8:{fogo:'arts. 4º, VII, e 29 · conscientização e educação ambiental',pronar:'art. 3º, XIV · manejo integrado do fogo'},
 9:{padroes:'arts. 3º e 4º e Anexo I · padrões por poluente e período de referência'},
 10:{ar:'art. 5º, VI · modelos de qualidade do ar e cenários'}
};
// Fechamento do trimestre e atualização de novembro são posições do mesmo indicador.
function painelVeicular(f,periodo='ambos'){
 const painel=f.panels.find(p=>p.codigo==='A5_INV_VEIC');
 const posicoes=[['setembro',db.indic.find(r=>r.codigo===painel.codigo)],['novembro',atualizacao.veicular]];
 const rows=posicoes.flatMap(([mes,r],i)=>{
  if(periodo!=='ambos'&&periodo!==mes)return [];
  const [cobertura,meta]=painel.rows.slice(2*i,2*i+2);
  return [{...cobertura,n:r.numerador,d:r.denominador,v:r.valor},
   {...meta,n:r.metaAnual.n,d:r.metaAnual.d,v:100*r.metaAnual.n/r.metaAnual.d}];
 });
 return {...painel,rows};
}
const textosCiclo3={
 vinculos:'Os 218 vínculos correspondem a 195 ações e subações. As prefeituras têm 100 vínculos, a SEMAD-MG 93, a FEAM 13 e o CBMMG 12. Na contagem municipal, 89 dos 120 vínculos foram mantidos. Saíram 21 códigos e dez itens passaram à responsabilidade exclusivamente estadual. Entraram nove códigos novos e dois vínculos em códigos existentes. A contagem inclui a Fundação de Parques Municipais e Zoobotânica na Prefeitura de Belo Horizonte.',
 fogo:'Na Ação 8, a coordenação técnica do manejo integrado do fogo antes atribuída ao IEF em Betim, Congonhas, Ipatinga e São José da Lapa passou a constar sob responsabilidade do CBMMG. Os 12 vínculos do Corpo de Bombeiros incluem seis subações de coordenação e seis ações compartilhadas com as prefeituras.',
 execucao:'Dos 20 itens concluídos no 2º ciclo, 17 mantiveram essa situação. A Ação 5 de Belo Horizonte e Contagem envolve a atualização contínua dos inventários e voltou a constar em andamento, assim como a Subação 6.1 de Belo Horizonte. A Subação 1.4 de Betim e a 8.2 de Timóteo entraram na contagem de concluídos, que passou a 19.',
 variacao:'A proporção de itens não iniciados caiu de 38,6% (78 de 202) para 29,7% (58 de 195), redução de 8,9 pontos percentuais. Os itens em andamento passaram de 104 para 115.',
 prazo:'Dos 18 itens previstos para 2025, 16 foram concluídos. A Ação 2 de Belo Horizonte e a Subação 6.1 de São José da Lapa estão atrasadas e integram os 115 itens em andamento. Dos 60 itens previstos para 2026, 57 estavam em aberto em setembro, 17 deles ainda não iniciados. Os itens sem prazo caíram de 25 para sete.',
 respostas:'Devolutivas fora do prazo reduziram o tempo de conferência. São José da Lapa e Conceição do Mato Dentro responderam no prazo. Belo Horizonte enviou parte dos dados e Ipatinga e Timóteo não enviaram a apuração dos indicadores.'
};
function resumoRevisao(){
 const t=textosCiclo3;
 return '<details class="audit-count"><summary>O que mudou do 2º para o 3º ciclo · fechamento de setembro</summary>'+
  [['Execução',t.variacao+' '+t.execucao],['Prazos',t.prazo],['Responsáveis',t.vinculos+' '+t.fogo],['Indicadores',t.respostas]]
  .map(([titulo,corpo])=>'<p><strong>'+titulo+'</strong><br>'+E(corpo)+'</p>').join('')+'</details>';
}
function contextoMunicipal(m,acao){
 const partes=[];
 if(m==='IPATINGA'&&[0,1,4,8].includes(acao))partes.push('As Ações 1 e 4 estão em andamento, com conclusão prevista para 2027 e 2028, respectivamente. A Ação 8 ainda não foi iniciada. A pendência refere-se à devolutiva dos indicadores.');
 if(m==='TIMOTEO'&&[0,4].includes(acao))partes.push(RT3.institucional.referencia);
 if(['BH','CMD'].includes(m)&&[0,4].includes(acao))partes.push(db.indic.find(r=>r.codigo==='A4_FISC'&&r.municipio_id===m)?.observacao);
 if(acao===9)return quadroAr(m,'',S.m===m);
 return partes.filter(Boolean).map(note).join('');
}
function quadroAr(m='',codigo='',aberto=false){
 const poluentes={A9_MP10:'MP10',A9_MP25:'MP2,5',A9_O3:'O3'};
 const registros=db.indic.filter(r=>r.codigo in poluentes&&(!codigo||r.codigo===codigo)&&(!m||r.municipio_id===m));
 const colunas=['Município','Poluente','Estação','2023','2024','2025','C','PI-2','C − PI-2','PF','Meta'];
 const numero=v=>v==null?'—':v.toLocaleString('pt-BR',{maximumFractionDigits:2});
 const td=v=>'<td>'+E(v)+'</td>';
 const linhas=registros.map(r=>{
  const a=r.ar;
  const inicio='<tr><th scope="row">'+E(cityName(r))+'</th>'+td(poluentes[r.codigo]);
  if(!a)return inicio+'<td colspan="9">Sem série aplicável</td></tr>';
  const dif=a.concentracao-a.pi2;
  return inicio+td(a.estacao)+[2023,2024,2025].map(ano=>td(numero(a.anuais[ano]))).join('')+
   td(numero(a.concentracao))+td(a.pi2)+td((dif>0?'+':'')+numero(dif))+td(a.pf)+td(fmt(r.valor)+'%')+'</tr>';
 }).join('');
 const ajuda='C é a média dos valores disponíveis de 2023 a 2025 na estação com maior meta positiva. O traço indica ausência de dado. C − PI-2 compara essa referência com o padrão vigente desde janeiro de 2025. Valores positivos indicam concentrações acima da referência intermediária. A meta de redução usa o padrão final (PF).';
 const metrica='Para MP10 e MP2,5, usam-se médias anuais. Para O3, usa-se a quarta maior concentração de oito horas de cada ano. A comparação é indicativa. A verificação do padrão de ozônio exige a máxima média móvel diária de oito horas.';
 return '<details class="audit-count qualidade-ar"'+(aberto?' open':'')+'><summary>Concentrações e padrões · ano-base 2025</summary>'+
  '<p>'+ajuda+'</p><div class="table-wrap" tabindex="0"><table><caption>Concentrações em µg/m³ e meta de redução em %</caption><thead><tr>'+colunas.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody>'+linhas+'</tbody></table></div>'+
  '<p>'+metrica+' Resolução CONAMA nº 506/2024, art. 4º e Anexo I.</p></details>';
}
function detalheFigura(f){
 if(S.c!==3)return '';
 const t=textosCiclo3;
 switch(f.id){
  case 'figura_01':return note(t.vinculos+' '+t.fogo);
  case 'figura_05':return note(t.variacao+' '+t.execucao);
  case 'figura_07':return note(t.prazo);
  case 'figura_11':return '<details class="audit-count"><summary>Critérios de fiscalização e cobertura documental</summary>'+note(RT3.institucional.referencia)+contextoMunicipal('BH',4)+contextoMunicipal('CMD',4)+'</details>';
  case 'figura_16':return quadroAr();
  case 'anexo_IX':return quadroAr('','A9_MP10');
  case 'anexo_X':return quadroAr('','A9_MP25');
  case 'anexo_XI':return quadroAr('','A9_O3');
  default:return '';
 }
}

function fichaAcao(id){
 const [objetivo,...normas]=objetivos[id];
 const links=normas.map(k=>[leis[k][0]+', '+artigosPorAcao[id][k],leis[k][1]]).map(([n,u])=>'<a target="_blank" rel="noopener" href="'+E(u)+'">'+E(n)+' ↗</a>').join('');
 return '<section class="action-brief"><strong>Objetivo da ação</strong><p>'+E(objetivo)+'</p><strong>Referências normativas da ação</strong><div>'+links+'</div>'+baseDoPlano()+(id===3&&S.c===3?'<p>'+E(textoManual())+'</p>':'')+(S.c===3&&id===8?note(textosCiclo3.fogo):'')+(S.c===3&&id===4?note('Até setembro, a FEAM tinha cópias de autos para 12 dos 28 alvos prioritários (42,9%). A apuração da meta anual permanece em validação.'):'')+(id===5&&S.c===3?'<p>'+E(textoInventarios())+'</p>':'')+'</section>'
}
function notaProcesso(id){
 const dados=RT3.institucional.sei;const numero=dados[id]||dados[db.municipios[id]];
 return numero?'<div class="sei-note"><span>Processo SEI · '+E(db.municipios[id]||id)+'</span><strong>'+E(numero)+'</strong></div>':''
}
function avaliacaoFeam(){
 const x=RT3.institucional,rs=x.prioridades.filter(r=>!S.m||r.municipio===S.m);
 const comAuto=rs.filter(r=>r.autos).length;
 const cobertura=rs.length?kpi(fmt(100*comAuto/rs.length)+'%',comAuto+' de '+rs.length+' alvos com cópia de auto'):empty('Sem lista de prioridades disponível para este município.');
 const totais=S.m?'':kpi(x.total,'Autos de vistorias concluídas')+kpi('Em validação','Meta anual da FEAM');
 return '<section class="box"><h2>Avaliação da FEAM · Ação 4</h2><p>Cobertura documental das vistorias concluídas até 30/09/2026 com cópia do auto disponível.</p><div class="ind-kpis">'+cobertura+totais+'</div><p>'+E(x.metaFeamFiscalizacao)+'</p>'+(!S.m||S.m==='TIMOTEO'?note(x.referencia):'')+'</section>';
}
function quadroFiscalizacao(){
 const {formulaFiscalizacao,metasFiscalizacao}=RT3.institucional;
 const linhas=metasFiscalizacao.filter(r=>!S.m||r[0]===db.municipios[S.m]||r[0]==='FEAM');
 const cabecalho=['Responsável','Meta de 2026','Situação de 2026','Planejamento de 2027'];
 return '<details class="box"><summary>Consultar o detalhamento das metas anuais</summary><p>'+E(formulaFiscalizacao)+'</p><div class="table-wrap" tabindex="0"><table><thead><tr>'+cabecalho.map(t=>'<th scope="col">'+E(t)+'</th>').join('')+'</tr></thead><tbody>'+linhas.map(([nome,...campos])=>'<tr><th scope="row">'+E(nome)+'</th>'+campos.map(t=>'<td>'+E(t)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>';
}
function figuraFiscalizacaoRelatorio(municipio=''){
 const municipais=paineisMunicipais('A4_FISC',municipio);
 const feam=RT3.institucional.coberturaFeam.panels.at(-1);
 const rows=feam.rows.filter(r=>!municipio||r.municipio===municipio)
  .map(r=>({...r,v:r.d?100*r.n/r.d:null}));
 return {id:'figura_11',titulo:'Fiscalização de empreendimentos prioritários',
  sub:'Apuração municipal e cobertura documental da FEAM',tipo:'barras',unidade:'%',
  abas:'Fichas municipais e autos de fiscalização da FEAM',
  panels:[...municipais,{nome:'FEAM · alvos com vistoria concluída até 30/09/2026 e auto disponível',rows}],
  nota:'Em Contagem, o acumulado mantém o resultado do primeiro semestre. Em Betim, o município informou zero fiscalizações, sem meta para 2026. A cobertura da FEAM considera 12 de 28 prioridades estaduais.'};
}
function figuraFiscalizacao(municipio='',segundoCiclo=false){
 const base=RT3.figuras.find(f=>f.id==='figura_11');
 const soma=(vs)=>vs.reduce((total,n)=>total+n,0);
 const panels=(segundoCiclo?base.panels.slice(0,1):base.panels).map(p=>{
  const rows=p.rows.filter(r=>!municipio||r.municipio===municipio);
  if(municipio)return {...p,rows};
  const validos=rows.filter(r=>r.d!=null);
  const vs=base.cats.map((_,i)=>soma(validos.map(r=>r.vs[i])));
  const total={nome:'Total dos municípios com lista',total:true,vs,n:soma(vs),d:soma(validos.map(r=>r.d)),estado:'Empreendimentos únicos nas listas de referência'};
  return {...p,rows:[total,...rows]};
 });
 const inicio='O acumulado usa as listas atualizadas em setembro para comparar os dois ciclos. Cada alvo entra uma vez por coluna. A categoria Ambos reúne os fiscalizados pela prefeitura e pela FEAM.';
 const fim=municipio?'Conceição do Mato Dentro informou o total municipal sem identificar os fiscalizados.':'Belo Horizonte não compõe o total. Em Conceição do Mato Dentro, a apuração municipal é apenas quantitativa.';
 const nota=inicio+(segundoCiclo||municipio&&municipio!=='CMD'?'':' '+fim);
 return {...base,id:'figura_11a',titulo:'Empreendimentos fiscalizados por ciclo',sub:'Acumulado por município e órgão fiscalizador',cats:['Só Prefeitura','Só FEAM','Ambos'],nota,panels};
}
function figuraMetasFiscalizacao(municipio=''){
 const dados=RT3.figuras.find(f=>f.id==='figura_11').panels.at(-1).rows;
 const orgaoMunicipal=id=>{
  const [prefeitura,,ambos]=dados.find(r=>r.municipio===id).vs;
  return prefeitura+ambos;
 };
 const alvosFeam=RT3.institucional.cronogramaRegionalCongonhas.filter(r=>r[2].includes('Memorandos 676 e 785'));
 const feam=alvosFeam.filter(r=>r[1].startsWith('Comprovada')).length;
 const metaAnual=(meta,executado)=>({meta,executado,unidade:'empreendimentos',rotulo:executado+(executado===1?' fiscalizado':' fiscalizados')+' · meta '+meta});
 const semMeta={rotulo:'Sem meta numérica localizada'};
 const previsao={meta:10,unidade:'fiscalizações ou vistorias',rotulo:'Meta de 10 fiscalizações ou vistorias'};
 const metas={
  BETIM:[{rotulo:'Sem meta municipal · 0 informados'},{rotulo:'Programação a propor'}],
  CMD:[{...metaAnual(5,orgaoMunicipal('CMD')),rotulo:'7 informados · meta de 5 a esclarecer'},semMeta],
  CONGONHAS:[semMeta,previsao],
  CONTAGEM:[{rotulo:'1 fiscalizado · 1 na lista'},semMeta],
  SJL:[{rotulo:'1 de 3 da lista · meta a confirmar'},semMeta],
  FEAM:[{rotulo:feam+' de '+alvosFeam.length+' alvos · meta em validação'},semMeta]
 };
 const rows=[...dados.map(r=>({id:r.municipio,nome:r.nome})),{id:'FEAM',nome:'FEAM · Central Metropolitana'}]
  .filter(r=>!municipio||r.id===municipio||r.id==='FEAM')
  .map(r=>({...r,metas:metas[r.id]||[semMeta,semMeta]}));
 return {id:'figura_11b',titulo:'Metas anuais de fiscalização',sub:'Metas documentadas e execução no próprio recorte',tipo:'metas_fiscalizacao',unidade:'fiscalizações',years:[2026,2027],rows,
  nota:'Conceição do Mato Dentro deve confirmar se a meta de cinco é adicional. Os sete alvos dos Memorandos 676 e 785 são parte da lista da FEAM. Congonhas prevê 2, 3, 3 e 2 fiscalizações ou vistorias por trimestre em 2027.',
  abas:'Devolutivas municipais, Ofício 142/2026 de Congonhas e Memorandos FEAM 676 e 785/2026'};
}
let modoFiscalizacao='Barras';
function alternarGraficoFiscalizacao(){
 const botoes=['Barras','Rosca'].map(m=>'<button type="button" data-modo-fiscalizacao="'+m+'" aria-pressed="'+(modoFiscalizacao===m)+'" class="'+(modoFiscalizacao===m?'sel':'')+'">'+m+'</button>');
 return '<div class="switch" role="group" aria-label="Formato do gráfico de fiscalização">'+botoes.join('')+'</div>';
}
function graficoFiscalizacao(figura=figuraFiscalizacao(S.m,S.c===2)){
 const id=figura.id+'_c'+S.c+(S.m?'_'+S.m:'');
 return '<section class="box">'+alternarGraficoFiscalizacao()+graficoPainel({...figura,id},modoFiscalizacao)+'</section>';
}
function graficoFeam(){
 const f=RT3.institucional.coberturaFeam;
 const panels=(S.c===2?f.panels.slice(0,1):f.panels).map(p=>({...p,rows:p.rows.filter(r=>!S.m||r.municipio===S.m)}));
 const titulo='FEAM · alvos com cópia de auto disponível';
 const nota=f.nota;
 return graficoFiscalizacao({...f,titulo,nota,panels});
}
function listasFiscalizacao(municipio=''){
 const locais=municipio?[municipio]:names;
 const blocos=locais.map(id=>{
  const lista=AnexosMunicipais.empreendimentos(id);
  const linhas=lista.map(r=>'<tr><th scope="row">'+E(r.nome)+'</th><td>'+E(r.local)+'</td><td>'+E(r.feam)+'</td></tr>');
  const tabela='<div class="table-wrap" tabindex="0"><table><thead><tr><th scope="col">Empreendimento</th><th scope="col">Prefeitura</th><th scope="col">FEAM</th></tr></thead><tbody>'+
   (linhas.join('')||'<tr><td>--</td><td>--</td><td>--</td></tr>')+'</tbody></table></div>';
  return '<details class="box" '+(municipio?'open':'')+'><summary>'+E(db.municipios[id])+'</summary>'+tabela+'</details>';
 });
 const baixar='<button type="button" data-lista-fiscalizacao="'+E(municipio)+'">Baixar lista (CSV)</button>';
 return '<section class="box"><div class="boxhead"><h2>Empreendimentos por município · até 30/09/2026</h2>'+baixar+'</div>'+blocos.join('')+'</section>';
}
document.addEventListener('click',e=>{
 const botao=e.target.closest('[data-lista-fiscalizacao]');
 if(botao)Exportacao.listaFiscalizacao(botao.dataset.listaFiscalizacao);
});
function tabelaOrgaosFiscalizacao(f){
 const colunas=['Recorte','Município','Só Prefeitura','Só FEAM','Ambos','Fiscalizados / lista'];
 const linhas=f.panels.flatMap(p=>p.rows.filter(r=>r.d).map(r=>'<tr><td>'+E(p.nome)+'</td><th scope="row">'+E(r.nome)+'</th>'+r.vs.map(n=>'<td>'+n+'</td>').join('')+'<td>'+r.n+'/'+r.d+'</td></tr>'));
 return '<details class="chart-values"><summary>Ver apuração por órgão e recorte</summary><div class="table-wrap" tabindex="0"><table><thead><tr>'+colunas.map(c=>'<th scope="col">'+E(c)+'</th>').join('')+'</tr></thead><tbody>'+linhas.join('')+'</tbody></table></div></details>';
}
function tabelaMetasFiscalizacao(f){
 const colunas=['Responsável',...f.years];
 const linhas=f.rows.map(r=>'<tr><th scope="row">'+E(r.nome)+'</th>'+r.metas.map(c=>'<td>'+E(c.rotulo)+'</td>').join('')+'</tr>');
 return '<details class="chart-values"><summary>Ver metas e execução por ano</summary><div class="table-wrap" tabindex="0"><table><thead><tr>'+colunas.map(c=>'<th scope="col">'+E(c)+'</th>').join('')+'</tr></thead><tbody>'+linhas.join('')+'</tbody></table></div></details>';
}
function cronogramaRegionalCongonhas(){
 const colunas=['Empreendimento','Fiscalização FEAM','Previsão documentada'];
 const linhas=RT3.institucional.cronogramaRegionalCongonhas.map(([nome,...campos])=>'<tr><th scope="row">'+E(nome)+'</th>'+campos.map(t=>'<td>'+E(t)+'</td>').join('')+'</tr>');
 return '<details class="box"><summary>Empreendimentos do cronograma regional de Congonhas</summary><div class="table-wrap" tabindex="0"><table><thead><tr>'+colunas.map(c=>'<th scope="col">'+E(c)+'</th>').join('')+'</tr></thead><tbody>'+linhas.join('')+'</tbody></table></div></details>';
}
function painelFeam(){
 const x=RT3.institucional,rs=x.prioridades.filter(r=>!S.m||r.municipio===S.m);
 if(S.c===2){$('body').innerHTML=notaProcesso('FEAM')+graficoFeam();return}
 let h=notaProcesso('FEAM')+avaliacaoFeam();
 h+=graficoFeam();
 if(S.c===3)h+='<section class="box">'+graficoPainel(figuraMetasFiscalizacao('FEAM'))+'</section>';
 if(rs.length)h+='<section class="box"><h2>Empreendimentos prioritários</h2>'+rs.map(r=>'<div class="audit-line"><span><strong>'+E(r.nome)+'</strong><small>'+E(db.municipios[r.municipio])+'</small></span><span>'+E(r.autos||(r.municipio==='TIMOTEO'?r.registro:'--'))+'</span></div>').join('')+'</section>';
 if(!S.m||S.m==='CONGONHAS')h+=cronogramaRegionalCongonhas();
 if(!S.m)h+='<details class="box"><summary>Cronograma inicial e revisões da FEAM</summary>'+x.cronofeam.map(r=>'<div class="audit-line"><span><strong>'+E(r.etapa)+' · '+E(r.local)+'</strong><small>'+E(r.registro)+'</small></span><span>'+E(r.periodo)+'</span></div>').join('')+'</details>';
 if(!S.m)h+='<details class="box"><summary>Consultar os '+x.total+' autos apresentados</summary>'+x.autos.map(r=>'<div class="audit-line"><span><strong>'+E(r.numero)+' · '+E(r.empresa)+'</strong><small>'+E(r.unidade)+' · '+E(r.regiao)+'</small></span><span>'+E(r.data)+'</span></div>').join('')+'</details>';
 $('body').innerHTML=h
}
const nomesIndicadores={A1_INV:'Inventário: % de etapas concluídas',A2_INV_ANALISE:'Inventários: % analisados',A3_MANUAL:'Manual: % de elaboração',A4_FISC:'Fiscalização: % de empreendimentos fiscalizados',A5_INV_VEIC:'Tráfego: % de inventários concluídos',A6_CEN:'Mobilidade: nº de cenários',A7_OP:'Fiscalização veicular: nº de operações',A7_ETAPAS:'Fiscalização veicular: % de implantação',A8_EDAMB:'Educação ambiental: nº de ações',A9_MP10:'MP10: evolução da meta de redução',A9_MP25:'MP2,5: evolução da meta de redução',A9_O3:'O3: evolução da meta de redução',A10_EDA:'Dispersão atmosférica: nº de servidores capacitados'};
const nomeIndicador=id=>id.split('_')[0]+' '+nomesIndicadores[id];
function navegacao(titulo,atributo,selecionado,opcoes){
 let anterior;
 const itens=opcoes.map(([id,nome,grupo])=>{
  const tituloGrupo=grupo&&grupo!==anterior?'<h3 class="picker-group">'+E(grupo)+'</h3>':'';
  anterior=grupo;
  return tituloGrupo+'<button type="button" data-'+atributo+'="'+E(id)+'" aria-pressed="'+(id===selecionado)+'">'+E(nome)+'</button>';
 });
 return '<nav class="picker-rail" aria-label="'+E(titulo)+'"><h2>'+E(titulo)+'</h2><div>'+itens.join('')+'</div></nav>'
}
function macroAgenda(){
 const rows=marcosDoPlano().filter(r=>(!S.a||!r.acao_id||r.acao_id===S.a)&&(!S.m||!r.municipio_id||r.municipio_id===S.m));
 return '<details class="box macro"><summary>Cronograma macro do plano</summary><p>'+(exibeEntregas()?'Cronograma de referência com as entregas atualizadas das Ações 3 e 5.':'Planejamento de referência de 12/08/2026. As situações abaixo retratam a data da planilha.')+'</p>'+rows.map(r=>'<button class="macro-row" data-marco="'+r.data+'"><time>'+date(r.data)+'</time><span><strong>'+E(r.titulo)+'</strong><small>'+E(r.responsavel)+' · '+E(r.situacao)+'</small></span></button>').join('')+'</details>'
}
const fichaIndicador={
 A1_INV:['Inventários municipais','Parcela das etapas concluídas para elaborar o inventário de emissões do município.'],
 A2_INV_ANALISE:['Análise de inventários','Parcela dos inventários atualizados que passaram pela análise estadual.'],
 A3_MANUAL:['Manual de controle','O indicador acompanha a elaboração dos 14 capítulos do manual de apoio técnico à fiscalização ambiental.'],
 A4_FISC:['Fiscalização de fontes fixas','Proporção de empreendimentos fiscalizados no universo e no período informados. A avaliação estadual da FEAM acompanha os resultados municipais desta ação.'],
 A5_INV_VEIC:['Inventários de tráfego','Parcela dos oito municípios com inventário veicular concluído. A meta anual acompanha as entregas de 2026.'],
 A6_CEN:['Cenários de mobilidade','Número de cenários de avaliação ambiental elaborados no período.'],
 A7_OP:['Operações de fiscalização','Número de operações de fiscalização de emissões veiculares realizadas no período.'],
 A7_ETAPAS:['Implantação da fiscalização','Parcela das etapas concluídas para implantar a fiscalização veicular.'],
 A8_EDAMB:['Educação ambiental','Número de ações de educação ambiental realizadas segundo o registro de cada município.'],
 A9_MP10:['Qualidade do ar · MP10','Necessidade de redução de MP10 na estação de referência municipal. A série é anual.'],
 A9_MP25:['Qualidade do ar · MP2,5','Necessidade de redução de MP2,5 na estação de referência municipal. A série é anual.'],
 A9_O3:['Qualidade do ar · O3','Necessidade de redução de ozônio na estação de referência municipal. A série é anual.'],
 A10_EDA:['Capacitação em EDA','Número de servidores com capacitação concluída para análise de estudos de dispersão atmosférica.']
};
const painelElaboracaoManual=RT3.figuras.find(f=>f.id==='figura_10').panels.find(p=>p.codigo==='A3_MANUAL');
const legendaManual=r=>r.numerador+' de '+r.denominador+' capítulos · '+r.periodo.toLowerCase();
function cartoesIndicadores(codes,raw){
 const cobertura=S.c>=3?coberturaDoRecorte():[];
 let h='';
 for(const nivel of [...new Set(codes.map(c=>c.nivel_apuracao))]){
  const grupo=codes.filter(c=>c.nivel_apuracao===nivel);
  h+='<section class="ind-grupo"><h2>'+E(nivel==='Municipal'?'Indicadores municipais':nivel==='Estadual'?'Indicadores estaduais':'Qualidade do ar por município')+'</h2><div class="ind-cards">';
  for(const c of grupo){
   const id=c.codigo_indicador,rs=raw.filter(r=>r.codigo===id&&(nivel!=='Municipal'||db.municipios[r.municipio_id])),nums=rs.filter(r=>typeof r.valor==='number');
   const referencia=rs.some(r=>/referência anterior|sem nova apuração/i.test(r.qualificacao));
   const manualAtual=S.c===3&&id==='A3_MANUAL'&&nums.length===1;
   const completo=rs.length===1&&rs[0].qualificacao==='100% apurado';
   let valor=manualAtual?fmt(nums[0].valor)+'%':completo?'100% apurado':rs.length===1&&nums.length?fmt(nums[0].valor)+' '+(nums[0].unidade||''):rs.length?nums.length+'/'+rs.length:'Sem ficha';
   let periodo=referencia?'Sem nova apuração':rs.length===1&&rs[0].qualificacao?situacaoNoGrafico(rs[0].qualificacao):'Fichas com valor';
   if(S.c===3&&id==='A5_INV_VEIC'&&nums.length===1){
    valor=fmt(nums[0].valor)+'%';
    periodo=(exibeEntregas()?'Novembro':'Setembro')+' · '+nums[0].numerador+' de '+nums[0].denominador+' municípios';
   }
   if(S.c>=3&&nivel!=='Estadual'){
    const atuais=cobertura.filter(a=>a.codigo===id&&a.ator!=='FEAM');
    const novas=atuais.filter(a=>a.situacao===0).length,anteriores=atuais.filter(a=>a.situacao===1).length;
    if(atuais.length>1){
     valor=(novas+anteriores)+'/'+atuais.length+' com valor';
     periodo=novas+' no ciclo · '+anteriores+' anteriores · '+(atuais.length-novas-anteriores)+' pendentes';
    }else if(atuais[0]?.situacao===1){
     valor=fmt(atuais[0].valor)+' '+atuais[0].unidade;
     periodo='Sem nova apuração';
    }
   }
   h+='<button class="ind-card" data-indicador="'+E(id)+'"><small>'+E(c.acao)+'</small><strong>'+E(nomeIndicador(id))+'</strong><b>'+E(valor)+'</b><span>'+E(manualAtual?legendaManual(nums[0]):completo?'':rs.length?periodo:'Sem apuração neste recorte')+'</span></button>'
  }h+='</div></section>'
 }return h
}
let rtSelecionada='figura_05', rtModo='Rosca';
const exportaveis=new Map();
function versaoPainel(){return 'v'+String(Math.max(Number(ext.versao_c3)||0,Number(RT3.versao.slice(1)))).padStart(2,'0')}
function tabelaCobertura(f){
 const cabecalho=['Indicador','Responsável ou município','Valor','Período','Situação no ciclo'];
 const linhas=f.rows.flatMap(r=>{
  return (r.complemento?[...r.resultados,r.complemento]:r.resultados).map(v=>'<tr><th scope="row">'+E(r.nome)+'</th><td>'+E(v.ator)+'</td><td>'+(v.valor==null?'—':E(fmt(v.valor)+(v.unidade==='%'?'%':' '+v.unidade)))+'</td><td>'+E(v.periodo||'—')+'</td><td>'+E(v.estado)+'</td></tr>');
 });
 return '<details class="chart-values"><summary>Consultar resultados por responsável</summary><div class="table-wrap list" tabindex="0"><table><caption>Situação e período dos resultados dos indicadores</caption><thead><tr>'+cabecalho.map(s=>'<th scope="col">'+E(s)+'</th>').join('')+'</tr></thead><tbody>'+linhas.join('')+'</tbody></table></div></details>';
}
function graficoPainel(f,modo=S.mode){
 exportaveis.set(f.id,[f,modo]);const g=Graficos.render(f,modo);
 const tabela=f.tipo==='fiscalizacao'&&f.cats.length?tabelaOrgaosFiscalizacao(f):f.tipo==='metas_fiscalizacao'?tabelaMetasFiscalizacao(f):f.tipo==='cobertura'?tabelaCobertura(f):f.tipo==='linhas'?'<details class="chart-values"><summary>Ver valores por ano</summary><div class="table-wrap" tabindex="0"><table><caption>'+E(f.titulo)+'</caption><thead><tr><th scope="col">Município</th>'+f.years.map(ano=>'<th scope="col">'+E(ano)+'</th>').join('')+'</tr></thead><tbody>'+f.rows.map(r=>'<tr><th scope="row">'+E(r.nome)+'</th>'+r.vs.map(p=>'<td>'+(p.v==null?'Sem série':p.v<=0?'Sem meta positiva':E(fmt(p.v))+'%')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>':'';
 return '<p class="chart-scroll-hint">Deslize para percorrer o gráfico.</p><div class="rt-art" tabindex="0" role="region" aria-label="'+E(f.titulo)+'">'+g.svg+'</div><div class="export-tools"><button type="button" class="chart-expand" data-ampliar="'+E(f.id)+'">Ampliar gráfico</button><div class="chart-downloads" role="group" aria-label="Baixar gráfico">'+['png','svg','csv'].map(t=>'<button type="button" aria-label="Baixar '+t.toUpperCase()+'" data-export="'+E(f.id)+'" data-formato="'+t+'">'+t.toUpperCase()+'</button>').join('')+'</div></div>'+(['figura_03','figura_04','figura_10','figura_15'].includes(f.id)&&f.nota?note(f.nota):'')+tabela+detalheFigura(f)
}
function recorteAtual(){
 return periodoPlano()+' · '+(db.municipios[S.m]||'Consolidado geral')+(S.a?' · Ação '+S.a:'')+(S.item?' · '+(rowsFor().find(r=>r.item_id===S.item)?.item||''):'')+(S.act?' · atividade selecionada':'')
}
function composicaoAtual(titulo,values,unit,nota){
 return {id:'situacao_c'+S.c+(S.m?'_'+S.m:'')+(S.a?'_a'+S.a:''),titulo,tipo:'composicao',sub:recorteAtual(),cats:values.map(x=>x[0]),values:[values.map(x=>x[1])],panels:[periodoPlano()],unidade:unit,nota,fonte:'Fonte: PCEA-MG · registros do acompanhamento selecionado.'}
}
const indicadoresMunicipais=['A1_INV','A4_FISC','A6_CEN','A7_OP','A7_ETAPAS','A8_EDAMB','A10_EDA'];
const indicadoresDasFiguras={figura_09:'A1_INV',figura_12:'A6_CEN',figura_13:'A7_OP',figura_14:'A7_ETAPAS',figura_15:'A8_EDAMB',figura_17:'A10_EDA'};
const indicadoresDeContagemBH=new Set(['A7_OP','A8_EDAMB']);
function paineisMunicipais(codigo,municipio=''){
 const ids=municipio?[municipio]:names;
 return [2,3].map(ciclo=>{
  const porMunicipio=new Map(registrosIndicadores(ciclo).filter(r=>r.codigo===codigo&&db.municipios[r.municipio_id]).map(r=>[r.municipio_id,r]));
  const rows=ids.map(id=>{
   const r=porMunicipio.get(id);
   return {nome:db.municipios[id],rotulo:codigo==='A4_FISC'&&r?.valor===0&&r.denominador==null?'0 fiscalizados':'',v:r?.valor??null,n:r?.numerador,d:r?.denominador,unidade:r?.unidade,observacao:r?.observacao,estado:r?.qualificacao||'Sem resultado informado',mantido:ciclo===3&&r?.ciclo_origem===2};
  });
  return {nome:ciclo===2?'2º ciclo · janeiro a junho de 2026':'3º ciclo · julho a setembro de 2026',rows};
 });
}
const rotulosCobertura={
 A1_INV:'A1 Inventário',A2_INV_ANALISE:'A2 Inventários analisados',A3_MANUAL:'A3 Manual',
 A4_FISC:'A4 Fiscalização municipal',A5_INV_VEIC:'A5 Inventários de tráfego',A6_CEN:'A6 Cenários',
 A7_OP:'A7 Operações',A7_ETAPAS:'A7 Implantação',A8_EDAMB:'A8 Educação',
 A9_MP10:'A9 MP10',A9_MP25:'A9 MP2,5',A9_O3:'A9 O3',A10_EDA:'A10 Capacitação'
};
const situacoesCobertura=['Com apuração no 3º ciclo','Sem nova apuração','Pendente de resultado'];
function resultadoCobertura(ator,atual,anterior){
 const aplicavel=!plain(atual?.qualificacao).startsWith('nao aplicavel');
 const ultimo=aplicavel?(Number.isFinite(atual?.valor)?atual:Number.isFinite(anterior?.valor)?anterior:null):null;
 const anteriorAoCiclo=!!ultimo&&(ultimo===anterior||ultimo.ciclo_origem===2||/referencia anterior|nao reapurado/.test(plain(ultimo.qualificacao)));
 const situacao=!ultimo?2:anteriorAoCiclo?1:0;
 const ano=ultimo?.periodo?.match(/^\d{4}(?=\s*anual)/)?.[0];
 const periodo=ultimo?(ano?ano+' · anual':anteriorAoCiclo?'2º ciclo':ultimo.periodo||'3º ciclo'):'';
 return {ator,aplicavel,situacao,periodo,valor:ultimo?.valor??null,unidade:ultimo?.unidade||'',
  numerador:ultimo?.numerador,denominador:ultimo?.denominador,
  estado:aplicavel?situacoesCobertura[situacao]:'Não aplicável'};
}
function figuraCobertura(f){
 const chave=r=>r.codigo+'|'+(r.municipio_id||r.entidade_apuradora);
 const dados=ciclo=>new Map(registrosIndicadores(ciclo).map(r=>[chave(r),r]));
 const atual=dados(3),anterior=dados(2);
 function linha(codigo,nome,atores){
  const resultados=atores.map(id=>resultadoCobertura(db.municipios[id]||id,atual.get(codigo+'|'+id),anterior.get(codigo+'|'+id)));
  const vs=situacoesCobertura.map((_,i)=>resultados.filter(r=>r.aplicavel&&r.situacao===i).length);
  const total=vs.reduce((n,v)=>n+v,0),disponiveis=total-vs[2];
  const valor=resultados[0],periodos=new Set(resultados.filter(r=>r.valor!=null).map(r=>r.periodo));
  const [periodoComum]=periodos;
  const ano=periodos.size===1&&periodoComum?.endsWith(' · anual')?periodoComum.slice(0,4):'';
  const fracao=codigo==='A5_INV_VEIC'&&valor.denominador>0?' · '+valor.numerador+'/'+valor.denominador:'';
  const resumo=atores.length===1&&Number.isFinite(valor.valor)
   ?fmt(valor.valor)+(valor.unidade==='%'?'%':' '+valor.unidade)+fracao
   :disponiveis+'/'+total+(ano?' · '+ano+' (anual)':' com valor');
  if(codigo==='A5_INV_VEIC'){
   const nov=atualizacao.veicular;
   const complemento={...valor,periodo:nov.periodo,numerador:nov.numerador,denominador:nov.denominador,valor:nov.valor,estado:nov.qualificacao};
   const rotulo=r=>r.numerador+'/'+r.denominador+' · '+fmt(r.valor)+'%';
   return {codigo,nome,vs,resultados,resumo,complemento,linhas:['Set.  '+rotulo(valor),'Nov.  '+rotulo(complemento)]};
  }
  return {codigo,nome,vs,resultados,resumo:atores[0]==='FEAM'&&vs[1]?'Sem nova apuração':resumo};
 }
 const rows=db.catalogo.flatMap(c=>{
  const codigo=c.codigo_indicador,atores=c.nivel_apuracao==='Estadual'?['SEMAD-MG']:names;
  const row=linha(codigo,rotulosCobertura[codigo],atores);
  return codigo==='A4_FISC'?[row,linha(codigo,'A4 FEAM · meta anual',['FEAM'])]:[row];
 });
 return {id:f.id,titulo:f.titulo,tipo:f.tipo,sub:f.sub,unidade:f.unidade,
  abas:f.abas,
  cats:situacoesCobertura,rows,nota:''};
}
function coberturaDoRecorte(){
 if(S.c>3)return apuracaoDoCiclo(S.c,S.m,S.a,S.ind);
 const base=RT3.figuras.find(f=>f.id==='figura_08');
 return figuraCobertura(base).rows
  .filter(r=>(!S.ind||r.codigo===S.ind)&&(!S.a||r.codigo.startsWith('A'+S.a+'_')))
  .flatMap(r=>r.resultados.filter(a=>a.aplicavel&&(!S.m||a.ator===db.municipios[S.m]||(['A3_MANUAL','A5_INV_VEIC'].includes(r.codigo)&&S.ind===r.codigo)))
   .map(a=>({...a,codigo:r.codigo})));
}
function identificarAcoesPrincipais(figura){
 return figura.id==='figura_02'?{...figura,cats:rotulosAcoesPrincipais}:figura;
}
function figurasDoRelatorio(){
 const fonte=figurasTerceiroCiclo();
 const figuras=S.c>3?figurasNovas(fonte,S.c):fonte;
 return figuras.map(f=>f.tipo==='prazos'&&f.id.startsWith('anexo_')?{...f,anexoMunicipal:true}:f);
}
function figurasTerceiroCiclo(){
 return RT3.figuras.flatMap(f=>{
  if(f.id==='figura_08')return figuraCobertura(f);
  if(f.id==='figura_10')return {...f,panels:[...f.panels.slice(0,2),painelVeicular(f)]};
  if(f.id==='figura_16')return {...f,concentracoes:db.indic.filter(r=>r.ar)};
  if(f.id==='figura_11')return [figuraFiscalizacaoRelatorio(),figuraFiscalizacao(),figuraMetasFiscalizacao()];
  const codigo=indicadoresDasFiguras[f.id];
  if(!codigo)return identificarAcoesPrincipais(f);
  const panels=paineisMunicipais(codigo);
  const escalaComum=indicadoresDeContagemBH.has(codigo);
  return {...f,sub:'Apuração municipal por ciclo',abas:'Fichas de apuração dos responsáveis · 2º e 3º ciclos'+(escalaComum?' e planilha atualizada de Belo Horizonte':''),panels,escalaComum};
 });
}
function situacaoNoGrafico(estado){return /preliminar/i.test(estado)?'Apurado':estado}
function dashboardIndicadores(rows){
 const municipais=rows.filter(r=>indicadoresMunicipais.includes(r.codigo)&&db.municipios[r.municipio_id]);
 const informados=municipais.filter(r=>typeof ('valor_periodo' in r?r.valor_periodo:r.valor)==='number');
 let h=municipais.length?'<div class="ind-kpis">'+kpi(informados.length+'/'+municipais.length,'Resultados municipais informados no período')+kpi(municipais.length-informados.length,'Sem valor informado no período')+'</div>':'';
 if(S.c>=3&&municipais.length){
  const itens=coberturaDoRecorte().filter(r=>indicadoresMunicipais.includes(r.codigo)&&r.ator!=='FEAM');
  const totais=situacoesCobertura.map((_,i)=>itens.filter(r=>r.situacao===i).length);
  h='<div class="ind-kpis">'+kpi(totais[0]+'/'+itens.length,'Apurações municipais no trimestre')+kpi(totais[1],'Resultados municipais anteriores')+kpi(totais[2],'Pendências municipais')+'</div>';
 }
 if(S.c>3&&S.ind){
  const figuras=figurasTerceiroCiclo();
  const box=f=>'<section class="box">'+graficoPainel(f)+'</section>';
  if(S.ind==='A4_FISC'){
   const [municipal,acumulado,metas]=fiscaisNovos(S.c,figuras,S.m);
   return h+box(municipal)+graficoFiscalizacao(acumulado)+box(metas)+'<button type="button" data-abrir-feam>Consultar cobertura da FEAM ›</button>';
  }
  if(indicadoresMunicipais.includes(S.ind)){
   const f=figuras.find(f=>indicadoresDasFiguras[f.id]===S.ind);
   return h+box({...f,panels:paineisNovos(S.ind,S.c,S.m),nota:''});
  }
  if(S.ind.startsWith('A9_')){
   const id={A9_MP10:'anexo_IX',A9_MP25:'anexo_X',A9_O3:'anexo_XI'}[S.ind];
   const serie=serieAnual(figuras.find(f=>f.id===id),S.c);
   return h+box({...serie,rows:serie.rows.filter(r=>!S.m||r.nome===db.municipios[S.m])});
  }
  const estaduais=institucionais(S.c,figuras.find(f=>f.id==='figura_10'));
  return h+box({...estaduais,sub:'Posição em '+dataBR(fichaCiclo(S.c).fim),panels:estaduais.panels.filter(p=>p.codigo===S.ind),nota:''});
 }
 if(S.ind==='A4_FISC'&&S.c===3)h+=(['BH','CMD','IPATINGA'].includes(S.m)?contextoMunicipal(S.m,4):'')+'<section class="box">'+graficoPainel(figuraFiscalizacaoRelatorio(S.m))+'</section>';
 if(S.ind==='A4_FISC'&&[2,3].includes(S.c))return h+graficoFiscalizacao()+(S.c===3?'<section class="box">'+graficoPainel(figuraMetasFiscalizacao(S.m))+'</section>'+quadroFiscalizacao()+listasFiscalizacao(S.m):'');
 if(S.c!==3||!indicadoresMunicipais.includes(S.ind)||!municipais.length)return h;
 const {indicador,unidade}=municipais[0];
 const f={id:'comparacao_'+S.ind+(S.m?'_'+S.m:''),tipo:'barras',titulo:indicador,sub:S.m?db.municipios[S.m]:'Apuração municipal por ciclo',unidade,panels:paineisMunicipais(S.ind,S.m),escalaComum:indicadoresDeContagemBH.has(S.ind)};
 return h+'<section class="box"><h2>Resultados por ciclo</h2>'+graficoPainel(f)+'</section>';
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-indicador]');if(b){S.ind=b.dataset.indicador;render();focusRegistro('data-indicador',S.ind)}});
let comparacao='figura_05', comparacaoModo='Rosca';
function comparativo(){
 const figuras=figurasDoRelatorio().filter(f=>['composicao','prazos'].includes(f.tipo));
 const avanco={id:'avanco_ciclos',tipo:'barras',titulo:'Itens com avanço na implementação',sub:'Consolidado dos oito municípios',unidade:'%',panels:[{nome:'',rows:db.metricas.filter(m=>m.ciclo_id<=3).map(m=>({nome:m.ciclo_id+'º ciclo',v:100*m.com_avanco/m.total_itens,n:m.com_avanco,d:m.total_itens}))}]};
 for(const c of ateCiclo(S.c)){
  const itens=dadosDoPlano(c.id),d=itens.length,n=itens.filter(r=>['Concluído','Em andamento'].includes(r.estado)).length;
  avanco.panels[0].rows.push({nome:c.id+'º ciclo',v:d?100*n/d:null,n,d});
 }
 figuras.unshift(avanco);
 const f=figuras.find(x=>x.id===comparacao);
 const opcoes=figuras.map(x=>[x.id,x.anexoMunicipal?x.sub+' · '+x.titulo:x.titulo+(x.tipo==='prazos'?' · '+x.sub:'')]);
 const formatos=f.tipo==='composicao'?'<div class="switch">'+['Rosca','Barras'].map(m=>'<button data-comparar="'+m+'" aria-pressed="'+(comparacaoModo===m)+'" class="'+(comparacaoModo===m?'sel':'')+'">'+m+'</button>').join('')+'</div>':'';
 $('body').innerHTML='<div class="picker-layout">'+navegacao('Comparar ciclos','comparativo',f.id,opcoes)+'<section class="box"><div class="boxhead"><h2>Comparação entre ciclos</h2>'+formatos+'</div>'+graficoPainel(f,comparacaoModo)+'</section></div>';
 bind('graficoComparativo',id=>{comparacao=id;render()});
}
function galeria(){
 const figuras=figurasDoRelatorio(),at=figuras.findIndex(x=>x.id===rtSelecionada),f=figuras[at];
 const nome=x=>x.id.startsWith('figura')?'Figura '+x.id.slice(7).replace(/^0/,'').toUpperCase():'Anexo '+x.id.slice(6);
 const titulo=x=>nome(x)+' · '+(x.anexoMunicipal?x.sub+' · ':'')+x.titulo;
 const grupos=[['Figuras',figuras.filter(x=>x.id.startsWith('figura'))],['Anexos',figuras.filter(x=>x.id.startsWith('anexo'))]];
 const opcoes=grupos.flatMap(([grupo,registros])=>registros.map(x=>[x.id,titulo(x),grupo]));
 const select='<label class="gallery-select">Selecionar figura ou anexo<select id="figuraRT">'+grupos.map(([grupo,registros])=>'<optgroup label="'+E(grupo)+'">'+registros.map(x=>opt(x.id,titulo(x),f.id)).join('')+'</optgroup>').join('')+'</select></label>';
 const passo=(x,dir,rotulo)=>'<button type="button" data-passo="'+dir+'"'+(x?' data-figura="'+E(x.id)+'"':' disabled')+'>'+rotulo+'</button>';
 $('body').innerHTML='<div class="picker-layout gallery-layout">'+navegacao('Figuras e anexos','figura',f.id,opcoes)+'<section class="box gallery-content">'+select+'<div class="between"><h2>'+E(nome(f))+'</h2><button id="todosRT" type="button">Baixar todas (.zip)</button></div><nav class="gallery-step" aria-label="Sequência de figuras e anexos">'+passo(figuras[at-1],'anterior','‹ Anterior')+passo(figuras[at+1],'proximo','Próximo ›')+'</nav>'+(f.tipo==='fiscalizacao'?alternarGraficoFiscalizacao():f.tipo==='composicao'?'<div class="switch">'+['Rosca','Barras'].map(m=>'<button type="button" data-rtmodo="'+m+'" aria-pressed="'+(rtModo===m)+'" class="'+(rtModo===m?'sel':'')+'">'+m+'</button>').join('')+'</div>':'')+graficoPainel(f,f.tipo==='fiscalizacao'?modoFiscalizacao:rtModo)+(S.c===3&&f.tipo==='fiscalizacao'?listasFiscalizacao():'')+'<div id="erroExport" role="status"></div></section></div>';
 bind('figuraRT',id=>{rtSelecionada=id;render();$('figuraRT').focus({preventScroll:true})});
 $('todosRT').onclick=async e=>{try{await Exportacao.lote(e.currentTarget)}catch(err){$('erroExport').textContent='Não foi possível gerar o pacote. '+err.message}}
}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(b?.dataset.figura){const passo=b.dataset.passo;rtSelecionada=b.dataset.figura;render();if(passo){document.querySelector('[data-passo="'+passo+'"]:not(:disabled)')?.focus({preventScroll:true})}else focusRegistro('data-figura',rtSelecionada);return}if(b?.dataset.comparativo){comparacao=b.dataset.comparativo;render();focusRegistro('data-comparativo',comparacao);return}if(b?.dataset.comparar){comparacaoModo=b.dataset.comparar;render();return}if(b?.dataset.rtmodo){rtModo=b.dataset.rtmodo;render();return}if(b?.dataset.modoFiscalizacao){modoFiscalizacao=b.dataset.modoFiscalizacao;render();focusRegistro('data-modo-fiscalizacao',modoFiscalizacao);return}if(b?.dataset.ampliar){const par=exportaveis.get(b.dataset.ampliar);if(par){const arte=$('arte-ampliada');arte.innerHTML=Graficos.render(...par).svg;arte.scrollTop=0;arte.scrollLeft=0;$('grafico-ampliado').showModal()}return}if(!b?.dataset.export)return;
 const pair=exportaveis.get(b.dataset.export);if(!pair)return;b.disabled=true;try{await Exportacao.individual(...pair,b.dataset.formato)}catch(err){alert('Não foi possível exportar o gráfico. '+err.message)}finally{b.disabled=false}
});
function cadastroAtividade(){
 const params=new URLSearchParams({ciclo:S.c,acao:S.a,tipo:'atividade'});const municipio=S.m||rowsFor().find(r=>r.item_id===S.item)?.municipio_id;if(municipio)params.set('municipio',municipio);if(S.item)params.set('bloco',S.item);
 const baseURL=location.protocol==='file:'||location.hostname==='127.0.0.1'||location.hostname==='localhost'?'https://ricardosqzz.github.io/pcea-mg/admin.html':'admin.html';
 return '<a class="cadastro" href="'+E(baseURL+'?'+params)+'">＋ Incluir atividade</a>'
}
