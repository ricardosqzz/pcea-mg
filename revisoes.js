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
function aplicarRevisoes(base,ed){
 base.semestre=consolidarSemestre(base);
 const updates=ed.ajustes||{},merge=(t,id,r)=>Object.assign(r,updates[t+'|'+id]||{});
 const parents=new Map();
 for(const r of base.expl){if(!r.atividade_id)parents.set(r.item_id,merge('item',r.item_id,r))}
 for(const act of ed.registros||[]){if(act.ciclo===3&&act.kind==='atividade'){const p=parents.get(act.item_id);if(p&&!base.expl.some(r=>r.atividade_id===act.atividade_id))base.expl.push({...p,...act,origem:'Atualização do painel',ref:act.id})}}
 for(const r of base.expl){if(r.atividade_id){merge('atividade',r.atividade_id,r);const parent=parents.get(r.item_id);r.nome=parent.nome;r.situacao_item=parent.situacao_item}}
 for(const r of base.indic)merge('indicador',(r.municipio_id||r.entidade_apuradora)+'|'+r.codigo,r);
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
