function aplicarRevisoes(base,ed){
 const updates=ed.ajustes||{},merge=(t,id,r)=>Object.assign(r,updates[t+'|'+id]||{});
 const parents=new Map(),kids=new Map(),changed=new Set();
 for(const r of base.expl){if(r.atividade_id){merge('atividade',r.atividade_id,r);if(updates['atividade|'+r.atividade_id]?.situacao)changed.add(r.item_id);if(!kids.has(r.item_id))kids.set(r.item_id,[]);kids.get(r.item_id).push(r)}else parents.set(r.item_id,r)}
 for(const [id,r] of parents){if(changed.has(id)){const s=kids.get(id).map(v=>String(v.situacao||'').toUpperCase());const done=v=>['CONCLUÍDO','CONCLUÍDA'].includes(v);r.situacao_item=s.every(done)?'CONCLUÍDO':s.some(x=>['ATRASADO','EM ATRASO'].includes(x))?'ATRASADO':s.some(x=>done(x)||['INICIADO','EM ANDAMENTO'].includes(x))?'EM ANDAMENTO':s.every(x=>x==='NÃO INICIADO')?'NÃO INICIADO':'EM DEFINIÇÃO'}merge('item',id,r);for(const k of kids.get(id)||[]){k.nome=r.nome;k.situacao_item=r.situacao_item}}
 for(const r of base.indic)merge('indicador',(r.municipio_id||r.entidade_apuradora)+'|'+r.codigo,r);
 base.agenda.forEach((r,i)=>merge('agenda',String(i),r));
 if(changed.size||Object.keys(updates).some(k=>k.startsWith('item|'))){const m=base.metricas.find(r=>r.ciclo_id===3);const count=new Map();for(const r of parents.values()){const s=String(r.situacao_item).toUpperCase();count.set(s,1+(count.get(s)||0))}for(const [key,s] of Object.entries({concluido:'CONCLUÍDO',em_andamento:'EM ANDAMENTO',nao_iniciado:'NÃO INICIADO',em_definicao:'EM DEFINIÇÃO',atrasado:'ATRASADO'}))m[key]=count.get(s)||0;m.com_avanco=m.concluido+m.em_andamento;m.total_itens=parents.size;base.executivo=m}
 base.ext=ed;return base;
}

