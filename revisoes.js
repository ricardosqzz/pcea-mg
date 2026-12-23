function consolidarSemestre(base){
 const retificacoes=new Map((base.revisoes_semestre||[]).map(r=>[r.municipio_id+'|'+r.codigo,r]));
 return base.semestre.map(r=>{
  const ajuste=retificacoes.get(r.municipio_id+'|'+r.codigo);
  if(!ajuste)return r;
  return {...r,valor:ajuste.valor,numerador:ajuste.n,denominador:ajuste.d,
   qualificacao:ajuste.valor==null?'Sem resultado informado':'Apurado',
   arquivo:'Apuração do 2º ciclo · informações encaminhadas pelos responsáveis'};
 });
}
async function lerCiclosImportados(){
 const resposta=await fetch('./ciclos_importados.json',{cache:'no-store'});
 if(resposta.status===404)return {ciclos:[],registros:[]};
 if(!resposta.ok)throw Error('Não foi possível carregar os ciclos importados.');
 return resposta.json();
}
function combinarEdicoes(ed,importados){
 const ciclos=new Map([...importados.ciclos,...ed.ciclos].map(c=>[c.id,c]));
 const registros=new Map([...importados.registros,...ed.registros].map(r=>[r.id,r]));
 for(const r of importados.registros){
  const ajuste=ed.ajustes?.['registro|'+r.id];
  if(ajuste)registros.set(r.id,{...registros.get(r.id),...ajuste});
 }
 const pais=new Map([...registros.values()].filter(r=>r.kind==='item').map(r=>[r.item_id,r]));
 for(const [id,r] of registros){
  const pai=r.ciclo>3&&r.kind==='atividade'&&pais.get(r.item_id);
  if(pai&&pai.nome!==r.nome)registros.set(id,{...r,nome:pai.nome});
 }
 return {...ed,ciclos:[...ciclos.values()].sort((a,b)=>a.id-b.id),registros:[...registros.values()]};
}
function aplicarRevisoes(base,ed,planoAtual=false){
 base.semestre=consolidarSemestre(base);
 const updates=ed.ajustes||{},merge=(t,id,r)=>Object.assign(r,updates[t+'|'+id]||{});
 const parents=new Map();
 for(const r of base.expl){if(!r.atividade_id)parents.set(r.item_id,merge('item',r.item_id,r))}
 for(const act of ed.registros||[]){if(act.ciclo===3&&act.kind==='atividade'){const p=parents.get(act.item_id);if(p&&!base.expl.some(r=>r.atividade_id===act.atividade_id))base.expl.push({...p,...act,origem:'Atualização do painel',ref:act.id})}}
 for(const r of base.expl){if(r.atividade_id){merge('atividade',r.atividade_id,r);const parent=parents.get(r.item_id);r.nome=parent.nome;r.situacao_item=parent.situacao_item}}
 // A administração edita os produtos atualizados. Preservar o fechamento de setembro.
 for(const r of base.indic){
  if(!planoAtual&&['A3_MANUAL','A5_INV_VEIC'].includes(r.codigo))continue;
  merge('indicador',(r.municipio_id||r.entidade_apuradora)+'|'+r.codigo,r);
 }
 base.agenda.forEach((r,i)=>merge('agenda',String(i),r));
 if(Object.keys(updates).some(k=>k.startsWith('item|'))){const m=base.metricas.find(r=>r.ciclo_id===3);const count=new Map();for(const r of parents.values()){const s=String(r.situacao_item).toUpperCase();count.set(s,1+(count.get(s)||0))}for(const [key,s] of Object.entries({concluido:'CONCLUÍDO',em_andamento:'EM ANDAMENTO',nao_iniciado:'NÃO INICIADO',em_definicao:'EM DEFINIÇÃO',atrasado:'ATRASADO'}))m[key]=count.get(s)||0;m.com_avanco=m.concluido+m.em_andamento;m.total_itens=parents.size;m.pct_avanco=m.com_avanco/m.total_itens;m.pct_concluido=m.concluido/m.total_itens;base.executivo=m}
 base.ext=ed;return base;
}


async function lerBasePublica(response) {
 const bytes = new Uint8Array(await response.arrayBuffer());
 if (bytes[0] !== 31 || bytes[1] !== 139) return JSON.parse(new TextDecoder().decode(bytes));
 const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).json();
}

