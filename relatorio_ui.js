const fichaIndicador={
 A1_INV:['Inventários municipais','Parcela das etapas concluídas para elaborar o inventário de emissões do município.'],
 A2_INV_ANALISE:['Análise de inventários','Parcela dos inventários atualizados que passaram pela análise estadual.'],
 A3_MANUAL:['Manual de controle','Parcela das etapas concluídas para elaborar o manual de tecnologias de controle.'],
 A4_FISC:['Fiscalização de fontes fixas','Proporção de empreendimentos fiscalizados no universo e no período informados. A FEAM tem acompanhamento documental próprio.'],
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
function cartoesIndicadores(codes,raw){
 let h='';
 for(const nivel of [...new Set(codes.map(c=>c.nivel_apuracao))]){
  const grupo=codes.filter(c=>c.nivel_apuracao===nivel);
  h+='<section class="ind-grupo"><h2>'+E(nivel==='Municipal'?'Indicadores municipais':nivel==='Estadual'?'Indicadores estaduais':'Qualidade do ar por município')+'</h2><div class="ind-cards">';
  for(const c of grupo){
   const id=c.codigo_indicador,rs=raw.filter(r=>r.codigo===id&&(nivel!=='Municipal'||db.municipios[r.municipio_id])),nums=rs.filter(r=>typeof r.valor==='number');
   const referencia=rs.some(r=>/referência anterior/i.test(r.qualificacao));
   const valor=rs.length===1&&nums.length?fmt(nums[0].valor)+' '+(nums[0].unidade||''):rs.length?nums.length+'/'+rs.length:'Sem ficha';
   const periodo=referencia?'Referência anterior':rs.length===1&&rs[0].qualificacao?rs[0].qualificacao:'Fichas com valor';
   h+='<button class="ind-card" data-indicador="'+E(id)+'"><small>'+E(c.acao)+'</small><strong>'+E(fichaIndicador[id]?.[0]||c.indicador)+'</strong><b>'+E(valor)+'</b><span>'+E(rs.length?periodo:'Sem apuração neste recorte')+'</span></button>'
  }h+='</div></section>'
 }return h
}
let rtSelecionada='figura_05', rtModo='Rosca';
const exportaveis=new Map();
function versaoPainel(){return 'v'+String(ext.versao_c3||2).padStart(2,'0')}
function graficoPainel(f,modo=S.mode){
 exportaveis.set(f.id,[f,modo]);const g=Graficos.render(f,modo);
 return '<div class="rt-art">'+g.svg+'</div><div class="export-tools" aria-label="Exportar gráfico">'+['png','svg','csv'].map(t=>'<button type="button" data-export="'+f.id+'" data-formato="'+t+'">'+t.toUpperCase()+'</button>').join('')+'</div>'
}
function recorteAtual(){
 return (S.c+'º ciclo')+' · '+(db.municipios[S.m]||'Consolidado geral')+(S.a?' · Ação '+S.a:'')+(S.item?' · '+(rowsFor().find(r=>r.item_id===S.item)?.item||''):'')+(S.act?' · atividade selecionada':'')
}
function composicaoAtual(titulo,values,unit,nota){
 return {id:'situacao_c'+S.c+(S.m?'_'+S.m:'')+(S.a?'_a'+S.a:''),titulo,tipo:'composicao',sub:recorteAtual(),cats:values.map(x=>x[0]),values:[values.map(x=>x[1])],panels:[S.c+'º ciclo'],unidade:unit,nota,fonte:'Fonte: PCEA-MG · registros do acompanhamento selecionado.'}
}
function dashboardIndicadores(rows){
 const codigos=['A1_INV','A4_FISC','A6_CEN','A7_OP','A7_ETAPAS','A8_EDAMB','A10_EDA'];
 const mun=rows.filter(r=>codigos.includes(r.codigo)&&r.municipio_id&&db.municipios[r.municipio_id]);
 const disponiveis=mun.filter(r=>typeof r.valor==='number'),prelim=disponiveis.filter(r=>/preliminar/i.test(r.qualificacao)).length;
 let h=mun.length?'<div class="ind-kpis">'+kpi(disponiveis.length+'/'+mun.length,'Resultados municipais disponíveis')+kpi(prelim,'Resultados preliminares')+kpi(mun.length-disponiveis.length,'Sem resultado numérico')+'</div>':'';
 if(S.c!==3)return h;
 if(!S.ind)return h;
 if(!codigos.includes(S.ind)||!mun.length)return h;
 const anteriores=db.semestre.filter(r=>r.codigo===S.ind&&r.municipio_id&&db.municipios[r.municipio_id]&&allowed(r));
 const revisoes=(db.revisoes_semestre||[]).filter(r=>r.codigo===S.ind&&(!S.m||r.municipio_id===S.m));
 const panel=(nome,rs)=>({nome,rows:rs.map(r=>({nome:cityName(r),v:r.valor??null,estado:r.qualificacao||'',n:r.numerador,d:r.denominador}))});
 const panels=[panel('2º ciclo · janeiro a junho | publicado',anteriores)];
 if(revisoes.length)panels.push(panel('2º ciclo · retificações documentadas',revisoes.map(r=>({...r,numerador:r.n,denominador:r.d,qualificacao:'Retificação'}))));
 panels.push(panel('3º ciclo · segunda apuração',mun.map(r=>({...r,qualificacao:r.codigo==='A4_FISC'&&r.municipio_id==='CONTAGEM'?'Acumulado até setembro':r.qualificacao}))));
 const f={id:'comparacao_'+S.ind+(S.m?'_'+S.m:''),tipo:'barras',titulo:mun[0].indicador,sub:S.m?cityName(mun[0]):'Comparação municipal',unidade:mun[0].unidade,panels,nota:''};
 return h+'<section class="box"><h2>Resultados por período</h2>'+graficoPainel(f)+'</section>'
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-indicador]');if(b){S.ind=b.dataset.indicador;render()}});
let comparacao='figura_05', comparacaoModo='Rosca';
function comparativo(){
 const figuras=RT3.figuras.filter(f=>['composicao','prazos'].includes(f.tipo)&&f.panels.length===3);
 const avanco={id:'avanco_ciclos',tipo:'barras',titulo:'Itens com avanço na implementação',sub:'Consolidado dos oito municípios',unidade:'%',panels:[{nome:'',rows:db.metricas.filter(m=>m.ciclo_id<=3).map(m=>({nome:m.ciclo_id+'º ciclo',v:100*m.com_avanco/m.total_itens,n:m.com_avanco,d:m.total_itens}))}]};
 figuras.unshift(avanco);
 const f=figuras.find(x=>x.id===comparacao);
 const opcoes=figuras.map(x=>opt(x.id,x.titulo+(x.tipo==='prazos'?' - '+x.sub:''),f.id)).join('');
 const formatos=f.tipo==='composicao'?'<div class="switch">'+['Rosca','Barras'].map(m=>'<button data-comparar="'+m+'" aria-pressed="'+(comparacaoModo===m)+'" class="'+(comparacaoModo===m?'sel':'')+'">'+m+'</button>').join('')+'</div>':'';
 $('body').innerHTML='<section class="box"><div class="boxhead"><label>Comparar os três ciclos<select id="graficoComparativo">'+opcoes+'</select></label>'+formatos+'</div>'+graficoPainel(f,comparacaoModo)+'</section>';
 bind('graficoComparativo',id=>{comparacao=id;render()});
}
function galeria(){
 const f=RT3.figuras.find(x=>x.id===rtSelecionada),nome=x=>x.id.startsWith('figura')?'Figura '+Number(x.id.slice(7)):'Anexo '+x.id.slice(6);
 $('body').innerHTML='<section class="box"><div class="between"><h2>Figuras do relatório</h2><button id="todosRT">Baixar os 28 gráficos (.zip)</button></div><p class="muted">Consolidado de 03/12/2026 · 17 figuras e 11 anexos. As exportações preservam o recorte de cada figura.</p><label>Figura ou anexo<select id="figuraRT">'+RT3.figuras.map(x=>opt(x.id,nome(x)+' · '+x.titulo+(x.tipo==='prazos'?' · '+x.sub:''),f.id)).join('')+'</select></label>'+(f.tipo==='composicao'?'<div class="switch">'+['Rosca','Barras'].map(m=>'<button data-rtmodo="'+m+'" aria-pressed="'+(rtModo===m)+'" class="'+(rtModo===m?'sel':'')+'">'+m+'</button>').join('')+'</div>':'')+graficoPainel(f,rtModo)+'<div id="erroExport" role="status"></div></section>';
 bind('figuraRT',k=>{rtSelecionada=k;render()});$('todosRT').onclick=async e=>{try{await Exportacao.lote(e.currentTarget)}catch(err){$('erroExport').textContent='Não foi possível gerar o pacote. '+err.message}}
}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(b?.dataset.comparar){comparacaoModo=b.dataset.comparar;render();return}if(b?.dataset.rtmodo){rtModo=b.dataset.rtmodo;render();return}if(!b?.dataset.export)return;
 const pair=exportaveis.get(b.dataset.export);if(!pair)return;b.disabled=true;try{await Exportacao.individual(...pair,b.dataset.formato)}catch(err){alert('Não foi possível exportar o gráfico. '+err.message)}finally{b.disabled=false}
});
function cadastroAtividade(){
 const params=new URLSearchParams({ciclo:S.c,acao:S.a,tipo:'atividade'});const municipio=S.m||rowsFor().find(r=>r.item_id===S.item)?.municipio_id;if(municipio)params.set('municipio',municipio);if(S.item)params.set('bloco',S.item);
 const baseURL=location.protocol==='file:'||location.hostname==='127.0.0.1'||location.hostname==='localhost'?'https://ricardosqzz.github.io/pcea-mg/admin.html':'admin.html';
 return '<a class="cadastro" href="'+E(baseURL+'?'+params)+'">＋ Incluir atividade</a>'
}