'use strict';
// Entregas posteriores ao fechamento do 3º ciclo. A base consolidada continua
// disponível para o relatório, o comparativo e a consulta do período.
const EntregasPCEA=(()=>{
 const manual=[
  {data:'2026-10-31',inicio:6,fim:9},
  {data:'2026-11-30',inicio:10,fim:14}
 ];
 const inventarios={
  BH:{mes:9,observacao:'O inventário do ano-base 2023 está concluído. As atividades de atualização usam uma nova contagem de tráfego.'},
  CONTAGEM:{mes:9,observacao:'O inventário do ano-base 2024 foi disponibilizado na IDE-Sisema. A atualização periódica das contagens continua sob responsabilidade municipal.'},
  CMD:{mes:11,observacao:'O inventário foi incorporado em novembro de 2026. A publicação na IDE-Sisema e a disponibilização para cenários têm acompanhamento próprio.'},
  IPATINGA:{mes:11,observacao:'O inventário foi incorporado em novembro de 2026. A publicação na IDE-Sisema, a disponibilização para cenários e a manutenção dos dados têm acompanhamento próprio.'}
 };
 const fonteManual='Manual de Apoio Técnico à Fiscalização Ambiental de Empreendimentos · entregas dos capítulos 6 a 14';
 const fonteVeicular='Monitoramento dos Projetos Estratégicos do PCEA-MG · inventários de emissões veiculares';
 function montar(base){
  const veicular={...base.indic.find(r=>r.codigo==='A5_INV_VEIC'),...base.complementoA5,
   ...base.ext?.ajustes?.['indicador|SEMAD-MG|A5_INV_VEIC']};
  const registro=base.indic.find(r=>r.codigo==='A3_MANUAL');
  const total=registro.denominador;
  const ultima=manual.at(-1);
  const percentual=100*ultima.fim/total;
  const descricao='A Semad concluiu a elaboração dos '+total+' capítulos do manual em 30/11/2026. Os capítulos 6 a 9 foram entregues em outubro e os capítulos 10 a 14 em novembro.';
  const etapas=[
   {nome:'Capítulos 5 e 6 do manual de apoio à fiscalização',real:manual[0].data,obs:'O capítulo 5 já estava elaborado em setembro. O capítulo 6 integra a entrega dos capítulos 6 a 9.'},
   {nome:'Capítulos 7 a 14 do manual de apoio à fiscalização',real:ultima.data,obs:'Os capítulos 7 a 9 foram entregues em outubro e os capítulos 10 a 14 em novembro.'}
  ];
  const correcoes=new Map();
  const incluir=(chave,campos)=>correcoes.set(chave,campos);
  for(const m of Object.keys(base.municipios)){
   const id='3|'+m+'|Ação 3';
   incluir('item|'+id,{situacao_item:'CONCLUÍDO',real:ultima.data,arquivo:fonteManual,observacao:descricao});
   const primeira=m==='CONGONHAS'?16:17;
   etapas.forEach((etapa,i)=>{
    const atividade='SEMAD - Elaboração dos '+etapa.nome.toLowerCase();
    incluir('atividade|'+id+'|'+(primeira+i),{atividade,rotulo_atividade:'Atividade '+(3+i)+' · '+atividade,
     situacao:'CONCLUÍDO',real:etapa.real,arquivo:fonteManual,observacao:etapa.obs});
   });
  }
  for(const [m,produto] of Object.entries(inventarios)){
   const id='3|'+m+'|Ação 5';
   incluir('item|'+id,{produto:'Inventário veicular concluído',observacao:produto.observacao});
  }
  // As correções de administradores têm precedência sobre os campos atualizados.
  function revisar(r){
   const chave=r.atividade_id?'atividade|'+r.atividade_id:'item|'+r.item_id;
   const campos=correcoes.get(chave);
   if(!campos)return r;
   return {...r,...campos,...base.ext?.ajustes?.[chave]};
  }
  const expl=base.expl.map(revisar);
  const itens=expl.filter(r=>!r.atividade_id);
  const situacoes=new Map(itens.map(r=>[r.item_id,r.situacao_item]));
  for(const [i,r] of expl.entries()){
   if(r.atividade_id&&r.situacao_item!==situacoes.get(r.item_id))expl[i]={...r,situacao_item:situacoes.get(r.item_id)};
  }
  const contar=s=>itens.filter(r=>r.situacao_item===s).length;
  const metricas={total_itens:itens.length,concluido:contar('CONCLUÍDO'),em_andamento:contar('EM ANDAMENTO'),
   nao_iniciado:contar('NÃO INICIADO'),em_definicao:contar('EM DEFINIÇÃO'),atrasado:contar('ATRASADO')};
  metricas.com_avanco=metricas.concluido+metricas.em_andamento;
  const indicador={...registro,numerador:ultima.fim,valor:percentual,periodo:'Até 30/11/2026',qualificacao:'Elaboração concluída',
   arquivo:fonteManual,observacao:descricao,...base.ext?.ajustes?.['indicador|SEMAD-MG|A3_MANUAL']};
  return {expl,metricas,indicador,veicular,descricao};
 }
 function cronograma(marcos){
  const lista=marcos.map(r=>{
   if(r.acao_id===3&&r.data===manual[1].data)return {...r,titulo:'Entrega dos capítulos 10 a 14 do manual · 14 de 14 elaborados',situacao:'Concluído',arquivo:fonteManual,ref:'Capítulos 10 a 14'};
   if(r.acao_id===5&&r.municipio_id==='CONTAGEM')return {...r,situacao:'Concluído'};
   if(r.acao_id===5&&r.data==='2026-12-30')return {...r,titulo:'Inventários de Conceição do Mato Dentro e Ipatinga · concluídos em novembro',situacao:'Concluído',arquivo:fonteVeicular,observacao:'A data de dezembro indica o prazo do cronograma. As duas entregas já constavam na atualização de novembro.'};
   return r;
  });
  lista.push({acao_id:3,titulo:'Entrega dos capítulos 6 a 9 do manual · 9 de 14 elaborados',data:manual[0].data,situacao:'Concluído',responsavel:'NQA',arquivo:fonteManual,ref:'Capítulos 6 a 9'});
  return lista.sort((a,b)=>a.data.localeCompare(b.data));
 }
 return {montar,cronograma,manual,inventarios};
})();
